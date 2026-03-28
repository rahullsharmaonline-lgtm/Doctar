import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import BlogContent from "@/components/BlogContent";
import {
  fetchPostBySlug,
  fetchPosts,
  getFeaturedImageAlt,
  getFeaturedImageUrl,
  type WordPressPost,
} from "@/lib/wordpress";
import { sanitizeHtml } from "@/lib/sanitize";

type PostState = {
  post: WordPressPost | null;
  loading: boolean;
  error: string | null;
  missing: boolean;
};

type RelatedState = {
  posts: WordPressPost[];
  loading: boolean;
  error: string | null;
};

function getFirstImageFromHtml(html: string | undefined) {
  if (!html) return "";
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] || "";
}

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
                  className={`h-4 animate-pulse rounded-full bg-slate-100 ${index % 3 === 0 ? "w-full" : index % 3 === 1 ? "w-5/6" : "w-4/5"}`}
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

function RelatedCard({ item }: { item: WordPressPost }) {
  const imageUrl =
    item._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
    getFirstImageFromHtml(item.content?.rendered) ||
    "";
  const imageAlt = item._embedded?.["wp:featuredmedia"]?.[0]?.alt_text || item.title?.rendered || "Related article";

  return (
    <Link
      to={`/blog/${item.slug}`}
      className="group block overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg"
    >
      <div className="h-48 overflow-hidden bg-slate-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={imageAlt}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-sm font-medium text-slate-500">
            No image available
          </div>
        )}
      </div>

      <div className="p-4">
        <h3
          className="line-clamp-2 text-lg font-medium leading-snug text-slate-900 transition-colors group-hover:text-slate-700"
          style={{ fontFamily: "var(--font-family-serif)" }}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.title?.rendered ?? "") }}
        />
      </div>
    </Link>
  );
}

export default function Post(): JSX.Element {
  const { slug = "" } = useParams<{ slug: string }>();
  const [state, setState] = useState<PostState>({
    post: null,
    loading: true,
    error: null,
    missing: false,
  });
  const [relatedState, setRelatedState] = useState<RelatedState>({
    posts: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadPost() {
      try {
        setState({ post: null, loading: true, error: null, missing: false });

        if (!slug) {
          setState({ post: null, loading: false, error: null, missing: true });
          return;
        }

        const post = await fetchPostBySlug(slug);

        if (controller.signal.aborted) return;

        if (!post) {
          setState({ post: null, loading: false, error: null, missing: true });
          return;
        }

        setState({ post, loading: false, error: null, missing: false });
      } catch (err) {
        if (!controller.signal.aborted) {
          setState({
            post: null,
            loading: false,
            error: err instanceof Error ? err.message : "Failed to load post.",
            missing: false,
          });
        }
      }
    }

    void loadPost();

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRelatedPosts() {
      try {
        setRelatedState({ posts: [], loading: true, error: null });

        const { posts } = await fetchPosts(1, 4);

        if (controller.signal.aborted) return;

        const filtered = posts.filter((item) => item.id !== state.post?.id).slice(0, 3);

        setRelatedState({
          posts: filtered,
          loading: false,
          error: null,
        });
      } catch (err) {
        if (!controller.signal.aborted) {
          setRelatedState({
            posts: [],
            loading: false,
            error: err instanceof Error ? err.message : "Failed to load related posts.",
          });
        }
      }
    }

    if (state.post?.id) {
      void loadRelatedPosts();
    }

    return () => controller.abort();
  }, [state.post?.id]);

  if (state.loading) {
    return <DetailSkeleton />;
  }

  if (state.error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="rounded-[28px] border border-red-100 bg-red-50 px-8 py-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-red-700">Unable to load article</p>
          <p className="mt-2 text-sm text-red-500">{state.error}</p>
          <Link
            to="/blog"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Back to articles
          </Link>
        </div>
      </div>
    );
  }

  if (state.missing || !state.post) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="rounded-[28px] border border-slate-200 bg-white px-8 py-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-slate-900">Article not found</p>
          <p className="mt-2 text-sm text-slate-500">No article found for the slug "{slug}".</p>
          <Link
            to="/blog"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0f6cff] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Back to articles
          </Link>
        </div>
      </div>
    );
  }

  const post = state.post;
  const featuredImage = getFeaturedImageUrl(post);
  const featuredAlt = getFeaturedImageAlt(post);

  return (
    <div className="min-h-screen bg-[#fafafa]">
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

                {relatedState.loading ? (
                  <div className="mt-5 space-y-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="overflow-hidden rounded-2xl border border-slate-200/80">
                        <div className="h-48 animate-pulse bg-slate-100" />
                        <div className="space-y-3 p-4">
                          <div className="h-4 w-full animate-pulse rounded-full bg-slate-100" />
                          <div className="h-4 w-4/5 animate-pulse rounded-full bg-slate-100" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : relatedState.error ? (
                  <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-5 text-sm text-red-600">
                    {relatedState.error}
                  </div>
                ) : (
                  <div className="mt-5 space-y-4">
                    {relatedState.posts.map((item) => (
                      <RelatedCard key={item.id} item={item} />
                    ))}
                    {relatedState.posts.length === 0 ? (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                        No related articles available right now.
                      </div>
                    ) : null}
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
