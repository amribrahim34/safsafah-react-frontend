import type { ReactNode } from 'react';

/**
 * Pins the quiz's main buttons to the bottom of the screen on phones, where the thumb is.
 * It sits inside a `px-4` column, so `-mx-4` lets it run edge to edge. From md up it is just
 * part of the page.
 */
export default function StickyBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-8 border-t border-neutral-200 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:pb-0 md:backdrop-blur-none">
      {children}
    </div>
  );
}
