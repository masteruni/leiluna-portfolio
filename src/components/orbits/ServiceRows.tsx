"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { services } from "@/content/site";
import { Globe } from "../Globe";
import { PieceArt } from "../PieceArt";
import { shapeOf } from "../pieceLook";
import { StartLink } from "../StartLink";
import { buttonClass } from "../ui";
import { examples, isStory, pictureOf, wordsFor, type Example } from "./examples";
import { ExampleLink } from "./ExampleLink";
import { ServiceItems } from "./ServiceItems";

// Phones and upright tablets: each service opens and closes on its own, so opening one never folds another away above it
// and throws the tapped row off the screen. The closed ones keep their text in the page (folded away), for search engines.
export function ServiceRows() {
  const [open, setOpen] = useState<string[]>([services[0].id]);
  // The pictures are only fetched once their service has been opened (and stay, so closing it doesn't jump).
  const [seen, setSeen] = useState(open);
  const toggle = (id: string) => {
    setOpen((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    setSeen((ids) => (ids.includes(id) ? ids : [...ids, id]));
  };
  return (
    <ol className="section-body -mx-2 grid gap-2 sm:mx-0">
      {services.map((s, i) => {
        const isOpen = open.includes(s.id);
        const { shown } = examples[s.id];
        return (
          <li key={s.id} className="orbit-row" data-open={isOpen || undefined}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`service-${s.id}`} onClick={() => toggle(s.id)} className="flex w-full items-center gap-[min(1.25rem,5vw)] px-[min(1rem,5vw)] py-5 text-left sm:gap-7 sm:px-6">
                <span aria-hidden className="orbit-row-globe">
                  {/* (the ringed one a little smaller, so its ring stays clear of the name) */}
                  <span className={`absolute inset-0 ${i === 2 ? "scale-[0.74]" : ""}`}>
                    <Globe i={i} sizes="5rem" shade={<span className="orbit-shade rotate-[-35deg]" />} />
                  </span>
                </span>
                <span className="flex-1 font-display text-[min(1.7rem,7.25vw)] font-semibold leading-none tracking-[-0.035em] sm:text-4xl sm:leading-none">{s.title}</span>
                {/* a plus that loses its upright when open */}
                <svg viewBox="0 0 20 20" aria-hidden className={`size-[min(1.25rem,6.25vw)] shrink-0 transition-[rotate,color] duration-300 ease-[var(--ease-out)] ${isOpen ? "rotate-180 text-accent" : "text-paper/70"}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M3 10h14" />
                  <path d="M10 3v14" className={`transition-opacity duration-200 ${isOpen ? "opacity-0" : ""}`} />
                </svg>
              </button>
            </h3>
            <div id={`service-${s.id}`} className="orbit-fold" data-open={isOpen || undefined}>
              <div className="min-h-0 overflow-hidden px-5 sm:px-7">
                <p className="pt-3 text-lg leading-relaxed text-paper/85">{s.blurb}</p>
                {seen.includes(s.id) && shown.length > 0 && <Covers list={shown} />}
                <ServiceItems service={s} />
                <StartLink from="services" service={s.id} className={buttonClass("primary", "lg", "mt-6 mb-5 w-full text-base! sm:w-auto")}>
                  Ask about this<span className="sr-only"> service: {s.title}</span>
                </StartLink>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// Up to three examples side by side, all at one height, each at its own shape. One on its own has its words beside it.
function Covers({ list }: { list: Example[] }) {
  const alone = list.length === 1;
  return (
    <ul className="orbit-covers">
      {list.map((x) => {
        const [name, line] = wordsFor(x);
        return (
          <li key={name} style={{ "--shape": alone ? 1 : isStory(x) ? 9 / 16 : shapeOf(x) } as CSSProperties}>
            <ExampleLink x={x} from={list} className={`group ${alone ? "flex items-center gap-4" : "block"}`}>
              {isStory(x) ? (
                <span className="orbit-cover-art">
                  <Image src={pictureOf(x)!} alt="" fill sizes="(min-width: 640px) 24vw, 30vw" className="object-cover object-top" />
                </span>
              ) : (
                <PieceArt p={x} sizes={alone ? "6rem" : "(min-width: 640px) 24vw, 34vw"} className={alone ? "w-24 shrink-0" : ""} />
              )}
              <span className={alone ? "font-medium leading-snug" : "sr-only"}>
                {name}
                <span className="sr-only">, </span>
                <span className="block text-paper/65">{line}</span>
              </span>
            </ExampleLink>
          </li>
        );
      })}
    </ul>
  );
}
