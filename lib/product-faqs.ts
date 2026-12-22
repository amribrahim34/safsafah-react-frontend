import type { Product, ProductFaq } from '@/types/models/product';

/** The questions to show on one language's product page; incomplete entries are skipped. */
export function getProductFaqs(
  product: Pick<Product, 'faqsAr' | 'faqsEn'>,
  lang: string,
): ProductFaq[] {
  const list = (lang === 'ar' ? product.faqsAr : product.faqsEn) ?? [];

  return list
    .map((item) => ({ question: item.question?.trim() ?? '', answer: item.answer?.trim() ?? '' }))
    .filter((item) => item.question && item.answer);
}
