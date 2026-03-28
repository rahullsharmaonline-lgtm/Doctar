import DOMPurify from "dompurify";

export type ArticleHeading = {
  id: string;
  level: 2 | 3;
  text: string;
};

export type ArticleTableSummary = {
  index: number;
  heading?: string;
  columns: string[];
};

/**
 * Sanitize HTML from WordPress before using dangerouslySetInnerHTML.
 * Strips scripts, event handlers, and dangerous attributes while
 * keeping all standard content tags (p, h1-h6, img, a, table, etc.)
 */
export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ["target", "rel", "id", "class"],
  });
}

function decodeEntities(value: string): string {
  if (typeof window === "undefined" || !window.document) {
    return value;
  }

  const textarea = window.document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
}

function stripTags(value: string): string {
  return decodeEntities(value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function slugifyHeading(text: string): string {
  return decodeEntities(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Detect whether a string is essentially plain text (no meaningful HTML tags).
 * If >95% of the content is outside tags, we treat it as plain text.
 */
function isPlainText(content: string): boolean {
  const stripped = content.replace(/<[^>]+>/g, "").trim();
  const original = content.trim();
  if (original.length === 0) return true;
  return stripped.length / original.length > 0.92;
}

/**
 * Convert raw / plain-text content to structured HTML.
 * Handles: paragraphs (double newline), line breaks (single newline),
 * numbered lists, bulleted lists, bold (**text**), headings (short titled lines).
 */
export function formatContent(raw: string): string {
  if (!raw) return "";

  let content = raw.trim();

  content = content.replace(
    /((?:^\d+\.\s.+\n?)+)/gm,
    (block) => {
      const items = block
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => `<li>${line.replace(/^\d+\.\s/, "")}</li>`)
        .join("");
      return `\n<ol>${items}</ol>\n`;
    }
  );

  content = content.replace(
    /((?:^[-*]\s.+\n?)+)/gm,
    (block) => {
      const items = block
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => `<li>${line.replace(/^[-*]\s/, "")}</li>`)
        .join("");
      return `\n<ul>${items}</ul>\n`;
    }
  );

  content = content.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  const blocks = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      if (/^<(ul|ol|h[1-6]|blockquote|hr|div|table)/i.test(block)) return block;

      const text = block.replace(/\n/g, "<br />");
      const plain = text.replace(/<[^>]+>/g, "").trim();

      if (
        plain.length >= 3 &&
        plain.length <= 80 &&
        !/[.!?,;:]$/.test(plain) &&
        /^[A-Z\u00C0-\u024F"'\d(]/.test(plain)
      ) {
        return `<h2>${text}</h2>`;
      }

      return `<p>${text}</p>`;
    })
    .join("\n");
}

/**
 * When WordPress content is imported via CSV, all text lands in <p> tags
 * because wpautop can't detect which short lines are headings.
 * This function promotes <p> tags that look like headings to <h2>.
 */
export function promoteHeadings(html: string): string {
  return html.replace(/<p>((?:[^<])*?)<\/p>/gi, (_match, inner: string) => {
    const text = inner.trim();
    if (
      text.length >= 3 &&
      text.length <= 80 &&
      !/[.!?,;:]$/.test(text) &&
      /^[A-Z\u00C0-\u024F"'\d(]/.test(text)
    ) {
      return `<h2>${text}</h2>`;
    }
    return `<p>${inner}</p>`;
  });
}

function normalizeImportedHtml(html: string): string {
  return html
    .replace(/\r\n/g, "\n")
    .replace(/<p>\s*(?:&nbsp;|\u00a0|\s|<br\s*\/?>)*<\/p>/gi, "")
    .replace(/(<br\s*\/?>\s*){3,}/gi, "<br /><br />")
    .replace(/<p>\s*(Key Takeaways|What You'll Learn|Important|Important Note|Medical Disclaimer)\s*<\/p>/gi, "<h3>$1</h3>")
    .replace(/<p>\s*(Sources|References|Further Reading)\s*<\/p>/gi, "<h2>$1</h2>")
    .replace(/<table/gi, '<div class="article-table-wrap"><table')
    .replace(/<\/table>/gi, "</table></div>");
}

function addHeadingIds(html: string): string {
  const seen = new Map<string, number>();

  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/gi, (_match, level: string, inner: string) => {
    const text = stripTags(inner);
    if (!text) {
      return `<h${level}>${inner}</h${level}>`;
    }

    const baseId = slugifyHeading(text) || `section-${seen.size + 1}`;
    const count = seen.get(baseId) ?? 0;
    seen.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
}

function styleContentNotes(html: string): string {
  return html.replace(
    /<p>\s*<strong>(Medical Disclaimer|Important|Important Note|Key Takeaway|Key Takeaways):?<\/strong>\s*([\s\S]*?)<\/p>/gi,
    (_match, label: string, body: string) =>
      `<div class="article-note"><p class="article-note-label">${label}</p><p>${body.trim()}</p></div>`
  );
}

/**
 * Full pipeline for WordPress post content:
 * - normalizes messy imported HTML
 * - formats plain text when needed
 * - promotes heading-like paragraphs
 * - adds heading ids for TOC links
 * - upgrades inline notes into styled callouts
 * - sanitizes before render
 */
export function processContent(html: string): string {
  const normalized = normalizeImportedHtml(html);
  const structured = isPlainText(normalized) ? formatContent(normalized) : promoteHeadings(normalized);
  const enriched = styleContentNotes(addHeadingIds(structured));
  return sanitizeHtml(enriched);
}

export function extractHeadings(html: string): ArticleHeading[] {
  const processed = processContent(html);
  const headings: ArticleHeading[] = [];

  processed.replace(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/gi, (_match, level: string, id: string, inner: string) => {
    const text = stripTags(inner);
    if (text) {
      headings.push({
        id,
        level: Number(level) as 2 | 3,
        text,
      });
    }
    return "";
  });

  return headings;
}

export function extractTableSummaries(html: string): ArticleTableSummary[] {
  const processed = processContent(html);
  const tables: ArticleTableSummary[] = [];
  let lastHeading = "";

  const headingRegex = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>|<div class="article-table-wrap"><table[\s\S]*?<\/table><\/div>/gi;
  let match: RegExpExecArray | null;

  while ((match = headingRegex.exec(processed)) !== null) {
    const [fullMatch, headingLevel, _headingId, headingInner] = match;

    if (headingLevel && headingInner) {
      lastHeading = stripTags(headingInner);
      continue;
    }

    const headerMatches = [...fullMatch.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)];
    let columns = headerMatches.map((headerMatch) => stripTags(headerMatch[1])).filter(Boolean);

    if (columns.length === 0) {
      const firstRowMatch = fullMatch.match(/<tr[^>]*>([\s\S]*?)<\/tr>/i);
      if (firstRowMatch) {
        const cellMatches = [...firstRowMatch[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)];
        columns = cellMatches.map((cellMatch) => stripTags(cellMatch[1])).filter(Boolean);
      }
    }

    if (columns.length > 0) {
      tables.push({
        index: tables.length + 1,
        heading: lastHeading || undefined,
        columns: columns.slice(0, 4),
      });
    }
  }

  return tables;
}
