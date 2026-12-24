"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { testimonials } from "@/content/site";
import { useStill } from "@/lib/still";
import { SectionHead } from "./SectionHead";

// Client quotes, one at a time, each set large enough to fill the section.
// Renders nothing until `testimonials` in src/content/site.ts has at least one entry.
export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useStill();
  const total = testimonials.length;

  // Rotate every eight seconds unless the reader hovers, focuses or prefers less motion.
  useEffect(() => {
    if (total < 2 || paused || still) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % total), 8000);
    return () => window.clearInterval(t);
  }, [total, paused, still]);

  if (!total) return null;
  const t = testimonials[i];

  return (
    <section
      id="testimonials"
      className="section"
      aria-labelledby="testimonials-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="mx-auto max-w-7xl">
        <SectionHead id="testimonials" titleId="testimonials-title" lines={["What clients", "say."]} />

        <div className="section-body relative min-h-[14rem] md:min-h-[12rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={i}
              initial={still ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={still ? undefined : { opacity: 0, y: -12, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-6xl"
            >
              <blockquote className="serif text-balance text-[clamp(2.1rem,5.2vw,5rem)] leading-[1.06] text-paper">
                <span aria-hidden className="text-accent">“</span>
                {t.quote}
                <span aria-hidden className="text-accent">”</span>
              </blockquote>
              <figcaption className="mt-10 text-lg">
                <span className="font-medium text-paper">{t.name}</span>
                <span className="text-paper/65">, {t.role}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        {total > 1 && (
          <div className="-ml-3.5 mt-8 flex items-center" role="group" aria-label="Choose a quote">
            {testimonials.map((q, n) => (
              <button
                key={q.name + n}
                type="button"
                onClick={() => setI(n)}
                aria-label={`Quote ${n + 1} of ${total}, ${q.name}`}
                aria-current={n === i}
                className="grid size-11 place-items-center"
              >
                {/* a small moon for each quote, full for the one showing */}
                <span className={`size-3.5 rounded-full border transition-colors duration-300 ease-[var(--ease-out)] ${n === i ? "border-brand bg-brand" : "border-paper/50 hover:border-paper"}`} />
              </button>
            ))}
            <span className="ml-3 text-[15px] text-paper/65 tabular-nums">
              {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
