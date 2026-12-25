'use client';

import { useEffect, useState } from 'react';

/** Wrapper section of the express order form. The hero buttons and sticky bars scroll to it. */
export const LANDING_ORDER_SECTION_ID = 'express-order-section';
/** The <form> itself, so a button outside it (the sticky bar) can submit it via `form=`. */
export const LANDING_ORDER_FORM_ID = 'landing-express-order-form';

/** Brings the express order form into view. */
export function scrollToOrderSection(): void {
  document.getElementById(LANDING_ORDER_SECTION_ID)?.scrollIntoView({ behavior: 'smooth' });
}

/**
 * True while the express order section is on screen.
 *
 * The bottom 30% of the viewport is ignored, so this only flips once the form is properly in
 * view (and not as soon as its top edge peeks in while scrolling past).
 */
export function useOrderSectionInView(): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const section = document.getElementById(LANDING_ORDER_SECTION_ID);
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '0px 0px -30% 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return inView;
}
