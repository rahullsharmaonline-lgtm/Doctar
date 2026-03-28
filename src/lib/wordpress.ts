export type WordPressMedia = {
  source_url: string;
  alt_text?: string;
};

export type WordPressPost = {
  id: number;
  slug: string;
  date: string;
  title: {
    rendered: string;
  };
  excerpt: {
    rendered: string;
  };
  content: {
    rendered: string;
  };
  _embedded?: {
    [key: string]: unknown;
    "wp:featuredmedia"?: WordPressMedia[];
  };
};

export type WordPressPostsResponse = {
  posts: WordPressPost[];
  total: number;
  totalPages: number;
};

export type WordPressPage = {
  id: number;
  slug: string;
  date: string;
  title: {
    rendered: string;
  };
  excerpt: {
    rendered: string;
  };
  content: {
    rendered: string;
  };
};

const WORDPRESS_API_BASE_URL = (
  import.meta.env.VITE_WORDPRESS_API_BASE_URL ||
  "http://localhost:10004/wp-json/wp/v2"
).replace(/\/+$/, "");

const getErrorMessage = async (response: Response) => {
  try {
    const data = (await response.json()) as { message?: string };
    return data.message || `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
};

export const getFeaturedImageUrl = (post: WordPressPost) =>
  post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "";

export const getFeaturedImageAlt = (post: WordPressPost) =>
  post._embedded?.["wp:featuredmedia"]?.[0]?.alt_text || post.title.rendered;

const getJsonOrThrow = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  if (!contentType.toLowerCase().includes("application/json")) {
    const body = await response.text();
    throw new Error(
      `Expected JSON from WordPress API but received ${contentType || "unknown content-type"}. ` +
        `Response starts with: ${body.slice(0, 120)}`
    );
  }

  return (await response.json()) as T;
};

export async function fetchPosts(page = 1, perPage = 12): Promise<WordPressPostsResponse> {
  const params = new URLSearchParams({
    _embed: "true",
    page: String(page),
    per_page: String(perPage),
  });
  const response = await fetch(`${WORDPRESS_API_BASE_URL}/posts?${params}`);

  const posts = await getJsonOrThrow<WordPressPost[]>(response);

  return {
    posts,
    total: Number(response.headers.get("X-WP-Total") || String(posts.length)),
    totalPages: Number(response.headers.get("X-WP-TotalPages") || "1"),
  };
}

export async function fetchPostBySlug(slug: string): Promise<WordPressPost | null> {
  const params = new URLSearchParams({ slug, _embed: "true" });
  const response = await fetch(`${WORDPRESS_API_BASE_URL}/posts?${params}`);

  const posts = await getJsonOrThrow<WordPressPost[]>(response);

  return posts[0] || null;
}

export async function fetchPageBySlug(slug: string): Promise<WordPressPage | null> {
  const params = new URLSearchParams({ slug });
  const response = await fetch(`${WORDPRESS_API_BASE_URL}/pages?${params}`);

  const pages = await getJsonOrThrow<WordPressPage[]>(response);

  return pages[0] || null;
}

export async function fetchPostsBySearch(
  search: string,
  page = 1,
  perPage = 24
): Promise<WordPressPostsResponse> {
  const params = new URLSearchParams({
    search,
    _embed: "true",
    page: String(page),
    per_page: String(perPage),
  });
  const response = await fetch(`${WORDPRESS_API_BASE_URL}/posts?${params}`);
  const posts = await getJsonOrThrow<WordPressPost[]>(response);
  return {
    posts,
    total: Number(response.headers.get("X-WP-Total") || String(posts.length)),
    totalPages: Number(response.headers.get("X-WP-TotalPages") || "1"),
  };
}
