import type { Metadata } from 'next';
import { NOINDEX_ROBOTS } from '@/lib/seo';
import BlogClient from './_components/BlogClient';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';

  const title = isAr ? 'مدونة صفصافه' : 'Safsafah Journal';
  const description = isAr
    ? 'اكتشفي أحدث مقالات العناية بالبشرة والجمال من مدونة صفصافه. نصائح خبراء وروتينات مختارة بعناية.'
    : 'Discover the latest skincare and beauty articles from Safsafah Journal. Expert tips and curated routines.';

  // Blog indexing will be enabled later when ready.
  return {
    title,
    description,
    robots: NOINDEX_ROBOTS,
  };
}

export default function BlogPage() {
  return <BlogClient />;
}
