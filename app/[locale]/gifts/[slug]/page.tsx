import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import RetryButton from '@/components/boxes/RetryButton';
import WhatsAppLink from '@/components/boxes/WhatsAppLink';
import GiftCard from '@/components/gifts/GiftCard';
import GiftTracking from '@/components/gifts/GiftTracking';
import GroupFace from '@/components/gifts/GroupFace';
import { getSettingsServer } from '@/lib/api/server';
import { buildWhatsAppUrl } from '@/lib/chat-links';
import { getGiftPageServer } from '@/lib/api/server/gift-pages';
import { giftBoxHref } from '@/lib/gift-pages';
import { getFixedT } from '@/lib/i18n-helpers';
import { EGYPT_STANDARD_SHIPPING_FEE } from '@/lib/offer-shipping';
import { buildAlternates, INDEX_ROBOTS, NOINDEX_ROBOTS } from '@/lib/seo';
import { TOTAL_DELIVERY_DAYS } from '@/lib/shipping-times';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ preview?: string | string[] }>;
};

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

const load = async ({ params, searchParams }: PageProps) => {
  const [{ slug }, { preview }] = await Promise.all([params, searchParams]);
  const token = typeof preview === 'string' ? preview : undefined;
  return { preview: Boolean(token), res: await getGiftPageServer(slug, token) };
};

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { res, preview } = await load(props);
  // Here, before anything streams, so an unknown page answers with a real 404.
  if (res.status === 'not_found') notFound();
  if (res.status !== 'ok') return { robots: NOINDEX_ROBOTS };
  const { page } = res;

  return {
    title: page.pageTitle,
    description: page.metaDescription,
    // The copy is Arabic only, so there is no English alternate to point at.
    alternates: { canonical: buildAlternates('ar', `/gifts/${page.slug}`)?.canonical },
    robots: preview ? NOINDEX_ROBOTS : INDEX_ROBOTS,
    openGraph: { title: page.pageTitle, description: page.metaDescription },
  };
}

