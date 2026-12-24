"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { useLenis } from "lenis/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { industries, industriesOf, pieces, type Industry, type Piece } from "@/content/library";
import { useGoToBrief } from "@/lib/anchor";
import { openBriefWith } from "@/lib/brief";
import { useFocusTrap } from "@/lib/focus";
import { spark } from "@/lib/spark";
import { track } from "@/lib/track";
import { columns, leadAbove, leadBeside, rows, screens, shapeOf, varied, type Arrangement, type Screen } from "./libraryLayout";
import { SectionHead } from "./SectionHead";
import { buttonClass } from "./ui";

// Each industry gets its own tint in the Leiluna family, so what shows in a piece's place while it loads (and the artwork of a
// piece that has no file yet) reads as a different world.
const tint: Record<Industry, [string, string]> = {
  "Food & Beverage": ["#ff8a6b", "#ea6a8e"],
  "Beauty & Wellness": ["#f6a6bd", "#b06ab3"],
  "Real Estate": ["#c9b8a6", "#6a4c93"],
  Fitness: ["#ea6a8e", "#ff3d5a"],
  Fashion: ["#ffd1dc", "#a8436a"],
  "Tech & SaaS": ["#8e7cc3", "#3d6bff"],
  Education: ["#ffd27a", "#ea6a8e"],
  Hospitality: ["#ffb199", "#8e7cc3"],
  Automotive: ["#b8c4d6", "#ea6a8e"],
  "Home & Living": ["#d9c2a7", "#a8436a"],
  "Finance & Trading": ["#6bd6a0", "#3d6bff"],
  "Gaming & Creators": ["#b46bff", "#ff4fa3"],
};

const tintOf = (p: Piece): CSSProperties => {
  const [a, b] = tint[industriesOf(p)[0]];
  return { background: `linear-gradient(160deg, color-mix(in oklab, ${a} 34%, var(--ink-2)), color-mix(in oklab, ${b} 20%, var(--ink-2)))` };
};

const industryLabel = (p: Piece) => {
  const list = industriesOf(p);
  if (list.length === industries.length) return "Any industry";
  return list.length > 1 ? "Multi-industry" : list[0];
};

// The Library's shelves: vertical reels, every other video, graphics, and sample edits. A sample edit (a piece with
// `sample` in library.ts) was made on our own initiative, so it goes on its own shelf whatever its format and never
// sits among the work made for clients.
type Shelf = "reel" | "video" | "graphic" | "sample";
const shelfOf = (p: Piece): Shelf => (p.sample ? "sample" : p.kind === "graphic" ? "graphic" : p.format === "reel" ? "reel" : "video");
const shelves: { id: Shelf; label: string; one: string; many: string; note?: string }[] = [
  { id: "reel", label: "Reels", one: "reel", many: "reels" },
  { id: "video", label: "Videos", one: "video", many: "videos" },
  { id: "graphic", label: "Graphics", one: "graphic", many: "graphics" },
  {
    id: "sample",
    label: "Sample edits",
    one: "sample edit",
    many: "sample edits",
    note: "Made on our own to show a style. Not made for or with the brands shown.",
  },
];

// One shelf's pieces, in the order they're shown (graphics take turns by shape, so neighbours always differ).
const onShelf = (list: Piece[], s: Shelf) => {
  const items = list.filter((p) => shelfOf(p) === s);
  return s === "graphic" ? varied(items) : items;
};

// How closely a piece belongs to an industry it's listed under: made for that industry alone, shared with a few
// others, or a style that works for any brand. Used to put the closest pieces first when an industry is picked.
const closeness = (p: Piece) => {
  const n = industriesOf(p).length;
  return n === 1 ? 0 : n < industries.length ? 1 : 2;
};

// The image a tile shows (a video's poster, a graphic itself), also used to fly the tile into the viewer.
const tileImage = (p: Piece) => (p.kind === "video" ? p.poster : p.src);

// A tile's picture: the poster (or the graphic) first, over a tint that holds its place while it loads. A video loads
// once the tile is close to the screen and fades in over its poster when it's really playing, so there's never a flash
// or an empty frame.
function TileArt({ p, playing, near, sizes }: { p: Piece; playing: boolean; near: boolean; sizes: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing, near]);
  const still = tileImage(p);
  return (
    <>
      {/* (the caption below names the piece, so the picture itself needs no alt text) */}
      {still && <Image src={still} alt="" fill sizes={sizes} className={`object-cover ${p.format === "long" ? "object-top" : ""}`} />}
      {p.kind === "video" && near && (
        <video
          controlsList="nodownload noplaybackrate noremoteplayback"
          disablePictureInPicture
          disableRemotePlayback
          ref={ref}
          src={p.preview ?? p.src}
          muted
          loop
          playsInline
          preload="metadata"
          onPlaying={() => setStarted(true)}
          data-on={started || !still || undefined}
          className="work-video"
        />
      )}
    </>
  );
}

