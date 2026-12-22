import { buildOfferShippingDetails, stripHtmlAndDecodeEntities } from "@/lib/seo";
import { buildReturnPolicy } from "@/lib/return-policy";
import { getProductMedia } from "@/lib/product-media";
import { parseProductVideoUrl } from "@/lib/product-video";
import { getProductFaqs } from "@/lib/product-faqs";
import type { Product, ProductCategory, ProductMedia } from "@/types/models/product";
import type { LocalReview } from "../types";
import { getFixedT } from '@/lib/i18n-helpers';
import { localizedName } from '@/lib/localized-name';

const MAX_JSONLD_IMAGES = 10;

function toAbsoluteUrl(url: string, siteUrl: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return `${siteUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

function buildJsonLdImages(product: Product, siteUrl: string): string[] | undefined {
  const mediaItems = getProductMedia(product);
  const videoUrls = new Set(
    mediaItems
      .filter((item) => item.type === "video")
      .map((item) => toAbsoluteUrl(item.url, siteUrl))
  );

  const rawCandidates: string[] = [];
  const hasExplicitImages = Array.isArray(product.images) && product.images.length > 0;

  if (hasExplicitImages) {
    rawCandidates.push(...product.images!);
  } else {
    if (product.image) rawCandidates.push(product.image);
    rawCandidates.push(
      ...mediaItems.filter((item) => item.type === "image").map((item) => item.url)
    );
  }

  if (product.image && rawCandidates.length === 0) {
    rawCandidates.push(product.image);
  }

  const uniqueImages: string[] = [];
  const seen = new Set<string>();

  for (const candidate of rawCandidates) {
    if (typeof candidate !== "string" || !candidate.trim()) continue;
    const abs = toAbsoluteUrl(candidate, siteUrl);
    if (videoUrls.has(abs) || seen.has(abs)) continue;
    seen.add(abs);
    uniqueImages.push(abs);
    if (uniqueImages.length >= MAX_JSONLD_IMAGES) break;
  }

  return uniqueImages.length > 0 ? uniqueImages : undefined;
}

type ProductMediaWithUploadDate = ProductMedia & { uploadDate?: string | null };

function buildVideoObjects(
  product: Product,
  siteUrl: string,
  productName?: string,
  productDescription?: string
): Record<string, unknown>[] {
  const mediaItems = getProductMedia(product) as ProductMediaWithUploadDate[];
  const videos: Record<string, unknown>[] = [];

  for (const item of mediaItems) {
    if (item.type !== "video") continue;
    const thumbnail = item.thumbnail?.trim();
    const uploadDate = item.uploadDate?.trim();
    if (!thumbnail || !uploadDate || Number.isNaN(Date.parse(uploadDate))) continue;

    videos.push({
      "@type": "VideoObject",
      name: item.alt?.trim() || productName || "Product video",
      description: productDescription || item.alt?.trim() || productName || "Product video",
      thumbnailUrl: toAbsoluteUrl(thumbnail, siteUrl),
      contentUrl: toAbsoluteUrl(item.url, siteUrl),
      uploadDate,
    });
  }

  return videos;
}

function buildShortDescription(raw?: string | null, fallback?: string): string | undefined {
  const clean = stripHtmlAndDecodeEntities(raw).slice(0, 155).trim();
  return clean || fallback || undefined;
}

type GtinProperty = "gtin8" | "gtin12" | "gtin13" | "gtin14";

function resolveProductGtin(product: Product): Partial<Record<GtinProperty, string>> {
  const record = product as unknown as Record<string, unknown>;
  const rawCandidates: unknown[] = [
    product.gtin,
    product.gtin13,
    product.gtin12,
    product.gtin8,
    product.gtin14,
    product.barcode,
    record.ean,
    record.upc,
  ];

  for (const candidate of rawCandidates) {
    if (typeof candidate !== "string" && typeof candidate !== "number") continue;
    const normalized = String(candidate).trim().replace(/[\s-]+/g, "");
    if (!/^\d+$/.test(normalized) || /^0+$/.test(normalized)) continue;

    switch (normalized.length) {
      case 8:
        return { gtin8: normalized };
      case 12:
        return { gtin12: normalized };
      case 13:
        return { gtin13: normalized };
      case 14:
        return { gtin14: normalized };
      default:
        continue;
    }
  }

  return {};
}

function resolveInlineCategoryChain(
  primaryCategory?: ProductCategory | null,
  allCategories?: ProductCategory[],
): ProductCategory[] {
  const candidates =
    Array.isArray(allCategories) && allCategories.length > 0
      ? allCategories.filter(Boolean)
      : primaryCategory
        ? [primaryCategory]
        : [];
  if (candidates.length === 0) return [];

  const byId = new Map<number, ProductCategory>();
  for (const cat of candidates) {
    if (typeof cat.id === "number") byId.set(cat.id, cat);
  }

  let bestChain: ProductCategory[] = [];
  for (const category of candidates) {
    const chain: ProductCategory[] = [];
    if (Array.isArray(category.ancestors) && category.ancestors.length > 0) {
      const seen = new Set<number>();
      for (const node of [...category.ancestors, category]) {
        if (!node || typeof node.id !== "number" || seen.has(node.id)) continue;
        seen.add(node.id);
        chain.push(node);
      }
    } else {
      const seen = new Set<number>();
      let current: ProductCategory | null | undefined = category;
      while (current && typeof current.id === "number" && !seen.has(current.id)) {
        seen.add(current.id);
        chain.unshift(current);
        if (current.parent) {
          current = current.parent;
        } else {
          const parentId: number | null | undefined =
            current.parentId ?? current.parent_id;
          current = parentId != null ? byId.get(parentId) : null;
        }
      }
    }

    if (chain.length > bestChain.length) {
      bestChain = chain;
    }
  }

  return bestChain;
}

function buildProductVideoObject(
  product: Product,
  siteUrl: string,
  productName?: string,
  productDescription?: string,
  mainImageUrl?: string
): Record<string, unknown> | undefined {
  const parsed = parseProductVideoUrl(product.video_url);
  if (!parsed) return undefined;

  const embedUrl =
    parsed.kind === "youtube" ? parsed.embedUrl : toAbsoluteUrl(parsed.url, siteUrl);
  const shortDescription = buildShortDescription(productDescription, productName);
  const uploadDate = product.createdAt?.trim();
  const hasValidUploadDate = Boolean(uploadDate && !Number.isNaN(Date.parse(uploadDate)));

  return {
    "@type": "VideoObject",
    ...(productName ? { name: productName } : {}),
    ...(shortDescription ? { description: shortDescription } : {}),
    ...(mainImageUrl ? { thumbnailUrl: mainImageUrl } : {}),
    embedUrl,
    ...(parsed.kind === "direct" ? { contentUrl: toAbsoluteUrl(parsed.url, siteUrl) } : {}),
    ...(hasValidUploadDate ? { uploadDate } : {}),
  };
}

interface BuildProductJsonLdOptions {
  product: Product;
  locale: string;
  slug: string;
  /** Real reviews fetched for the product, used to emit review + rating data. */
  reviews?: LocalReview[];
  /** Full ancestor-to-leaf category path for BreadcrumbList without depth limit. */
  categoryTrail?: ProductCategory[];
}

/**
 * Builds a schema.org/Product JSON-LD object.
 * Used by both generateMetadata (head injection) and ProductJsonLd (inline script).
 */
export function buildProductJsonLd({
  product,
  locale,
  slug,
  reviews = [],
  categoryTrail,
}: BuildProductJsonLdOptions): Record<string, unknown> {
  const t = getFixedT(locale, 'productUi');
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://safsafah.com").replace(/\/+$/, "");
  const productUrl = `${siteUrl}/${locale}/product/${slug}`;

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const rawDescription = locale === "ar" ? product.descriptionAr : product.descriptionEn;
  const cleanDescription = stripHtmlAndDecodeEntities(rawDescription);
  const description = cleanDescription || undefined;

  const primaryCategory = product.categories?.[0] ?? product.category;
  const resolvedCategories =
    categoryTrail && categoryTrail.length > 0
      ? categoryTrail
      : resolveInlineCategoryChain(primaryCategory, product.categories);
  const leafCategory = resolvedCategories[resolvedCategories.length - 1] ?? primaryCategory;
  const categoryName =
    leafCategory ? localizedName(leafCategory, locale) : undefined;
  const gtinFields = resolveProductGtin(product);
  const faqs = getProductFaqs(product, locale);

  // ─── Reviews + rating ────────────────────────────────────────────────────
  // Google requires a POSITIVE ratingValue/reviewCount for AggregateRating —
  // emitting 0 turns a valid item into an error. So we resolve the real
  // counts and only attach the rating block when at least one rating exists.
  const ratedReviews = reviews.filter((r) => typeof r.rating === "number" && r.rating > 0);

  const ratingCount = Number(product.ratingCount ?? 0) || ratedReviews.length;
  const averageRating =
    Number(product.averageRating ?? 0) ||
    (ratedReviews.length
      ? ratedReviews.reduce((sum, r) => sum + r.rating, 0) / ratedReviews.length
      : 0);
  const hasRating =
    Number.isFinite(ratingCount) &&
    ratingCount > 0 &&
    Number.isFinite(averageRating) &&
    averageRating > 0;

  const reviewItems = ratedReviews.slice(0, 20).map((r) => ({
    "@type": "Review",
    reviewRating: {
      "@type": "Rating",
      ratingValue: r.rating,
      bestRating: 5,
      worstRating: 1,
    },
    author: {
      "@type": "Person",
      name: r.userName?.trim() || (t('buildProductJsonLd.customer')),
    },
    ...(r.createdAt ? { datePublished: r.createdAt } : {}),
    ...(r.comment?.trim() ? { reviewBody: r.comment.trim() } : {}),
  }));

  // Prefer image-only gallery URLs (primary first, absolute, max 10); never include videos.
  const images = buildJsonLdImages(product, siteUrl);
  const videoObjects = buildVideoObjects(product, siteUrl, name, description);
  const productVideoObject = buildProductVideoObject(
    product,
    siteUrl,
    name,
    description,
    images?.[0]
  );

  const categoryBreadcrumbItems = resolvedCategories.map((cat, idx) => {
    const catName = localizedName(cat, locale);
    const catUrl = cat.slug
      ? `${siteUrl}/${locale}/category/${cat.slug}`
      : `${siteUrl}/${locale}/catalog?categoryIds=${cat.id}`;
    return {
      "@type": "ListItem",
      position: idx + 2,
      name: catName,
      item: catUrl,
    };
  });

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t('buildProductJsonLd.home'),
        item: `${siteUrl}/${locale}`,
      },
      ...categoryBreadcrumbItems,
      {
        "@type": "ListItem",
        position: categoryBreadcrumbItems.length + 2,
        name,
        item: productUrl,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: name ?? undefined,
        description,
        image: images,
        sku: product.sku?.trim() || undefined,
        ...gtinFields,
        ...(categoryName ? { category: categoryName } : {}),
        brand: product.brand
          ? {
              "@type": "Brand",
              name:
                locale === "ar" ? product.brand.nameAr : product.brand.nameEn,
            }
          : undefined,
        offers: {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "EGP",
          price: product.finalPrice ?? product.price,
          availability:
            product.inStock !== false
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: {
            "@type": "OnlineStore",
            name: t('buildProductJsonLd.safsafah'),
            url: siteUrl,
          },
          hasMerchantReturnPolicy: buildReturnPolicy(),
          shippingDetails: buildOfferShippingDetails(product.finalPrice ?? product.price),
        },
        ...(hasRating
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: Number(averageRating.toFixed(1)),
                reviewCount: ratingCount,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
        ...(reviewItems.length ? { review: reviewItems } : {}),
        ...(videoObjects.length
          ? { subjectOf: videoObjects.length === 1 ? videoObjects[0] : videoObjects }
          : {}),
        ...(productVideoObject ? { video: productVideoObject } : {}),
      },
      breadcrumb,
      ...(faqs.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ]
        : []),
    ],
  };
}
