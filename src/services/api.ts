export type WordPressMedia = {
  source_url?: string;
  alt_text?: string;
};

export type WordPressCategory = {
  id: number;
  name: string;
  slug: string;
  count: number;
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
  categories?: number[];
  _embedded?: {
    [key: string]: unknown;
    "wp:featuredmedia"?: WordPressMedia[];
  };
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

export type WordPressPostsResponse = {
  posts: WordPressPost[];
  total: number;
  totalPages: number;
};

export type FetchPostsOptions = {
  page?: number;
  perPage?: number;
  search?: string;
  categories?: number[];
  signal?: AbortSignal;
};

function resolveApiBaseUrl() {
  const configuredUrl = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_WORDPRESS_API_BASE_URL ||
    "/api/wp/wp-json/wp/v2"
  ).replace(/\/+$/, "");

  if (
    typeof window !== "undefined" &&
    window.location.protocol === "https:" &&
    configuredUrl.startsWith("http://")
  ) {
    return "/api/wp/wp-json/wp/v2";
  }

  return configuredUrl;
}

const API_BASE_URL = resolveApiBaseUrl();

async function getErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as { message?: string };
    return data.message || `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

async function getJsonOrThrow<T>(response: Response): Promise<T> {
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
}

export const getFeaturedImageUrl = (post: WordPressPost) =>
  post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "";

export const getFeaturedImageAlt = (post: WordPressPost) =>
  post._embedded?.["wp:featuredmedia"]?.[0]?.alt_text || post.title.rendered;

export async function fetchPosts(options: FetchPostsOptions = {}): Promise<WordPressPostsResponse> {
  const { page = 1, perPage = 12, search = "", categories = [], signal } = options;
  const params = new URLSearchParams({
    _embed: "true",
    page: String(page),
    per_page: String(perPage),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (categories.length > 0) {
    params.set("categories", categories.join(","));
  }

  const response = await fetch(`${API_BASE_URL}/posts?${params}`, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  const posts = await getJsonOrThrow<WordPressPost[]>(response);

  return {
    posts,
    total: Number(response.headers.get("X-WP-Total") || String(posts.length)),
    totalPages: Number(response.headers.get("X-WP-TotalPages") || "1"),
  };
}

export async function fetchPostBySlug(slug: string, signal?: AbortSignal): Promise<WordPressPost | null> {
  const params = new URLSearchParams({ slug, _embed: "true" });
  const response = await fetch(`${API_BASE_URL}/posts?${params}`, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  const posts = await getJsonOrThrow<WordPressPost[]>(response);
  return posts[0] || null;
}

export async function fetchPageBySlug(slug: string, signal?: AbortSignal): Promise<WordPressPage | null> {
  const params = new URLSearchParams({ slug });
  const response = await fetch(`${API_BASE_URL}/pages?${params}`, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  const pages = await getJsonOrThrow<WordPressPage[]>(response);
  return pages[0] || null;
}

export async function fetchPostsBySearch(
  search: string,
  page = 1,
  perPage = 24,
  signal?: AbortSignal
): Promise<WordPressPostsResponse> {
  return fetchPosts({
    search,
    page,
    perPage,
    signal,
  });
}

export async function fetchCategories(signal?: AbortSignal): Promise<WordPressCategory[]> {
  const params = new URLSearchParams({
    per_page: "100",
    hide_empty: "true",
  });
  const response = await fetch(`${API_BASE_URL}/categories?${params}`, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  return getJsonOrThrow<WordPressCategory[]>(response);
}
