"use client";

import { motion, useInView } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";

// Each line rises out of a mask — the classic editorial headline reveal.
// `inView` plays it when the block scrolls into view; otherwise `play` controls it. `css` runs it in CSS instead
// (`line-in` in globals.css), for headlines above the fold that must show before JavaScript has loaded.
export function LineReveal({
  lines,
  play = true,
  delay = 0,
  stagger = 0.09,
  className,
  lineClassName = "",
  inView = false,
  css = false,
}: {
  lines: ReactNode[];
  play?: boolean;
  delay?: number;
  stagger?: number;
  className?: string;
  lineClassName?: string;
  inView?: boolean;
  css?: boolean;
}) {
  // Observe the wrapper: the lines themselves start clipped by their masks, so they never "intersect".
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const shown = inView ? seen : play;

  return (
    <span ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className={`block overflow-hidden pb-[0.08em] ${lineClassName}`}>
          {css ? (
            <span className="line-in block origin-top-left" style={{ "--d": `${delay + i * stagger}s` } as CSSProperties}>
              {line}
            </span>
          ) : (
          // With reduced motion the line is simply there: the start position is switched off in CSS rather than
          // left out of the markup, so the server's HTML and the browser's always match.
          <motion.span
            data-reveal
            className="block origin-top-left motion-reduce:transform-none!"
            initial={{ y: "110%", rotate: 4 }}
            animate={shown ? { y: "0%", rotate: 0 } : undefined}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: delay + i * stagger }}
          >
            {line}
          </motion.span>
          )}
        </span>
      ))}
    </span>
  );
}
