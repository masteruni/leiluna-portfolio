"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { founders } from "@/content/site";
import { track } from "@/lib/track";
import { Crescent } from "./Crescent";
import { Eyebrow } from "./Eyebrow";
import { LineReveal } from "./LineReveal";

type Founder = (typeof founders)[number];

// The cut-out portrait on its pink glow, with a crescent from the mark behind it.
function Portrait({ f, i, className = "" }: { f: Founder; i: number; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-ink-2 ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: `radial-gradient(80% 60% at ${i ? 70 : 30}% 30%, rgb(234 106 142 / 0.35), transparent 70%)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-1/4 -right-1/4 size-[90%] rounded-full"
        style={{
          rotate: i ? "-14deg" : "14deg",
          opacity: i ? 0.85 : 0.14,
          boxShadow: `inset ${i ? "-" : ""}1.4em -0.9em 0 0 ${i ? "var(--brand)" : "var(--paper)"}`,
        }}
      />
      {f.photo ? (
        <div className="absolute inset-x-[-5%] bottom-[-12%] top-[3%]">
          <Image
            src={f.photo}
            alt={`Portrait of ${f.fullName}`}
            fill
            sizes="(min-width: 640px) 176px, 104px"
            className="object-cover object-top drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
          />
        </div>
      ) : (
        // no photo yet: the founder's initial holds the frame
        <span aria-hidden className="serif absolute inset-0 grid place-items-center text-[5rem] leading-none text-paper/15">
          {f.name.charAt(0)}
        </span>
      )}
    </div>
  );
}

// One founder: a small portrait beside the name, and under the name three tabs (about, what they lead, their
// certifications) that share one space and swap in place, so opening the detail never pushes the page down.
// All three panels stay in the page, stacked in one grid cell: the space is as tall as its tallest panel from the
// start, and search engines still read the hidden ones.
function FounderCard({ f, i }: { f: Founder; i: number }) {
  const [tab, setTab] = useState(0);
  const reduce = useReducedMotion();
  const id = useId();
  const role = f.role.split(" · ");
  const tabs = [
    { name: "About", body: <p className="text-[15px] leading-relaxed text-paper/70">{f.bio}</p> },
    {
      name: "Leads",
      body: (
        <ul className="-mt-2">
          {f.leads.map((l) => (
            <li key={l} className="flex items-baseline gap-3 border-b border-line py-2 text-sm text-paper/85">
              <span aria-hidden className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-brand" />
              {l}
            </li>
          ))}
        </ul>
      ),
    },
    ...(f.certifications.length
      ? [
          {
            name: "Certified in",
            body: (
              <ul className="space-y-3">
                {f.certifications.map((c) => (
                  <li key={c.name} className="flex items-center gap-3">
                    {c.logo && (
                      <Image src={c.logo} alt="" width={36} height={36} className={`size-7 shrink-0 object-contain ${c.logoLight ? "light:hidden" : ""}`} />
                    )}
                    {c.logoLight && (
                      <Image src={c.logoLight} alt="" width={36} height={36} className="hidden size-7 shrink-0 object-contain light:block" />
                    )}
                    <span className="min-w-0">
                      <span className="block text-[13px] leading-snug text-paper/85">{c.name}</span>
                      <span className="block text-xs leading-snug text-muted">{c.issuer}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : []),
  ];

  const go = (next: number) => {
    if (next && next !== tab) track("Founder details opened", { founder: f.name });
    setTab(next);
  };
  // Left and right arrows move between the tabs, as a tab list should.
  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (tab + step + tabs.length) % tabs.length;
    go(next);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <article className={`grid content-start grid-cols-[6.5rem_1fr] gap-x-5 gap-y-5 sm:grid-cols-[11rem_1fr] sm:gap-x-8 ${i ? "lg:pl-10" : "lg:pr-10"}`}>
      <Portrait f={f} i={i} className="aspect-[3/4] self-start rounded-3xl sm:row-span-2" />
      <div className="min-w-0 self-end sm:self-start">
        <h3 className="font-display text-4xl font-bold tracking-[-0.04em]">{f.name}</h3>
        <p className="serif mt-0.5 text-xl text-muted">{f.fullName}</p>
        <p className="mt-2 text-[13px] leading-snug">
          <span className="text-paper/60">{role[0]}</span>
          {role[1] && <span className="block text-accent">{role[1]}</span>}
        </p>
      </div>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        <div role="tablist" aria-label={`About ${f.name}`} onKeyDown={arrows} className="flex gap-6 border-b border-line">
          {tabs.map((t, n) => (
            <button
              key={t.name}
              type="button"
              role="tab"
              id={`${id}-tab-${n}`}
              aria-selected={tab === n}
              aria-controls={`${id}-panel-${n}`}
              tabIndex={tab === n ? 0 : -1}
              onClick={() => go(n)}
              className={`relative -mb-px whitespace-nowrap pb-2.5 text-sm transition-colors duration-200 pointer-coarse:min-h-11 ${
                tab === n ? "text-paper" : "text-muted hover:text-paper"
              }`}
            >
              {t.name}
              {tab === n && (
                <motion.span
                  layoutId={`${id}-line`}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                  className="absolute inset-x-0 bottom-0 h-px bg-brand"
                />
              )}
            </button>
          ))}
        </div>
        <div className="grid pt-4">
          {tabs.map((t, n) => (
            <div
              key={t.name}
              role="tabpanel"
              id={`${id}-panel-${n}`}
              aria-labelledby={`${id}-tab-${n}`}
              inert={tab !== n}
              className={`col-start-1 row-start-1 transition-[opacity,visibility] duration-200 ${tab === n ? "" : "invisible opacity-0"}`}
            >
              {t.body}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

// The heading, drawn: the mark's two crescents start apart, one for each founder, and come together as the section
// scrolls up the screen; once they've locked, the orbit they share closes around them. Scrolling back parts them
// again. Decorative, desktop only (it closes the heading band, beside the line about the mark). With reduced motion
// it's the finished mark, switched in CSS rather than in the markup so the server's HTML and the browser's always
// match.
function Joining() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "center 0.45"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.5 });
  const leftX = useTransform(p, [0, 0.8], [-28, 0], { clamp: true });
  const leftTurn = useTransform(p, [0, 0.8], [-70, 0], { clamp: true });
  const rightX = useTransform(p, [0, 0.8], [28, 0], { clamp: true });
  const rightTurn = useTransform(p, [0, 0.8], [70, 0], { clamp: true });
  const orbit = useTransform(p, [0.7, 1], [0, 1]);
  const glow = useTransform(p, [0.7, 1], [0, 0.45]);
  return (
    <div ref={ref} aria-hidden className="relative hidden aspect-square w-28 shrink-0 lg:block">
      <motion.div style={{ opacity: glow }} className="absolute inset-[22%] rounded-full bg-brand blur-3xl motion-reduce:opacity-45!" />
      <svg viewBox="0 0 300 300" className="absolute inset-0 size-full -rotate-12 overflow-visible">
        <ellipse cx="150" cy="150" rx="146" ry="54" fill="none" stroke="var(--line)" />
        <motion.ellipse cx="150" cy="150" rx="146" ry="54" fill="none" stroke="var(--brand)" strokeWidth="1.5" className="motion-reduce:hidden" style={{ pathLength: orbit }} />
        <ellipse cx="150" cy="150" rx="146" ry="54" fill="none" stroke="var(--brand)" strokeWidth="1.5" className="hidden motion-reduce:block" />
      </svg>
      <div className="absolute inset-[27%]">
        <Crescent tone="paper" className="absolute inset-0 motion-reduce:transform-none!" style={{ x: leftX, rotate: leftTurn }} />
        <Crescent tone="brand" className="absolute inset-0 motion-reduce:transform-none!" style={{ x: rightX, rotate: rightTurn }} />
      </div>
    </div>
  );
}

// The founders, side by side in one compact row: the heading in a single band (title left, the line about the mark
// and the joining crescents right), then the two founders as the two halves of the row, a hairline between them.
export function Founders() {
  return (
    <section id="founders" className="px-5 py-14 sm:px-10 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <Eyebrow id="founders" />
            <h2 className="mt-5 font-display text-[clamp(2.4rem,4.4vw,3.75rem)] font-bold leading-[0.92] tracking-[-0.045em]">
              <LineReveal inView lines={["Two crescents,", "one orbit."]} />
            </h2>
          </div>
          <div className="flex items-center gap-8">
            <p className="max-w-md text-[15px] leading-relaxed text-paper/60">
              Like the two halves of our mark: one shapes the strategy and looks after every client, the other powers the
              creative and the systems behind it. Together they make the full circle.
            </p>
            <Joining />
          </div>
        </div>
        <div className="mt-10 grid gap-12 lg:mt-12 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-line">
          {founders.map((f, i) => (
            <FounderCard key={f.name} f={f} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
