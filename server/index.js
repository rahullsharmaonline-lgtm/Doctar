import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3001);
const wordpressBaseUrl = process.env.WORDPRESS_BASE_URL || "http://localhost:10004";
const wordpressUsername = process.env.WORDPRESS_USERNAME || "";
const wordpressAppPassword = process.env.WORDPRESS_APP_PASSWORD || "";

app.use(cors());
app.use(express.json());

function buildWordPressHeaders() {
  const headers = {
    Accept: "application/json",
  };

  if (wordpressUsername && wordpressAppPassword) {
    const credentials = Buffer.from(`${wordpressUsername}:${wordpressAppPassword}`).toString("base64");
    headers.Authorization = `Basic ${credentials}`;
  }

  return headers;
}

async function getWordPressErrorMessage(response) {
  try {
    const data = await response.json();
    return data.message || `WordPress request failed with status ${response.status}`;
  } catch {
    return `WordPress request failed with status ${response.status}`;
  }
}

async function fetchFromWordPress(pathname, searchParams = {}) {
  const url = new URL(`/wp-json/wp/v2${pathname}`, wordpressBaseUrl);

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url, {
    headers: buildWordPressHeaders(),
  });

  if (!response.ok) {
    throw new Error(await getWordPressErrorMessage(response));
  }

  return response;
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    wordpressBaseUrl,
  });
});

app.get("/api/posts", async (req, res) => {
  try {
    const page = req.query.page || "1";
    const perPage = req.query.perPage || "12";

    const response = await fetchFromWordPress("/posts", {
      _embed: "true",
      page,
      per_page: perPage,
    });

    const posts = await response.json();

    res.json({
      posts,
      total: Number(response.headers.get("X-WP-Total") || "0"),
      totalPages: Number(response.headers.get("X-WP-TotalPages") || "1"),
    });
  } catch (error) {
    res.status(500).json({
      message: error instanceof Error ? error.message : "Failed to fetch posts from WordPress.",
    });
  }
});

app.get("/api/posts/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    const response = await fetchFromWordPress("/posts", {
      slug,
      _embed: "true",
    });

    const posts = await response.json();
    const post = posts[0] || null;

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    return res.json(post);
  } catch (error) {
    return res.status(500).json({
      message: error instanceof Error ? error.message : "Failed to fetch post from WordPress.",
    });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});