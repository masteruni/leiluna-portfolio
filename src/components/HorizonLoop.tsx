// Where the night of the hero meets the page: the page rises into the dark in a shallow curve, like the edge of a moon
// with the light just breaking over it, so the two never meet in a hard line (in light mode the page below is pale).
// The brightest pink on the first screen, and all of it still: soft gradients and a few strokes, no blur.
const LIMB = "M -40 100 Q 720 -10 1480 100";
// The glow along the edge: many thin veils, each a little narrower, so it fades without steps.
const VEILS = Array.from({ length: 16 }, (_, i) => 3 + (i * i) / 5);

export function HorizonLoop() {
  return (
    // overlaps the bottom of the hero, so the two read as one sky
    <div aria-hidden className="hero-horizon pointer-events-none relative z-10 select-none">
      <div className="hero-dawn absolute inset-x-0" />
      <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="relative block size-full overflow-visible">
        <defs>
          <linearGradient id="hero-rim" x1="0" x2="1">
            <stop offset="0.04" stopColor="var(--brand)" stopOpacity="0" />
            <stop offset="0.3" stopColor="var(--brand)" stopOpacity="0.7" />
            <stop offset="0.5" stopColor="var(--brand-2)" />
            <stop offset="0.7" stopColor="var(--brand)" stopOpacity="0.7" />
            <stop offset="0.96" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* the light spilling over the edge, under the page's own curve so it only shows on the sky side */}
        {VEILS.map((width) => (
          <path key={width} d={LIMB} fill="none" stroke="url(#hero-rim)" strokeWidth={width} strokeOpacity={0.04} vectorEffect="non-scaling-stroke" />
        ))}
        {/* the page rising as a moon */}
        <path d={`${LIMB} V 102 H -40 Z`} className="horizon-moon" />
        <path d={LIMB} fill="none" stroke="url(#hero-rim)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
