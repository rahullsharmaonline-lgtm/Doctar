import React from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { extractHeadings, sanitizeHtml } from "@/lib/sanitize";
import { getFeaturedImageAlt, getFeaturedImageUrl } from "@/lib/wordpress";
import { usePost } from "@/hooks/usePost";
import BlogContent from "@/components/BlogContent";
import { Toc } from "@/components/Toc";

function readingTime(html: string) {
  const words = html.replace(/<[^>]+>/g, "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function toPlainText(html: string) {
  return sanitizeHtml(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export default function Post(): JSX.Element {
  const { slug = "" } = useParams<{ slug: string }>();
  const { post, loading, error, missing } = usePost(slug);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="h-[420px] w-full animate-pulse bg-slate-100 lg:h-[520px]" />
        <div className="mx-auto max-w-6xl px-6 py-10 lg:px-8">
          <div className="grid gap-10 xl:grid-cols-[220px,minmax(0,1fr),260px]">
            <div className="hidden xl:block h-72 rounded-[28px] bg-slate-100" />
            <div className="rounded-[32px] bg-slate-50 px-8 py-10">
              <div className="mb-4 h-3 w-24 animate-pulse rounded-full bg-slate-200" />
              <div className="mb-3 h-10 w-3/4 animate-pulse rounded-xl bg-slate-200" />
              <div className="mb-3 h-10 w-2/3 animate-pulse rounded-xl bg-slate-200" />
              <div className="mt-8 space-y-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className={`h-4 animate-pulse rounded-full bg-slate-200 ${i % 3 === 2 ? "w-2/3" : "w-full"}`} />
                ))}
              </div>
            </div>
            <div className="hidden xl:block h-72 rounded-[28px] bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="rounded-3xl border border-red-100 bg-red-50 px-10 py-12">
          <p className="text-lg font-bold text-red-700">Unable to load article</p>
          <p className="mt-1 text-sm text-red-500">{error}</p>
          <Link to="/blog" className="mt-5 inline-flex rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Back to articles
          </Link>
        </div>
      </div>
    );
  }

  if (missing || !post) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="rounded-3xl border border-slate-100 bg-white px-10 py-12 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0f6cff]">404</p>
          <h1 className="mt-3 text-2xl font-bold text-slate-900" style={{ fontFamily: "var(--font-family-serif)" }}>
            Article not found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            No article found for <span className="font-semibold text-slate-800">{slug}</span>.
          </p>
          <Link to="/blog" className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#0f6cff] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <ArrowLeft size={13} /> Back to articles
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = getFeaturedImageUrl(post);
  const mins = readingTime(post.content.rendered);
  const excerpt = toPlainText(post.excerpt.rendered);
  const intro = excerpt && excerpt !== "Protected:" ? excerpt : "Clear, evidence-led health guidance designed to be easy to read, easy to trust, and easy to revisit when you need it.";
  const headings = extractHeadings(post.content.rendered);

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4f9fc_0%,#ffffff_14%,#ffffff_100%)]">
      {imageUrl ? (
        <section className="relative overflow-hidden bg-[#102235]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(117,194,255,0.24),transparent_35%),radial-gradient(circle_at_top_right,rgba(27,179,146,0.22),transparent_30%)]" />
          <div className="relative h-[440px] lg:h-[560px]">
            <img
              src={imageUrl}
              alt={getFeaturedImageAlt(post)}
              className="absolute inset-0 h-full w-full object-cover opacity-60"
              loading="eager"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,18,30,0.2)_0%,rgba(10,18,30,0.48)_40%,rgba(10,18,30,0.92)_100%)]" />

            <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-between px-6 pb-10 pt-8 lg:px-8 lg:pb-14">
              <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-[13px] font-semibold text-white backdrop-blur-sm ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <ArrowLeft size={13} /> All Articles
              </Link>

              <div className="max-w-4xl">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-300/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200">
                    <ShieldCheck size={13} />
                    Health Library
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-[12px] font-medium text-slate-200">
                    <Calendar size={12} />
                    Updated {formatDate(post.date)}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-[12px] font-medium text-slate-200">
                    <Clock size={12} />
                    {mins} min read
                  </span>
                </div>

                <h1
                  className="max-w-3xl text-3xl font-bold leading-[1.05] tracking-tight text-white sm:text-4xl lg:text-[4rem]"
                  style={{ fontFamily: "var(--font-family-serif)" }}
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.title.rendered) }}
                />

                <p className="mt-5 max-w-2xl text-[1.05rem] leading-8 text-slate-200/90 lg:text-[1.125rem]">
                  {intro}
                </p>

                <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-4 py-2">
                    <CheckCircle2 size={14} className="text-emerald-300" />
                    Clear, patient-friendly guidance
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-4 py-2">
                    <Stethoscope size={14} className="text-sky-300" />
                    Structured for long-form reading
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="border-b border-slate-200/80 bg-[linear-gradient(180deg,#eef7fb_0%,#ffffff_100%)] px-6 pb-10 pt-10 lg:px-8 lg:pb-14">
          <div className="mx-auto max-w-4xl">
            <Link
              to="/blog"
              className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f6cff] hover:text-blue-800"
            >
              <ArrowLeft size={14} /> All Articles
            </Link>

            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700">
                <ShieldCheck size={13} />
                Health Library
              </span>
              <time className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] text-slate-600">
                <Calendar size={12} /> Updated {formatDate(post.date)}
              </time>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] text-slate-600">
                <Clock size={12} /> {mins} min read
              </span>
            </div>

            <h1
              className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 lg:text-[4rem]"
              style={{ fontFamily: "var(--font-family-serif)" }}
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.title.rendered) }}
            />

            <p className="mt-5 max-w-2xl text-[1.05rem] leading-8 text-slate-600 lg:text-[1.125rem]">
              {intro}
            </p>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14">
        <div className="grid gap-10 xl:grid-cols-[220px,minmax(0,1fr),260px]">
          <aside className="hidden xl:block">
            {headings.length > 0 && (
              <div className="sticky top-24 rounded-[28px] border border-slate-200 bg-slate-50/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] backdrop-blur">
                <Toc items={headings.map(({ id, text }) => ({ id, label: text }))} />
              </div>
            )}
          </aside>

          <main className="min-w-0">
            <div className="mx-auto max-w-[760px] rounded-[32px] border border-slate-200/80 bg-white px-6 py-8 shadow-[0_18px_60px_rgba(15,23,42,0.05)] sm:px-8 lg:px-12 lg:py-12">
              {!imageUrl && (
                <div className="mb-8 flex flex-wrap gap-3 border-b border-slate-200 pb-6 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    Evidence-led formatting
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5">
                    <Stethoscope size={14} className="text-sky-600" />
                    Designed for high readability
                  </span>
                </div>
              )}

              <BlogContent content={post.content.rendered} />

              <div className="mt-16 rounded-[28px] border border-sky-100 bg-[linear-gradient(135deg,#f6fbff_0%,#eff8f7_100%)] p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700">Reader support</p>
                <h2 className="mt-3 text-2xl font-bold text-slate-900" style={{ fontFamily: "var(--font-family-serif)" }}>
                  Keep exploring trusted health guidance
                </h2>
                <p className="mt-3 max-w-2xl text-[15px] leading-7 text-slate-600">
                  Browse more articles, revisit related conditions, and keep the reading experience consistent across every imported WordPress post without changing your CMS structure.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/blog"
                    className="inline-flex items-center gap-2 rounded-full bg-[#0f6cff] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
                  >
                    All Articles <ChevronRight size={14} />
                  </Link>
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#0f6cff]/40 hover:text-[#0f6cff]"
                  >
                    Back Home
                  </Link>
                </div>
              </div>
            </div>
          </main>

          <aside className="hidden xl:block">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">Why this reads better</p>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                  <li className="flex gap-2">
                    <CheckCircle2 size={16} className="mt-1 shrink-0 text-emerald-600" />
                    Narrow reading width and calmer typography for long-form healthcare content.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 size={16} className="mt-1 shrink-0 text-emerald-600" />
                    Better spacing for paragraphs, headings, lists, quotes, tables, and images.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 size={16} className="mt-1 shrink-0 text-emerald-600" />
                    Frontend-only cleanup for imported WordPress HTML and repeated CSV formatting issues.
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
