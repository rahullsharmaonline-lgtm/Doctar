import { Link } from "react-router-dom";
import { sanitizeHtml } from "@/lib/sanitize";
import { ArrowRight, ArrowUpRight, Calendar, ShieldCheck, Stethoscope, BookOpen } from "lucide-react";
import { getFeaturedImageUrl, getFeaturedImageAlt } from "@/lib/wordpress";
import LatestBlogPost from "@/components/blog/LatestBlogPost";
import LoadingSpinner from "@/components/blog/LoadingSpinner";
import { useHomePosts } from "@/hooks/useHomePosts";
import { useHeroSlideshow } from "@/hooks/useHeroSlideshow";
import { useNewsletter } from "@/hooks/useNewsletter";

const HERO_SLIDES = [
  { src: "/images/hero/hero1.webp", alt: "Doctor consulting with a patient" },
  { src: "/images/hero/hero2.webp", alt: "Medical professional reviewing health data" },
  { src: "/images/hero/hero3.webp", alt: "Wellness and healthy lifestyle" },
];

const CATEGORY_CHIPS = [
  { label: "Heart Health", emoji: "❤️" },
  { label: "Mental Health", emoji: "🧠" },
  { label: "Nutrition", emoji: "🥗" },
  { label: "Fitness", emoji: "🏃" },
  { label: "Sleep", emoji: "😴" },
  { label: "Diabetes", emoji: "💉" },
  { label: "Skin Health", emoji: "✨" },
  { label: "Women's Health", emoji: "🌸" },
  { label: "Pain Management", emoji: "🩹" },
  { label: "Eye Health", emoji: "👁️" },
];

const TRUST_ITEMS = [
  { icon: ShieldCheck, text: "Medically reviewed content" },
  { icon: Stethoscope, text: "Written by health professionals" },
  { icon: BookOpen, text: "Evidence-based articles" },
];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/* ─── tiny skeleton card for loading state ─────────────────── */
function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="h-48 w-full animate-pulse bg-slate-100" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-3 w-20 animate-pulse rounded-full bg-slate-100" />
        <div className="h-5 w-full animate-pulse rounded-full bg-slate-100" />
        <div className="h-4 w-4/5 animate-pulse rounded-full bg-slate-100" />
        <div className="h-4 w-3/5 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

