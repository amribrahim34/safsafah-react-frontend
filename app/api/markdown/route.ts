import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getBestSellersServer, getNewArrivalsServer } from '@/lib/api/server/home';
import {
  SITE_URL,
  getCatalogProduct,
  productDescription,
  productUrl,
  summarizeProduct,
  type AgentLocale,
} from '@/lib/agent-catalog';
import { logger } from '@/lib/logger';
import type { Product } from '@/types/models/product';

/**
 * Markdown representation of storefront pages for AI agents.
 *
 * middleware.ts rewrites any page request whose Accept header asks for
 * text/markdown to /api/markdown, passing the page path in `x-markdown-path`. The homepage and product
 * pages get purpose-built Markdown; any other page is rendered as HTML internally
 * and converted.
 */

export const dynamic = 'force-dynamic';

const MARKDOWN_HEADERS = {
  'Content-Type': 'text/markdown; charset=utf-8',
  Vary: 'Accept',
  'Cache-Control': 'public, max-age=300, s-maxage=300',
};

const markdown = (body: string, status = 200) =>
  new Response(body.trim() + '\n', { status, headers: MARKDOWN_HEADERS });

function listProducts(products: Product[], locale: AgentLocale): string {
  return products
    .slice(0, 12)
    .map((p) => {
      const s = summarizeProduct(p, locale);
      const name = locale === 'ar' ? s.nameAr || s.nameEn : s.nameEn || s.nameAr;
      const brand = s.brand ? ` (${locale === 'ar' ? s.brand.nameAr || s.brand.nameEn : s.brand.nameEn || s.brand.nameAr})` : '';
      return `- [${name}${brand}](${s.url}): ${s.finalPrice} EGP${s.onSale ? ' (on sale)' : ''}`;
    })
    .join('\n');
}

async function homeMarkdown(locale: AgentLocale): Promise<string> {
  const llms = await readFile(path.join(process.cwd(), 'public', 'llms.txt'), 'utf8').catch(() => '');
  const [bestSellers, newArrivals] = await Promise.all([
    getBestSellersServer().catch(() => []),
    getNewArrivalsServer().catch(() => []),
  ]);

  const sections = [llms || `# Safsafah\n\n> Authentic skincare and cosmetics in Egypt.\n\n${SITE_URL}/${locale}`];
  if (bestSellers.length) {
    sections.push(`## Best sellers\n\n${listProducts(bestSellers as unknown as Product[], locale)}`);
  }
  if (newArrivals.length) {
    sections.push(`## New arrivals\n\n${listProducts(newArrivals as unknown as Product[], locale)}`);
  }
  return sections.join('\n\n');
}

async function productMarkdown(slug: string, locale: AgentLocale): Promise<string | null> {
  const product = await getCatalogProduct(slug);
  if (!product) return null;
  const s = summarizeProduct(product, locale);
  const name = locale === 'ar' ? s.nameAr || s.nameEn : s.nameEn || s.nameAr;
  const brand = s.brand ? (locale === 'ar' ? s.brand.nameAr || s.brand.nameEn : s.brand.nameEn || s.brand.nameAr) : null;
  const lines = [
    `# ${name}`,
    '',
    ...(brand ? [`- Brand: ${brand}`] : []),
    `- Price: ${s.finalPrice} EGP${s.originalPrice && s.originalPrice !== s.finalPrice ? ` (was ${s.originalPrice} EGP)` : ''}`,
    `- In stock: ${s.inStock ? 'yes' : 'no'}`,
    ...(s.averageRating ? [`- Rating: ${s.averageRating}/5 (${s.ratingCount ?? 0} reviews)`] : []),
    `- URL: ${productUrl(product, locale)}`,
    '',
    productDescription(product, locale),
  ];
  return lines.join('\n');
}

/** Small HTML-to-Markdown converter for the generic fallback. */
function htmlToMarkdown(html: string, baseUrl: string): string {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1];
  let body = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? html;

  body = body
    .replace(/<(script|style|noscript|svg|template|header|footer|nav|form|button)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, lvl, t) => `\n\n${'#'.repeat(Number(lvl))} ${t}\n\n`)
    .replace(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, t: string) => {
      const text = t.replace(/<[^>]+>/g, '').trim();
      if (!text) return '';
      const abs = href.startsWith('/') ? `${baseUrl}${href}` : href;
      return `[${text}](${abs})`;
    })
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|ul|ol|table|tr)>/gi, '\n\n')
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n');

  const head = [
    title && !/^#\s/m.test(body) ? `# ${title}` : null,
    description ? `> ${description}` : null,
  ].filter(Boolean);
  return [...head, body.trim()].join('\n\n');
}

async function genericMarkdown(pathname: string, request: Request): Promise<Response> {
  // Render the page itself (asking for HTML, so this doesn't loop back here).
  const port = process.env.PORT || '3000';
  const internal = process.env.NODE_ENV === 'production' ? `http://127.0.0.1:${port}` : new URL(request.url).origin;
  const res = await fetch(`${internal}${pathname}`, {
    headers: { Accept: 'text/html', 'User-Agent': 'safsafah-markdown-renderer' },
    redirect: 'manual',
    cache: 'no-store',
  });
  if (res.status >= 300 && res.status < 400) {
    const location = res.headers.get('location') ?? '/';
    return new Response(null, { status: res.status, headers: { Location: location, Vary: 'Accept' } });
  }
  const html = await res.text();
  return markdown(htmlToMarkdown(html, SITE_URL), res.status === 404 ? 404 : 200);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pathname = request.headers.get('x-markdown-path') || url.searchParams.get('path') || '/ar';
  if (!pathname.startsWith('/') || pathname.startsWith('//')) return markdown('# Bad request', 400);

  const segments = pathname.split('/').filter(Boolean);
  const locale: AgentLocale = segments[0] === 'en' ? 'en' : 'ar';

  try {
    if (segments.length <= 1) return markdown(await homeMarkdown(locale));

    if (segments[1] === 'product' && segments[2]) {
      const md = await productMarkdown(decodeURIComponent(segments[2]), locale);
      return md ? markdown(md) : markdown('# Product not found', 404);
    }

    return await genericMarkdown(pathname, request);
  } catch (error) {
    logger.error('Markdown rendering failed', error);
    return markdown(`# Safsafah\n\nThis page is available as HTML at ${SITE_URL}${pathname}`, 200);
  }
}
