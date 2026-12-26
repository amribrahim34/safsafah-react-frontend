/** Gentle snow over the gift boxes at Christmas. Decoration only: it takes no clicks and no motion if asked. */
export default function Snowfall() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: 36 }, (_, i) => {
        const size = 4 + (i % 4) * 2;
        return (
          <span
            key={i}
            className="snowflake absolute top-0 rounded-full"
            style={{
              // Fixed spreads rather than random numbers, so server and browser draw the same snow.
              left: `${(i * 61) % 100}%`,
              width: size,
              height: size,
              opacity: 0.45 + (i % 3) * 0.2,
              animationDuration: `${9 + (i % 7) * 1.6}s`,
              animationDelay: `-${(i * 29) % 17}s`,
            }}
          />
        );
      })}
    </div>
  );
}
