"use client";

import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useLenis } from "lenis/react";
import { useRef, useState } from "react";
import { services } from "@/content/site";
import { Eyebrow } from "./Eyebrow";
import { Globe } from "./Globe";
import { Mark } from "./Mark";

// The orbits are ellipses seen at an angle, measured as a share of the stage's width (see .orbit-stage in story.css).
const radius = (i: number) => 0.185 + i * 0.067;
const FLATTEN = 0.5;
const TILT = -14; // degrees
const STEP = 72; // how far everything turns from one service to the next
// Where each planet comes to rest while its service is in view: at the front right, clear of the text, and set so the
// next planet waiting its turn behind it is never hidden.
const dock = [20, 8, 18, 25, 58];

const rad = (deg: number) => (deg * Math.PI) / 180;
const px = (v: number) => (v * 100).toFixed(3); // as cqw, rounded so the server and the browser write the same thing

// A planet's place on the stage for a given turn of the system, tilt included.
function place(i: number, turn: number) {
  const a = rad(dock[i] + (turn - i) * STEP);
  const x = radius(i) * Math.cos(a);
  const y = radius(i) * FLATTEN * Math.sin(a);
  const t = rad(TILT);
  return { x: x * Math.cos(t) - y * Math.sin(t), y: x * Math.sin(t) + y * Math.cos(t), front: Math.sin(a) };
}

// One service's planet. It grows as it comes to the front and its service takes over, and shrinks away behind the
// light. Only transforms move, on small elements, and nothing runs while the system is at rest.
function OrbitPlanet({ i, active, turn, onPick }: { i: number; active: boolean; turn: MotionValue<number>; onPick: () => void }) {
  const near = (t: number) => Math.max(0, 1 - Math.abs(t - i));
  const size = (t: number) => {
    const n = near(t);
    return 0.3 + 0.07 * place(i, t).front + 0.66 * n * n * (3 - 2 * n);
  };
  const at = (t: number) => {
    const p = place(i, t);
    return `translate(${px(p.x)}cqw, ${px(p.y)}cqw)`;
  };
  const transform = useTransform(turn, (t) => `${at(t)} scale(${size(t).toFixed(3)})`);
  // the name sits just under its planet, whatever size that is. Only the service in view is named, so the names never
  // pile up on the lines; with a mouse the others name themselves on hover (the five also run along the foot).
  const tag = useTransform(turn, (t) => `${at(t)} translate(-50%, calc(${px(0.0775 * size(t))}cqw + 0.7rem))`);
  const light = useTransform(turn, (t) => {
    const p = place(i, t);
    return `rotate(${((Math.atan2(-p.y, -p.x) * 180) / Math.PI).toFixed(2)}deg)`;
  });
  const zIndex = useTransform(turn, (t) => (place(i, t).front < 0 ? 1 : 3));
  return (
    <>
      {/* a shortcut for the mouse; the list under the stage does the same for keyboards and screen readers */}
      <motion.button type="button" aria-hidden tabIndex={-1} onClick={onPick} className="orbit-planet orbit-hit" data-on={active || undefined} style={{ transform, zIndex }}>
        <Globe i={i} sizes="16vw" shade={<motion.span className="orbit-shade" style={{ transform: light }} />} />
        {/* the four at rest sit back in the dusk, so one planet leads */}
        <span className="orbit-rest" />
      </motion.button>
      <motion.span className="orbit-tag" data-on={active || undefined} style={{ transform: tag, zIndex }}>
        {services[i].short}
      </motion.span>
    </>
  );
}

