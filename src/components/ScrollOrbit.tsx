"use client";

import { ArrowUp } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useToTop } from "@/lib/anchor";
import { useOver } from "@/lib/useOver";

// A tiny moon travels once around its orbit as you scroll the page. Click it to return to the top. Only on screens with
// room for it beside the page: on narrower ones it stood against the sections' own buttons (the footer has the same link).
// Everything in it only turns, so it costs next to nothing while the page scrolls.
export function ScrollOrbit() {
  const toTop = useToTop();
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.06], [0, 1]);
  const visibility = useTransform(scrollYProgress, (p) => (p > 0 ? "visible" : "hidden")); // (no Tab stop while it can't be seen)
  const turn = useTransform(scrollYProgress, [0, 1], [0, 360]);
  // The pink arc is the distance travelled so far, drawn as two half rings that turn into view: the right one on the way
  // to the middle of the page, the left one after it.
  const right = useTransform(scrollYProgress, [0, 0.5], [45, 225]);
  const left = useTransform(scrollYProgress, [0.5, 1], [45, 225]);
  // It takes on the colours of a night or day section while over one (its centre sits 52px above the bottom).
  const over = useOver(() => window.innerHeight - 52);

  return (
    <motion.button
      type="button"
      style={{ opacity, visibility }}
      onClick={toTop}
      aria-label="Back to top"
      className={`${over} group fixed bottom-6 right-[calc(1.5rem+var(--bar,0px))] z-[60] hidden size-14 rounded-full bg-ink/85 text-paper transition-transform duration-300 ease-[var(--ease-out)] hover:scale-105 active:scale-[0.97] 2xl:block`}
    >
      <span aria-hidden className="absolute inset-[6px] rounded-full border border-line">
        <span className="absolute -inset-px left-1/2 overflow-hidden">
          <motion.span style={{ rotate: right }} className="absolute inset-y-0 right-0 w-[200%] rounded-full border-[1.5px] border-transparent border-b-brand border-l-brand" />
        </span>
        <span className="absolute -inset-px right-1/2 overflow-hidden">
          <motion.span style={{ rotate: left }} className="absolute inset-y-0 left-0 w-[200%] rounded-full border-[1.5px] border-transparent border-r-brand border-t-brand" />
        </span>
        <motion.span style={{ rotate: turn }} className="absolute inset-0">
          <span className="absolute -top-1 left-1/2 -ml-[3.5px] size-[7px] rounded-full bg-paper" />
        </motion.span>
      </span>
      <ArrowUp aria-hidden strokeWidth={1.5} className="absolute inset-0 m-auto size-[1.125rem] transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-0.5" />
    </motion.button>
  );
}
