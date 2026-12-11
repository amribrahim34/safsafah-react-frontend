import React, { Suspense } from 'react';
import { LandingFaq } from './LandingFaq';
import { LandingOrderSection } from './LandingOrderSection';
import { LandingSimilarProducts } from './LandingSimilarProducts';
import { LandingStickyBar } from './LandingStickyBar';
import type { LandingClosingContent, LandingLang, LandingProductBase } from '../types';

interface LandingClosingSectionsProps {
  product: LandingProductBase;
  lang: LandingLang;
  content: LandingClosingContent;
}

/** FAQ, express order form, related products and the mobile sticky bar: the same tail on every landing page. */
export function LandingClosingSections({ product, lang, content }: LandingClosingSectionsProps) {
  const { faq, order, similar, sticky } = content;

  return (
    <>
      <LandingFaq
        faqs={product.faqs}
        lang={lang}
        eyebrow={faq.eyebrow}
        title={faq.title}
        openFirst={faq.openFirst}
      />
      <LandingOrderSection
        product={product}
        lang={lang}
        unitLabel={order.unitLabel}
        subtitle={order.subtitle}
      />
      {/* Related products come from the API; stream them in instead of delaying the whole page. */}
      <Suspense fallback={null}>
        <LandingSimilarProducts
          lang={lang}
          currentProductId={product.id}
          categoryId={similar.categoryId}
          badge={similar.badge}
          title={similar.title}
          subtitle={similar.subtitle}
        />
      </Suspense>
      <LandingStickyBar
        product={product}
        lang={lang}
        shortName={sticky.shortName}
        fallbackImage={sticky.fallbackImage}
        imageFit={sticky.imageFit}
        maximumFractionDigits={sticky.maximumFractionDigits}
        alwaysVisible={sticky.alwaysVisible}
        highlightCta={sticky.highlightCta}
      />
    </>
  );
}

export default LandingClosingSections;
