import { useState, useEffect, useReducer, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchPostsBySearch, getFeaturedImageUrl, getFeaturedImageAlt, type WordPressPost, type WordPressPostsResponse } from "@/lib/wordpress";
import { sanitizeHtml } from "@/lib/sanitize";

/* ── slug → human label map ─────────────────────────────────── */
const LABEL_MAP: Record<string, string> = {
  // conditions
  "asthma": "Asthma",
  "breast-cancer": "Breast Cancer",
  "cancer-care": "Cancer Care",
  "copd": "COPD",
  "alzheimers-disease": "Alzheimer's Disease",
  "chronic-kidney-disease": "Chronic Kidney Disease",
  "digestive-health": "Digestive Health",
  "eye-health": "Eye Health",
  "heart-cardiovascular": "Heart & Cardiovascular",
  "mental-health": "Mental Health",
  "menopause": "Menopause",
  "migraine": "Migraine",
  "multiple-sclerosis": "Multiple Sclerosis",
  "parkinson": "Parkinson's Disease",
  "psoriasis": "Psoriasis",
  "rheumatoid-arthritis": "Rheumatoid Arthritis",
  "sleep": "Sleep Health",
  "type-2-diabetes": "Type 2 Diabetes",
  "weight-management": "Weight Management",
  // wellness
  "cbd": "CBD",
  "fitness": "Fitness",
  "healthy-aging": "Healthy Aging",
  "hearing": "Hearing",
  "mental-well-being": "Mental Well-Being",
  "nutrition": "Nutrition",
  "parenthood": "Parenthood",
  "recipes": "Recipes",
  "sexual-health": "Sexual Health",
  "skin-care": "Skin Care",
  "sleep-health": "Sleep Health",
  "vitamins-supplements": "Vitamins & Supplements",
  "womens-wellness": "Women's Wellness",
  "shes-good-for-real": "She's Good for Real",
  // tools
  "video-series": "Video Series",
  "pill-identifier": "Pill Identifier",
  "findcare": "FindCare",
  "drugs-a-z": "Drugs A-Z",
  "medicare-plans": "Medicare Plans",
  "colitis-essentials": "Crohn's & Ulcerative Colitis",
  "diabetes-nutrition": "Diabetes Nutrition",
  "high-cholesterol": "High Cholesterol",
  "psoriasis-inflammation": "Psoriasis",
  "psoriatic-arthritis-inflammation": "Psoriatic Arthritis",
  "newsletter-anxiety": "Anxiety & Depression",
  "newsletter-digestive": "Digestive Health",
  "newsletter-heart": "Heart Health",
  "newsletter-migraine": "Migraine",
  "newsletter-nutrition": "Nutrition",
  "newsletter-diabetes": "Type 2 Diabetes",
  "newsletter-wellness": "Wellness",
  "quiz-find-diet": "Find a Diet",
  "quiz-healthy-snacks": "Healthy Snacks",
  "quiz-weight-management": "Weight Management",
  "quiz-sleep": "Sleep",
  "quiz-workaholic": "Workaholic Quiz",
};

/* ── search term derivation: strip hyphens → readable keyword ── */
function searchTermFromSlug(slug: string): string {
  // Use the label if available, else convert slug to words
  const label = LABEL_MAP[slug];
  if (label) return label;
  return slug.replace(/-/g, " ");
}

/* ── state / reducer ─────────────────────────────────────────── */
type State = {
  posts: WordPressPost[];
  total: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
};
type Action =
  | { type: "loading" }
  | { type: "success"; payload: WordPressPostsResponse }
  | { type: "error"; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading": return { ...state, loading: true, error: null };
    case "success": return { posts: action.payload.posts, total: action.payload.total, totalPages: action.payload.totalPages, loading: false, error: null };
    case "error": return { ...state, loading: false, error: action.payload };
  }
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="h-48 w-full animate-pulse bg-slate-100" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-3 w-20 animate-pulse rounded-full bg-slate-100" />
        <div className="h-5 w-full animate-pulse rounded-full bg-slate-100" />
        <div className="h-4 w-4/5 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

