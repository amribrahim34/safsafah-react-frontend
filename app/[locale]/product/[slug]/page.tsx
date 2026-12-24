import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BRAND } from "@/content/brand";
import { ApiException } from "@/lib/api/client";
import { getCategoriesTreeServer, getSettingsServer, resolveProductCategoryTrail } from "@/lib/api/server";
import { getProductMedia } from "@/lib/product-media";
import { getProductFaqs } from "@/lib/product-faqs";
import { buildMetaDescription } from "@/lib/meta-description";
import { stripHtmlAndDecodeEntities } from "@/lib/seo";
import { getFixedT } from "@/lib/i18n-helpers";
import { redirectToCanonicalSlug } from "@/lib/redirect-canonical";
import { getProductBySlugServer, getProductReviewsServer } from "@/lib/api/server/product";
import type { Language } from "@/types/models/common";
import type { LocalReview } from "./types";

const getProductCached = getProductBySlugServer;


// Page-scoped components
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductDescription from "./_components/ProductDescription";
import ProductFaq from "./_components/ProductFaq";
import ProductHero from "./_components/ProductHero";
import ProductJsonLd from "./_components/ProductJsonLd";
import ProductPageClient from "./_components/ProductPageClient";
import SimilarProducts from "./_components/SimilarProducts";
import { ogLocaleFor } from '@/lib/locale-codes';
import { localizedName } from '@/lib/localized-name';

// ─── Metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  try {
    const product = await getProductCached(slug);
    if (!product) notFound();
    const rawTitle = locale === "ar" ? product.nameAr : product.nameEn;
    // The whole name: cutting it dropped the size, so the 30ml and 100ml pages shared a title.
    const title = rawTitle?.trim() || undefined;

    const fallbackDesc = locale === "ar"
      ? `تسوقي ${title || 'هذا المنتج'} من صفصافة. أفضل منتجات العناية والجمال.`
      : `Shop ${title || 'this product'} at Safsafah. Premium beauty and skincare products.`;

    const rawDesc = locale === "ar" ? product.descriptionAr : product.descriptionEn;
    const cleanDesc = stripHtmlAndDecodeEntities(rawDesc);
    const description =
      locale === "ar"
        ? product.metaDescriptionAr?.trim() || buildMetaDescription(cleanDesc) || fallbackDesc
        : cleanDesc.slice(0, 155).trim() || fallbackDesc;
    // Already carries the brand suffix when it fits, so the layout template must not add one.
    const seoTitle = locale === "ar" ? product.seoTitleAr?.trim() : undefined;

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://safsafah.com").replace(/\/+$/, "");
    const arSlug = product.slugAr?.trim() || slug;
    const enSlug = product.slugEn?.trim() || slug;
    const canonicalSlug = locale === "ar" ? arSlug : enSlug;
    const productUrl = `${siteUrl}/${locale}/product/${canonicalSlug}`;
    const imageUrl =
      product.image?.trim() ||
      product.images?.find((u) => typeof u === "string" && u.trim().length > 0)?.trim() ||
      getProductMedia(product).find((m) => m.type === "image")?.url ||
      "";

    return {
      title: seoTitle ? { absolute: seoTitle } : title,
      description: description ?? undefined,
      alternates: {
        canonical: productUrl,
        languages: {
          'ar-EG': `${siteUrl}/ar/product/${arSlug}`,
          'en-EG': `${siteUrl}/en/product/${enSlug}`,
          'x-default': `${siteUrl}/ar/product/${arSlug}`,
        },
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-snippet": -1,
          "max-image-preview": "large",
          "max-video-preview": -1,
        },
      },
      twitter: {
        card: "summary_large_image",
        title: title ?? undefined,
        description: description ?? undefined,
        images: imageUrl ? [imageUrl] : [],
      },
      openGraph: {
        type: "website",
        title: title ?? undefined,
        description: description ?? undefined,
        siteName: getFixedT(locale, 'common')('productPage.siteName'),
        locale: ogLocaleFor(locale === "ar"),
        url: productUrl,
        images: imageUrl
          ? [
              {
                url: imageUrl,
                width: 1024,
                height: 1024,
                alt: title ?? "Product Image",
              },
            ]
          : [],
        ...(product.updatedAt ? { modifiedTime: product.updatedAt } : {}),
      },
    };
  } catch (err) {
    if (err instanceof ApiException && (err.statusCode === 404 || err.statusCode === 422)) {
      notFound();
    }
    throw err;
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const lang = (locale === "en" ? "en" : "ar") as Language;
  const t = getFixedT(lang, 'common');

  let product;
  try {
    product = await getProductCached(slug);
  } catch (err) {
    if (err instanceof ApiException && (err.statusCode === 404 || err.statusCode === 422)) {
      notFound();
    }
    throw err;
  }

  if (!product) {
    notFound();
  }

  const canonicalSlug =
    lang === "ar" ? (product.slugAr?.trim() || slug) : (product.slugEn?.trim() || slug);

  // Old, numeric-id or other-language slugs answer with a single permanent redirect.
  redirectToCanonicalSlug({ locale, section: "product", requestedSlug: slug, canonicalSlug: canonicalSlug });

  const [reviews, categoriesTree, settings] = await Promise.all([
    getProductReviewsServer(product.id)
      .then((res) => {
        const raw = res as unknown as LocalReview[] | { data: LocalReview[] };
        return Array.isArray(raw) ? raw : (raw.data ?? []);
      })
      .catch((): LocalReview[] => []),
    getCategoriesTreeServer(),
    getSettingsServer(),
  ]);

  const productName = lang === "ar" ? product.nameAr : product.nameEn;
  const categoryTrail = resolveProductCategoryTrail(product, categoriesTree);
  const breadcrumbItems = [
    { label: t('productPage.home'), href: `/${locale}` },
    ...categoryTrail.map((cat) => ({
      label: localizedName(cat, lang),
      href: cat.slug
        ? `/${locale}/category/${cat.slug}`
        : `/${locale}/catalog?categoryIds=${cat.id}`,
    })),
    { label: productName ?? "" },
  ];

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      {/* Structured data for Google rich results (price, stock, rating) */}
      <ProductJsonLd
        product={product}
        locale={locale}
        slug={canonicalSlug}
        reviews={reviews}
        categoryTrail={categoryTrail}
      />

      <Breadcrumbs
        items={breadcrumbItems}
        locale={locale}
        ariaLabel={t('productPage.breadcrumbLabel')}
      />

      {/* Server-rendered hero — h1, price, badges in initial HTML for SEO */}
      <ProductHero product={product} brand={BRAND} lang={lang} reviews={reviews} settings={settings} />

      <ProductDescription
        descriptionAr={product.descriptionAr}
        descriptionEn={product.descriptionEn}
        lang={lang}
      />

      <ProductFaq faqs={getProductFaqs(product, lang)} lang={lang} />

      {/* Client chrome — analytics, reviews toggle, sticky bar, modals */}
      <ProductPageClient product={product} reviews={reviews} brand={BRAND} lang={lang} />

      {/* Similar products come from their own request; stream them in so the page isn't held up. */}
      <Suspense fallback={null}>
        <SimilarProducts productId={product.id} brand={BRAND} lang={lang} />
      </Suspense>
    </main>
  );
}
