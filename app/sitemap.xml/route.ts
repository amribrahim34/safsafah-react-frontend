import { NextResponse } from 'next/server';
import { BASE_URL, renderSitemapIndexXml } from '@/lib/sitemap-helpers';

export const revalidate = 300;

export async function GET() {
  const xml = renderSitemapIndexXml([
    { loc: `${BASE_URL}/sitemap-store.xml` },
    { loc: `${BASE_URL}/sitemap-ingredients.xml` },
    { loc: `${BASE_URL}/sitemap-concerns.xml` },
    { loc: `${BASE_URL}/sitemap-routines.xml` },
    { loc: `${BASE_URL}/sitemap-boxes.xml` },
  ]);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
    },
  });
}
