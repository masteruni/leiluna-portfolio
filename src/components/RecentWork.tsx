"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Piece } from "@/content/library";
import { asPiece, brandOf, brands as realBrands, recent as realRecent, type Brand, type RecentPiece } from "@/content/recent";
import { wantsLessMotion } from "@/lib/still";
import { PieceArt } from "./PieceArt";
import { captionOf, shapeOf } from "./pieceLook";
import { SectionHead } from "./SectionHead";
import { IconButton } from "./ui";
import { PieceLink } from "./viewer/PieceLink";

// A brand's round logo, or its first letter when there's no logo or the file is missing (a typo, a forgotten upload).
function BrandMark({ name, logo }: { name: string; logo?: string }) {
  const [failed, setFailed] = useState(false);
  if (!logo || failed) {
    const initial = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name.trim()))[0]?.segment ?? "?";
    return (
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-ink-3 text-base font-medium text-paper/80">
        {initial}
      </span>
    );
  }
  return <Image src={logo} alt="" width={40} height={40} onError={() => setFailed(true)} className="size-10 shrink-0 rounded-full border border-line object-cover" />;
}

function Card({ p, list, date, logo, index }: { p: Piece; list: Piece[]; date?: string; logo?: string; index: number }) {
  return (
    <li data-focus className="work-piece shrink-0 snap-start" style={{ "--shape": shapeOf(p), "--size": index % 2 ? 0.86 : 1 } as CSSProperties}>
      <PieceLink p={p} list={list} className="group block">
        <span className="relative block">
          <PieceArt p={p} sizes="(min-width: 640px) 24rem, 75vw" />
          {p.kind === "video" && (
            <span
              aria-hidden
              className="absolute bottom-4 left-4 grid size-12 place-items-center rounded-full bg-paper text-ink transition-colors duration-200 group-hover:bg-brand group-hover:text-on-brand"
            >
              <span className="ml-1 border-y-[7px] border-l-[11px] border-y-transparent border-l-current" />
            </span>
          )}
        </span>
        {/* a fixed height, so every picture in the row stands on the same line */}
        <span className="block h-[8.75rem] pt-5">
          <span className="line-clamp-2 text-[1.3rem] font-medium leading-[1.2] tracking-[-0.02em] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-accent">
            {p.title}
          </span>
          <span className="sr-only">, for </span>
          <span className="mt-3 flex min-w-0 items-center gap-3 text-[15px] leading-snug">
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
      className="fixed bottom-4 left-1/2 z-[100] flex -translate-x-1/2 gap-0.5 rounded-full bg-[#e5e5e5] p-1 font-sans text-xs text-[#222] shadow-lg"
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

// Our newest pieces for client brands, as a row you can swipe or step through; each opens in the viewer, with sound.
// (It never says which clients are current.) Content lives in src/content/recent.ts.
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

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 24), behavior: wantsLessMotion() ? "auto" : "smooth" });
  };

  const toggle = process.env.NODE_ENV !== "production" ? <DataToggle mode={mode} /> : null;
  if (!recent.length) return toggle;

  return (
    <section id="recent" className="section relative px-0!">
      {/* box-content: the 80rem is the content's width, padding outside it, so this lines up with the other sections */}
      <div className="mx-auto box-content max-w-7xl px-5 sm:px-10">
        <div className="flex items-end justify-between gap-6">
          {/* one long line on a computer, two on a phone */}
          <SectionHead id="recent" lines={["Fresh off", "the timeline."]} lineClassName="lg:mr-[0.16em] lg:inline-block lg:align-top">
            The latest films and reels we made for clients.
          </SectionHead>
          <div className={`hidden gap-2 ${edge.start && edge.end ? "" : "sm:flex"}`}>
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
        </div>
      </div>

      {/* The row runs to the screen's edge but its first card lines up with the heading above. */}
      <ul
        data-focus-group
        ref={rail}
        aria-label="Recent pieces"
        className="work-rail section-body flex snap-x snap-mandatory items-end gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-4 [scrollbar-width:none] sm:scroll-px-10 sm:gap-6 sm:px-10 lg:scroll-px-[max(2.5rem,calc((100vw-80rem)/2))] lg:px-[max(2.5rem,calc((100vw-80rem)/2))] [&::-webkit-scrollbar]:hidden"
      >
        {list.map((p, i) => (
          <Card key={`${p.id}-${i}`} p={p} list={list} date={recent[i].date} logo={brandOf(p.client, brands)?.logo} index={i} />
        ))}
      </ul>
      {toggle}
    </section>
  );
}
