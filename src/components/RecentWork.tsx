"use client";

import Image from "next/image";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Piece } from "@/content/library";
import { asPiece, brandOf, brands as ourBrands, recent as ourRecent } from "@/content/recent";
import type { RecentData } from "@/content/recent.fixtures";
import { clients } from "@/content/site";
import { isShortcut } from "@/lib/roving";
import { wantsLessMotion } from "@/lib/still";
import { PieceArt } from "./PieceArt";
import { captionOf, shapeOf } from "./pieceLook";
import { SectionHead } from "./SectionHead";
import { StartLink } from "./StartLink";
import { IconButton } from "./ui";
import { PieceLink } from "./viewer/PieceLink";

// A brand's round logo, or its first letter when there's no logo or the file is missing (a typo, a forgotten upload).
function BrandMark({ name, logo }: { name: string; logo?: string }) {
  const [failed, setFailed] = useState(false);
  if (!logo || failed) {
    const initial = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name.trim()))[0]?.segment ?? "?";
    return (
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-ink-3 text-base font-medium text-paper/80">
        {initial}
      </span>
    );
  }
  return <Image src={logo} alt="" width={36} height={36} onError={() => setFailed(true)} className="size-9 shrink-0 rounded-full border border-line object-cover" />;
}

// "MD Raymundo Consulting Services" doesn't fit beside its logo; "MD Raymundo" does (`short` in site.ts).
const shortName = (name?: string) => clients.find((c) => c.name === name)?.short ?? name;

function Card({ p, list, date, logo, index, stop, onFocus }: {
  p: Piece;
  list: Piece[];
  date?: string;
  logo?: string;
  index: number;
  stop: boolean; // whether Tab stops here
  onFocus: () => void;
}) {
  return (
    <li data-focus className="work-piece" style={{ "--shape": shapeOf(p), "--size": index % 2 ? 0.86 : 1 } as CSSProperties}>
      <PieceLink p={p} list={list} tabIndex={stop ? undefined : -1} onFocus={onFocus} className="group block">
        <span className="relative block">
          <PieceArt p={p} sizes="(min-width: 640px) 25rem, 70vw" />
          {p.kind === "video" && (
            <span
              aria-hidden
              className="absolute bottom-4 left-4 grid size-12 place-items-center rounded-full bg-[#f6f2ef] text-[#050506] transition-colors duration-200 group-hover:bg-brand"
            >
              <svg viewBox="0 0 11 14" className="ml-1 h-3.5 w-[11px] fill-current"><path d="M0 0v14l11-7z" /></svg>
            </span>
          )}
        </span>
        {/* a fixed height, so every picture in the row stands on the same line */}
        <span className="work-piece-words">
          <span className="line-clamp-2 text-balance text-[1.1875rem] font-medium leading-[1.2] tracking-[-0.015em] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-accent">
            {p.title}
          </span>
          <span className="sr-only">, for </span>
          <span className="mt-2.5 flex min-w-0 items-center gap-2.5 text-[0.9375rem] leading-snug">
            <BrandMark name={p.client ?? ""} logo={logo} />
            <span className="min-w-0">
              <span className="block truncate">{shortName(p.client)}</span>
              <span className="sr-only">, </span>
              <span className="block truncate tabular-nums text-paper/65">
                {captionOf(p)}
                {date && <span className="sr-only">, {date}</span>}
              </span>
            </span>
          </span>
        </span>
      </PieceLink>
    </li>
  );
}

// Test data, for `next dev` only: the site that goes live is built without it.
const Demo = process.env.NODE_ENV === "production" ? null : lazy(() => import("./RecentWorkDemo"));

// Our newest pieces for client brands, as a row you can swipe or step through; each opens in the viewer, with sound. It's
// the first real work on the page, so the films are as large as still leaves a whole one, its title and its client on the
// screen together (work.css). It never says which clients are current. Content lives in src/content/recent.ts.
export function RecentWork() {
  const rail = useRef<HTMLUListElement>(null);
  const [{ brands, recent }, setData] = useState<RecentData>({ brands: ourBrands, recent: ourRecent });
  const list = useMemo(() => recent.map((p) => asPiece(p, brands)), [recent, brands]);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [recent]);

  // One Tab stop for the whole row, the piece that had the keyboard last; the arrow keys, Home and End move along it.
  // (-1: nobody has been in it yet. Every piece is a stop until then, and so it stays without JavaScript.)
  const [stop, setStop] = useState(-1);
  const behavior = () => (wantsLessMotion() ? "auto" : "smooth");
  const onKeyDown = (e: KeyboardEvent) => {
    if (isShortcut(e)) return;
    const to = { ArrowRight: stop + 1, ArrowLeft: stop - 1, Home: 0, End: list.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const card = rail.current?.children[to] as HTMLElement | undefined;
    if (!card) return;
    card.querySelector("a")?.focus({ preventScroll: true });
    card.scrollIntoView({ inline: "center", block: "nearest", behavior: behavior() });
  };
  // The arrows under the row go one piece on, or back, and take the Tab stop along to the first piece that's then in sight.
  const step = (dir: 1 | -1) => {
    const row = rail.current!;
    const start = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft);
    const lefts = [...row.children].map((card) => card.getBoundingClientRect().left - start);
    const to = Math.min(Math.max(lefts.findIndex((left) => left > -8) + dir, 0), lefts.length - 1);
    row.scrollBy({ left: lefts[to], behavior: behavior() });
    setStop(to);
  };

  const demo = Demo && (
    <Suspense>
      <Demo onData={setData} />
    </Suspense>
  );
  if (!recent.length) return demo;

  return (
    <section id="recent" className="section work-recent relative px-0!">
      <SectionHead id="recent" lines={["Fresh off", "the timeline."]} className="work-recent-head">
        The latest pieces we made for clients.
      </SectionHead>

      <div className="work-recent-row" data-start={edge.start || undefined}>
        <ul ref={rail} data-focus-group aria-label="Recent pieces" onKeyDown={onKeyDown} className="work-rail">
          {list.map((p, i) => (
            <Card
              key={`${p.id}-${i}`}
              p={p}
              list={list}
              date={recent[i].date}
              logo={brandOf(p.client, brands)?.logo}
              index={i}
              stop={!list[stop] || stop === i}
              onFocus={() => setStop(i)}
            />
          ))}
        </ul>
      </div>

      <div className="work-recent-foot">
        <div className={`gap-2 ${edge.start && edge.end ? "hidden" : "hidden sm:flex"}`}>
          {([-1, 1] as const).map((d) => (
            <IconButton
              key={d}
              onClick={() => step(d)}
              disabled={d === -1 ? edge.start : edge.end}
              label={d === -1 ? "Previous pieces" : "Next pieces"}
              className="size-14 text-lg"
            >
              {d === -1 ? "←" : "→"}
            </IconButton>
          ))}
        </div>
        <p className="work-recent-ask">
          <span>Want one like these?</span>{" "}
          <StartLink from="recent" service="content" className="work-ask">
            Start a project
          </StartLink>
        </p>
      </div>
      {demo}
    </section>
  );
}
