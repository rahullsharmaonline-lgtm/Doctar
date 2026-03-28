import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import BlogContent from "@/components/BlogContent";
import ErrorMessage from "@/components/common/ErrorMessage";
import Loader from "@/components/common/Loader";
import PostCard from "@/components/blog/PostCard";
import Seo from "@/components/common/Seo";
import { usePost } from "@/hooks/usePost";
import { getFeaturedImageAlt, getFeaturedImageUrl } from "@/lib/wordpress";
import { sanitizeHtml } from "@/lib/sanitize";
import { getMetaDescription, stripHtml } from "@/utils/seo";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="border-b border-slate-200/80 bg-[#fafafa]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="h-4 w-28 animate-pulse rounded-full bg-slate-100" />
          <div className="mt-5 h-16 w-4/5 animate-pulse rounded-3xl bg-slate-100" />
          <div className="mt-3 h-5 w-40 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
          <div className="space-y-6">
            <div className="mx-auto aspect-[16/9] max-w-[780px] animate-pulse rounded-2xl bg-slate-100" />
            <div className="mx-auto max-w-[780px] space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
              {Array.from({ length: 10 }).map((_, index) => (
                <div
                  key={index}
                  className={`h-4 animate-pulse rounded-full bg-slate-100 ${
                    index % 3 === 0 ? "w-full" : index % 3 === 1 ? "w-5/6" : "w-4/5"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md">
                <div className="h-48 animate-pulse bg-slate-100" />
                <div className="space-y-3 p-4">
                  <div className="h-5 w-full animate-pulse rounded-full bg-slate-100" />
                  <div className="h-5 w-4/5 animate-pulse rounded-full bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Post(): JSX.Element {
  const { slug = "" } = useParams<{ slug: string }>();
  const { post, relatedPosts, loading, relatedLoading, error, missing } = usePost(slug);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <ErrorMessage title="Unable to load article" message={error} />
      </div>
    );
  }

  if (missing || !post) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <ErrorMessage
          title="Article not found"
          message={`No article found for the slug "${slug}".`}
        />
      </div>
    );
  }

  const featuredImage = getFeaturedImageUrl(post);
  const featuredAlt = getFeaturedImageAlt(post);
  const metaDescription = getMetaDescription(post.excerpt?.rendered || post.content?.rendered || "");
  const postTitle = stripHtml(post.title?.rendered ?? "Article");

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Seo title={`${postTitle} | Doctar`} description={metaDescription} />

      <div className="border-b border-slate-200/80 bg-[#fafafa]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Link
            to="/blog"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-700"
          >
            <ArrowLeft size={14} />
            All Articles
          </Link>

          <h1
            className="max-w-[900px] text-[2.25rem] font-bold leading-[1.1] tracking-[-0.04em] text-slate-900 sm:text-[2.75rem] lg:text-[3.75rem] xl:text-[4rem]"
            style={{ fontFamily: "var(--font-family-serif)" }}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.title?.rendered ?? "") }}
          />

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <span className="font-medium text-slate-700">By Doctar Editorial Team</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block" />
            <span className="inline-flex items-center gap-2">
              <Calendar size={14} />
              <span>Published: {formatDate(post.date)}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-14">
          <main className="min-w-0">
            <div className="mx-auto max-w-[780px]">
              {featuredImage ? (
                <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md">
                  <img
                    src={featuredImage}
                    alt={featuredAlt}
                    className="aspect-[16/9] w-full object-cover"
                    loading="eager"
                  />
                </div>
              ) : null}

              <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-8 shadow-sm sm:px-9 sm:py-10 lg:px-10 lg:py-12">
                <BlogContent content={post.content?.rendered ?? ""} />
              </div>
            </div>
          </main>

          <aside className="min-w-0">
            <div className="lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Related Articles
                </h2>

                {relatedLoading ? (
                  <Loader label="Loading related articles..." compact />
                ) : relatedPosts.length > 0 ? (
                  <div className="mt-5 space-y-4">
                    {relatedPosts.map((item) => (
                      <PostCard key={item.id} post={item} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                    No related articles available right now.
                  </div>
                )}

                <Link
                  to="/blog"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
                >
                  View all articles
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
