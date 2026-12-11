import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { NormalizedFaqEntry } from '@/types/api/collection.types';
import type { Product } from '@/types/models/product';
import { stripHtmlTags } from '@/lib/api/server/collections';
import { getFixedT } from '@/lib/i18n-helpers';

interface CollectionFaqProps {
  faq: NormalizedFaqEntry[];
  products: Product[];
  locale: string;
}

interface ProductMention {
  name: string;
  href: string;
}

function buildProductMentions(products: Product[], locale: string): ProductMention[] {
  const isAr = locale === 'ar';
  const mentions: ProductMention[] = [];
  const seen = new Set<string>();

  for (const product of products) {
    const name = ((isAr ? product.nameAr : product.nameEn) || '').trim();
    const slug = (isAr ? product.slugAr : product.slugEn)?.trim() || String(product.id);
    if (!name || name.length < 4 || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    mentions.push({
      name,
      href: `/${locale}/product/${slug}`,
    });
  }

  return mentions.sort((a, b) => b.name.length - a.name.length);
}

function renderAnswerWithLinks(
  rawAnswer: string,
  mentions: ProductMention[],
): React.ReactNode {
  const plain = stripHtmlTags(rawAnswer);
  if (!plain || mentions.length === 0) return plain;

  // Match the first mentioned products in plain text so answers naturally link to products.
  const matched = mentions.filter((m) => plain.includes(m.name));
  if (matched.length === 0) return plain;

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  while (cursor < plain.length) {
    let bestMatch: { mention: ProductMention; idx: number } | null = null;
    for (const mention of matched) {
      const idx = plain.indexOf(mention.name, cursor);
      if (idx !== -1 && (!bestMatch || idx < bestMatch.idx)) {
        bestMatch = { mention, idx };
      }
    }

    if (!bestMatch) {
      nodes.push(plain.slice(cursor));
      break;
    }

    if (bestMatch.idx > cursor) {
      nodes.push(plain.slice(cursor, bestMatch.idx));
    }
    nodes.push(
      <Link
        key={`${bestMatch.mention.href}-${bestMatch.idx}`}
        href={bestMatch.mention.href}
        className="font-semibold text-[#237971] underline underline-offset-2 hover:opacity-80"
      >
        {bestMatch.mention.name}
      </Link>,
    );
    cursor = bestMatch.idx + bestMatch.mention.name.length;
  }

  return nodes;
}

export default function CollectionFaq({
  faq,
  products,
  locale,
}: CollectionFaqProps) {
  if (faq.length === 0) return null;
  const t = getFixedT(locale, 'catalog');
  const mentions = buildProductMentions(products, locale);

  return (
    <section className="mt-12 border-t border-neutral-200 pt-8" aria-labelledby="collection-faq-heading">
      <h2 id="collection-faq-heading" className="text-xl md:text-2xl font-extrabold text-neutral-900 mb-4">
        {t('collectionFaq.frequentlyAskedQuestions')}
      </h2>
      <div className="space-y-3">
        {faq.map((item, idx) => (
          <details
            key={`${idx}-${item.question}`}
            className="group rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 transition-colors open:border-[#237971]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-neutral-900">
              <span>{stripHtmlTags(item.question)}</span>
              <ChevronDown
                className="h-5 w-5 flex-shrink-0 text-neutral-500 transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-2.5 text-sm leading-relaxed text-neutral-700">
              {renderAnswerWithLinks(item.answer, mentions)}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
