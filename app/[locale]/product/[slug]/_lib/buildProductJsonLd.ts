import { buildOfferShippingDetails } from "@/lib/seo";
import { getProductMedia } from "@/lib/product-media";
import { parseProductVideoUrl } from "@/lib/product-video";
import type { Product, ProductMedia } from "@/types/models/product";
import type { LocalReview } from "../types";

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
  const clean = raw
    ? raw.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim().slice(0, 155).trim()
    : "";
  return clean || fallback || undefined;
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
}: BuildProductJsonLdOptions): Record<string, unknown> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://safsafah.com").replace(/\/+$/, "");
  const productUrl = `${siteUrl}/${locale}/product/${slug}`;

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const description = locale === "ar" ? product.descriptionAr : product.descriptionEn;
  const primaryCategory = product.categories?.[0] ?? product.category;
  const categoryName =
    locale === "ar" ? primaryCategory?.nameAr : primaryCategory?.nameEn;

  // ─── Reviews + rating ────────────────────────────────────────────────────
  // Google requires a POSITIVE ratingValue/reviewCount for AggregateRating —
  // emitting 0 turns a valid item into an error. So we resolve the real
  // counts and only attach the rating block when at least one rating exists.
  const ratedReviews = reviews.filter((r) => typeof r.rating === "number" && r.rating > 0);

  const ratingCount = product.ratingCount ?? ratedReviews.length;
  const averageRating =
    product.averageRating ??
    (ratedReviews.length
      ? ratedReviews.reduce((sum, r) => sum + r.rating, 0) / ratedReviews.length
      : 0);
  const hasRating = ratingCount > 0 && averageRating > 0;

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
      name: r.userName?.trim() || (locale === "ar" ? "عميل" : "Customer"),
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

  const categoryUrl = primaryCategory
    ? primaryCategory.slug
      ? `${siteUrl}/${locale}/category/${primaryCategory.slug}`
      : `${siteUrl}/${locale}/catalog?categoryIds=${primaryCategory.id}`
    : undefined;

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: locale === "ar" ? "الرئيسية" : "Home",
        item: `${siteUrl}/${locale}`,
      },
      ...(primaryCategory
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: categoryName,
              item: categoryUrl,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: primaryCategory ? 3 : 2,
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
        description: description ?? undefined,
        image: images,
        sku: product.sku ?? undefined,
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
            name: locale === "ar" ? "صفصافة" : "Safsafah",
            url: siteUrl,
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "EG",
            returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 14,
            returnMethod: "https://schema.org/ReturnByMail",
            returnFees: "https://schema.org/FreeReturn",
          },
          // Reference the organization-level Egypt-only ShippingService via @id
          // (50 EGP under 2,000 EGP, free 2,000+ EGP, 0–1 day handling, 1–5 day transit).
          shippingDetails: buildOfferShippingDetails(),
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
    ],
  };
}