function OrbitSystem({ active, turn, onPick }: { active: number; turn: MotionValue<number>; onPick: (i: number) => void }) {
  return (
    <div className="orbit-stage" aria-hidden>
      <div className="orbit-core" />
      <svg viewBox="-500 -500 1000 1000" className="absolute inset-0 size-full overflow-visible">
        <defs>
          {/* the lines fade out towards the text */}
          <linearGradient id="orbit-line" gradientUnits="userSpaceOnUse" x1="-430" x2="60" y1="0" y2="0">
            <stop offset="0" stopColor="var(--paper)" stopOpacity="0.05" />
            <stop offset="1" stopColor="var(--paper)" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="orbit-lit" gradientUnits="userSpaceOnUse" x1="-430" x2="100" y1="0" y2="0">
            <stop offset="0" stopColor="var(--brand)" stopOpacity="0.2" />
            <stop offset="1" stopColor="var(--brand)" />
          </linearGradient>
        </defs>
        <g transform={`rotate(${TILT})`}>
          {services.map((s, i) => (
            <g key={s.id}>
              <ellipse className="orbit-ring" rx={radius(i) * 1000} ry={radius(i) * 1000 * FLATTEN} />
              <ellipse className="orbit-ring-lit" data-on={i === active || undefined} rx={radius(i) * 1000} ry={radius(i) * 1000 * FLATTEN} />
            </g>
          ))}
        </g>
      </svg>
      <Mark width={184} height={192} className="absolute left-1/2 top-1/2 z-[2] h-auto w-[13%] -translate-x-1/2 -translate-y-1/2" />
      {services.map((s, i) => (
        <OrbitPlanet key={s.id} i={i} active={i === active} turn={turn} onPick={() => onPick(i)} />
      ))}
    </div>
  );
}

