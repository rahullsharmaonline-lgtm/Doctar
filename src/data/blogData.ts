export interface BlogContent {
  heading: string;
  text: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  categorySlug?: string;
  description?: string;
  author?: string;
  authorRole?: string;
  reviewer?: string;
  reviewerRole?: string;
  readTime?: string;
  publishDate?: string;
  updatedDate?: string;
  excerpt?: string;
  summary?: string;
  source?: string;
  date?: string;
  imageUrl?: string;
  aliases?: string[];
  content: string;
}

const blogData: BlogArticle[] = [];

export { blogData };
export default blogData;