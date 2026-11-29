export const PRODUCT_SENTINEL = 'data-product-block="auto"';

export interface PreprocessHtmlOptions {
  articleTitle?: string;
  siteUrl?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[؀-ۿ\s]+/g, (match) => match.replace(/\s+/g, '-'))
    .replace(/[^\w؀-ۿ-]/g, '')
    .replace(/--+/g, '-')
    .replace(/^-|-$/g, '');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * 1. Demotes any <h1> in rich article body HTML to <h2> so the page keeps strictly one <h1>.
 * 2. Injects `id` attributes into h2/h3 tags that lack them (for TOC anchors).
 * 3. Ensures every <img> in article content has non-empty alt text, width/height, and loading="lazy".
 * 4. Keeps internal <a> links clean (strips accidental rel="nofollow" on internal Safsafah URLs).
 * 5. Wraps <table> blocks in a responsive horizontal-scroll container for mobile viewports.
 * 6. Inserts a product-block sentinel after the 3rd top-level </p> when no CMS markers exist.
 */
export function preprocessHtml(html: string, options: PreprocessHtmlOptions = {}): string {
  const fallbackAlt = (options.articleTitle ?? '').trim() || 'Safsafah article image';
  const siteUrl = (options.siteUrl ?? 'https://safsafah.com').replace(/\/+$/, '');

  let processed = demoteH1ToH2(html);
  processed = injectHeadingIds(processed);
  processed = normalizeArticleImages(processed, fallbackAlt);
  processed = normalizeInternalLinks(processed, siteUrl);
  processed = wrapResponsiveTables(processed);
  processed = injectProductSentinel(processed);
  return processed;
}

function demoteH1ToH2(html: string): string {
  return html.replace(/<h1(\b[^>]*)>([\s\S]*?)<\/h1>/gi, '<h2$1>$2</h2>');
}

function injectHeadingIds(html: string): string {
  const seen = new Map<string, number>();
  return html.replace(/<h([23])(\b[^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level, attrs, inner) => {
    if (/(?:^|\s)id\s*=/i.test(attrs)) return match;
    const text = inner.replace(/<[^>]+>/g, '').trim();
    const base = slugify(text) || 'heading';
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
  });
}

function normalizeArticleImages(html: string, fallbackAlt: string): string {
  const safeAlt = escapeHtmlAttr(fallbackAlt);

  return html.replace(/<img\b([^>]*?)(\/?)>/gi, (_match, rawAttrs: string, selfClose: string) => {
    let attrs = rawAttrs;

    const altMatch = attrs.match(/(?:^|\s)alt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!altMatch) {
      attrs = `${attrs} alt="${safeAlt}"`;
    } else {
      const existingAlt = (altMatch[1] ?? altMatch[2] ?? altMatch[3] ?? '').trim();
      if (!existingAlt) {
        attrs = attrs.replace(
          /((?:^|\s))alt\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
          `$1alt="${safeAlt}"`,
        );
      }
    }

    if (!/(?:^|\s)width\s*=/i.test(attrs)) {
      attrs = `${attrs} width="800"`;
    }
    if (!/(?:^|\s)height\s*=/i.test(attrs)) {
      attrs = `${attrs} height="450"`;
    }
    const loadingMatch = attrs.match(/(?:^|\s)loading\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!loadingMatch) {
      attrs = `${attrs} loading="lazy"`;
    } else if (!(loadingMatch[1] ?? loadingMatch[2] ?? loadingMatch[3] ?? '').trim()) {
      attrs = attrs.replace(
        /((?:^|\s))loading\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
        '$1loading="lazy"',
      );
    }
    if (!/(?:^|\s)decoding\s*=/i.test(attrs)) {
      attrs = `${attrs} decoding="async"`;
    }

    const cleanAttrs = attrs.replace(/\s+/g, ' ').trim();
    return `<img ${cleanAttrs}${selfClose ? ' /' : ''}>`;
  });
}

function isInternalHref(href: string, siteUrl: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;

  try {
    const parsed = new URL(trimmed);
    const siteHost = new URL(siteUrl).hostname.replace(/^www\./i, '').toLowerCase();
    const linkHost = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    return linkHost === siteHost || linkHost === 'safsafah.com';
  } catch {
    return false;
  }
}

function normalizeInternalLinks(html: string, siteUrl: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (match, rawAttrs: string) => {
    const hrefMatch = rawAttrs.match(/(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const href = hrefMatch ? (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '') : '';
    if (!isInternalHref(href, siteUrl)) return match;

    const relMatch = rawAttrs.match(/(?:^|\s)rel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!relMatch) return match;

    const relValue = relMatch[1] ?? relMatch[2] ?? relMatch[3] ?? '';
    const tokens = relValue
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => Boolean(t) && t.toLowerCase() !== 'nofollow');

    let updatedAttrs: string;
    if (tokens.length > 0) {
      updatedAttrs = rawAttrs.replace(
        /((?:^|\s))rel\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
        `$1rel="${escapeHtmlAttr(tokens.join(' '))}"`,
      );
    } else {
      updatedAttrs = rawAttrs.replace(/(?:^|\s)rel\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '');
    }

    return `<a ${updatedAttrs.replace(/\s+/g, ' ').trim()}>`;
  });
}

function isImageOnlyTable(tableHtml: string): boolean {
  if (!/<img\b/i.test(tableHtml)) return false;
  if (/<th\b/i.test(tableHtml)) return false;
  const textOnly = tableHtml
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return textOnly.length === 0;
}

function wrapResponsiveTables(html: string): string {
  if (!/<table\b/i.test(html)) return html;

  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tableHtml) => {
    if (isImageOnlyTable(tableHtml)) {
      return `<div class="blog-image-table w-full max-w-full my-6">${tableHtml}</div>`;
    }
    return `<div class="blog-table-wrapper overflow-x-auto w-full max-w-full my-6 rounded-xl border border-neutral-200 bg-white">${tableHtml}</div>`;
  });
}

function injectProductSentinel(html: string): string {
  // Tier 1: CMS explicit markers
  if (/<!--\s*PRODUCT_BLOCK/.test(html)) {
    return html.replace(/<!--\s*PRODUCT_BLOCK(?::[^-]*)?\s*-->/gi, `<div ${PRODUCT_SENTINEL}></div>`);
  }

  // Tier 2: Auto — insert after 3rd top-level </p> (never inside tables/lists/blockquotes) if >= 5 exist
  const tagPattern = /<(\/?)(table|ul|ol|blockquote|p)\b[^>]*>/gi;
  let containerDepth = 0;
  const topLevelParagraphEnds: number[] = [];

  let match: RegExpExecArray | null;
  while ((match = tagPattern.exec(html)) !== null) {
    const isClosing = match[1] === '/';
    const tagName = match[2].toLowerCase();

    if (tagName === 'p') {
      if (isClosing && containerDepth === 0) {
        topLevelParagraphEnds.push(match.index + match[0].length);
      }
      continue;
    }

    if (isClosing) {
      containerDepth = Math.max(0, containerDepth - 1);
    } else if (!match[0].endsWith('/>')) {
      containerDepth++;
    }
  }

  if (topLevelParagraphEnds.length < 5) return html;

  const insertAt = topLevelParagraphEnds[2];
  return `${html.slice(0, insertAt)}<div ${PRODUCT_SENTINEL}></div>${html.slice(insertAt)}`;
}