export default function CategoryPage() {
  const { "*": rest, condition, topic, tool } = useParams<{ "*"?: string; condition?: string; topic?: string; tool?: string }>();

  // resolve slug from whichever param is present
  const rawSlug = condition || topic || tool || rest || "";
  const slug = rawSlug.split("/").pop() || rawSlug;
  const label = LABEL_MAP[slug] || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const searchTerm = searchTermFromSlug(slug);

  const [page, setPage] = useState(1);
  const [state, dispatch] = useReducer(reducer, { posts: [], total: 0, totalPages: 1, loading: true, error: null });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setPage(1);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [slug]);

  useEffect(() => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    dispatch({ type: "loading" });

    fetchPostsBySearch(searchTerm, page, 24)
      .then((data) => { if (!ctrl.signal.aborted) dispatch({ type: "success", payload: data }); })
      .catch((err: unknown) => { if (!ctrl.signal.aborted) dispatch({ type: "error", payload: err instanceof Error ? err.message : "Failed to load." }); });

    return () => ctrl.abort();
  }, [searchTerm, page]);

  const { posts, total, totalPages, loading, error } = state;

  return (
    <div className="min-h-screen bg-white">
      {/* header */}
      <div className="border-b border-slate-100 bg-white px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0f6cff]">
            Health Articles
          </p>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl lg:text-5xl" style={{ fontFamily: "var(--font-family-serif)" }}>
              {label}
            </h1>
            <Link to="/" className="hidden shrink-0 items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-900 sm:flex">
              <ChevronLeft size={14} /> Home
            </Link>
          </div>
          {!loading && total > 0 && (
            <p className="mt-2 text-[15px] text-slate-500">
              {total.toLocaleString()} articles found
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 px-8 py-10 text-center shadow-sm">
            <p className="font-bold text-red-700">Unable to load articles</p>
            <p className="mt-1 text-sm text-red-500">{error}</p>
          </div>
        )}

        {!error && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
                : posts.length === 0
                  ? (
                    <div className="col-span-1 py-16 text-center sm:col-span-2 lg:col-span-3">
                      <p className="text-lg font-semibold text-slate-700">No articles found for "{label}"</p>
                      <Link to="/blog" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0f6cff] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                        Browse all articles
                      </Link>
                    </div>
                  )
                  : posts.map((post) => {
                    const img = getFeaturedImageUrl(post);
                    return (
                      <article
                        key={post.id}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_2px_12px_rgba(15,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(15,24,40,0.12)]"
                      >
                        <div className="relative h-48 overflow-hidden bg-slate-100">
                          {img
                            ? <img src={img} alt={getFeaturedImageAlt(post)} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                            : <div className="h-full w-full bg-gradient-to-br from-blue-50 via-indigo-50 to-sky-100" />}
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <time className="mb-2.5 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                            <Calendar size={10} />{formatDate(post.date)}
                          </time>
                          <h2
                            className="mb-2 line-clamp-2 text-[1rem] font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#0f6cff]"
                            style={{ fontFamily: "var(--font-family-serif)" }}
                            dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.title.rendered) }}
                          />
                          <div
                            className="mb-5 line-clamp-2 flex-1 text-[13.5px] leading-relaxed text-slate-500"
                            dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.excerpt.rendered) }}
                          />
                          <Link
                            to={`/blog/${post.slug}`}
                            className="group/btn mt-auto inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-[#0f6cff] transition-all hover:gap-2.5"
                          >
                            Read article <ArrowRight size={13} className="transition-transform group-hover/btn:translate-x-0.5" />
                          </Link>
                        </div>
                      </article>
                    );
                  })
              }
            </div>

            {!loading && totalPages > 1 && (
              <nav className="mt-12 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => { setPage((p) => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  disabled={page === 1}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }).map((_, i) => {
                  const p = i + 1;
                  const near = p === 1 || p === totalPages || Math.abs(p - page) <= 1;
                  if (!near) { if (p === 2 || p === totalPages - 1) return <span key={p} className="text-slate-400">…</span>; return null; }
                  return (
                    <button
                      key={p}
                      onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${p === page ? "bg-[#0f6cff] text-white shadow-md shadow-blue-200" : "border border-slate-200 bg-white text-slate-600 hover:border-[#0f6cff]/40 hover:text-[#0f6cff]"}`}
                    >{p}</button>
                  );
                })}
                <button
                  onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  disabled={page === totalPages}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
