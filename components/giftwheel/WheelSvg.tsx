'use client';

import type { GiftWheelPrize } from '@/lib/api/services/gift-wheel.service';
import { SLICE_PALETTE, textColorFor } from '@/lib/gift-wheel';

const R = 100;

/** Point on the wheel's edge at `angle` degrees clockwise from the top. */
function edge(angle: number, radius = R): [number, number] {
  const rad = (angle * Math.PI) / 180;
  return [radius * Math.sin(rad), -radius * Math.cos(rad)];
}

/** Splits a long label into two lines at the space nearest its middle. */
function splitLabel(label: string): string[] {
  if (label.length <= 10 || !label.includes(' ')) return [label];
  const middle = label.length / 2;
  let best = -1;
  for (let i = 0; i < label.length; i += 1) {
    if (label[i] === ' ' && (best === -1 || Math.abs(i - middle) < Math.abs(best - middle))) best = i;
  }
  return [label.slice(0, best), label.slice(best + 1)];
}

type Props = {
  prizes: GiftWheelPrize[];
  locale: 'ar' | 'en';
  rotation: number;
  durationMs: number;
  label: string;
  onSpinEnd?: () => void;
};

/**
 * The wheel itself: slice 0 starts at the top and slices go clockwise. Only the disc rotates;
 * the pointer stays at the top, so the slice under it is the prize.
 */
export default function WheelSvg({ prizes, locale, rotation, durationMs, label, onSpinEnd }: Props) {
  const count = Math.max(prizes.length, 1);
  const segment = 360 / count;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px]" role="img" aria-label={label}>
      {/* Pointer */}
      <svg
        viewBox="0 0 24 24"
        className="absolute left-1/2 -top-1 z-10 h-8 w-8 -translate-x-1/2 drop-shadow"
        aria-hidden="true"
      >
        <path d="M12 22 L3 4 Q12 0 21 4 Z" fill="#FF4757" stroke="#fff" strokeWidth="1.5" />
      </svg>

      <div
        className="h-full w-full rounded-full shadow-[0_8px_30px_rgba(22,48,45,0.25)]"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: durationMs > 0 ? `transform ${durationMs}ms cubic-bezier(0.15, 0.85, 0.2, 1)` : 'none',
        }}
        onTransitionEnd={onSpinEnd}
      >
        <svg viewBox="-110 -110 220 220" className="h-full w-full" aria-hidden="true">
          <circle r="108" fill="#237971" />
          {prizes.map((prize, i) => {
            const start = i * segment;
            const end = start + segment;
            const [x1, y1] = edge(start);
            const [x2, y2] = edge(end);
            const fill = prize.color || SLICE_PALETTE[i % SLICE_PALETTE.length];
            const text = textColorFor(fill);
            const name = (locale === 'ar' ? prize.label_ar : prize.label_en) || prize.label;
            const lines = splitLabel(name);
            const fontSize = lines.length > 1 || name.length > 8 ? 9 : 11;
            const path =
              count === 1
                ? `M 0 ${-R} A ${R} ${R} 0 1 1 0 ${R} A ${R} ${R} 0 1 1 0 ${-R} Z`
                : `M 0 0 L ${x1} ${y1} A ${R} ${R} 0 ${segment > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
            return (
              <g key={prize.id}>
                <path d={path} fill={fill} stroke="#ffffff" strokeWidth="1.5" />
                <g transform={`rotate(${start + segment / 2})`}>
                  <text
                    x="0"
                    y={lines.length > 1 ? -68 : -64}
                    textAnchor="middle"
                    fill={text}
                    fontSize={fontSize}
                    fontWeight="700"
                    style={{ fontFamily: 'var(--font-cairo), sans-serif' }}
                  >
                    {lines.map((line, n) => (
                      <tspan key={n} x="0" dy={n === 0 ? 0 : fontSize + 2}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              </g>
            );
          })}
          {/* Rim dots */}
          {Array.from({ length: count * 2 }, (_, i) => {
            const [x, y] = edge((i * segment) / 2, 104);
            return <circle key={i} cx={x} cy={y} r="1.8" fill="#FAF7F2" />;
          })}
          <circle r="18" fill="#FFFFFF" stroke="#237971" strokeWidth="3" />
          <path
            d="M-7 -2 h14 v9 h-14 z M-8 -6 h16 v4 h-16 z M0 -6 v13 M0 -6 c-3 -6 -9 -3 -5 0 M0 -6 c3 -6 9 -3 5 0"
            fill="none"
            stroke="#237971"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
