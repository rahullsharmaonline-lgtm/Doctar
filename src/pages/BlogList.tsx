import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, Calendar, Search } from "lucide-react";
import { sanitizeHtml } from "@/lib/sanitize";
import { usePosts } from "@/hooks/usePosts";
import { getFeaturedImageUrl, getFeaturedImageAlt } from "@/lib/wordpress";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="h-48 w-full animate-pulse bg-slate-100" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-3 w-20 animate-pulse rounded-full bg-slate-100" />
        <div className="h-5 w-full animate-pulse rounded-full bg-slate-100" />
        <div className="h-4 w-4/5 animate-pulse rounded-full bg-slate-100" />
        <div className="h-4 w-1/2 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

export default function BlogList(): JSX.Element {
  const [page, setPage] = useState(1);
  const { posts, total, totalPages, loading, error } = usePosts(page, 24);

  /* ── banner post (first card becomes a featured banner) ─── */
  const [banner, ...cards] = posts;
  const bannerImg = banner ? getFeaturedImageUrl(banner) : "";

  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="rounded-3xl border border-red-100 bg-red-50 px-10 py-10 shadow-sm">
          <p className="text-lg font-bold text-red-700">Unable to load articles</p>
          <p className="mt-1 text-sm text-red-500">{error}</p>
          <button
            onClick={() => setPage(1)}
            className="mt-5 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">

      {/* ── Page header ─────────────────────────────────────── */}
      <div className="border-b border-slate-100 bg-white px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0f6cff]">
            All Articles
          </p>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h1
              className="text-3xl font-bold text-slate-900 sm:text-4xl lg:text-5xl"
              style={{ fontFamily: "var(--font-family-serif)" }}
            >
              Health & Wellness
            </h1>
            <Link
              to="/"
              className="hidden shrink-0 items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-900 sm:flex"
            >
              <ChevronLeft size={14} /> Home
            </Link>
          </div>
          <p className="mt-2 text-[15px] text-slate-500">
            Evidence-based articles from our editorial team, medically reviewed for accuracy.
            {!loading && total > 0 && (
              <span className="ml-2 inline-flex items-center rounded-full bg-[#0f6cff]/8 px-2.5 py-0.5 text-[12px] font-semibold text-[#0f6cff]">
                {total.toLocaleString()} articles
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

        {/* ── Featured banner (first post) ─────────────────── */}
        {loading ? (
          <div className="mb-10 h-72 w-full animate-pulse rounded-3xl bg-slate-100 lg:h-80" />
        ) : banner ? (
          <Link
            to={`/blog/${banner.slug}`}
            className="group relative mb-10 flex h-[22rem] overflow-hidden rounded-3xl shadow-xl sm:h-72 lg:h-80"
          >
            {bannerImg ? (
              <img
                src={bannerImg}
                alt={getFeaturedImageAlt(banner)}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="eager"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#0c1829] to-[#1e3a5f]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
            <div className="relative mt-auto max-w-2xl p-5 sm:p-7 lg:p-9">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Latest
              </span>
              <h2
                className="line-clamp-3 text-xl font-bold leading-tight text-white sm:text-2xl lg:text-3xl"
                style={{ fontFamily: "var(--font-family-serif)" }}
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(banner.title.rendered) }}
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <time className="flex items-center gap-1 text-[12px] text-slate-300">
                  <Calendar size={11} />{formatDate(banner.date)}
                </time>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm transition group-hover:bg-white group-hover:text-slate-900">
                  Read article <ArrowRight size={11} />
                </span>
              </div>
            </div>
          </Link>
        ) : null}

        {/* ── Section label ────────────────────────────────── */}
        {!loading && cards.length > 0 && (
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900">More Articles</h2>
            <div className="h-px flex-1 bg-slate-100" />
            <span className="text-sm text-slate-400">
              {total > 0
                ? `Page ${page} of ${totalPages} · ${total.toLocaleString()} articles`
                : `Page ${page}`}
            </span>
          </div>
        )}

        {/* ── Cards grid ───────────────────────────────────── */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
            : cards.map((post) => {
                const img = getFeaturedImageUrl(post);
                const alt = getFeaturedImageAlt(post);
                return (
                  <article
                    key={post.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_2px_12px_rgba(15,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(15,24,40,0.12)]"
                  >
                    <div className="relative h-48 overflow-hidden bg-slate-100">
                      {img ? (
                        <img
                          src={img}
                          alt={alt}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-blue-50 via-indigo-50 to-sky-100" />
                      )}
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
                        Read article
                        <ArrowRight size={13} className="transition-transform group-hover/btn:translate-x-0.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
        </div>

        {/* ── Pagination ───────────────────────────────────── */}
        {!loading && totalPages > 1 && (
          <nav className="mt-12 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => { setPage((p) => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              disabled={page === 1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff] disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
              const near = p === 1 || p === totalPages || Math.abs(p - page) <= 1;
              if (!near) {
                if (p === 2 || p === totalPages - 1) return <span key={p} className="text-slate-400">…</span>;
                return null;
              }
              return (
                <button
                  key={p}
                  onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                    p === page
                      ? "bg-[#0f6cff] text-white shadow-md shadow-blue-200"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-[#0f6cff]/40 hover:text-[#0f6cff]"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              disabled={page === totalPages}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff] disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
