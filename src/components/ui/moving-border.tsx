"use client";

import { motion, useAnimationFrame, useInView, useMotionTemplate, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useStill } from "@/lib/still";
import { cn } from "@/lib/utils";

// Only the outer `--rim` of the box shows through: everything inside it is masked away.
const rimOnly: CSSProperties = {
  padding: "var(--rim)",
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
};

// A light that travels around the edge of its parent, like a moon on its orbit: put it inside any `relative`
// element (it takes that element's size and corner radius) and it lights the rim as it passes. The site uses it
// on the "Orbit Check" buttons, so that action looks the same wherever it appears.
// From Aceternity UI (`npx shadcn add @aceternity/moving-border`), adapted for this site: it's a layer to drop
// into the site's own buttons rather than a button of its own, it follows the real corner radius (a pill stays
// a pill), the light is the brand pink, and it's gone while off-screen or with motion paused or reduced.
export function MovingBorder({ children, duration = 7000, width = 1, className }: {
  /** The light itself; defaults to a soft pink glow. */
  children?: ReactNode;
  /** Time for one lap, in ms. */
  duration?: number;
  /** Thickness of the lit rim, in px. */
  width?: number;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const [shape, setShape] = useState({ w: 0, h: 0, r: 0 });
  const inView = useInView(box);
  const still = useStill();

  // The track is the box's own outline: follow its size and its corner radius as they change.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      setShape((s) => (s.w === w && s.h === h && s.r === r ? s : { w, h, r }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <span
      ref={box}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 block overflow-hidden rounded-[inherit] motion-reduce:hidden", className)}
      style={{ ...rimOnly, "--rim": `${width}px` } as CSSProperties}
    >
      {inView && !still && shape.w > 0 && (
        <Light shape={shape} duration={duration}>
          {children ?? <span className="block size-24 bg-[radial-gradient(closest-side,var(--brand-2)_0%,var(--brand)_35%,transparent_100%)]" />}
        </Light>
      )}
    </span>
  );
}

// The light and its lap. It's only here while it can be seen, so a button off screen costs nothing.
function Light({ shape, duration, children }: { shape: { w: number; h: number; r: number }; duration: number; children: ReactNode }) {
  const path = useRef<SVGRectElement>(null);
  const progress = useMotionValue(0);
  useAnimationFrame((time) => progress.set((time % duration) / duration));
  const at = (v: number) => {
    const length = path.current?.getTotalLength();
    return length ? path.current!.getPointAtLength(v * length) : { x: 0, y: 0 };
  };
  const x = useTransform(progress, (v) => at(v).x);
  const y = useTransform(progress, (v) => at(v).y);
  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;
  return (
    <>
      <svg className="absolute inset-0 size-full" width="100%" height="100%">
        <rect ref={path} fill="none" width={shape.w} height={shape.h} rx={shape.r} ry={shape.r} />
      </svg>
      <motion.span className="absolute left-0 top-0 block" style={{ transform }}>
        {children}
      </motion.span>
    </>
  );
}
