"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { services } from "@/content/site";
import { Globe } from "../Globe";
import { OrbitWindow } from "./OrbitWindow";

// The orbits are ellipses seen at an angle, measured as a share of the stage's width (see .orbit-stage in orbits.css).
const radius = [0.28, 0.33, 0.378, 0.425, 0.47];
const FLATTEN = 0.5;
const TILT = -14; // degrees

// Where each planet rests while each service is in view, in degrees round its orbit: 0 is right, 90 in front, 180 left and
// 270 behind. Placed by hand, so that at rest nothing stands in front of the window or behind it, in the text or in
// another planet's way. The numbers of a row only go up: every planet always travels the same way round.
const rest = [
  [14, 150, 186, 212, 330],
  [-52, 8, 146, 180, 206],
  [-118, -56, 26, 140, 176],
  [-150, -122, -58, 30, 132],
  [-228, -140, -118, -62, 52],
];

const rad = (deg: number) => (deg * Math.PI) / 180;
const px = (v: number) => (v * 100).toFixed(3); // as cqw, rounded so the server and the browser write the same thing

// A planet's place on the stage for a given turn of the system (0 to 4, one per service), tilt included.
function place(i: number, turn: number) {
  const from = Math.min(services.length - 2, Math.max(0, Math.floor(turn)));
  const a = rad(rest[i][from] + (rest[i][from + 1] - rest[i][from]) * (turn - from));
  const x = radius[i] * Math.cos(a);
  const y = radius[i] * FLATTEN * Math.sin(a);
  const t = rad(TILT);
  return { x: x * Math.cos(t) - y * Math.sin(t), y: x * Math.sin(t) + y * Math.cos(t), front: Math.sin(a) };
}

// An orbit, in thousandths of the stage, as a row of short arcs with the place each one is at from left to right. (A whole
// ellipse makes every bit of the screen inside it draw again when someone zooms in, even where there's nothing to see: that
// was a fifth of the work here.)
function arcs(r: number, count: number) {
  const [rx, ry] = [Math.round(r * 1000), Math.round(r * 1000 * FLATTEN)];
  const x = (k: number) => rx * Math.cos((k / count) * 2 * Math.PI);
  const at = (k: number) => `${x(k).toFixed(1)} ${(ry * Math.sin((k / count) * 2 * Math.PI)).toFixed(1)}`;
  return Array.from({ length: count }, (_, k) => ({ d: `M${at(k)}A${rx} ${ry} 0 0 1 ${at(k + 1)}`, x: x(k + 0.5) }));
}

// Fainter to the left, so that the lines are gone before they reach the text.
const faint = (x: number) => (x < -380 ? (x + 480) / 1000 : Math.min(0.3, 0.1 + (x + 380) / 2200)).toFixed(2);

// One service's planet. It grows as it comes to the front and its service takes over, and shrinks away behind the
// window. Only transforms move, on small elements, and nothing runs while the system is at rest.
function OrbitPlanet({ i, active, turn, onPick }: { i: number; active: boolean; turn: MotionValue<number>; onPick: () => void }) {
  const at = useTransform(turn, (t) => {
    const p = place(i, t);
    return `translate(${px(p.x)}cqw, ${px(p.y)}cqw)`;
  });
  const size = useTransform(turn, (t) => {
    const near = Math.max(0, 1 - Math.abs(t - i));
    return `scale(${(0.3 + 0.05 * place(i, t).front + 0.68 * near * near * (3 - 2 * near)).toFixed(3)})`;
  });
  const light = useTransform(turn, (t) => {
    const p = place(i, t);
    return `rotate(${((Math.atan2(-p.y, -p.x) * 180) / Math.PI).toFixed(2)}deg)`;
  });
  const zIndex = useTransform(turn, (t) => (place(i, t).front < 0 ? 1 : 3));
  return (
    // a shortcut for the mouse; the names along the foot do the same for keyboards and screen readers
    <motion.button type="button" aria-hidden tabIndex={-1} onClick={onPick} className="orbit-planet" data-on={active || undefined} style={{ transform: at, zIndex }}>
      <motion.span className="orbit-ball" style={{ transform: size }}>
        <Globe i={i} sizes="16vw" shade={<motion.span className="orbit-shade" style={{ transform: light }} />} />
        {/* the four at rest sit back in the dusk, so one planet leads */}
        <span className="orbit-rest" />
      </motion.span>
      <span className="orbit-tag">{services[i].short}</span>
    </motion.button>
  );
}

export function OrbitStage({ active, turn, onPick }: { active: number; turn: MotionValue<number>; onPick: (i: number) => void }) {
  return (
    <div className="orbit-stage">
      <svg aria-hidden viewBox="-500 -500 1000 1000" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id="orbit-lit" gradientUnits="userSpaceOnUse" x1="-465" x2="100" y1="0" y2="0">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0" />
            <stop offset="0.12" stopColor="var(--brand)" stopOpacity="0.3" />
            <stop offset="1" stopColor="var(--brand)" />
          </linearGradient>
        </defs>
        <g transform={`rotate(${TILT})`}>
          {services.map((s, i) => (
            <g key={s.id}>
              <g className="orbit-ring">
                {arcs(radius[i], Math.round(radius[i] * 55)).map(({ d, x }) => (
                  <path key={d} d={d} strokeOpacity={faint(x)} />
                ))}
              </g>
              <g className="orbit-ring-lit" data-on={i === active || undefined}>
                {arcs(radius[i], 8).map(({ d }) => (
                  <path key={d} d={d} />
                ))}
              </g>
            </g>
          ))}
        </g>
      </svg>
      {services.map((s, i) => (
        <OrbitPlanet key={s.id} i={i} active={i === active} turn={turn} onPick={() => onPick(i)} />
      ))}
      <OrbitWindow active={active} />
    </div>
  );
}
