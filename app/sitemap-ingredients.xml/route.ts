import { NextResponse } from 'next/server';
import { buildSeoLandingSitemapEntries, renderUrlSetXml } from '@/lib/sitemap-helpers';

export const revalidate = 900;

export async function GET() {
  const entries = await buildSeoLandingSitemapEntries('ingredient');
  const xml = renderUrlSetXml(entries);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
    },
  });
}
