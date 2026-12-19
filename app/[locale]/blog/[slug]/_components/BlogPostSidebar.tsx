import type { TocItem } from '../_lib/parseToc';
import BlogPostTocClient from './BlogPostTocClient';
import ShareButtons from '@/components/share/ShareButtons';

interface Props {
  tocItems: TocItem[];
  locale: string;
  articleUrl: string;
  articleTitle: string;
}

export default function BlogPostSidebar({
  tocItems,
  locale,
  articleUrl,
  articleTitle,
}: Props) {
  return (
    <aside className="hidden lg:flex flex-col gap-8 sticky top-24 self-start">
      {/* Table of Contents — client component handles scroll-spy */}
      {tocItems.length > 0 && (
        <div className="bg-white rounded-2xl border border-neutral-100 p-6">
          <BlogPostTocClient tocItems={tocItems} locale={locale} variant="desktop" />
        </div>
      )}

      {/* Share buttons */}
      <div className="bg-white rounded-2xl border border-neutral-100 p-6">
        <ShareButtons
          url={articleUrl}
          title={articleTitle}
          locale={locale}
          showHeading
        />
      </div>
    </aside>
  );
}
