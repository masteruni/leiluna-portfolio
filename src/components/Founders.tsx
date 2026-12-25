"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { founders } from "@/content/site";
import { useRoving } from "@/lib/roving";
import { useStill, wantsLessMotion } from "@/lib/still";
import { track } from "@/lib/track";
import { Crescent } from "./Crescent";
import { Moon } from "./MoonArt";
import { SectionHead } from "./SectionHead";

type Founder = (typeof founders)[number];

// How close each photo is brought and how far down it starts, so both faces are the same size with their eyes on one
// line. Adjust these when a photo changes. (Left to right, the photo is placed by `face` in site.ts.)
const crops = [
  { zoom: 1.74, top: "9%" },
  { zoom: 1.58, top: "10.5%" },
];

// The cut-out portrait in front of a rising moon: moonlight behind Mj and rose behind Sven, the two lights of the mark.
// Everything else is the same for both, the dusk sky, the size of the moon and the glow at the horizon, so the two are
// lit as one picture and the dark suits stand out against it.
function Portrait({ f, i }: { f: Founder; i: number }) {
  return (
    <div className="story-art" style={{ "--zoom": crops[i].zoom, "--top": crops[i].top, "--face": f.face.x } as CSSProperties}>
      <Moon phase={i ? "rose" : "full"} halo={0.55} sizes="(min-width: 1200px) 24rem, 60vw" />
      {f.photo ? (
        <div className="story-photo">
          <Image src={f.photo} alt={`Portrait of ${f.fullName}`} fill sizes="(min-width: 640px) 40rem, 84vw" className="object-cover object-top" />
        </div>
      ) : (
        // no photo yet: the founder's initial holds the frame
        <span aria-hidden className="serif absolute inset-0 grid place-items-center text-[7rem] leading-none text-[#050506]/60">
          {f.name.charAt(0)}
        </span>
      )}
    </div>
  );
}

// About, what they're in charge of and their certifications: three tabs that share one space, so opening one never pushes the page
// down. All three panels stay in the page, stacked in one grid cell: the space is as tall as the tallest from the start,
// and search engines still read the hidden ones.
function Details({ f }: { f: Founder }) {
  const [tab, setTab] = useState(0);
  const still = useStill();
  const id = useId();
  const tabs = [
    { name: "About", body: <p className="text-[1.0625rem] leading-[1.6] text-paper/85 sm:text-lg sm:leading-[1.55]">{f.bio}</p> },
    {
      name: "In charge of",
      body: (
        <ul className="-mt-2.5">
          {f.leads.map((l) => (
            <li key={l} className="flex items-baseline gap-3 border-b border-line py-2.5 text-[1.0625rem] leading-snug text-paper/90 last:border-b-0">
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
              <ul className="space-y-3 sm:space-y-3.5">
                {f.certifications.map((c) => (
                  <li key={c.name} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:gap-3.5">
                    {/* every issuer's mark on the same piece of paper, so all of them read, in both themes */}
                    {c.logo && <Image src={c.logoLight ?? c.logo} alt="" width={48} height={48} className="size-11 rounded-xl bg-[#fdfbf9] object-contain p-1 sm:size-12" />}
                    <span>
                      <span className="block leading-[1.3] text-paper/90">{c.name}</span>
                      <span className="mt-0.5 block text-[0.8125rem] leading-[1.35] text-muted sm:mt-1 sm:text-sm sm:leading-[1.3]">{c.issuer}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : []),
  ];

  const roving = useRoving(tabs.length, tab);
  const choose = (n: number) => {
    if (n && n !== tab) track("Founder details opened", { founder: f.name });
    setTab(n);
  };

  return (
    <>
      <div role="tablist" aria-label={`About ${f.name}`} {...roving.row} className="story-tabs">
        {tabs.map((t, n) => {
          const stop = roving.stop(n);
          return (
            <button
              key={t.name}
              type="button"
              role="tab"
              id={`${id}-tab-${n}`}
              aria-selected={tab === n}
              aria-controls={`${id}-panel-${n}`}
              {...stop}
              onFocus={() => {
                stop.onFocus();
                choose(n); // the arrow keys open a tab as they reach it
              }}
              onClick={() => choose(n)}
              className={`relative -mb-px whitespace-nowrap pb-3 text-base transition-colors duration-200 pointer-coarse:min-h-11 pointer-coarse:min-w-11 ${
                tab === n ? "font-medium text-paper" : "text-paper/65 hover:text-paper"
              }`}
            >
              {t.name}
              {tab === n && (
                <motion.span
                  layoutId={`${id}-line`}
                  transition={still ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand forced-colors:bg-[Highlight]"
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="story-panels">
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
    </>
  );
}

// Two halves, one hinge: the mark holds the two portraits together where they meet. On a computer its crescents start
// apart and close once, as they come into view; on touch, with less motion or without JavaScript it's closed all along.
// (It's only opened while it's still below the screen, so nobody sees it jump.)
function Hinge() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = ref.current?.parentElement;
    if (!row || wantsLessMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (row.getBoundingClientRect().top < window.innerHeight) return;
    row.dataset.apart = "";
    const io = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        delete row.dataset.apart;
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 1 },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden className="story-hinge">
      <Crescent tone="paper" className="story-crescent" />
      <Crescent tone="brand" className="story-crescent" />
    </div>
  );
}

// The founders side by side: their portraits meet in the middle, each with their own name, role and tabs. The grid in
// story.css places the same parts for every screen: beside the portraits on a computer, under them on a tablet. On a
// phone the two portraits stay together and choose whose tabs are shown below, so both people fit on one screen.
export function Founders() {
  const [who, setWho] = useState(0);
  return (
    <section id="founders" className="plum section story-before-seam relative" aria-labelledby="founders-title">
      <div className="mx-auto max-w-7xl">
        <SectionHead id="founders" titleId="founders-title" lines={["Two crescents,", "one orbit."]} wide>
          You work directly with both of us: Mj for the strategy and your accounts, Sven for the creative and the systems
          behind it.
        </SectionHead>
        <div className="section-body story-row">
          {founders.map((f, i) => {
            const role = f.role.split(" · ");
            return (
              <article key={f.name} aria-label={f.name} data-on={who === i || undefined} className="story-half">
                <Portrait f={f} i={i} />
                <div className="story-who">
                  <h3>{f.name}</h3>
                  <p className="serif max-sm:hidden">{f.fullName}</p>
                  <p>
                    <span className="block text-paper/70">{role[0]}</span>
                    {role[1] && <span className="block font-medium text-accent">{role[1]}</span>}
                  </p>
                </div>
                {/* phones: the portrait and the name open this founder's card */}
                <button type="button" aria-pressed={who === i} onClick={() => setWho(i)} className="story-pick">
                  <span className="sr-only">{f.name}, show the details</span>
                  <ChevronDown aria-hidden className="size-4" />
                </button>
                <div className="story-details">
                  <p className="serif sm:hidden">{f.fullName}</p>
                  <Details f={f} />
                </div>
              </article>
            );
          })}
          <Hinge />
        </div>
        {/* for whoever is filling a job rather than looking for a studio */}
        <p className="story-hire">
          Hiring for a role?{" "}
          <Link
            href="/hire"
            onClick={() => track("Hiring", { from: "founders" })}
            className="text-paper underline decoration-paper/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            See what each of us does
          </Link>
        </p>
      </div>
    </section>
  );
}
