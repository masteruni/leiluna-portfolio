"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { brands as demoBrands, recent as demoRecent, type Brand, type RecentPiece } from "@/content/recent";
import { openClip } from "@/lib/showreel";
import { SectionHead } from "./SectionHead";
import { ArrowCircle, IconButton } from "./ui";

const isVideo = (src: string) => src.endsWith(".mp4");
const tileSizes = "(min-width: 640px) 24rem, 75vw";

// A video plays (muted, looping) only while its card is on screen, so a row of them doesn't all decode at once, and
// its file is only fetched once the card is near. The poster is a normal image underneath, so there's always a picture.
// A video without a `preview` only shows its poster here (the full file is often 15MB+); it still plays in full
// when tapped.
function Clip({ src, poster, still }: { src: string; poster?: string; still?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || still) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "50% 50%" });
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) ref.current?.play().catch(() => {});
        else ref.current?.pause();
      },
      { threshold: 0.5 },
    );
    pre.observe(el);
    // (watched again once the video is there, so a card that's already on screen starts)
    if (near) io.observe(el);
    return () => {
      pre.disconnect();
      io.disconnect();
    };
  }, [still, near]);
  return (
    <span ref={box} className="absolute inset-0">
      {poster && <Image src={poster} alt="" fill sizes={tileSizes} className="object-cover" />}
      {near && (
        <video
          ref={ref}
          src={src}
          muted
          loop
          playsInline
          preload="metadata"
          onPlaying={() => setStarted(true)}
          data-on={started || !poster || undefined}
          className="work-video"
        />
      )}
    </span>
  );
}

