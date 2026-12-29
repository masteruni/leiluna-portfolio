"use client";

import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { ViewTransition } from "react";
import { openOrbitCheck } from "@/lib/orbitCheck";
import { useStill } from "@/lib/still";
import { track } from "@/lib/track";
import { Mark } from "./Mark";
import { SectionHead } from "./SectionHead";
import { StartLink } from "./StartLink";
import { SlideArt } from "./stories/SlideArt";
import { stories } from "./stories/slides";
import { useStories } from "./stories/useStories";
import { ArrowCircle, buttonClass } from "./ui";

const count = stories.length;

// The client's round picture in its ring.
function Face({ src, size }: { src?: string; size: number }) {
  return <span className="stories-ring">{src && <Image src={src} alt="" width={size} height={size} />}</span>;
}

// The case studies as the stories on Instagram, the place the work was made for: a circle for every client, and their work
// in a tall card that plays by itself, slide after slide, then on to the next client. A tap goes on, one at the left goes
// back, a finger held on it holds it, a swipe changes client. The next and the last client wait at its sides, and the
// words belong to the one in the middle. Styles in stories.css, slides in stories/slides.ts.
//
// The bar at the top of a card is the clock: when its animation ends, the next slide comes. So whatever pauses that
// animation (stories.css: a zoom, a layer over the page, a hand on it, the pointer on the words) pauses the story, to the
// moment. With motion paused or reduced nothing plays by itself, and the taps still work.
export function SelectedWork() {
  const still = useStill();
  const { view, place, live, said, playing, full, auto, toggle, open, tap, peek, hands } = useStories();
  const { now, at, turn } = place;

  return (
    <section id="work" className="section relative" aria-labelledby="work-title">
      <div className="mx-auto max-w-7xl">
        <div className="stories">
          <div className="stories-head">
            <SectionHead id="work" titleId="work-title" lines={["Stories we", "put in orbit."]} />
            <div className="stories-clients">
              {stories.map(({ p, face }, i) => (
                <button key={p.slug} type="button" aria-label={p.client} aria-pressed={i === now} onClick={() => open(i)} className="stories-client">
                  <Face src={face} size={72} />
                  {p.short ?? p.client}
                </button>
              ))}
              <StartLink from="work" className="stories-client stories-you">
                <span className="stories-ring">
                  <Mark width={48} height={48} />
                  <i aria-hidden>+</i>
                </span>
                <span>
                  Your story<span className="sr-only"> goes here next: start a project</span>
                </span>
              </StartLink>
            </div>
          </div>

          <div
            ref={view}
            role="group"
            aria-roledescription="carousel"
            aria-label="Client stories"
            data-live={(live && !still) || undefined}
            data-held={!playing || undefined}
            className="stories-view"
            {...hands}
          >
            {stories.map(({ p, slides, face, colors }, i) => {
              const from = (i - now + count) % count;
              const side = from === 0 ? "middle" : from === 1 ? "right" : from === count - 1 ? "left" : "away";
              const middle = side === "middle";
              return (
                <article key={p.slug} aria-label={`${p.client}, ${at[i] + 1} of ${slides.length}`} aria-hidden={!middle || undefined} data-side={side} style={colors} className="stories-card">
                  {/* Shares its name with the top of the case study, so opening that morphs this card into it. */}
                  <ViewTransition name={`cover-${p.slug}`} share="cover-morph" default="none">
                    <div className="stories-slides">
                      {slides.map((s, k) => (
                        // (a client at the side only needs the slide it's on; the rest are fetched once it's in the middle)
                        <div key={k} data-on={k === at[i] || undefined} data-kind={s.kind} className="stories-slide">
                          {(middle || k === at[i]) && <SlideArt s={s} on={middle && live && k === at[i]} />}
                        </div>
                      ))}
                    </div>
                  </ViewTransition>
                  <div aria-hidden className="stories-bars">
                    {slides.map((_, k) => (
                      <span key={k} data-done={k < at[i] || undefined}>
                        {middle && k === at[i] && <b key={turn} data-full={full || still || undefined} data-film={slides[k].kind === "piece" || undefined} onAnimationEnd={auto} />}
                      </span>
                    ))}
                  </div>
                  <p className="stories-by">
                    {face && <Image src={face} alt="" width={32} height={32} />}
                    {p.client}
                  </p>
                  {/* (for the mouse and fingers: the circles do the same for the keyboard and screen readers) */}
                  {!middle && (
                    <button type="button" tabIndex={-1} onClick={peek(i)} className="stories-peek">
                      <Face src={face} size={104} />
                      <span>{p.client}</span>
                    </button>
                  )}
                </article>
              );
            })}
            {/* One set, over whichever card is in the middle, so the keyboard keeps its place as the clients change. */}
            <div className="stories-controls">
              <button type="button" aria-label="Back" onClick={tap(-1)} className="stories-tap" />
              <button type="button" aria-label="Next" onClick={tap(1)} className="stories-tap stories-tap-next" />
              {!still && (
                <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className="stories-pause">
                  {playing ? <Pause aria-hidden size={22} fill="currentColor" strokeWidth={0} /> : <Play aria-hidden size={22} fill="currentColor" strokeWidth={0} />}
                </button>
              )}
            </div>
          </div>
          <p aria-live="polite" className="sr-only">
            {said}
          </p>

          <div className="stories-words">
            {stories.map(({ p, figures, cta }, i) => (
              <div key={p.slug} data-on={i === now || undefined} className="stories-text">
                <h3>
                  <span className="sr-only">{p.client}: </span>
                  {p.title}
                </h3>
                <p>{p.summary}</p>
                {figures.length > 0 && (
                  <dl className="stories-figures">
                    {figures.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {/* `prefetch`: the whole case study is fetched while the stories are on screen, so it opens at once */}
                <Link href={`/work/${p.slug}`} prefetch className="work-cta group">
                  {cta}
                  <span className="sr-only">: {p.client}</span>
                  <ArrowCircle size="sm" className="work-cta-arrow" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="stories-foot">
          <p>Want this for your brand? Get 3 fixes for your Instagram within 48 hours, free.</p>
          <button
            type="button"
            onClick={() => {
              track("Free audit", { from: "work" });
              openOrbitCheck();
            }}
            className={buttonClass("outline", "lg", "shrink-0 border-paper/40 text-base! text-paper")}
          >
            Get your free audit
          </button>
        </div>
      </div>
    </section>
  );
}
