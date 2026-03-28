import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, Calendar, Search } from "lucide-react";
import ErrorMessage from "@/components/common/ErrorMessage";
import Loader from "@/components/common/Loader";
import Seo from "@/components/common/Seo";
import PostCard from "@/components/blog/PostCard";
import { sanitizeHtml } from "@/lib/sanitize";
import { fetchCategories, getFeaturedImageAlt, getFeaturedImageUrl, type WordPressCategory } from "@/lib/wordpress";
import { usePosts } from "@/hooks/usePosts";
import { getMetaDescription } from "@/utils/seo";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categories, setCategories] = useState<WordPressCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const { posts, total, totalPages, loading, error } = usePosts({
    page,
    perPage: 24,
    search: searchQuery,
    categories: selectedCategory ? [selectedCategory] : [],
  });

  const [banner, ...cards] = posts;
  const bannerImg = banner ? getFeaturedImageUrl(banner) : "";

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setCategories(result);
          setCategoriesLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setCategories([]);
          setCategoriesLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const metaDescription = useMemo(() => {
    if (banner) {
      return getMetaDescription(banner.excerpt.rendered);
    }

    return "Browse health and wellness articles from the Doctar editorial team.";
  }, [banner]);

  const activeCategoryName = selectedCategory
    ? categories.find((category) => category.id === selectedCategory)?.name
    : null;

  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <Seo title="Blog | Doctar" description="Browse our latest blog articles." />
        <ErrorMessage
          title="Unable to load articles"
          message={error}
          actionLabel="Try again"
          onAction={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={searchQuery ? `Search: ${searchQuery} | Doctar Blog` : "Blog | Doctar"}
        description={metaDescription}
      />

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
        <div className="mb-8 grid gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[1.4fr_0.8fr] sm:p-5">
          <label className="relative">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Search articles</span>
            <Search className="pointer-events-none absolute left-3 top-[46px] h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search WordPress posts..."
              className="w-full rounded-full border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#0f6cff]/40 focus:ring-2 focus:ring-[#0f6cff]/15"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-semibold text-slate-700">Filter by category</span>
            <select
              value={selectedCategory ?? ""}
              onChange={(event) => {
                setSelectedCategory(event.target.value ? Number(event.target.value) : null);
                setPage(1);
              }}
              disabled={categoriesLoading}
              className="w-full rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#0f6cff]/40 focus:ring-2 focus:ring-[#0f6cff]/15"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.count})
                </option>
              ))}
            </select>
          </label>
        </div>

        {(searchQuery || activeCategoryName) && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>Active filters:</span>
            {searchQuery ? <span className="rounded-full bg-slate-100 px-3 py-1">Search: {searchQuery}</span> : null}
            {activeCategoryName ? (
              <span className="rounded-full bg-slate-100 px-3 py-1">Category: {activeCategoryName}</span>
            ) : null}
          </div>
        )}

        {loading ? (
          <div className="mb-10">
            <Loader label="Loading articles..." compact />
          </div>
        ) : banner ? (
          <Link
            to={`/post/${banner.slug}`}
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

        {!loading && cards.length > 0 && (
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900">More Articles</h2>
            <div className="h-px flex-1 bg-slate-100" />
            <span className="text-sm text-slate-400">
              {total > 0 ? `Page ${page} of ${totalPages} · ${total.toLocaleString()} articles` : `Page ${page}`}
            </span>
          </div>
        )}

        {!loading && posts.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 px-8 py-12 text-center text-slate-500">
            No articles matched your current search and filter settings.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 12 }).map((_, index) => <SkeletonCard key={index} />)
              : cards.map((post) => <PostCard key={post.id} post={post} categories={categories} />)}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <nav className="mt-12 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => {
                setPage((currentPage) => Math.max(1, currentPage - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              disabled={page === 1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff] disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }).map((_, index) => {
              const currentPage = index + 1;
              const near = currentPage === 1 || currentPage === totalPages || Math.abs(currentPage - page) <= 1;

              if (!near) {
                if (currentPage === 2 || currentPage === totalPages - 1) {
                  return (
                    <span key={currentPage} className="text-slate-400">
                      …
                    </span>
                  );
                }
                return null;
              }

              return (
                <button
                  key={currentPage}
                  onClick={() => {
                    setPage(currentPage);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                    currentPage === page
                      ? "bg-[#0f6cff] text-white shadow-md shadow-blue-200"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-[#0f6cff]/40 hover:text-[#0f6cff]"
                  }`}
                >
                  {currentPage}
                </button>
              );
            })}

            <button
              onClick={() => {
                setPage((currentPage) => Math.min(totalPages, currentPage + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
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
