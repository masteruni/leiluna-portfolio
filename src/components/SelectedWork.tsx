"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { ViewTransition } from "react";
import { projects, type Project } from "@/content/projects";
import { useAnchor } from "@/lib/anchor";
import { openOrbitCheck } from "@/lib/orbitCheck";
import { track } from "@/lib/track";
import { caseLook } from "./caseLook";
import { ScaleDisc } from "./ScaleDisc";
import { SectionHead } from "./SectionHead";
import { ArrowCircle, buttonClass } from "./ui";
import { MovingBorder } from "./ui/moving-border";

const tiltSpring = { stiffness: 160, damping: 18, mass: 0.6 };

// One case study as a full-width scene in the client's own colours: the whole scene is the link. There are two
// stagings (see caseLook.ts), so two projects in a row are never the same card twice. With a mouse, the client's
// screen tilts toward the pointer, like a phone in the hand.
function Scene({ p }: { p: Project }) {
  const reduce = useReducedMotion();
  const { lead, rest, ratio, art, colors } = caseLook(p);
  const rotateX = useSpring(0, tiltSpring);
  const rotateY = useSpring(0, tiltSpring);

  const follow = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 14);
    rotateX.set((0.5 - (e.clientY - r.top) / r.height) * 10);
  };
  const settle = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const meta = (
    <p className="work-meta">
      <span className="font-medium">{p.client}</span>
      <span>{p.year}</span>
    </p>
  );
  const figures = rest.map((m) => (
    <div key={m.label} className="work-figure">
      <dt>{m.label}</dt>
      <dd>{m.value}</dd>
    </div>
  ));
  const cta = (
    <span className="work-cta">
      View case study
      <ArrowCircle size="sm" className="work-cta-arrow" />
    </span>
  );
  const screen = p.cover && (
    // Shares its name with the case study's own cover, so opening the case study morphs this screen into that one
    // instead of cutting to a new page.
    <ViewTransition name={`cover-${p.slug}`} share="cover-morph" default="none">
      <div className="work-screen">
        <motion.div style={{ rotateX, rotateY }} className="work-screen-face">
          <Image
            src={p.cover}
            alt={`${p.client}'s page on ${p.platforms.join(" and ")}`}
            fill
            sizes="(min-width: 900px) 30vw, 90vw"
            className="object-cover object-top"
          />
        </motion.div>
      </div>
    </ViewTransition>
  );

  return (
    <article onPointerMove={follow} onPointerLeave={settle} style={colors} className={`work-scene group ${ratio ? "work-scale day" : "work-wings night"}`}>
      {!ratio && art && (
        <>
          <Image src={art} alt="" fill sizes="100vw" className="work-wings-art" />
          <div aria-hidden className="work-wings-shade" />
        </>
      )}
      {/* `prefetch`: the whole case study is fetched while its scene is on screen, so it opens at once */}
      <Link href={`/work/${p.slug}`} prefetch className="work-scene-link">
        <div className="work-head">
          {meta}
          <h3 className="title-inner">{p.title}</h3>
          {!ratio && <p className="work-summary">{p.summary}</p>}
        </div>
        {ratio ? (
          <>
            <ScaleDisc value={lead.value} ratio={ratio} label={lead.label} />
            <div className="work-side">
              <p className="work-summary">{p.summary}</p>
              <dl className="work-figures">{figures}</dl>
              {cta}
            </div>
          </>
        ) : (
          <div className="work-count">
            <div className="work-tally">
              <dl className="work-lead">
                <dt>{lead.label}</dt>
                <dd>{lead.value}</dd>
              </dl>
              <dl className="work-figures">{figures}</dl>
            </div>
            {cta}
          </div>
        )}
        {screen}
      </Link>
    </article>
  );
}

export function SelectedWork() {
  const anchor = useAnchor();

  return (
    <section id="work" className="section relative px-0!">
      <div className="mx-auto box-content max-w-7xl px-5 sm:px-10">
        <SectionHead id="work" lines={["Stories we put", "in orbit."]}>
          Real pages we&rsquo;ve grown, from strategy and editing to posting and community. The numbers are theirs.
        </SectionHead>
      </div>

      {/* wider than the text column: each scene runs almost to the edges of the screen */}
      <div className="section-body mx-auto flex max-w-[100rem] flex-col gap-4 px-2 sm:gap-6 sm:px-5">
        {projects.map((p) => (
          <Scene key={p.slug} p={p} />
        ))}
      </div>

      <div className="mx-auto mt-6 box-content max-w-7xl px-5 sm:px-10">
        <Link
          href="/#contact"
          onClick={anchor}
          className="group flex items-center justify-between gap-6 border-b border-line py-10 sm:py-14"
        >
          <span className="title-inner">Your story goes here next.</span>
          <ArrowCircle size="lg" tone="outline" />
        </Link>

        <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg text-paper/80">Want numbers like these? Start with a free look at your feed.</p>
          <button
            type="button"
            onClick={() => {
              track("Free audit", { from: "work" });
              openOrbitCheck();
            }}
            className={buttonClass("outline", "lg", "relative")}
          >
            {/* over the button's own hairline border, hence the 1px outset */}
            <MovingBorder className="-inset-px" />
            Get your free audit
          </button>
        </div>
      </div>
    </section>
  );
}
