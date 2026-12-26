import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BoxBuy from '@/components/boxes/BoxBuy';
import BoxTray from '@/components/boxes/BoxTray';
import { CardPreviewProvider, TrayCard } from '@/components/boxes/CardPreview';
import SkinGuide from '@/components/boxes/SkinGuide';
import { getBoxServer } from '@/lib/api/server/boxes';
import { getSettingsServer } from '@/lib/api/server';
import { getGiftPagesServer } from '@/lib/api/server/gift-pages';
import { RECIPIENTS } from '@/lib/boxes';
import { knownValue } from '@/lib/gift-pages';
import { buildAlternates, buildOfferShippingDetails, INDEX_ROBOTS } from '@/lib/seo';
import { buildReturnPolicy } from '@/lib/return-policy';
import { getFixedT } from '@/lib/i18n-helpers';
import { getLocalizedPath } from '@/lib/localized-path';
import { intlLocaleFor } from '@/lib/locale-codes';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
  /** Set by the gift pages: `for` preselects the recipient, `from` is the way back. */
  searchParams: Promise<{ for?: string | string[]; from?: string | string[] }>;
};

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const res = await getBoxServer(slug);
  if (res.status !== 'ok') return {};
  const ar = locale !== 'en';
  const { box } = res;
  const title = ar ? box.nameAr : box.nameEn;
  const description = (ar ? box.descriptionAr : box.descriptionEn) || box.items.map((i) => (ar ? i.product.nameAr : i.product.nameEn)).join(ar ? '، ' : ', ');
  const image = box.image ?? box.items[0]?.product.image;
  return {
    title,
    description: description.slice(0, 160),
    alternates: buildAlternates(locale, `/boxes/${box.slug}`),
    robots: INDEX_ROBOTS,
    openGraph: { title, description: description.slice(0, 160), ...(image ? { images: [image] } : {}) },
  };
}

export default async function BoxPage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';
  const [res, settings, query, giftPages] = await Promise.all([getBoxServer(slug), getSettingsServer(), searchParams, getGiftPagesServer()]);
  // Anything a link carries that is not a known value is ignored.
  const recipient = knownValue(query.for, RECIPIENTS);
  const giftPage = lang === 'ar' ? knownValue(query.from, giftPages.pages.map((page) => page.slug)) : null;
  if (res.status === 'not_found') notFound();
  if (res.status !== 'ok') throw new Error('Gift box unavailable');

  const { box, meta } = res;
  const t = getFixedT(lang, 'boxes');
  const pick = (p: { nameAr: string; nameEn: string }) => (lang === 'ar' ? p.nameAr : p.nameEn);
  const money = new Intl.NumberFormat(intlLocaleFor(lang === 'ar'), { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 });
  const url = `${BASE_URL}/${lang}/boxes/${box.slug}`;
  const description = (lang === 'ar' ? box.descriptionAr : box.descriptionEn) ?? '';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: pick(box),
        ...(description ? { description } : {}),
        image: box.image ? [box.image] : box.items.flatMap((i) => (i.product.image ? [i.product.image] : [])),
        sku: `box-${box.id}`,
        ...(box.brand ? { brand: { '@type': 'Brand', name: box.brand.nameEn } } : {}),
        offers: {
          '@type': 'Offer',
          url,
          price: box.price,
          priceCurrency: 'EGP',
          availability: `https://schema.org/${box.available ? 'InStock' : 'OutOfStock'}`,
          shippingDetails: buildOfferShippingDetails(box.productsTotal),
          hasMerchantReturnPolicy: buildReturnPolicy(),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('box.home'), item: `${BASE_URL}/${lang}` },
          { '@type': 'ListItem', position: 2, name: t('box.section'), item: `${BASE_URL}/${lang}/boxes` },
          { '@type': 'ListItem', position: 3, name: pick(box), item: url },
        ],
      },
    ],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-4 md:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <Link href={getLocalizedPath('/boxes', lang)} className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4">
          {t('box.section')}
        </Link>
        {giftPage && (
          <Link href={`/ar/gifts/${giftPage}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4">
            {t('gifts.back')}
          </Link>
        )}
      </div>

      <CardPreviewProvider>
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="self-start lg:sticky lg:top-24">
          <BoxTray box={box} lang={lang} priority large />
          <TrayCard />
        </div>

        <div className="space-y-6">
          <header>
            <h1 className="text-2xl font-extrabold text-brand-ink md:text-3xl">{pick(box)}</h1>
            <p className="mt-2 text-2xl font-black">{money.format(box.price)}</p>
            <p className="text-sm text-neutral-700">{t('box.priceIncludes')}</p>
            {!box.available && <p className="mt-2 font-semibold text-brand-terracotta">{t('box.unavailable')}</p>}
            {description && <p className="mt-3 text-neutral-700">{description}</p>}
            {box.skinType && <p className="mt-3 font-semibold text-brand-ink">{pick(box.skinType)}</p>}
            <SkinGuide lang={lang} whatsapp={settings.whatsapp} />
          </header>

          <section>
            <h2 className="mb-2 font-extrabold text-brand-ink">{t('box.products')}</h2>
            <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
              {box.items.map(({ product, quantity }) => (
                <li key={product.id}>
                  <Link href={getLocalizedPath(`/product/${(lang === 'ar' ? product.slugAr : product.slugEn) || product.slugEn || product.id}`, lang)} className="flex min-h-11 items-center gap-3 py-3">
                    {product.image && <Image src={product.image} alt="" width={56} height={56} className="h-14 w-14 shrink-0 object-contain" />}
                    <span className="flex-1 font-semibold">{pick(product)}</span>
                    {quantity > 1 && <span className="text-sm text-neutral-600">{t('box.quantity', { count: quantity })}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <BoxBuy box={box} meta={meta} lang={lang} whatsapp={settings.whatsapp} recipient={recipient} giftPageSlug={giftPage} />
        </div>
      </div>
      </CardPreviewProvider>
    </main>
  );
}
