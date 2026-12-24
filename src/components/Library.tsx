"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { industries, industriesOf, pieces, type Industry, type Piece } from "@/content/library";
import { useGoToBrief } from "@/lib/anchor";
import { openBriefWith } from "@/lib/brief";
import { spark } from "@/lib/spark";
import { track } from "@/lib/track";
import { columns, leadAbove, leadBeside, rows, screens, varied, type Arrangement, type Screen } from "./libraryLayout";
import { PieceArt } from "./PieceArt";
import { captionOf } from "./pieceLook";
import { SectionHead } from "./SectionHead";
import { buttonClass } from "./ui";
import { PieceLink } from "./viewer/PieceLink";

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

function Tile({ p, list, index, spot }: { p: Piece; list: Piece[]; index: number; spot: ReturnType<typeof spotOf> }) {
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
        <PieceLink p={p} list={list} data-focus="" className="group block">
          <PieceArt p={p} sizes={spot.sizes} />
          <span className="work-tile-caption">
            <span className="line-clamp-2 font-medium leading-[1.25] transition-colors duration-300 group-hover:text-accent">{p.title}</span>
            <span className="sr-only">, </span>
            <span className="mt-0.5 block truncate text-[0.87em] tabular-nums text-paper/65">{captionOf(p)}</span>
          </span>
        </PieceLink>
      </motion.div>
    </div>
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
  list,
  className = "",
}: {
  items: Piece[];
  list: Piece[]; // what the viewer steps through
  on: Record<Screen, Arrangement>;
  folded?: boolean; // more pieces are waiting behind "Show all": the grid fades out at the bottom
  gridRef?: RefObject<HTMLDivElement | null>;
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
            <Tile key={p.id} p={p} index={i} spot={spotOf(p.id, on)} list={list} />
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

  // Open the project brief with a note about what the visitor wants, then glide to it.
  const askFor = (message: string) => {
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
              <Grid items={r.items} on={r.on} list={list} className="mt-6" />
            </div>
          ))
        ) : (
          <Grid items={shown} on={opened} folded={!expanded} gridRef={grid} list={list} className="mt-8" />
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
                  requestAnimationFrame(() => grid.current?.querySelectorAll<HTMLElement>("[data-piece]")[FIRST]?.focus({ preventScroll: true })),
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
    </section>
  );
}
