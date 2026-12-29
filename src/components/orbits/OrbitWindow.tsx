import { Mark } from "../Mark";

// The light at the centre of the system: the studio's own mark on a dusk-pink moon, the same for all five services, with
// half a crescent of shade on the side away from the light. (No work in here, by the owners' choice: only the logo.)
export function OrbitWindow() {
  return (
    <div aria-hidden className="orbit-window">
      <div className="orbit-glass night">
        <Mark width={184} height={192} className="h-auto w-[46%]" />
      </div>
      <WindowLight />
    </div>
  );
}

// The glow round the moon, its night side and its pale rim, in hundredths of its width. The first two are cut to the shapes
// that show, a ring and a crescent, so there's half as much to draw again when someone zooms in.
function WindowLight() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="orbit-light over-night">
      <defs>
        <radialGradient id="orbit-glow" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="65">
          <stop offset="0.76" stopColor="var(--brand)" stopOpacity="0.38" />
          <stop offset="0.87" stopColor="var(--brand)" stopOpacity="0.12" />
          <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="orbit-night" gradientUnits="userSpaceOnUse" cx="60.3" cy="39.2" r="64.7">
          <stop offset="0.665" stopColor="#050506" stopOpacity="0" />
          <stop offset="0.86" stopColor="#050506" stopOpacity="0.6" />
          <stop offset="1" stopColor="#050506" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id="orbit-rim" x1="0" y1="0.7" x2="1" y2="0.3">
          <stop offset="0" stopColor="var(--paper)" stopOpacity="0.15" />
          <stop offset="1" stopColor="var(--paper)" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="57.5" fill="none" stroke="url(#orbit-glow)" strokeWidth="15" />
      <path d="M41.3 0.5A50.25 50.25 0 1 0 99.9 56.1A43.1 43.1 0 1 1 41.3 0.5Z" fill="url(#orbit-night)" />
      <circle cx="50" cy="50" r="50" fill="none" stroke="url(#orbit-rim)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
