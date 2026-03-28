import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { sanitizeHtml } from "@/lib/sanitize";

interface WordPressRenderedField {
  rendered: string;
}

interface WordPressFeaturedMedia {
  source_url?: string;
  alt_text?: string;
}

interface LatestWordPressPost {
  id: number;
  slug: string;
  title: WordPressRenderedField;
  excerpt: WordPressRenderedField;
  content?: WordPressRenderedField;
  _embedded?: {
    "wp:featuredmedia"?: WordPressFeaturedMedia[];
  };
}

const WORDPRESS_API_BASE_URL = (
  import.meta.env.VITE_WORDPRESS_API_BASE_URL ||
  "http://localhost:10004/wp-json/wp/v2"
).replace(/\/+$/, "");

function getFirstImageFromHtml(html: string | undefined): string {
  if (!html) return "";
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] || "";
}

function cleanExcerptHtml(html: string | undefined): string {
  if (!html) return "";

  return html
    .replace(/<p>\s*\[\.\.\.\]\s*<\/p>/gi, "")
    .replace(/\s*\[\.\.\.\]\s*/g, "")
    .trim();
}

export default function LatestBlogPost() {
  const [post, setPost] = useState<LatestWordPressPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchLatestPost() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `${WORDPRESS_API_BASE_URL}/posts?per_page=1&orderby=date&order=desc&_embed`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch latest post. Status: ${response.status}`);
        }

        const data = (await response.json()) as LatestWordPressPost[];

        if (!controller.signal.aborted) {
          setPost(data?.[0] ?? null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading the latest post."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchLatestPost();
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <section className="bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
            <div className="h-48 animate-pulse bg-slate-100 sm:h-52 lg:h-[320px]" />
            <div className="space-y-4 p-6 sm:p-7 lg:p-8">
              <div className="h-3 w-24 animate-pulse rounded-full bg-slate-100" />
              <div className="h-8 w-3/4 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-8 w-2/3 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-4 w-full animate-pulse rounded-full bg-slate-100" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-slate-100" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-red-100 bg-red-50 px-6 py-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-red-700">
              Unable to load the latest post
            </p>
            <p className="mt-2 text-sm text-red-500">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (!post) return null;

  const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
  const featuredImage =
    featuredMedia?.source_url ||
    getFirstImageFromHtml(post.content?.rendered);
  const featuredAlt =
    featuredMedia?.alt_text || post.title?.rendered || "Latest blog post";
  const cleanedExcerpt = cleanExcerptHtml(post.excerpt?.rendered);

  return (
    <section className="bg-white py-12 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2
            className="text-2xl font-bold text-slate-900 sm:text-3xl"
            style={{ fontFamily: "var(--font-family-serif)" }}
          >
            Newest Article
          </h2>
        </div>

        <article className="grid overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.06)] lg:grid-cols-[1.05fr,0.95fr]">
          
          {/* IMAGE */}
          <div className="relative min-h-[220px] overflow-hidden bg-slate-100 sm:min-h-[250px] lg:min-h-[320px]">
            {featuredImage ? (
              <img
                src={featuredImage}
                alt={featuredAlt}
                className="absolute inset-0 h-full w-full object-cover object-center"
                loading="lazy"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-sky-50 to-emerald-50" />
            )}
          </div>

          {/* CONTENT */}
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-7 lg:p-8">
            
            {/* TITLE */}
            <h3
              className="text-[1.65rem] font-bold leading-[1.2] tracking-tight text-slate-900 sm:text-[2rem] lg:text-[2.2rem]"
              style={{ fontFamily: "var(--font-family-serif)" }}
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(post.title?.rendered ?? ""),
              }}
            />

            {/* EXCERPT */}
            <div
              className="line-clamp-3 text-[15px] leading-7 text-slate-600 sm:text-[15.5px]"
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(cleanedExcerpt),
              }}
            />

            {/* BUTTON */}
            <div className="mt-4 flex items-center">
              <Link
                to={`/blog/${post.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#0f6cff] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Read More
                <ArrowRight size={14} />
              </Link>
            </div>

          </div>
        </article>
      </div>
    </section>
  );
}
