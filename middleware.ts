import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { shouldNoIndex } from '@/lib/seo';

const locales = ['ar', 'en'];
const defaultLocale = 'ar';

/** True when the Accept header prefers Markdown over HTML (e.g. `Accept: text/markdown`). */
function wantsMarkdown(request: NextRequest): boolean {
  const accept = request.headers.get('accept')?.toLowerCase() ?? '';
  if (!accept.includes('text/markdown')) return false;
  const q = (type: string) => {
    const part = accept.split(',').find((p) => p.trim().startsWith(type));
    if (!part) return -1;
    const m = part.match(/;\s*q=([0-9.]+)/);
    return m ? Number(m[1]) : 1;
  };
  return q('text/markdown') >= q('text/html');
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for API routes, static files, Next.js internals,
  // and PostHog proxy paths (/ingest/*) so rewrites in next.config.ts work correctly.
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/ingest') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Agents that ask for Markdown get a Markdown rendering of the page instead of HTML.
  if (wantsMarkdown(request)) {
    const cleanPath = pathname.replace(/\/+$/, '');
    const pagePath = locales.some((l) => cleanPath === `/${l}` || cleanPath.startsWith(`/${l}/`))
      ? cleanPath
      : `/${defaultLocale}${cleanPath}`;
    const target = request.nextUrl.clone();
    target.pathname = '/api/markdown';
    target.search = '';
    // The route handler sees the original URL after a rewrite, so pass the page path in a header.
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-markdown-path', pagePath);
    return NextResponse.rewrite(target, { request: { headers: requestHeaders } });
  }

  // Check if the pathname already has a locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // The gift pages are written in Arabic only.
  if (pathname === '/en/gifts' || pathname.startsWith('/en/gifts/')) {
    const target = new URL(request.url);
    target.pathname = '/en/boxes';
    return NextResponse.redirect(target, 307);
  }

  if (pathnameHasLocale) {
    // Normalize trailing slashes on localized page URLs (e.g. /en/ -> /en, /ar/catalog/ -> /ar/catalog)
    // using a 301 permanent redirect so slash and non-slash URLs never coexist in Google's index.
    if (pathname.length > 1 && pathname.endsWith('/')) {
      const strippedPath = pathname.replace(/\/+$/, '') || '/';
      const target = new URL(request.url);
      target.pathname = strippedPath;
      return NextResponse.redirect(target, 301);
    }

    const locale = pathname.split('/')[1] || defaultLocale;
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-locale', locale);
    // Layouts get no searchParams; lib/request-search.ts reads them from here.
    requestHeaders.set('x-search', request.nextUrl.search);

    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

    // ── Add X-Robots-Tag header for non-SEO / utility noindex pages ──
    const pathAfterLocale = pathname.slice(`/${locale}`.length) || '/';
    if (shouldNoIndex(pathAfterLocale)) {
      response.headers.set('X-Robots-Tag', 'noindex, follow');
    }

    return response;
  }

  // Permanently (301) redirect unlocalized URLs (including /) to default locale (/ar...)
  // without a trailing slash, so / and /ar or /catalog and /ar/catalog never coexist.
  const target = new URL(request.url);
  const cleanPathname = pathname === '/' ? '' : pathname.replace(/\/+$/, '');
  target.pathname = `/${defaultLocale}${cleanPathname}`;
  return NextResponse.redirect(target, 301);
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - api        (API routes)
     * - _next      (Next.js internals)
     * - favicon    (favicon files)
     * - ingest     (PostHog proxy – must reach next.config.ts rewrites)
     * - Static files (anything with a dot extension)
     */
    '/((?!api|_next|favicon|ingest|.*\\.).*)',
  ],
};