export default async function GiftPage(props: PageProps) {
  const [{ res }, settings] = await Promise.all([load(props), getSettingsServer()]);
  const t = getFixedT('ar', 'boxes');
  if (res.status === 'not_found') notFound();

  if (res.status !== 'ok') {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center text-brand-ink">
        <h1 className="text-xl font-extrabold">{t('gifts.errorTitle')}</h1>
        <p className="mb-6 mt-2">{t('gifts.errorText')}</p>
        <div className="flex flex-col items-center gap-3">
          <RetryButton label={t('gifts.retry')} />
          <WhatsAppLink number={settings.whatsapp} message={t('gifts.errorMessage')} className="inline-flex min-h-11 items-center font-bold text-brand underline">
            {t('card.openWhatsapp')}
          </WhatsAppLink>
        </div>
      </main>
    );
  }

  const { page } = res;
  const by = page.buyerGender === 'female' ? 'female' : 'male';
  const cards = page.groups.flatMap((group) => group.boxes);
  const featured = cards.find((card) => card.slug === page.featuredSlug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: cards.map((card, i) => ({ '@type': 'ListItem', position: i + 1, name: card.name, url: `${BASE_URL}/ar/boxes/${card.slug}` })),
  };
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp, page.whatsappMessage, '', '');
  const seen = new Map(cards.map((card, i) => [card.id, i + 1]));

  return (
    <main dir="rtl" className="overflow-x-clip bg-white text-brand-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <GiftTracking page={page.slug} />

      <section style={{ background: page.background }}>
        <div className="mx-auto max-w-[1120px] px-5 pt-[30px] md:grid md:grid-cols-2 md:items-end md:gap-8 md:pt-12">
          <div className="md:self-center md:pb-10">
            <h1 className="text-balance text-[38px] font-black leading-[1.22] md:text-5xl">{page.headline}</h1>
            <p className="mt-3 text-[17px] leading-[1.7] text-neutral-700 md:text-lg">{page.intro}</p>
          </div>
          <div className="flex h-[180px] items-end justify-center gap-2.5 md:[zoom:1.35]">
            {page.heroImages.map((picture, i) => (
              <Image
                key={i}
                src={picture.url}
                alt=""
                width={picture.width}
                height={picture.height}
                loading="eager"
                className="min-w-0 shrink object-contain object-bottom drop-shadow-[0_6px_6px_rgba(22,48,45,.16)]"
                style={{ height: picture.height, width: picture.width }}
              />
            ))}
          </div>
        </div>
        <div className="h-2 bg-white" />
      </section>

      {page.groups.map((group, index) => {
        const single = group.boxes.length === 1;
        const heading = `gift-group-${group.key}`;
        return (
          <section key={group.key} aria-labelledby={heading} className="mx-auto max-w-[1120px] pb-1 pt-[34px]">
            <div className="flex items-center gap-3 px-5 pb-3.5 md:justify-center">
              <GroupFace group={group.key} />
              <div>
                <h2 id={heading} className="text-2xl font-black leading-[1.35]">{group.title}</h2>
                <p className="leading-normal text-neutral-600">{group.subtitle}</p>
              </div>
            </div>
            <ul
              // Focusable so the row can be moved with the arrow keys.
              tabIndex={single ? undefined : 0}
              aria-labelledby={heading}
              className="flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-brand md:flex-wrap md:justify-center md:overflow-visible"
            >
              {group.boxes.map((card) => (
                <li key={card.id} className={`snap-start ${single ? 'basis-full' : 'basis-[292px]'} shrink-0 md:basis-[340px]`}>
                  <GiftCard
                    card={card}
                    label={page.featuredLabel}
                    recipient={page.recipient}
                    pageSlug={page.slug}
                    position={seen.get(card.id) ?? 0}
                    choose={t(`gifts.${by}.choose`)}
                    soldOut={t('gifts.soldOut')}
                    currency={t('gifts.currency')}
                    eager={index === 0}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="mt-10" style={{ background: page.background }}>
        <div className="mx-auto flex max-w-xl flex-col gap-[18px] px-5 pb-11 pt-10">
          <h2 className="text-balance text-[28px] font-black leading-[1.3]">{page.cardHeading}</h2>
          {page.wrappedImage && (
            <Image
              src={page.wrappedImage.url}
              alt={t('gifts.wrappedAlt')}
              width={page.wrappedImage.width}
              height={page.wrappedImage.height}
              sizes="(min-width: 576px) 536px, 100vw"
              className="aspect-[3/2] w-full rounded-[20px] object-cover"
            />
          )}
          <div className={`relative mx-[18px] rotate-[1.2deg] rounded-md bg-white px-[22px] py-5 shadow-[0_10px_22px_rgba(22,48,45,.14)] ${page.wrappedImage ? '-mt-16' : ''}`}>
            <p className="text-[15px] font-bold text-neutral-600">{t('gifts.to', { name: page.cardTo })}</p>
            <p className="mb-2.5 mt-2 text-xl font-bold leading-[1.55]">{page.cardMessage}</p>
            <p className="text-end text-[15px] font-bold text-neutral-600">{page.cardFrom}</p>
          </div>
          <p className="mt-1.5 leading-[1.75] text-neutral-700">
            {t(`gifts.${by}.delivery`, { shipping: EGYPT_STANDARD_SHIPPING_FEE, min: TOTAL_DELIVERY_DAYS.min, max: TOTAL_DELIVERY_DAYS.max })}
          </p>
        </div>
      </section>

      <section className="mx-auto flex max-w-xl flex-col gap-3 px-5 pb-12 pt-10">
        <h2 className="mb-1 text-balance text-[28px] font-black leading-[1.35]">{page.closingHeading}</h2>
        <a
          href={featured ? giftBoxHref(featured.slug, page.recipient, page.slug) : '/ar/boxes'}
          {...(featured ? { 'data-gift': 'box', 'data-box': featured.slug, 'data-position': seen.get(featured.id), 'data-price': featured.price } : {})}
          className="flex h-14 items-center justify-center rounded-xl bg-brand text-lg font-extrabold text-white hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {t(`gifts.${by}.main`)}
        </a>
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            data-gift="whatsapp"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] items-center justify-center rounded-xl border-[1.5px] border-neutral-300 px-3 text-center text-[17px] font-bold hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {t(`gifts.${by}.whatsapp`)}
          </a>
        )}
      </section>
    </main>
  );
}
