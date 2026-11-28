import React from 'react';

interface DrAltheaAnimatedCtaRingProps {
  children: React.ReactNode;
  variant?: 'hero' | 'sticky';
  className?: string;
}

const VARIANT_CLASSES: Record<
  'hero' | 'sticky',
  {
    outerRing: string;
    borderFrame: string;
  }
> = {
  hero: {
    outerRing: '-inset-1 rounded-[18px] ring-2 ring-teal-400/70 bg-teal-400/15',
    borderFrame: 'rounded-2xl p-[3px] shadow-lg shadow-teal-700/25',
  },
  sticky: {
    outerRing: '-inset-0.5 rounded-[14px] ring-2 ring-teal-400/60',
    borderFrame: 'rounded-xl p-[2px] shadow-md shadow-teal-700/25',
  },
};

/**
 * Attention-grabbing pulsing halo ring and rotating gradient border wrapper for primary buy CTAs.
 */
export const DrAltheaAnimatedCtaRing: React.FC<DrAltheaAnimatedCtaRingProps> = ({
  children,
  variant = 'hero',
  className = '',
}) => {
  const styles = VARIANT_CLASSES[variant];

  return (
    <div className={`relative ${className}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute animate-pulse motion-reduce:animate-none ${styles.outerRing}`}
      />
      <div className={`relative overflow-hidden group ${styles.borderFrame}`}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[200%] aspect-square animate-[spin_3s_linear_infinite] motion-reduce:animate-none bg-[conic-gradient(from_0deg,#0f766e_0deg,#2dd4bf_110deg,#fde047_165deg,#ffffff_185deg,#2dd4bf_215deg,#0f766e_360deg)]"
        />
        {children}
      </div>
    </div>
  );
};

export default DrAltheaAnimatedCtaRing;
