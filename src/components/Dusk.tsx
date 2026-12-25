// Where the page ends and the night returns for the finale: the mirror of the horizon under the hero. There the page
// rises into the dark like the top of a moon; here its lower limb curves away and the night of the contact section
// shows beneath it, with a soft pink rim along the edge. Pure SVG, nothing moves.
// `tuck` is for the homepage, where it follows the Questions: it takes that section's paper colour (.over-day) and is
// pulled up into its empty foot, so the paper itself seems to end in the curve. Leave it off where it follows the
// plain page and the content above runs right to its edge.
export function Dusk({ tuck = false }: { tuck?: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none relative z-10 ${tuck ? "over-day -mt-(--seam)" : "mt-8"}`}>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-[clamp(3.5rem,8vw,7.5rem)] w-full overflow-visible">
        <defs>
          <linearGradient id="dusk-rim" x1="0" x2="1">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--brand-2)" />
            <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* the night of the contact section (its colour in both themes). Everything runs past the sides of the picture, so
            no paper shows along the edge of the screen, and past its foot and its top, so on screens with fractional pixels
            no line of the wrong colour shows where the sections meet. */}
        <rect x="-20" width="1480" height="124" fill="#050506" />
        {/* the page, ending in a curve */}
        <path d="M-20 -3 H1460 V0 Q720 236 -20 0 Z" className="horizon-moon" />
        <path d="M-20 0 Q720 236 1460 0" fill="none" stroke="url(#dusk-rim)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
