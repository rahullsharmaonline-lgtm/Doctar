export {
  fetchCategories,
  fetchPageBySlug,
  fetchPostBySlug,
  fetchPosts,
  fetchPostsBySearch,
  getFeaturedImageAlt,
  getFeaturedImageUrl,
} from "@/services/api";

export type {
  FetchPostsOptions,
  WordPressCategory,
  WordPressMedia,
  WordPressPage,
  WordPressPost,
  WordPressPostsResponse,
} from "@/services/api";
