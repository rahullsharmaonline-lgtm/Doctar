import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { processContent, sanitizeHtml } from "@/lib/sanitize";
import { fetchPageBySlug, type WordPressPage } from "@/lib/wordpress";

type CMSPageProps = {
  slug?: string | string[];
};

function cleanExcerptHtml(html: string | undefined): string {
  if (!html) return "";

  return html
    .replace(/<p>\s*\[\.\.\.\]\s*<\/p>/gi, "")
    .replace(/\s*\[\.\.\.\]\s*/g, "")
    .trim();
}

function cleanCmsHtml(html: string | undefined): string {
  if (!html) return "";

  return html
    .replace(/<p>\s*\[\.\.\.\]\s*<\/p>/gi, "")
    .replace(/\s*\[\.\.\.\]\s*/g, "")
    .trim();
}

export default function CMSPage({ slug: slugProp }: CMSPageProps) {
  const params = useParams<{ slug: string }>();
  const candidateSlugs = Array.isArray(slugProp)
    ? slugProp
    : [slugProp || params.slug || ""].filter(Boolean);
  const slugLabel = candidateSlugs.join(", ");
  const [page, setPage] = useState<WordPressPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPage() {
      try {
        setLoading(true);
        setError(null);

        let result: WordPressPage | null = null;

        for (const candidateSlug of candidateSlugs) {
          result = await fetchPageBySlug(candidateSlug);
          if (result) break;
        }

        if (!controller.signal.aborted) {
          setPage(result);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Failed to load page.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (candidateSlugs.length > 0) {
      void loadPage();
    } else {
      setLoading(false);
      setPage(null);
    }

    return () => controller.abort();
  }, [candidateSlugs]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f4f9fc_0%,#ffffff_14%,#ffffff_100%)]">
        <section className="border-b border-slate-200/80 bg-[linear-gradient(180deg,#eef7fb_0%,#ffffff_100%)] px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pb-14">
          <div className="mx-auto max-w-4xl">
            <div className="h-4 w-16 animate-pulse rounded-full bg-slate-100" />
            <div className="mt-5 h-16 w-2/3 animate-pulse rounded-3xl bg-slate-100" />
            <div className="mt-5 h-6 w-1/2 animate-pulse rounded-full bg-slate-100" />
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="mx-auto max-w-[760px] rounded-[32px] border border-slate-200/80 bg-white px-6 py-10 shadow-[0_18px_60px_rgba(15,23,42,0.05)] sm:px-8 lg:px-12 lg:py-12">
            <div className="space-y-4">
              <div className="h-4 w-full animate-pulse rounded-full bg-slate-100" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-slate-100" />
              <div className="h-4 w-4/5 animate-pulse rounded-full bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="rounded-3xl border border-red-100 bg-red-50 px-8 py-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-red-700">Unable to load page</p>
          <p className="mt-2 text-sm text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="rounded-3xl border border-slate-200 bg-white px-8 py-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-slate-900">Page not found</p>
          <p className="mt-2 text-sm text-slate-500">No CMS page was found for the slug "{slugLabel}".</p>
        </div>
      </div>
    );
  }

  const cleanedExcerpt = cleanExcerptHtml(page.excerpt?.rendered);
  const cleanedContent = cleanCmsHtml(page.content?.rendered);

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4f9fc_0%,#ffffff_14%,#ffffff_100%)]">
      <section className="border-b border-slate-200/80 bg-[linear-gradient(180deg,#eef7fb_0%,#ffffff_100%)] px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pb-14">
        <div className="mx-auto max-w-4xl">
          <h1
            className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 lg:text-[4rem]"
            style={{ fontFamily: "var(--font-family-serif)" }}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.title.rendered) }}
          />
          {cleanedExcerpt ? (
            <div
              className="mt-5 max-w-2xl text-[1.05rem] leading-8 text-slate-600 lg:text-[1.125rem]"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(cleanedExcerpt) }}
            />
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-[760px] rounded-[32px] border border-slate-200/80 bg-white px-6 py-10 shadow-[0_18px_60px_rgba(15,23,42,0.05)] sm:px-8 lg:px-12 lg:py-12">
          <div
            className="article-prose"
            dangerouslySetInnerHTML={{ __html: processContent(cleanedContent) }}
          />
        </div>
      </div>
    </div>
  );
}