// Phones and tablets: each service opens and closes on its own, so opening one never folds another away above it and
// throws the tapped row off the screen. The closed ones keep their text in the page (folded away), for search engines.
function MobileServices() {
  const [open, setOpen] = useState<string[]>([services[0].id]);
  return (
    <ol className="-mx-2 grid gap-2 sm:mx-0">
      {services.map((s, i) => {
        const isOpen = open.includes(s.id);
        return (
          <li key={s.id} className="orbit-row" data-open={isOpen || undefined}>
            <svg viewBox="-368 -368 736 736" aria-hidden className="orbit-row-lines">
              {[62, 104, 152].map((r, k) => (
                <circle key={r} r={r} fill="none" stroke="var(--brand)" strokeOpacity={0.45 - k * 0.14} />
              ))}
            </svg>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`service-${s.id}`}
                onClick={() => setOpen((ids) => (isOpen ? ids.filter((id) => id !== s.id) : [...ids, s.id]))}
                className="relative flex w-full items-center gap-5 px-4 py-5 text-left sm:gap-7 sm:px-6"
              >
                <span aria-hidden className="orbit-row-globe">
                  {/* (the ringed one a little smaller, so its ring stays clear of the name) */}
                  <span className={`absolute inset-0 ${i === 2 ? "scale-[0.8]" : ""}`}>
                    <Globe i={i} sizes="5rem" shade={<span className="orbit-shade rotate-[-35deg]" />} />
                  </span>
                </span>
                <span className="flex-1 font-display text-[1.7rem] font-semibold leading-none tracking-[-0.035em] sm:text-4xl sm:leading-none">{s.title}</span>
                {/* a plus that loses its upright when open */}
                <svg viewBox="0 0 20 20" aria-hidden className={`size-5 shrink-0 transition-[rotate,color] duration-300 ease-[var(--ease-out)] ${isOpen ? "rotate-180 text-accent" : "text-paper/70"}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M3 10h14" />
                  <path d="M10 3v14" className={`transition-opacity duration-200 ${isOpen ? "opacity-0" : ""}`} />
                </svg>
              </button>
            </h3>
            <div id={`service-${s.id}`} className="orbit-fold" data-open={isOpen || undefined}>
              <div className="relative min-h-0 overflow-hidden px-5 sm:px-7">
                <p className="pt-3 text-lg leading-relaxed text-paper/85">{s.blurb}</p>
                <ul className="mt-4 pb-4 sm:grid sm:grid-cols-2 sm:gap-x-8">
                  {s.items.map((it) => (
                    <li key={it} className="border-t border-line py-3 text-base leading-snug text-paper/85">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// The system rests on each service for a while, then turns to the next: 0 to 0.3 and 0.7 to 1 of the way are still.
const dwell = (pos: number) => {
  const p = Math.min(services.length - 1, Math.max(0, pos));
  const f = Math.min(1, Math.max(0, (p - Math.floor(p) - 0.3) / 0.4));
  return Math.floor(p) + f * f * (3 - 2 * f);
};

export function Orbits() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // How far the system has turned, in services. With a mouse it follows the scroll; on touch screens, where scrolling
  // runs ahead of the page's scripts, it turns once per service instead, so it never stutters behind the finger.
  const wanted = useMotionValue(0);
  const turn = useSpring(wanted, { stiffness: 70, damping: 19 });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(services.length - 1, Math.floor(p * services.length));
    setActive(next);
    if (reduce) turn.jump(next);
    else wanted.set(window.matchMedia("(pointer: coarse)").matches ? next : dwell(p * services.length - 0.5));
  });

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const to = top + ((el.offsetHeight - window.innerHeight) * (i + 0.5)) / services.length;
    if (lenis) lenis.scrollTo(to, { duration: 1.2 });
    else window.scrollTo({ top: to });
  };

  return (
    <section id="services" className="relative">
      {/* Desktop: pinned orbital system */}
      {/* One screen for the pinned view itself, then 28% of a screen of scrolling per service: long enough to read
          each one on the way past, short enough that five of them don't hold the page for three screens. */}
      <div ref={ref} className="orbit-pin hidden lg:block" style={{ height: `${100 + services.length * 28}vh` }}>
        <div className="sticky top-0 flex h-svh flex-col overflow-hidden px-10 pb-8 pt-28 short:pb-4 short:pt-20">
          <OrbitSystem active={active} turn={turn} onPick={jump} />
          {/* the head and the foot share the content's width, so the eyebrow lines up with every other section's */}
          <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl shrink-0">
            <Eyebrow id="services" as="h2" />
          </div>

          <div className="pointer-events-none relative z-10 mx-auto grid min-h-0 w-full max-w-7xl flex-1 content-center">
            {services.map((s, i) => (
              <div key={s.id} className="orbit-detail" data-on={i === active || undefined}>
                <h3 className="orbit-title title-inner">{s.title}</h3>
                <p className="mt-6 max-w-[min(33rem,41vw)] text-xl leading-relaxed text-paper/80 max-xl:mt-4 max-xl:text-lg short:mt-4 short:text-[1.0625rem] short:leading-normal">{s.blurb}</p>
                <ul className="mt-8 grid max-w-[min(33rem,41vw)] grid-cols-2 gap-x-7 max-xl:mt-5 max-xl:gap-x-5 short:mt-4">
                  {s.items.map((it) => (
                    <li key={it} className="border-t border-line py-2.5 text-[1.0625rem] leading-snug text-paper/90 max-xl:py-2 max-xl:text-[0.9375rem] short:py-[0.4rem] short:text-[0.9375rem]">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* where you are among the five, and a way to go straight to one (clear of the scroll moon in the corner) */}
          <div className="relative z-10 mx-auto w-full max-w-7xl shrink-0 pr-16 2xl:pr-0">
            <div className="relative h-0.5 overflow-hidden rounded-full bg-paper/15">
              <motion.div className="absolute inset-0 origin-left bg-brand" style={{ scaleX: scrollYProgress }} />
            </div>
            <div className="grid grid-cols-5 gap-4">
              {services.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-current={i === active || undefined}
                  onClick={() => jump(i)}
                  className={`min-h-11 pt-1 text-left text-base transition-colors duration-200 ${i === active ? "font-medium text-paper" : "text-muted hover:text-paper"}`}
                >
                  {s.short}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: stacked */}
      <div className="section lg:hidden">
        <Eyebrow id="services" as="h2" className="mb-6" />
        <MobileServices />
      </div>
    </section>
  );
}
