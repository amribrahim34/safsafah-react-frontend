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
              'prose-img:rounded-2xl prose-img:w-full prose-img:max-h-[360px] prose-img:h-auto prose-img:object-contain',
              'prose-blockquote:border-s-4 prose-blockquote:border-brand prose-blockquote:bg-[#FAF7F2] prose-blockquote:py-3 prose-blockquote:px-5 prose-blockquote:rounded-e-xl prose-blockquote:text-neutral-700 prose-blockquote:not-italic',
              'prose-ul:list-disc prose-ol:list-decimal',
              'prose-li:text-neutral-700',
              'prose-table:my-0 prose-table:w-full prose-table:border-collapse prose-table:text-sm sm:prose-table:text-base',
              'prose-thead:bg-neutral-50',
              '[&_.blog-table-wrapper]:overflow-x-auto [&_.blog-table-wrapper]:w-full [&_.blog-table-wrapper]:max-w-full',
              '[&_.blog-table-wrapper_th]:bg-neutral-50 [&_.blog-table-wrapper_th]:px-4 [&_.blog-table-wrapper_th]:py-3 [&_.blog-table-wrapper_th]:font-bold [&_.blog-table-wrapper_th]:text-neutral-900 [&_.blog-table-wrapper_th]:text-start [&_.blog-table-wrapper_th]:border-b [&_.blog-table-wrapper_th]:border-neutral-200 [&_.blog-table-wrapper_th]:min-w-[120px] [&_.blog-table-wrapper_th]:align-top',
              '[&_.blog-table-wrapper_td]:px-4 [&_.blog-table-wrapper_td]:py-3 [&_.blog-table-wrapper_td]:text-neutral-700 [&_.blog-table-wrapper_td]:text-start [&_.blog-table-wrapper_td]:border-b [&_.blog-table-wrapper_td]:border-neutral-100 [&_.blog-table-wrapper_td]:min-w-[120px] [&_.blog-table-wrapper_td]:align-top',
              '[&_.blog-table-wrapper_th:not(:last-child)]:border-e [&_.blog-table-wrapper_th:not(:last-child)]:border-neutral-200',
              '[&_.blog-table-wrapper_td:not(:last-child)]:border-e [&_.blog-table-wrapper_td:not(:last-child)]:border-neutral-100',
              '[&_.blog-table-wrapper_tbody_tr:last-child_td]:border-b-0',
              '[&_.blog-image-table_table]:border-0 [&_.blog-image-table_table]:table-fixed',
              '[&_.blog-image-table_tbody_tr]:border-0',
              '[&_.blog-image-table_td]:border-0 [&_.blog-image-table_td]:p-1 [&_.blog-image-table_td]:align-top [&_.blog-image-table_td]:min-w-0',
              '[&_.blog-image-table_img]:my-0',
              '[&_table:has(img):not(:has(th))]:border-0 [&_table:has(img):not(:has(th))]:table-fixed',
              '[&_table:has(img):not(:has(th))_tbody_tr]:border-0',
              '[&_table:has(img):not(:has(th))_td]:border-0 [&_table:has(img):not(:has(th))_td]:p-1 [&_table:has(img):not(:has(th))_td]:align-top [&_table:has(img):not(:has(th))_td]:min-w-0',
              '[&_table:has(img):not(:has(th))_img]:my-0',
              '[&_th_p]:my-0 [&_td_p]:my-0',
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
