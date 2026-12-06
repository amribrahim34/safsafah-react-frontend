import { NextResponse } from 'next/server';
import { buildStoreSitemapEntries, renderUrlSetXml } from '@/lib/sitemap-helpers';

export const revalidate = 300;

export async function GET() {
  const entries = await buildStoreSitemapEntries();
  const xml = renderUrlSetXml(entries);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
    },
  });
}
