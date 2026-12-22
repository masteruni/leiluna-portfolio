"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { founders } from "@/content/site";
import { track } from "@/lib/track";
import { Crescent } from "./Crescent";
import { Moon } from "./MoonArt";
import { SectionHead } from "./SectionHead";

type Founder = (typeof founders)[number];

// The cut-out portrait, waist up, in front of a rising moon: moonlight behind Mj and rose behind Sven, the two lights
// of the mark. The moon does the lighting, so the dark hair and suits stand out instead of sinking into a dark card.
function Portrait({ f, i }: { f: Founder; i: number }) {
  // The photo is wider than its frame; it's placed so the face (see `face` in site.ts) sits on the frame's centre line.
  const zoom = 1.5;
  return (
    <div className="story-portrait relative isolate overflow-hidden rounded-card">
      <Moon phase={i ? "rose" : "full"} halo={0.55} sizes="(min-width: 640px) 20rem, 55vw" className={`${i ? "story-portrait-moon-b" : "story-portrait-moon-a"}`} />
      {f.photo ? (
        <div className="absolute top-[7%] aspect-[2/3]" style={{ width: `${zoom * 100}%`, left: `${(0.5 - f.face.x * zoom) * 100}%` }}>
          <Image
            src={f.photo}
            alt={`Portrait of ${f.fullName}`}
            fill
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 390px, 60vw"
            className="object-cover object-top"
          />
        </div>
      ) : (
        // no photo yet: the founder's initial holds the frame
        <span aria-hidden className="serif absolute inset-0 grid place-items-center text-[7rem] leading-none text-[#050506]/60">
          {f.name.charAt(0)}
        </span>
      )}
      {/* the light falls away towards the bottom of the frame */}
      <div aria-hidden className="story-portrait-fall absolute inset-x-0 bottom-0 h-2/5" />
    </div>
  );
}

// One founder: the portrait beside the name, and under the name three tabs (about, what they lead, their
// certifications) that share one space and swap in place, so opening the detail never pushes the page down.
// All three panels stay in the page, stacked in one grid cell: the space is as tall as its tallest panel from the
// start, and search engines still read the hidden ones.
function FounderCard({ f, i }: { f: Founder; i: number }) {
  const [tab, setTab] = useState(0);
  const reduce = useReducedMotion();
  const id = useId();
  const role = f.role.split(" · ");
  const tabs = [
    { name: "About", body: <p className="text-base leading-[1.6] text-paper/80">{f.bio}</p> },
    {
      name: "Leads",
      body: (
        <ul className="-mt-2.5">
          {f.leads.map((l) => (
            <li key={l} className="flex items-baseline gap-3 border-b border-line py-2.5 text-base leading-snug text-paper/90 last:border-b-0">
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
              <ul className="space-y-3.5">
                {f.certifications.map((c) => (
                  <li key={c.name} className="flex items-center gap-3">
                    {c.logo && (
                      <Image src={c.logo} alt="" width={40} height={40} className={`size-8 shrink-0 object-contain ${c.logoLight ? "light:hidden" : ""}`} />
                    )}
                    {c.logoLight && (
                      <Image src={c.logoLight} alt="" width={40} height={40} className="hidden size-8 shrink-0 object-contain light:block" />
                    )}
                    <span className="min-w-0">
                      <span className="block text-[15px] leading-snug text-paper/90">{c.name}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted">{c.issuer}</span>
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
    <article className={`story-founder ${i ? "lg:pl-10" : "lg:pr-10"}`}>
      <Portrait f={f} i={i} />
      <div className="min-w-0 self-end sm:self-start">
        <h3 className="font-display text-[clamp(3.25rem,5vw,4.5rem)] font-bold leading-[0.85] tracking-[-0.035em]">{f.name}</h3>
        <p className="serif mt-3 text-[1.35rem] leading-[1.1] text-paper/75 sm:text-2xl sm:leading-[1.1]">{f.fullName}</p>
        <p className="mt-3 text-[15px] leading-snug">
          <span className="block text-paper/65">{role[0]}</span>
          {role[1] && <span className="block font-medium text-accent">{role[1]}</span>}
        </p>
      </div>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        <div role="tablist" aria-label={`About ${f.name}`} onKeyDown={arrows} className="flex gap-5 border-b border-line xl:gap-6">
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
              className={`relative -mb-px whitespace-nowrap pb-3 text-base transition-colors duration-200 pointer-coarse:min-h-11 ${
                tab === n ? "font-medium text-paper" : "text-muted hover:text-paper"
              }`}
            >
              {t.name}
              {tab === n && (
                <motion.span
                  layoutId={`${id}-line`}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand"
                />
              )}
            </button>
          ))}
        </div>
        <div className="story-panels grid pt-4">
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
// again. Decorative, desktop only (it closes the heading band). With reduced motion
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
  const glow = useTransform(p, [0.7, 1], [0, 1]);
  return (
    <div ref={ref} aria-hidden className="relative mr-[4vw] hidden aspect-square w-56 shrink-0 lg:block">
      <motion.div style={{ opacity: glow }} className="story-joining-glow absolute inset-[-30%] motion-reduce:opacity-100!" />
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

// The founders, side by side in one compact row: the heading in a single band (the title and the line about the mark on
// the left, the joining crescents on the right), then the two founders as the two halves of the row, a hairline between.
export function Founders() {
  return (
    <section id="founders" className="plum section story-before-seam relative">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-12">
          <SectionHead id="founders" lines={["Two crescents,", "one orbit."]}>
            Like the two halves of our mark: one shapes the strategy and looks after every client, the other powers the
            creative and the systems behind it. Together they make the full circle.
          </SectionHead>
          <Joining />
        </div>
        <div className="section-body grid gap-16 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-line">
          {founders.map((f, i) => (
            <FounderCard key={f.name} f={f} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
