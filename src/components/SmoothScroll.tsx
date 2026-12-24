"use client";

import { ReactLenis } from "lenis/react";
import { useEffect, type ReactNode } from "react";
import { watchZoom } from "@/lib/zoom";

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(watchZoom, []);
  return (
    <ReactLenis root options={{ lerp: 0.09, anchors: { offset: -40 }, stopInertiaOnNavigate: true }}>
      {children}
    </ReactLenis>
  );
}