// The viewer's picture or player, or placeholder artwork (in the grid and the viewer) until a real file is added.
function PieceArt({ p, playing, large, slide = 0 }: { p: Piece; playing: boolean; large?: boolean; slide?: number }) {
  if (p.src && p.kind === "video") {
    return (
      <video controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture disableRemotePlayback
        src={p.src}
        poster={p.poster}
        autoPlay
        controls
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 size-full object-contain"
      />
    );
  }
  if (p.src) {
    const src = p.slides?.[slide] ?? p.src;
    // Long infographics open at full width and scroll inside the viewer.
    if (p.format === "long") {
      return (
        <div data-lenis-prevent className="absolute inset-0 overflow-y-auto overscroll-contain">
          <Image src={src} alt={`${p.style}: ${p.title}`} width={0} height={0} sizes="(min-width: 1024px) 480px, 92vw" className="h-auto w-full" />
        </div>
      );
    }
    return (
      <Image
        key={src}
        src={src}
        alt={`${p.style}: ${p.title}${p.slides ? `, ${p.slideLabels?.[slide] ?? `slide ${slide + 1} of ${p.slides.length}`}` : ""}`}
        fill
        sizes="90vw"
        className="object-contain"
      />
    );
  }

  const [a, b] = tint[industriesOf(p)[0]];
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(90% 60% at 20% 10%, color-mix(in oklab, ${a} 45%, transparent), transparent 65%),
            radial-gradient(70% 50% at 90% 95%, color-mix(in oklab, ${b} 40%, transparent), transparent 70%), var(--ink-2)`,
        }}
      />
      {p.kind === "graphic" ? (
        <>
          {/* dot grid + crop marks: a designer's canvas */}
          <div
            className="absolute inset-0 opacity-30"
            style={{ backgroundImage: "radial-gradient(color-mix(in oklab, var(--paper) 35%, transparent) 1px, transparent 1px)", backgroundSize: "14px 14px" }}
          />
          {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"].map((c) => (
            <span key={c} className={`absolute size-4 border-paper/50 ${c}`} />
          ))}
        </>
      ) : (
        <>
          {(p.format === "reel" || p.format === "portrait") && (
          <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-paper/30 bg-ink/30 backdrop-blur transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-110">
            <span className="ml-1 border-y-[7px] border-l-[11px] border-y-transparent border-l-paper" />
          </span>
          )}
          {/* scrubbing progress bar */}
          <span className="absolute inset-x-4 bottom-4 h-0.5 overflow-hidden rounded-full bg-paper/20">
            <span
              className="block h-full origin-left bg-brand"
              style={{ animation: playing ? "scrub 6s linear infinite" : "none", transform: playing ? undefined : "scaleX(0.35)" }}
            />
          </span>
        </>
      )}
      {large && <span className="serif absolute inset-x-4 bottom-16 text-5xl leading-[0.95] text-paper md:text-6xl">{p.style}</span>}
    </div>
  );
}

// One slide of the viewer giving way to the next. `instant` (an arrow-key press) skips the crossfade.
const slideFade: Variants = {
  enter: (instant: boolean) => (instant ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.02 }),
  center: (instant: boolean) => ({ opacity: 1, scale: 1, transition: { duration: instant ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] } }),
  exit: (instant: boolean) => ({ opacity: 0, scale: instant ? 1 : 0.98, transition: { duration: instant ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] } }),
};

// Where a tile sits on each of the three screen widths (CSS picks one), or hidden where that screen shows fewer pieces.
function spotOf(id: string, on: Record<Screen, Arrangement>) {
  const style: Record<string, string> = {};
  const hidden: string[] = [];
  const size = { s: 0, m: 0, l: 0 };
  for (const k of screens) {
    const spot = on[k].spots.get(id);
    if (!spot) {
      hidden.push(`work-off-${k}`);
      continue;
    }
    style[`--w-${k}`] = spot.width;
    style[`--at-${k}`] = spot.at;
    size[k] = spot.size;
  }
  return {
    style: style as CSSProperties,
    className: hidden.join(" "),
    // the picture's width, so each screen fetches an image of the right size
    sizes: `(min-width: 1280px) ${size.l || 1}px, (min-width: 768px) ${Math.round((size.m || 1) / 9)}vw, ${Math.round((size.s || 1) / 3.5)}vw`,
  };
}

function Tile({ p, onOpen, index, spot }: { p: Piece; onOpen: (opener: HTMLButtonElement) => void; index: number; spot: ReturnType<typeof spotOf> }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [near, setNear] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.45 });
    // Start loading a tile's video about a screen before it scrolls into view, and keep it once loaded.
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(el);
    pre.observe(el);
    return () => {
      io.disconnect();
      pre.disconnect();
    };
  }, []);

  const detail = p.kind === "video" ? (p.duration ?? "Reel") : p.slideLabels ? p.slideLabels.join(" / ") : p.slides && `${p.slides.length} slides`;

  // The outer box glides to the tile's new spot when the filters change; the inner one fades it in and out.
  return (
    <div className={`work-tile ${spot.className}`} style={spot.style}>
      <motion.div
        className="motion-reduce:opacity-100! motion-reduce:transform-none!"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        // Leaving is quicker than arriving, and never waits for the stagger.
        exit={{ opacity: 0, transition: { duration: 0.15, delay: 0 } }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: Math.min(index, 8) * 0.03 }}
      >
        <button ref={ref} type="button" onClick={(e) => onOpen(e.currentTarget)} data-tile data-focus className="group block w-full text-left">
          {/* The tile's own words name it ("Play Client interview edit, Multi-industry, 1:05"), so what a screen
              reader or voice control hears matches what's on screen. */}
          <span className="sr-only">{p.kind === "video" ? "Play" : "View"} </span>
          <span data-art className="work-tile-art" style={{ aspectRatio: shapeOf(p), ...tintOf(p) }}>
            <span className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]">
              {p.src ? <TileArt p={p} playing={visible && !reduce} near={near && !reduce} sizes={spot.sizes} /> : <PieceArt p={p} playing={visible && !reduce} />}
            </span>
          </span>
          <span className="work-tile-caption">
            <span className="line-clamp-2 font-medium leading-[1.25] transition-colors duration-300 group-hover:text-accent">{p.style}</span>
            <span className="sr-only">, </span>
            <span className="mt-0.5 flex min-w-0 gap-1.5 text-[0.87em] text-paper/65">
              <span className="min-w-0 truncate">{p.sample ? "Sample edit" : industryLabel(p)}</span>
              {detail && (
                <span className="-ml-1.5 shrink-0 whitespace-pre tabular-nums">, {detail}</span>
              )}
            </span>
          </span>
        </button>
      </motion.div>
    </div>
  );
}

function Lightbox({
  list,
  index,
  from,
  onClose,
  onStep,
  onContact,
}: {
  list: Piece[];
  index: number;
  from: DOMRect | null; // where the tile that opened the viewer sits on screen
  onClose: () => void;
  onStep: (d: number) => void;
  onContact: () => void;
}) {
  const p = list[index];
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  // The piece the viewer opened on flies out of its tile; pieces you step to afterwards just crossfade in.
  const [openedOn] = useState(p.id);
  const flying = !!from && !reduce && p.id === openedOn;
  const [landed, setLanded] = useState(!flying);

  // Open out of the tile: a copy of the tile's image travels from the tile to the viewer's frame (FLIP), then
  // hands over to the real player. It's a fixed overlay above the dialog, so the dialog's scrolling and fade
  // can't clip or dim it on the way.
  useLayoutEffect(() => {
    const el = frame.current;
    if (!flying || !from || !el) return;
    const to = el.getBoundingClientRect();
    const src = tileImage(p);
    const ghost = document.createElement("div");
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
      zIndex: "86",
      borderRadius: "1rem",
      pointerEvents: "none",
      transformOrigin: "top left",
      background: src ? `center / cover no-repeat url("${src}")` : "var(--ink-2)",
      backgroundPosition: p.format === "long" ? "top" : "center",
    });
    document.body.appendChild(ghost);
    const flight = ghost.animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transform: "none" },
      ],
      { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    flight.onfinish = () => {
      setLanded(true);
      // one more frame, so the real frame has painted before the copy goes
      requestAnimationFrame(() => ghost.remove());
    };
    return () => {
      flight.cancel();
      ghost.remove();
    };
    // Runs once, for the piece the viewer opened on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dialog = useRef<HTMLDivElement>(null);
  useFocusTrap(dialog, true);
  // Carousels flip through their slides first, then on to the next piece.
  const [at, setAt] = useState({ id: p.id, slide: 0 });
  const slide = at.id === p.id ? at.slide : 0;
  const slides = p.slides?.length ?? 0;
  // Arrow keys switch instantly (keyboard actions never animate); swipes and clicks keep the crossfade.
  const [instant, setInstant] = useState(false);
  const go = useCallback(
    (d: number, viaKey = false) => {
      setInstant(viaKey);
      const next = slide + d;
      if (next >= 0 && next < slides) setAt({ id: p.id, slide: next });
      else onStep(d);
    },
    [slide, slides, p.id, onStep],
  );
  useEffect(() => {
    closeRef.current?.focus();
  }, []);
  // Each piece is a new frame with its own buttons, so the button that had the keyboard goes with the old one: hand
  // the focus to the same button on the new frame.
  const lastFocus = useRef<string | null>(null);
  useEffect(() => {
    if (!dialog.current || dialog.current.contains(document.activeElement)) return;
    const same = [...dialog.current.querySelectorAll("button")].find((b) => b.getAttribute("aria-label") === lastFocus.current);
    (same ?? closeRef.current)?.focus({ preventScroll: true });
  }, [p.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1, true);
      if (e.key === "ArrowLeft") go(-1, true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, go]);
  // Warm the cache for whatever comes next (the following slide, or the next piece's poster/image),
  // so stepping through never shows an empty frame.
  useEffect(() => {
    const next = p.slides?.[slide + 1] ?? list[(index + 1) % list.length];
    const src = typeof next === "string" ? next : next.kind === "video" ? next.poster : next.src;
    if (!src) return;
    const img = new window.Image();
    img.src = src;
  }, [p, slide, index, list]);

  const media = {
    reel: "aspect-[9/16] h-[min(58vh,760px)] lg:h-[min(78vh,760px)]",
    square: "aspect-square w-[min(88vw,680px)] lg:w-auto lg:h-[min(70vh,680px)]",
    portrait: "aspect-[4/5] h-[min(58vh,720px)] lg:h-[min(74vh,720px)]",
    tall: "aspect-[3/4] h-[min(58vh,760px)] lg:h-[min(76vh,760px)]",
    wide: "aspect-video w-[min(92vw,1000px)] lg:w-[min(60vw,900px)]",
    landscape: "aspect-[4/3] w-[min(92vw,900px)] lg:w-auto lg:h-[min(74vh,680px)]",
    long: "w-[min(92vw,480px)] h-[min(62vh,820px)] lg:h-[min(82vh,820px)]",
  }[p.format];

  return (
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.style}, ${industriesOf(p).join(", ")}`}
      data-lenis-prevent // (the page behind is held still, but this scrolls and zooms)
      onFocusCapture={(e) => {
        lastFocus.current = e.target.getAttribute("aria-label");
      }}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-ink px-4 pb-4 pt-20 sm:p-8 pointer-fine:bg-ink/95 pointer-fine:backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        key={p.id}
        className="flex max-h-full w-full max-w-[1320px] flex-col items-center gap-6 overflow-y-auto overscroll-contain lg:flex-row lg:items-end lg:justify-center lg:gap-12"
        // When the piece flies in from its tile, the frame mustn't also slide: it's measured as it mounts.
        initial={flying ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          ref={frame}
          style={{ opacity: landed || p.id !== openedOn ? 1 : 0, ...tintOf(p) }}
          className={`relative max-w-full shrink-0 overflow-hidden rounded-2xl ${media} ${p.kind === "graphic" ? "[touch-action:pan-y_pinch-zoom]" : ""}`}
          // A horizontal swipe moves through slides, then on to the next piece. Videos are left alone so the
          // native scrub bar keeps working.
          // A quick flick counts as much as a long drag.
          onPanEnd={
            p.kind === "graphic"
              ? (_, info) => {
                  if (document.documentElement.hasAttribute("data-zoomed")) return; // moving around a zoomed picture
                  const dx = Math.abs(info.offset.x) > 40 ? info.offset.x : Math.abs(info.velocity.x) > 500 ? info.velocity.x : 0;
                  if (dx) go(dx < 0 ? 1 : -1);
                }
              : undefined
          }
        >
          <AnimatePresence initial={false} mode="popLayout" custom={instant}>
            <motion.div
              key={`${p.id}-${slide}`}
              className="absolute inset-0"
              custom={instant}
              variants={slideFade}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <PieceArt p={p} playing large slide={slide} />
            </motion.div>
          </AnimatePresence>
          {slides > 1 && (
            <>
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => go(d)}
                  aria-label={d < 0 ? "Previous slide" : "Next slide"}
                  className={`absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-ink/60 text-paper backdrop-blur transition-opacity hover:bg-ink/80 ${
                    d < 0 ? "left-3" : "right-3"
                  } ${(d < 0 ? slide === 0 : slide === slides - 1) ? "pointer-events-none opacity-0" : ""}`}
                >
                  {d < 0 ? "←" : "→"}
                </button>
              ))}
              {p.slideLabels ? (
                <>
                  {/* which side of the comparison this is, big and unmistakable */}
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute left-3 top-3 rounded-full px-4 py-1.5 text-sm font-semibold shadow-lg ${
                      slide === slides - 1 ? "bg-brand text-on-brand" : "bg-ink/80 text-paper backdrop-blur"
                    }`}
                  >
                    {p.slideLabels[slide]}
                  </span>
                  <div role="group" aria-label="Compare" className="absolute inset-x-0 bottom-3 flex justify-center">
                    <div className="flex gap-1 rounded-full bg-ink/70 p-1 backdrop-blur">
                      {p.slideLabels.map((label, i) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setAt({ id: p.id, slide: i })}
                          aria-pressed={i === slide}
                          className={`rounded-full px-4 py-1.5 text-sm press pointer-coarse:min-h-11 ${
                            i === slide ? "bg-paper text-ink" : "text-paper/75 hover:text-paper"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
              <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                {p.slides!.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAt({ id: p.id, slide: i })}
                    aria-label={`Slide ${i + 1}`}
                    aria-current={i === slide}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ease-[var(--ease-out)] ${i === slide ? "w-5 bg-brand" : "w-1.5 bg-paper/50 hover:bg-paper"}`}
                  />
                ))}
              </div>
              )}
            </>
          )}
        </motion.div>
        <div className="w-full max-w-sm shrink-0 lg:w-80">
          <p className="text-[13px] text-accent">
            {p.kind === "video"
              ? `${p.format === "reel" ? "Reel" : "Video"}${p.duration ? `, ${p.duration}` : ""}`
              : slides
                ? p.slideLabels
                  ? `${p.slideLabels[slide]}, ${slide + 1} of ${slides}`
                  : `Carousel, slide ${slide + 1} of ${slides}`
                : p.format === "long"
                  ? "Graphic, scroll to read"
                  : "Graphic"}
          </p>
          <h3 className="mt-3 font-display text-4xl font-semibold leading-[0.95] tracking-[-0.03em]">{p.style}</h3>
          <p className="serif mt-2 text-2xl text-paper/70">{p.title}</p>
          {p.sample && (
            <p className="mt-4 text-sm text-paper/60">A sample edit to show the style. Not made for or with {p.sample}.</p>
          )}
          <dl className="mt-8 space-y-3 text-sm">
            <div className="flex justify-between border-t border-line pt-3">
              <dt className="text-muted">{industriesOf(p).length > 1 && industriesOf(p).length < industries.length ? "Industries" : "Industry"}</dt>
              <dd className="max-w-[14rem] text-right">
                {industriesOf(p).length === industries.length ? "Any industry" : industriesOf(p).join(", ")}
              </dd>
            </div>
            {p.tools && (
              <div className="flex justify-between gap-6 border-t border-line pt-3">
                <dt className="text-muted">Made with</dt>
                <dd className="text-right">{p.tools.join(", ")}</dd>
              </div>
            )}
          </dl>
          <button
            type="button"
            onClick={onContact}
            className={buttonClass("primary", "md", "mt-8")}
          >
            I want this style
          </button>
          <div className="mt-8 flex items-center gap-3 text-[13px] text-muted">
            <button type="button" onClick={() => onStep(-1)} className={buttonClass("outline", "sm")} aria-label="Previous piece">
              ←
            </button>
            <span className="tabular-nums">
              {index + 1} of {list.length}
            </span>
            <button type="button" onClick={() => onStep(1)} className={buttonClass("outline", "sm")} aria-label="Next piece">
              →
            </button>
          </div>
          <p className="mt-4 hidden text-xs text-muted lg:block" aria-hidden>
            Arrow keys to browse, Esc to close
          </p>
        </div>
      </motion.div>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className={buttonClass("solid", "md", "absolute right-5 top-5 sm:right-10 sm:top-6")}
      >
        Close ✕
      </button>
    </motion.div>
  );
}

// How many pieces one format shows before "Show all". A filter with only a few more than that simply shows everything;
// a button hiding one or two pieces isn't worth the extra tap.
const FIRST = 8;
const FOLD_FROM = FIRST + 5;

// How a shelf is arranged on each screen while every format is showing. Each has its own rhythm: reels are led by one
// big piece with small ones around it, videos by a wide one with two beside it, graphics hang in rows of mixed shapes,
// and the sample edits are a side shelf of small tiles, so they don't take the room the client work has. A shelf with
// too few pieces for that (after picking an industry) falls back to plain columns.
function arrangeShelf(id: Shelf, items: Piece[]): Record<Screen, Arrangement> {
  const n = items.length;
  const plain = (cols: number, on: Screen, most = cols) => columns(items.slice(0, n <= most + 1 ? n : most), cols, on);
  if (id === "sample") return { s: plain(2, "s"), m: columns(items.slice(0, 4), 4, "m"), l: columns(items.slice(0, 6), 6, "l") };
  if (id === "graphic") {
    const hang = (perRow: number, on: Screen) => (n < perRow ? plain(perRow, on) : rows(items.slice(0, n < perRow * 2 ? perRow : perRow * 2), perRow, on));
    return { s: hang(2, "s"), m: hang(3, "m"), l: hang(4, "l") };
  }
  const alike = items.every((p) => p.format === items[0].format);
  const led = (side: number, cols: number, on: Screen) => (alike && n > side * 2 ? leadBeside(items, side, on) : plain(cols, on));
  return {
    s: alike && n > 2 ? leadAbove(items, "s") : plain(2, "s"),
    m: id === "reel" ? led(2, 3, "m") : led(1, 3, "m"),
    l: id === "reel" ? led(4, 4, "l") : led(1, 4, "l"),
  };
}

// The grid: every tile placed by libraryLayout.ts.
function Grid({
  items,
  on,
  folded = false,
  gridRef,
  onOpen,
  className = "",
}: {
  items: Piece[];
  on: Record<Screen, Arrangement>;
  folded?: boolean; // more pieces are waiting behind "Show all": the grid fades out at the bottom
  gridRef?: RefObject<HTMLDivElement | null>;
  onOpen: (p: Piece, opener: HTMLButtonElement) => void;
  className?: string;
}) {
  const heights = { "--h-s": on.s.height, "--h-m": on.m.height, "--h-l": on.l.height } as CSSProperties;
  return (
    <div ref={gridRef} data-focus-group className={`@container relative ${className}`}>
      {/* holds the height: container units only resolve inside the container, not on it */}
      <div aria-hidden className="work-grid-height" style={heights} />
      {/* (`initial={false}`: the first pieces are simply there, with or without JavaScript) */}
      <AnimatePresence initial={false}>
        {items
          .filter((p) => screens.some((k) => on[k].spots.has(p.id)))
          .map((p, i) => (
            <Tile key={p.id} p={p} index={i} spot={spotOf(p.id, on)} onOpen={(el) => onOpen(p, el)} />
          ))}
      </AnimatePresence>
      {/* the folded grid fades out at the bottom, so it reads as "there's more" */}
      {folded && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink to-transparent" />}
    </div>
  );
}

// A night island (dark in both themes), so the work plays against black like it does on a phone.
// Two ways to narrow it down: a format (the bar that stays in reach while the grid scrolls) and an industry (every
// one in view on a computer, the phone's own picker on a phone). With every format showing, the pieces sit on labelled
// shelves, each arranged its own way, with the sample edits on a shelf of their own; picking a shelf opens it in full.
export function Library() {
  const [shelf, setShelf] = useState<"all" | Shelf>("all");
  const [industry, setIndustry] = useState<"All" | Industry>("All");
  // Which filter combination was expanded, so changing a filter folds the grid back to its first pieces.
  const [expandedFor, setExpandedFor] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const showAll = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [openedFrom, setOpenedFrom] = useState<DOMRect | null>(null); // the tile it opened out of
  // The tile that opened the viewer, so focus goes back there when it closes.
  const opener = useRef<HTMLButtonElement | null>(null);
  const lenis = useLenis();
  const goToBrief = useGoToBrief();

  // Everything for the chosen industry: pieces made for it first, then ones it shares, then styles for any brand.
  const inIndustry = useMemo(
    () => (industry === "All" ? pieces : pieces.filter((p) => industriesOf(p).includes(industry)).sort((a, b) => closeness(a) - closeness(b))),
    [industry],
  );
  // ...in the chosen format. With every format showing they run shelf by shelf, which is also the order the viewer
  // steps through them.
  const list = useMemo(
    () => (shelf === "all" ? shelves.flatMap((s) => onShelf(inIndustry, s.id)) : inIndustry.filter((p) => shelfOf(p) === shelf)),
    [inIndustry, shelf],
  );
  // How many pieces each industry chip would show, given the current format. An industry with none isn't offered.
  const perIndustry = useMemo(() => {
    const m = new Map<Industry, number>();
    pieces
      .filter((p) => shelf === "all" || shelfOf(p) === shelf)
      .forEach((p) => industriesOf(p).forEach((ind) => m.set(ind, (m.get(ind) ?? 0) + 1)));
    return m;
  }, [shelf]);

  const shelfRows = useMemo(
    () =>
      shelves.flatMap((s) => {
        const items = onShelf(inIndustry, s.id);
        return items.length ? [{ ...s, items, on: arrangeShelf(s.id, items) }] : [];
      }),
    [inIndustry],
  );
  const offered = industries.filter((ind) => perIndustry.get(ind));
  // One format: its first pieces, then "Show all".
  const filterKey = `${shelf}|${industry}`;
  const expanded = expandedFor === filterKey || list.length < FOLD_FROM;
  const shown = expanded ? list : list.slice(0, FIRST);
  const opened = { s: columns(shown, 2, "s"), m: columns(shown, 3, "m"), l: columns(shown, 4, "l") };

  // Open the project brief with a note about what the visitor wants, then glide to it (the viewer, if open,
  // closes first). Same flow as "I want this" in Pick a format.
  const askFor = (message: string) => {
    setOpen(null);
    openBriefWith({ need: "Content Creation & Production", message });
    goToBrief();
  };

  // Back to the top of the filters, so a visitor who changed the grid from far down isn't left below it.
  const toTop = (immediate = false) =>
    requestAnimationFrame(() => {
      const t = top.current;
      if (!t) return;
      if (lenis) lenis.scrollTo(t, { offset: -96, duration: 1, immediate, force: true });
      else t.scrollIntoView({ behavior: immediate ? "auto" : "smooth", block: "start" });
    });
  // A new filter chosen from the bar while it follows along down the grid: the results start again at their first piece
  // (at once, since everything in view has changed anyway) instead of ending somewhere above the visitor.
  const restart = () => {
    if ((top.current?.getBoundingClientRect().top ?? 0) < 0) toTop(true);
  };

  useEffect(() => {
    if (open !== null) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);

  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, [setOpen]);

  const openPiece = (p: Piece, el: HTMLButtonElement) => {
    opener.current = el;
    setOpenedFrom((el.querySelector("[data-art]") ?? el).getBoundingClientRect());
    track("Library piece opened", { piece: p.id, kind: p.kind });
    setOpen(list.indexOf(p));
  };

  const current = shelves.find((s) => s.id === shelf);
  const noun = list.length === 1 ? (current?.one ?? "piece") : (current?.many ?? "pieces");

  return (
    <section id="library" className="night section relative rounded-card sm:rounded-[2.5rem]">
      <div className="mx-auto max-w-7xl">
        <SectionHead id="library" lines={["Every format.", "Every industry."]}>
          Not case studies, just the craft. Single reels, edits and graphics across industries, so you can find your style
          before we ever talk.
        </SectionHead>

        <div ref={top} className="section-body" />
        {/* format: one line of words that stays in reach while the grid scrolls. On a phone the industry sits at its end
            as the phone's own picker; on a computer all of them are in view below. */}
        <div className="work-filters sticky-below-header sticky z-20 -mx-5 flex items-stretch border-b border-line bg-ink px-5 sm:-mx-10 sm:px-10">
          <div ref={tabs} role="group" aria-label="Filter by format" className="work-tabs">
            {([{ id: "all", label: "Everything" }, ...shelves] as const).map((s) => {
              const n = s.id === "all" ? inIndustry.length : onShelf(inIndustry, s.id).length;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!n}
                  aria-pressed={shelf === s.id}
                  onClick={(e) => {
                    if (shelf !== s.id) spark(e);
                    setShelf(s.id);
                    setOpen(null);
                    restart();
                  }}
                  className="work-tab"
                >
                  {s.label}
                  <span className="work-tab-count">{n}</span>
                </button>
              );
            })}
          </div>
          <label className="work-pick sm:hidden" data-on={industry !== "All" || undefined}>
            <span aria-hidden className="truncate">
              {industry === "All" ? "Industry" : industry}
            </span>
            <span aria-hidden className="work-pick-arrow" />
            <select aria-label="Filter by industry" value={industry} onChange={(e) => {
                setIndustry(e.target.value as typeof industry);
                restart();
              }}>
              <option value="All">All industries</option>
              {offered.map((ind) => (
                <option key={ind} value={ind}>
                  {ind} ({perIndustry.get(ind)})
                </option>
              ))}
            </select>
          </label>
          {industry !== "All" && (
            <button
              type="button"
              onClick={() => {
                setIndustry("All");
                restart();
              }}
              className="press ml-auto hidden shrink-0 items-center gap-2 self-center rounded-full bg-brand px-4 py-2 text-sm font-medium text-on-brand sm:flex pointer-coarse:min-h-11"
            >
              <span className="sr-only">Clear the industry filter: </span>
              {industry}
              <span aria-hidden>✕</span>
            </button>
          )}
        </div>

        <div role="group" aria-label="Filter by industry" className="work-industries hidden sm:flex">
          {(["All", ...offered] as const).map((ind) => (
            <button
              key={ind}
              type="button"
              aria-pressed={industry === ind}
              onClick={(e) => {
                if (industry !== ind) spark(e);
                setIndustry(ind);
              }}
              className="work-industry"
            >
              {ind === "All" ? "All industries" : ind}
              {ind !== "All" && <span className="work-industry-count">{perIndustry.get(ind)}</span>}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[15px] text-paper/65">
          <p aria-live="polite">
            {shelf === "all" || expanded ? list.length : `Showing ${shown.length} of ${list.length}`} {noun}
            {industry !== "All" && ` for ${industry}`}
            <span className="hidden sm:inline">. Tap any piece to open it.</span>
          </p>
          <button
            type="button"
            onClick={() => {
              track("Style requested", { piece: "another industry" });
              askFor("We'd like to see what you'd make for our industry: ");
            }}
            className="underline decoration-paper/30 underline-offset-4 transition-colors hover:text-paper pointer-coarse:min-h-11"
          >
            Don&apos;t see your industry? Ask us
          </button>
        </div>
        {current?.note && <p className="mt-2 text-[15px] text-paper/70">{current.note}</p>}

        {shelf === "all" ? (
          shelfRows.map((r) => (
            <div key={r.id} className="mt-14 first-of-type:mt-8 sm:mt-20 sm:first-of-type:mt-10">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="whitespace-nowrap font-display text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">{r.label}</h3>
                {/* (only on the screens where some pieces are left out) */}
                {screens.some((k) => r.on[k].spots.size < r.items.length) && (
                  <button
                    type="button"
                    onClick={() => {
                      setShelf(r.id);
                      setExpandedFor(`${r.id}|${industry}`); // they asked for all of them: no second "Show all"
                      track("Library expanded", { pieces: r.items.length });
                      toTop();
                      // this button goes with the shelves, so the keyboard carries on from the format now showing
                      requestAnimationFrame(() => tabs.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true }));
                    }}
                    className={`shrink-0 text-base text-paper/85 underline decoration-paper/30 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent pointer-coarse:min-h-11 ${screens.filter((k) => r.on[k].spots.size === r.items.length).map((k) => `work-off-${k}`).join(" ")}`}
                  >
                    See all {r.items.length} {r.many}
                  </button>
                )}
              </div>
              {r.note && <p className="mt-3 text-[15px] text-paper/70">{r.note}</p>}
              <Grid items={r.items} on={r.on} onOpen={openPiece} className="mt-6" />
            </div>
          ))
        ) : (
          <Grid items={shown} on={opened} folded={!expanded} gridRef={grid} onOpen={openPiece} className="mt-8" />
        )}

        {shelf !== "all" && !expanded && (
          <div className="mt-8 flex justify-center">
            <button
              ref={showAll}
              type="button"
              onClick={() => {
                setExpandedFor(filterKey);
                track("Library expanded", { pieces: list.length });
                // Keyboard users carry on from the first newly shown piece rather than losing their place.
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => grid.current?.querySelectorAll<HTMLButtonElement>("button[data-tile]")[FIRST]?.focus({ preventScroll: true })),
                );
              }}
              className={buttonClass("outline", "lg", "gap-3")}
            >
              Show all {list.length} {noun}
              <span className="rounded-full bg-paper/10 px-2 py-0.5 text-xs tabular-nums text-muted">+{list.length - FIRST}</span>
            </button>
          </div>
        )}
        {shelf !== "all" && expanded && list.length >= FOLD_FROM && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setExpandedFor(null);
                // Fold back, then return to the top of the Library so the visitor isn't left far below it, with
                // keyboard focus on the "Show all" button that takes this one's place.
                toTop();
                requestAnimationFrame(() => requestAnimationFrame(() => showAll.current?.focus({ preventScroll: true })));
              }}
              className={buttonClass("outline", "lg", "gap-3")}
            >
              Show less
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {open !== null && list[open] && (
          <Lightbox
            list={list}
            index={open}
            from={openedFrom}
            onClose={close}
            onStep={(d) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length))}
            onContact={() => {
              const p = list[open];
              track("Style requested", { piece: p.id });
              askFor(`We'd like something in the style of your "${p.style}" piece ("${p.title}").`);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
