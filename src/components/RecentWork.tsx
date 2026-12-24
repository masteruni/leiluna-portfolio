"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Piece } from "@/content/library";
import { asPiece, brandOf, brands as realBrands, recent as realRecent, type Brand, type RecentPiece } from "@/content/recent";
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
              <span className="ml-1 border-y-[7px] border-l-[11px] border-y-transparent border-l-current" />
            </span>
          )}
        </span>
        {/* a fixed height, so every picture in the row stands on the same line */}
        <span className="work-piece-words">
          <span className="line-clamp-2 text-balance text-[1.1875rem] font-medium leading-[1.2] tracking-[-0.015em] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-accent">
            {p.title}
          </span>
          <span className="sr-only">, for </span>
          <span className="mt-2.5 flex min-w-0 items-center gap-2.5 text-[15px] leading-snug">
            <BrandMark name={p.client ?? ""} logo={logo} />
            <span className="min-w-0">
              <span className="block truncate">{p.client}</span>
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

// Dev-only switch between the real data and test data (break-ui). Plain chrome, not part of the design.
function DataToggle({ mode }: { mode: string }) {
  const modes = [
    ["demo", "Demo data"],
    ["worst", "Worst case"],
    ["empty", "Empty"],
    ["one", "One"],
    ["many", "24 pieces"],
  ] as const;
  return (
    <div
      role="group"
      aria-label="Recent work test data (development only)"
      className="fixed bottom-4 left-1/2 z-[70] flex -translate-x-1/2 gap-0.5 rounded-full bg-[#e5e5e5] p-1 font-sans text-xs text-[#222] shadow-lg"
    >
      {modes.map(([m, label]) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => {
            const url = new URL(window.location.href);
            if (m === "demo") url.searchParams.delete("data");
            else url.searchParams.set("data", m);
            history.replaceState(null, "", url);
            window.dispatchEvent(new Event("recent-data"));
          }}
          className={`rounded-full px-3 py-1.5 ${mode === m ? "bg-white shadow" : ""}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Our newest pieces for client brands, as a row you can swipe or step through; each opens in the viewer, with sound. It's
// the first real work on the page, so the films are as large as still leaves a whole one, its title and its client on the
// screen together (work.css). It never says which clients are current. Content lives in src/content/recent.ts.
export function RecentWork() {
  const rail = useRef<HTMLUListElement>(null);
  const [{ brands, recent }, setData] = useState<{ brands: Brand[]; recent: RecentPiece[] }>({ brands: realBrands, recent: realRecent });
  const [mode, setMode] = useState("demo");

  // Development only: ?data=worst|empty|one|many swaps in test data from src/content/recent.fixtures.ts (the
  // switch at the bottom of the page sets it). The whole branch is removed from production builds.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const sync = () => {
      const m = new URLSearchParams(window.location.search).get("data") ?? "demo";
      import("@/content/recent.fixtures").then(({ fixtures }) => {
        setMode(fixtures[m] ? m : "demo");
        setData(fixtures[m] ?? { brands: realBrands, recent: realRecent });
      });
    };
    sync();
    window.addEventListener("recent-data", sync);
    return () => window.removeEventListener("recent-data", sync);
  }, []);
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

  const behavior = () => (wantsLessMotion() ? "auto" : "smooth");
  const step = (dir: 1 | -1) => {
    const card = rail.current?.querySelector("li");
    if (card) rail.current!.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: behavior() });
  };

  // One Tab stop for the whole row, the piece that had the keyboard last; the arrow keys, Home and End move along it.
  // (-1: nobody has been in it yet. Every piece is a stop until then, and so it stays without JavaScript.)
  const [stop, setStop] = useState(-1);
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: stop + 1, ArrowLeft: stop - 1, Home: 0, End: list.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const card = rail.current?.children[to] as HTMLElement | undefined;
    if (!card) return;
    card.querySelector("a")?.focus({ preventScroll: true });
    card.scrollIntoView({ inline: "center", block: "nearest", behavior: behavior() });
  };

  const toggle = process.env.NODE_ENV !== "production" ? <DataToggle mode={mode} /> : null;
  if (!recent.length) return toggle;

  return (
    <section id="recent" className="section work-recent relative px-0!">
      <SectionHead id="recent" lines={["Fresh off", "the timeline."]} className="work-recent-head">
        The latest films and reels we made for clients.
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
      {toggle}
    </section>
  );
}
