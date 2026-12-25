"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { gestures, runGlides } from "@/lib/glide";
import { watchSteps } from "@/lib/steps";
import { usePaused, useStill } from "@/lib/still";
import { watchZoom } from "@/lib/zoom";

// Wraps the whole site: the smooth scroll, and one answer for every Motion component to "does this visitor want things to
// move?" (with motion paused or reduced, slides and springs land at once; only fades are left).
// (Lenis can glide to "#section" links by itself, but it would override lib/anchor.ts, which every such link uses. It
// follows the device's reduced motion on its own, but doesn't know the site's switch.)
export function SmoothScroll({ children }: { children: ReactNode }) {
  const paused = usePaused();
  const still = useStill();
  useEffect(watchZoom, []);
  useEffect(watchSteps, []);
  const lenis = useLenis();
  useEffect(() => (lenis ? runGlides(lenis) : undefined), [lenis]);
  return (
    <ReactLenis root options={{ autoRaf: false, eventsTarget: gestures, lerp: 0.09, stopInertiaOnNavigate: true, smoothWheel: !paused }}>
      <MotionConfig reducedMotion={still ? "always" : "never"}>{children}</MotionConfig>
    </ReactLenis>
  );
}
