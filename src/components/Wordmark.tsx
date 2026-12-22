"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";

// The "leiluna" wordmark, redrawn over /brand/wordmark.png with straight stems and true circles, so it's clean at any
// size. In the text colour; the dot of its i is a small pink moon: as the wordmark comes into view it rises from behind
// the letters and stays there.
export function Wordmark({ className, title = "Leiluna Studio" }: { className?: string; title?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return (
    <svg ref={ref} viewBox="0 0 563 146" role="img" aria-label={title} className={className}>
      <motion.circle
        cx="176.65"
        cy="18.7"
        r="12.1"
        fill="var(--brand)"
        className="motion-reduce:transform-none!"
        initial={{ y: 140 }}
        animate={seen ? { y: 0 } : undefined}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* l, i, l, u, n, a: one stroke width throughout */}
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="19.3"
        d="M12.35 3V112.5A20.35 20.35 0 0 0 32.7 132.85H43 M176.65 45.5V142.5 M217.95 3V112.5A20.35 20.35 0 0 0 238.3 132.85H248.6 M261.75 45.5V98A35.35 35.35 0 0 0 332.45 98V45.5 M367.35 45.5V142.5M367.35 87.95A34.4 34.4 0 0 1 436.15 87.95V142.5 M549.65 45.5V142.5M467.15 93.9A40.35 40.35 0 1 0 547.85 93.9A40.35 40.35 0 1 0 467.15 93.9"
      />
      {/* e, whose bar is a touch thinner and whose tail is cut level */}
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M149.2 103H70.7A30.7 30.7 0 0 0 124.35 112.6L145.55 114.5A50 50 0 1 1 149.2 103ZM70.7 84.8A30.7 30.7 0 0 1 129.3 84.8Z"
      />
    </svg>
  );
}
