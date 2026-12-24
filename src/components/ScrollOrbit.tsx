"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useLenis } from "lenis/react";
import { useOver } from "@/lib/useOver";

// A tiny moon travels once around its orbit as you scroll the page. Click it to return to the top. Only on screens with
// room for it beside the page: on narrower ones it sat on top of the sections' own buttons (the footer has the same link).
export function ScrollOrbit() {
  const lenis = useLenis();
  const { scrollYProgress } = useScroll();
  const angle = useTransform(scrollYProgress, [0, 1], [-90, 270]);
  const cx = useTransform(angle, (a) => 28 + 21 * Math.cos((a * Math.PI) / 180));
  const cy = useTransform(angle, (a) => 28 + 21 * Math.sin((a * Math.PI) / 180));
  const opacity = useTransform(scrollYProgress, [0, 0.06], [0, 1]);
  const visibility = useTransform(scrollYProgress, (p) => (p > 0 ? "visible" : "hidden")); // (no Tab stop while it can't be seen)
  const dash = useTransform(scrollYProgress, (p) => 2 * Math.PI * 21 * (1 - p));
  // It takes on the colours of a night or day section while over one (its centre sits 52px above the bottom).
  const over = useOver(() => window.innerHeight - 52);

  return (
    <motion.button
      type="button"
      style={{ opacity, visibility }}
      onClick={() => (lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
      aria-label="Back to top"
      className={`${over} group fixed bottom-6 right-6 z-[60] hidden size-14 rounded-full bg-ink/85 text-paper transition-transform duration-300 ease-[var(--ease-out)] hover:scale-105 active:scale-[0.97] min-[90rem]:block`}
    >
      <svg viewBox="0 0 56 56" className="size-full overflow-visible" aria-hidden>
        <circle cx="28" cy="28" r="21" fill="none" stroke="var(--line)" />
        {/* the pink arc is the distance travelled so far */}
        <motion.circle
          cx="28"
          cy="28"
          r="21"
          fill="none"
          stroke="var(--brand)"
          strokeWidth="1.5"
          strokeDasharray={2 * Math.PI * 21}
          strokeDashoffset={dash}
          transform="rotate(-90 28 28)"
        />
        <path
          d="M28 34V22.5M23 27l5-5 5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-0.5"
        />
        <motion.circle cx={cx} cy={cy} r="3.2" fill="var(--paper)" />
      </svg>
    </motion.button>
  );
}
