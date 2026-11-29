import type { Product } from '@/types/models/product';
import { PRODUCT_SENTINEL } from '../_lib/preprocessHtml';
import BlogRecommendedProducts from './BlogRecommendedProducts';

interface Props {
  html: string;
  locale: string;
  recommendedProducts: Product[];
  t: (key: string) => string;
}

export default function BlogPostContent({ html, locale, recommendedProducts, t }: Props) {
  const isRTL = locale === 'ar';

  // Split on product sentinel to interleave product blocks
  const sentinelPattern = new RegExp(`<div ${PRODUCT_SENTINEL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}></div>`, 'gi');
  const parts = html.split(sentinelPattern);

  return (
    <article
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-w-0"
    >
      {parts.map((part, idx) => (
        <div key={idx}>
          <div
            className={[
              'prose prose-lg max-w-none',
              'prose-headings:font-bold prose-headings:text-neutral-900',
              'prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4',
              'prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3',
              'prose-p:text-neutral-700 prose-p:leading-relaxed prose-p:mb-5',
              'prose-a:text-brand prose-a:no-underline hover:prose-a:underline',
              'prose-strong:text-neutral-900',
              'prose-img:rounded-2xl prose-img:shadow-md prose-img:max-w-full prose-img:h-auto',
              'prose-blockquote:border-s-4 prose-blockquote:border-brand prose-blockquote:bg-[#FAF7F2] prose-blockquote:py-3 prose-blockquote:px-5 prose-blockquote:rounded-e-xl prose-blockquote:text-neutral-700 prose-blockquote:not-italic',
              'prose-ul:list-disc prose-ol:list-decimal',
              'prose-li:text-neutral-700',
              'prose-table:my-0 prose-table:w-full prose-table:border-collapse prose-table:text-sm sm:prose-table:text-base',
              'prose-thead:bg-neutral-50',
              'prose-th:bg-neutral-50 prose-th:px-4 prose-th:py-3 prose-th:font-bold prose-th:text-neutral-900 prose-th:text-start prose-th:border-b prose-th:border-neutral-200 prose-th:min-w-[120px] prose-th:align-top',
              'prose-td:px-4 prose-td:py-3 prose-td:text-neutral-700 prose-td:text-start prose-td:border-b prose-td:border-neutral-100 prose-td:min-w-[120px] prose-td:align-top',
              '[&_th:not(:last-child)]:border-e [&_th:not(:last-child)]:border-neutral-200',
              '[&_td:not(:last-child)]:border-e [&_td:not(:last-child)]:border-neutral-100',
              '[&_tbody_tr:last-child_td]:border-b-0',
              '[&_th_p]:my-0 [&_td_p]:my-0',
              '[&_.blog-table-wrapper]:overflow-x-auto [&_.blog-table-wrapper]:w-full [&_.blog-table-wrapper]:max-w-full',
              isRTL ? 'text-right' : 'text-left',
            ].join(' ')}
            dangerouslySetInnerHTML={{ __html: part }}
          />
          {/* Insert product block between content sections (not after the last part) */}
          {idx < parts.length - 1 && recommendedProducts.length > 0 && (
            <BlogRecommendedProducts
              products={recommendedProducts}
              locale={locale}
              t={t}
            />
          )}
        </div>
      ))}
    </article>
  );
}
