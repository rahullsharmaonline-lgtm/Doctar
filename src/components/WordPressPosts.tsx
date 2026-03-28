import parse from "html-react-parser";
import ErrorMessage from "@/components/common/ErrorMessage";
import Loader from "@/components/common/Loader";
import { usePosts } from "@/hooks/usePosts";

/**
 * Embeddable component that renders a simple list of WordPress posts.
 * Fetches via `VITE_WORDPRESS_API_BASE_URL` (see src/lib/wordpress.ts).
 * For full blog list with pagination and cards, use src/pages/BlogList.tsx.
 */
export default function WordPressPosts(): JSX.Element {
  const { posts, loading, error } = usePosts({ page: 1, perPage: 10 });

  if (loading) {
    return <Loader label="Loading posts..." />;
  }

  if (error) {
    return (
      <section className="px-4 py-8">
        <ErrorMessage title="Unable to load posts" message={error} compact />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      {posts.map((post) => (
        <article key={post.id} className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-semibold text-slate-900">{parse(post.title.rendered)}</h2>
          <div className="prose max-w-none text-slate-700">{parse(post.content.rendered)}</div>
        </article>
      ))}
    </section>
  );
}
