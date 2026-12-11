'use client';

import { useEffect, useState } from 'react';

/** True once the page has been scrolled further than `offset` pixels. */
export function useScrolledPast(offset: number): boolean {
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolledPast(window.scrollY > offset);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset]);

  return scrolledPast;
}