export default function Home() {
  const { featured, recent, loading, error } = useHomePosts();
  const { current } = useHeroSlideshow(HERO_SLIDES, 5000);
  const {
    email: newsletterEmail,
    setEmail: setNewsletterEmail,
    state: newsletterState,
    message: newsletterMessage,
    subscribe: handleNewsletterSubmit,
  } = useNewsletter();

  /* ── loading skeleton ─────────────────────────────────────── */
  if (loading) {
    return (
      <div>
        {/* hero skeleton */}
        <div className="relative h-[520px] w-full animate-pulse bg-slate-800 lg:h-[600px]">
          <div className="absolute bottom-12 left-8 right-8 max-w-2xl space-y-4 lg:left-16">
            <div className="h-5 w-32 rounded-full bg-white/10" />
            <div className="h-10 w-3/4 rounded-xl bg-white/10" />
            <div className="h-10 w-2/3 rounded-xl bg-white/10" />
            <div className="h-4 w-1/2 rounded-full bg-white/10" />
          </div>
        </div>
        <div className="bg-white py-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  /* ── error state ──────────────────────────────────────────── */
  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="rounded-3xl border border-red-100 bg-red-50 px-10 py-12 shadow-sm">
          <p className="text-xl font-semibold text-red-700">Unable to load content</p>
          <p className="mt-2 text-sm text-red-500">{error}</p>
          <Link
            to="/blog"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Go to Blog <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">

      {/* ════════════════════════════════════════════════════════════
          HERO — fixed text, background image slides left-to-right
      ════════════════════════════════════════════════════════════ */}
      {featured && (
        <section className="relative isolate overflow-hidden bg-[#0c1829]" style={{ minHeight: "min(100vh - 64px, 680px)", maxHeight: "680px", height: "calc(100svh - 64px)" }}>

          {/* ── background image track (slides behind fixed text) ── */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex h-full"
            style={{
              width: `${HERO_SLIDES.length * 100}%`,
              transform: `translateX(-${(current * 100) / HERO_SLIDES.length}%)`,
              transition: "transform 800ms cubic-bezier(0.77, 0, 0.175, 1)",
              zIndex: 0,
            }}
          >
            {HERO_SLIDES.map((slide, i) => (
              <div key={i} className="relative h-full flex-shrink-0" style={{ width: `${100 / HERO_SLIDES.length}%` }}>
                <img
                  src={slide.src}
                  alt=""
                  className="h-full w-full object-cover object-center"
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </div>

          {/* gradient overlays — text always readable regardless of image */}
          <div aria-hidden="true" className="absolute inset-0" style={{ zIndex: 1, background: "linear-gradient(to right, rgba(12,24,41,0.88) 0%, rgba(12,24,41,0.65) 55%, rgba(12,24,41,0.35) 100%)" }} />
          <div aria-hidden="true" className="absolute inset-0" style={{ zIndex: 1, background: "linear-gradient(to top, rgba(12,24,41,0.6) 0%, transparent 60%)" }} />

          {/* ── fixed text content — always centred, never moves ── */}
          <div className="absolute inset-0 flex items-center" style={{ zIndex: 5 }}>
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">

                {/* eyebrow badge */}
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
                    Featured Article
                  </span>
                </div>

                {/* title */}
                <h1
                  className="font-serif text-[2rem] font-bold leading-[1.08] tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-[3.2rem]"
                  style={{ fontFamily: "var(--font-family-serif)" }}
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(featured.title.rendered) }}
                />

                {/* excerpt */}
                <div
                  className="mt-4 text-[0.98rem] leading-relaxed text-slate-300/90 sm:mt-5 sm:text-[1.05rem] [&_p]:line-clamp-4 sm:[&_p]:line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(featured.excerpt.rendered) }}
                />

                {/* actions */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/blog/${featured.slug}`}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-lg shadow-black/30 transition-all hover:bg-slate-100 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 sm:px-6"
                  >
                    Read Article
                    <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                  <time className="flex items-center gap-1.5 text-[13px] text-slate-400">
                    <Calendar size={12} />
                    {formatDate(featured.date)}
                  </time>
                </div>

                {/* trust bar */}
                <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 sm:flex-row sm:gap-5">
                  {TRUST_ITEMS.map(({ icon: Icon, text }) => (
                    <div key={text} className="flex items-center gap-1.5 text-[12px] text-slate-400">
                      <Icon size={13} className="shrink-0 text-emerald-400" />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── slide indicator dots — bottom centre ── */}
          <div className="absolute bottom-5 left-0 right-0 flex justify-center gap-2" style={{ zIndex: 10 }}>
            {HERO_SLIDES.map((_, i) => (
              <span
                key={i}
                className={`block rounded-full transition-all duration-500 ${i === current ? "h-2 w-8 bg-white" : "h-2 w-2 bg-white/40"
                  }`}
              />
            ))}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════
          CATEGORY CHIP BAR
      ════════════════════════════════════════════════════════════ */}
      <nav
        aria-label="Browse by category"
        className="sticky top-[60px] z-10 border-b border-slate-100 bg-white/95 backdrop-blur-md sm:top-[72px]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORY_CHIPS.map(({ label, emoji }) => (
              <Link
                key={label}
                to="/blog"
                className="group shrink-0 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[13px] font-medium text-slate-600 transition-all duration-200 hover:border-[#0f6cff]/40 hover:bg-[#0f6cff]/5 hover:text-[#0f6cff] hover:shadow-sm"
              >
                <span className="text-sm leading-none">{emoji}</span>
                {label}
              </Link>
            ))}
            <Link
              to="/blog"
              className="ml-1 shrink-0 inline-flex items-center gap-1 rounded-full bg-[#0f6cff] px-4 py-1.5 text-[13px] font-semibold text-white transition hover:bg-[#0052cc]"
            >
              All Topics <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ════════════════════════════════════════════════════════════
          LATEST ARTICLES
      ════════════════════════════════════════════════════════════ */}
      <LatestBlogPost />

      {recent.length > 0 && (
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

            {/* section header */}
            <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0f6cff]">
                  Health & Wellness
                </p>
                <h2
                  className="text-2xl font-bold text-slate-900 sm:text-3xl lg:text-4xl"
                  style={{ fontFamily: "var(--font-family-serif)" }}
                >
                  Latest Articles
                </h2>
              </div>
              <Link
                to="/blog"
                className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff] sm:inline-flex"
              >
                View all <ArrowRight size={13} />
              </Link>
            </div>

            {/* grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((post) => {
                const img = getFeaturedImageUrl(post);
                const alt = getFeaturedImageAlt(post);
                return (
                  <article
                    key={post.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_2px_12px_rgba(15,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(15,24,40,0.12)]"
                  >
                    {/* image */}
                    <div className="relative h-48 w-full overflow-hidden bg-slate-100">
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
                      {/* subtle vignette on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>

                    {/* body */}
                    <div className="flex flex-1 flex-col p-5">
                      <time className="mb-3 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        <Calendar size={10} />
                        {formatDate(post.date)}
                      </time>

                      <h3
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
                        <ArrowRight
                          size={13}
                          className="transition-transform group-hover/btn:translate-x-0.5"
                        />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* mobile view-all */}
            <div className="mt-10 flex justify-center sm:hidden">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff]"
              >
                Browse all articles <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════
          NEWSLETTER CTA
      ════════════════════════════════════════════════════════════ */}
      <section className="relative isolate overflow-hidden bg-[#0c1829] px-4 py-16 text-white sm:px-6 sm:py-20">
        {/* decorative blobs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-1/4 h-60 w-60 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-xl text-center">
          {/* pill */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
              Free Newsletter
            </span>
          </div>

          <h2
            className="text-3xl font-bold leading-tight sm:text-4xl text-white/90"
            style={{ fontFamily: "var(--font-family-serif)" }}
          >
            Stay on top of your health
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
            Curated health articles, research summaries, and expert tips — delivered weekly. No spam, ever.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center"
          >
            <input
              type="email"
              placeholder="you@example.com"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              disabled={newsletterState === "loading" || newsletterState === "success"}
              className="w-full rounded-full border-0 bg-white/8 px-5 py-3 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/15 outline-none transition focus:ring-2 focus:ring-blue-400 sm:w-72"
              aria-label="Email address"
              required
            />
            <button
              type="submit"
              disabled={newsletterState === "loading" || newsletterState === "success"}
              className="rounded-full bg-[#0f6cff] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition hover:bg-blue-500 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
            >
              {newsletterState === "loading" ? "Subscribing..." : newsletterState === "success" ? "Subscribed ✓" : "Subscribe Free"}
            </button>
          </form>
          {newsletterMessage && (
            <p className={`mt-3 text-xs ${newsletterState === "error" ? "text-red-400" : "text-emerald-400"}`}>
              {newsletterMessage}
            </p>
          )}
        </div>
      </section>

    </div>
  );
}
