"use client";

import { ReactLenis } from "lenis/react";
import { useEffect, type ReactNode } from "react";
import { watchZoom } from "@/lib/zoom";

// (Lenis can glide to "#section" links by itself, but it would override lib/anchor.ts, which every such link uses.)
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(watchZoom, []);
  return (
    <ReactLenis root options={{ lerp: 0.09, stopInertiaOnNavigate: true }}>
      {children}
    </ReactLenis>
  );
}
