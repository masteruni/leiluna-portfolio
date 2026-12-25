"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentProps, type ComponentType, type CSSProperties } from "react";
import { projects } from "@/content/projects";
import { site, stats } from "@/content/site";
import { useAnchor, useStartProject } from "@/lib/anchor";
import { openOrbitCheck } from "@/lib/orbitCheck";
import { useReady } from "@/lib/ready";
import { track } from "@/lib/track";
import { CallLink } from "./CallLink";
import { LineReveal } from "./LineReveal";
import { Magnetic } from "./Magnetic";
import { HeroWall } from "./HeroWall";
import { RotatingText } from "./RotatingText";
import type { LinkPreview } from "./ui/link-preview";

// (as CallLink has it)
const quietLink = "text-paper underline decoration-paper/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";

// Says plainly what the studio does, centred over a wall of real reels, and puts the proof and the
// next steps (start a project, a free feed audit, or a free call) above the fold.
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const ready = useReady();
  const startProject = useStartProject();
  const anchor = useAnchor();

  // The reel wall stops turning once the hero has scrolled away (data-away, in hero.css).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((seen) => el.toggleAttribute("data-away", !seen.at(-1)!.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The entrance runs in CSS (`hero-in` / `line-in` in globals.css, each with a --d delay), so the text shows the
  // moment the page arrives instead of waiting for JavaScript, which takes seconds on a mid-range phone. On a first
  // visit it waits, paused, behind the intro and plays as the intro opens.

  // The low-commitment option: a free feed audit, in a short form over the page.
  const orbitCheck = () => {
    track("Free audit", { from: "hero" });
    openOrbitCheck();
  };

  return (
    <section ref={ref} className="hero night relative overflow-hidden">
      <HeroWall />

      {/* On phones the copy sits low, under a lit arc of reels. On desktop it's centred, and the spacing and the type
          follow the screen's height as well as its width, so the whole pitch, from headline to proof, sits above the
          fold on a laptop or a landscape tablet, clear of the horizon that overlaps the bottom edge. */}
      <div className="hero-copy relative z-10 mx-auto flex flex-col items-center text-center">
        <h1 className="hero-title font-display font-bold">
          <LineReveal
            css
            delay={0.1}
            lineClassName="hero-line"
            lines={[
              <RotatingText key="a" words={site.hero.rotating} play={ready}>
                {" "}
                {site.hero.title[0]}
              </RotatingText>,
              <span key="b">
                {/* (the word and its space in one: apart, a screen reader gets "peoplestop") */}
                {`${site.hero.title[1]} `}
                <span className="hero-aside serif text-accent">{site.hero.title[2]}</span>
              </span>,
            ]}
          />
        </h1>

        <div className="hero-words flex w-full flex-col items-center">
          <p className="hero-in hero-intro text-paper/85" style={{ "--d": "0.2s" } as CSSProperties}>
            <span className="font-semibold text-paper">Social media &amp; content studio.</span>
            {` ${site.hero.intro}`}
          </p>

          <div className="hero-in hero-actions flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center" style={{ "--d": "0.3s" } as CSSProperties}>
            <Magnetic className="block sm:inline-block">
              <Link
                href="/#contact"
                onClick={(e) => {
                  track("Start project", { from: "hero" });
                  startProject(e);
                }}
                className="hero-start press group relative flex items-center justify-center gap-3 overflow-hidden rounded-full bg-brand font-semibold text-on-brand"
              >
                {/* on hover the moon rises across the button */}
                <span aria-hidden className="hero-start-moon absolute bg-paper" />
                <span className="relative">Start a project</span>
                <span aria-hidden className="relative transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-1">&rarr;</span>
              </Link>
            </Magnetic>
            <Link
              href="/#library"
              onClick={anchor}
              className="hero-browse press flex items-center justify-center rounded-full bg-ink/80 font-medium ring-1 ring-inset ring-paper/35 transition-shadow duration-200 hover:ring-paper/80"
            >
              Browse the Library
            </Link>
          </div>

          {/* the price and the quiet ways in, right under the buttons that ask for a decision: two that cost nothing, and one
              for whoever has a job to fill (hero.css puts that one beside the price on phones) */}
          <p className="hero-in hero-ways flex flex-wrap items-center justify-center text-paper/80" style={{ "--d": "0.32s" } as CSSProperties}>
            <span>
              Plans from <span className="font-semibold text-paper">{site.plansFrom}</span>
            </span>
            <CallLink from="hero">Book a free 30-min call</CallLink>
            <button type="button" onClick={orbitCheck} className={quietLink}>
              Get a free audit
            </button>
            <Link href="/hire" onClick={() => track("Hiring", { from: "hero" })} className={quietLink}>
              Hiring for a role?
            </Link>
          </p>
        </div>

        {/* the proof: three numbers on one line, big enough to be read as the second headline */}
        <dl className="hero-proof">
          {stats.map((s, i) => {
            // Each number can be checked: it links to the case study it comes from (or to the Work section when
            // it spans several), and with a mouse previews the client's own page. The hit area covers the
            // number and its label.
            const sources = projects.filter((p) => p.cover && s.proof?.includes(p.slug));
            const next = sources.length === 1 ? "Open the case study" : "See both in Selected work";
            const number = (
              <>
                {s.value}
                <span className="text-accent">{s.suffix}</span>
              </>
            );
            return (
              <div key={s.label} className="hero-in hero-stat group relative" style={{ "--d": `${0.4 + i * 0.07}s` } as CSSProperties}>
                <dt className={`text-paper/80 ${sources.length ? "underline decoration-transparent underline-offset-4 transition-colors duration-200 group-hover:text-paper group-hover:decoration-paper/40" : ""}`}>
                  {s.short}
                  <span className="sr-only"> ({s.label})</span>
                </dt>
                <dd className="font-display font-bold">
                  {sources.length ? (
                    <ProofLink
                      href={sources.length === 1 ? `/work/${sources[0].slug}` : "/#work"}
                      onClick={sources.length === 1 ? undefined : anchor}
                      aria-label={`${s.value}${s.suffix} ${s.short}. ${next}`}
                      images={sources.map((p) => ({ src: p.cover!, alt: `${p.client} on Instagram` }))}
                      caption={
                        <>
                          <span className="block text-paper">{sources.map((p) => p.client).join(" and ")}</span>
                          {next}
                        </>
                      }
                      className="rounded-sm after:absolute after:inset-0"
                    >
                      {number}
                    </ProofLink>
                  ) : (
                    number
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}

// The link on a number. With a mouse it shows a preview of the client's page above it (ui/link-preview.tsx); that card is
// fetched only where there is a mouse, so phones and tablets never load it.
function ProofLink({ images, caption, ...link }: ComponentProps<typeof LinkPreview>) {
  const [Preview, setPreview] = useState<ComponentType<ComponentProps<typeof LinkPreview>> | null>(null);
  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) import("./ui/link-preview").then((m) => setPreview(() => m.LinkPreview));
  }, []);
  return Preview ? <Preview {...link} images={images} caption={caption} /> : <Link {...link} />;
}
