"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useSpring } from "motion/react";
import { useRef, ViewTransition } from "react";
import { projects, workIntro, type Project } from "@/content/projects";
import { openOrbitCheck } from "@/lib/orbitCheck";
import { useStill } from "@/lib/still";
import { track } from "@/lib/track";
import { caseLook, titleLines } from "./caseLook";
import { FilmWall } from "./FilmWall";
import { ScaleDisc } from "./ScaleDisc";
import { SectionHead } from "./SectionHead";
import { StartLink } from "./StartLink";
import { ArrowCircle, buttonClass } from "./ui";

const tiltSpring = { stiffness: 160, damping: 18, mass: 0.6 };

// One client's story as a full-width scene in the client's own colours: the whole scene is the link. There are three
// stagings (see caseLook.ts), so no two stories look like the same card twice. With a mouse, the client's screen tilts
// toward the pointer, like a phone in the hand.
function Scene({ p }: { p: Project }) {
  const still = useStill();
  const { scene, lead, rest, ratio, art, films, colors } = caseLook(p);
  const rotateX = useSpring(0, tiltSpring);
  const rotateY = useSpring(0, tiltSpring);

  const follow = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || still) return;
    const r = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 14);
    rotateX.set((0.5 - (e.clientY - r.top) / r.height) * 10);
  };
  const settle = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const summary = <p className="work-summary">{p.summary}</p>;
  const figures = rest.length > 0 && (
    <dl className="work-figures">
      {rest.map((m) => (
        <div key={m.label} className="work-figure">
          <dt>{m.label}</dt>
          <dd>{m.value}</dd>
        </div>
      ))}
    </dl>
  );
  const cta = (
    <span className="work-cta">
      {films.length ? "See them all" : "View case study"}
      <ArrowCircle size="sm" className="work-cta-arrow" />
    </span>
  );

  return (
    <article onPointerMove={follow} onPointerLeave={settle} style={colors} className={`work-scene group ${scene}`}>
      {art && (
        <>
          <div className="work-wings-art">
            <Image src={art} alt="" fill sizes="(min-width: 700px) 60vw, 130vw" />
          </div>
          <div aria-hidden className="work-wings-shade" />
        </>
      )}
      {/* `prefetch`: the whole case study is fetched while its scene is on screen, so it opens at once */}
      <Link href={`/work/${p.slug}`} prefetch className="work-scene-link">
        <div className="work-head">
          <p className="work-meta">
            <span className="font-medium">{p.client}</span>
            {p.year && <span>{p.year}</span>}
          </p>
          <h3 className="title-inner">
            {titleLines(p.title).map((line) => (
              // (one string, or a screen reader runs the lines into each other: "views ona 3.8K page")
              <span key={line} className="work-title-line">{`${line} `}</span>
            ))}
          </h3>
          {(films.length > 0 || !ratio) && summary}
          {films.length > 0 && cta}
        </div>
        {films.length > 0 ? (
          <FilmWall list={films.map((f) => f.piece)} name={p.slug} />
        ) : ratio && lead ? (
          <>
            <ScaleDisc value={lead.value} ratio={ratio} label={lead.label} />
            <div className="work-side">
              {summary}
              {figures}
              {cta}
            </div>
          </>
        ) : (
          <div className="work-count">
            <div className="work-tally">
              {lead && (
                <dl className="work-lead">
                  <dt>{lead.label}</dt>
                  <dd>{lead.value}</dd>
                </dl>
              )}
              {figures}
            </div>
            {cta}
          </div>
        )}
        {p.cover && !films.length && (
          // Shares its name with the case study's own cover, so opening the case study morphs this screen into that one
          // instead of cutting to a new page.
          <ViewTransition name={`cover-${p.slug}`} share="cover-morph" default="none">
            <div className="work-screen">
              <motion.div style={{ rotateX, rotateY }} className="work-screen-face">
                <Image src={p.cover} alt={`${p.client} on Instagram`} fill sizes="(min-width: 900px) 30vw, 90vw" className="object-cover object-top" />
              </motion.div>
            </div>
          </ViewTransition>
        )}
      </Link>
    </article>
  );
}

// The light that runs round the edge of a button, like a moon on its orbit (work.css). It's only there while the button is
// in sight, so off screen it costs nothing.
function RimLight() {
  const box = useRef<HTMLSpanElement>(null);
  const inView = useInView(box);
  return (
    <span ref={box} aria-hidden className="work-rim motion-reduce:hidden">
      {inView && <span className="work-rim-light" />}
    </span>
  );
}

export function SelectedWork() {
  return (
    <section id="work" className="section relative px-0!">
      <div className="mx-auto box-content max-w-7xl px-5 sm:px-10">
        <SectionHead id="work" lines={["Stories we put", "in orbit."]} wide>
          {workIntro}
        </SectionHead>
      </div>

      {/* wider than the text column: each scene runs almost to the edges of the screen */}
      <div className="section-body mx-auto flex max-w-[100rem] flex-col gap-4 px-2 sm:gap-6 sm:px-5">
        {projects.map((p) => (
          <Scene key={p.slug} p={p} />
        ))}
      </div>

      <div className="mx-auto mt-6 box-content max-w-7xl px-5 sm:px-10">
        <StartLink from="work" className="group flex items-center justify-between gap-6 border-b border-line py-10 sm:py-14">
          <span className="title-inner">Your story goes here next.</span>
          <ArrowCircle size="lg" tone="outline" />
        </StartLink>

        <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg text-paper/80">Want this for your brand? Start with a free look at your feed.</p>
          <button
            type="button"
            onClick={() => {
              track("Free audit", { from: "work" });
              openOrbitCheck();
            }}
            className={buttonClass("outline", "lg", "relative")}
          >
            <RimLight />
            Get your free audit
          </button>
        </div>
      </div>
    </section>
  );
}