// A brand's round logo, or its first letter when there's no logo or the file is missing (a typo, a forgotten upload).
function BrandMark({ name, logo, size }: { name: string; logo?: string; size: 28 | 40 }) {
  const [failed, setFailed] = useState(false);
  const box = size === 28 ? "size-7 text-xs" : "size-10 text-base";
  if (!logo || failed) {
    const initial = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name.trim()))[0]?.segment ?? "?";
    return (
      <span aria-hidden className={`grid shrink-0 place-items-center rounded-full border border-line bg-ink-3 font-medium text-paper/80 ${box}`}>
        {initial}
      </span>
    );
  }
  return (
    <Image
      src={logo}
      alt=""
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full border border-line object-cover ${box}`}
    />
  );
}

// The card's picture, or a quiet branded panel if the file is missing, instead of a broken-image icon.
function CardImage({ src, alt, brand }: { src: string; alt: string; brand: string }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span role="img" aria-label={alt} className="absolute inset-0 grid place-items-center bg-ink-2 p-6 text-center">
        <span className="serif text-2xl text-paper/50">{brand}</span>
      </span>
    );
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={tileSizes}
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.04]"
    />
  );
}

function Card({ p, brands, index }: { p: RecentPiece; brands: Brand[]; index: number }) {
  const brand = brands.find((b) => b.name === p.brand);
  const video = isVideo(p.src);
  // Development only: point out entries that will look unfinished, once per card.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!brand) console.warn(`Recent work: "${p.brand}" isn't in \`brands\` (src/content/recent.ts), so it has no logo.`);
    if (video && !p.preview) console.warn(`Recent work: "${p.title}" has no \`preview\`, so its card shows only the poster.`);
  }, [brand, video, p.brand, p.title, p.preview]);
  const shape = video && p.vertical ? 9 / 16 : 4 / 5;
  const body = (
    <>
      <div className="work-piece-art">
        {video ? (
          <Clip src={p.preview ?? p.src} poster={p.poster} still={!p.preview} />
        ) : (
          <CardImage src={p.src} alt={`${p.title}, for ${p.brand}`} brand={p.brand} />
        )}
        {video && !p.link && (
          <span
            aria-hidden
            className="absolute bottom-4 left-4 grid size-12 place-items-center rounded-full bg-paper text-ink transition-colors duration-200 group-hover:bg-brand group-hover:text-on-brand"
          >
            <span className="ml-1 border-y-[7px] border-l-[11px] border-y-transparent border-l-current" />
          </span>
        )}
        {p.link && <ArrowCircle size="md" className="absolute bottom-4 left-4" />}
      </div>
      {/* a fixed height, so every picture in the row stands on the same line */}
      <div className="h-[8.75rem] pt-5">
        <p
          title={p.title}
          className="line-clamp-2 text-[1.3rem] font-medium leading-[1.2] tracking-[-0.02em] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-accent"
        >
          {p.title}
        </p>
        <div className="mt-3 flex min-w-0 items-center gap-3 text-[15px] leading-snug">
          <BrandMark name={p.brand} logo={brand?.logo} size={40} />
          <span className="min-w-0">
            <span className="block truncate" title={p.brand}>
              {p.brand}
            </span>
            <span className="block truncate text-paper/65">
              {p.kind}
              {p.date && `, ${p.date}`}
            </span>
          </span>
        </div>
      </div>
    </>
  );
  return (
    <li data-focus className="work-piece shrink-0 snap-start" style={{ "--shape": shape, "--size": index % 2 ? 0.86 : 1 } as CSSProperties}>
      {p.link ? (
        <a href={p.link} target="_blank" rel="noopener noreferrer" className="group block">
          {body}
          <span className="sr-only"> (opens the post in a new tab)</span>
        </a>
      ) : video ? (
        <button
          type="button"
          onClick={() => openClip({ src: p.src, poster: p.poster, title: `${p.title}, for ${p.brand}`, vertical: p.vertical })}
          className="group block w-full text-left"
        >
          {body}
          <span className="sr-only"> (play with sound)</span>
        </button>
      ) : (
        <div className="group">{body}</div>
      )}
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

// Our newest pieces for client brands, as a row you can swipe or step through. (It never says which clients are
// current: the label is "Brands we've worked with".) Content lives
// in src/content/recent.ts.
export function RecentWork() {
  const rail = useRef<HTMLUListElement>(null);
  const [{ brands, recent }, setData] = useState({ brands: demoBrands, recent: demoRecent });
  const [mode, setMode] = useState("demo");

  // Development only: ?data=worst|empty|one|many swaps in test data from src/content/recent.fixtures.ts (the
  // switch at the bottom of the page sets it). The whole branch is removed from production builds.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const sync = () => {
      const m = new URLSearchParams(window.location.search).get("data") ?? "demo";
      import("@/content/recent.fixtures").then(({ fixtures }) => {
        setMode(fixtures[m] ? m : "demo");
        setData(fixtures[m] ?? { brands: demoBrands, recent: demoRecent });
      });
    };
    sync();
    window.addEventListener("recent-data", sync);
    return () => window.removeEventListener("recent-data", sync);
  }, []);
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
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 24), behavior: reduce ? "auto" : "smooth" });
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
            Our newest pieces for the brands we&rsquo;ve created for.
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
        {recent.map((p, i) => (
          <Card key={`${p.src}-${i}`} p={p} brands={brands} index={i} />
        ))}
      </ul>

      <div className="mx-auto mt-6 box-content max-w-7xl px-5 sm:mt-10 sm:px-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-6 text-[15px] sm:gap-x-8">
            {/* (on phones the label has its own line, and the four logos theirs) */}
            <span className="text-paper/65 max-sm:w-full">Brands we&rsquo;ve worked with</span>
            {brands.map((b) => {
              // On phones the row shows logos only, to stay on one line; the names stay available to screen readers
              // and as a hover title.
              const inner = (
                <>
                  <BrandMark name={b.name} logo={b.logo} size={28} />
                  <span className="max-sm:sr-only">{b.name}</span>
                </>
              );
              return b.url ? (
                <a key={b.name} href={b.url} target="_blank" rel="noopener noreferrer" title={b.name} className="flex items-center gap-2.5 transition-colors hover:text-accent pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:max-sm:justify-center">
                  {inner}
                </a>
              ) : (
                <span key={b.name} title={b.name} className="flex items-center gap-2.5">
                  {inner}
                </span>
              );
            })}
        </div>
      </div>
      {toggle}
    </section>
  );
}
