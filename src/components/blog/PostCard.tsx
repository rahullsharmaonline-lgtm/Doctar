import { Link } from "react-router-dom";
import { sanitizeHtml } from "@/lib/sanitize";
import {
  getFeaturedImageAlt,
  getFeaturedImageUrl,
  type WordPressPost,
} from "@/lib/wordpress";

type PostCardProps = {
  post: WordPressPost;
};

export default function PostCard({ post }: PostCardProps) {
  const imageUrl = getFeaturedImageUrl(post);

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/post/${post.slug}`} className="block h-full">
        <div className="aspect-[16/10] overflow-hidden bg-slate-100">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={getFeaturedImageAlt(post)}
              className="h-full w-full object-cover transition duration-300 hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-sm font-medium text-slate-500">
              No featured image
            </div>
          )}
        </div>

        <div className="flex h-full flex-col gap-4 p-6">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
            {new Date(post.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </div>

          <h2
            className="font-[Merriweather] text-2xl font-bold leading-tight text-slate-900"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.title.rendered) }}
          />

          <div
            className="prose prose-slate line-clamp-3 max-w-none text-sm text-slate-600"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.excerpt.rendered) }}
          />

          <div className="mt-auto text-sm font-semibold text-sky-700">Read post</div>
        </div>
      </Link>
    </article>
  );
}