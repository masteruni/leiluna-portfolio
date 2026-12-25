"use client";

import { useLenis } from "lenis/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { pieces, type Piece } from "@/content/library";
import { services } from "@/content/site";
import { useGoToBrief } from "@/lib/anchor";
import { openBriefWith } from "@/lib/brief";
import { usePicks } from "@/lib/picks";
import { ignoreSecondTap } from "@/lib/secondTap";
import { wantsLessMotion } from "@/lib/still";
import { track } from "@/lib/track";
import { Closer, withPicks } from "./library/Closer";
import { FilterBar } from "./library/FilterBar";
import { Grid, type Ask, type Wall } from "./library/Grid";
import { boxOf, fold, paired, rows } from "./library/layout";
import { ResultsLine } from "./library/ResultsLine";
import { SAMPLES, Shelves } from "./library/Shelves";
import { addressOf, countOf, everything, isEverything, isFiltered, piecesIn, titleOf, viewFrom, type View } from "./library/view";
import { SectionHead } from "./SectionHead";
import { buttonClass } from "./ui";

const videoAndGraphics = services.find((s) => s.id === "content")!.title;
// A list up to this long simply shows everything: a button that hides one or two pieces isn't worth the extra tap.
const SHORT = 12;

// Tells the Library which view the address asks for: on arrival, and after Back, Forward or a link such as
// /?kind=product-ads#library. On its own, so only this waits for the address: the pieces are in the page from the start.
function Address({ onRead }: { onRead: (search: string) => void }) {
  const search = useSearchParams().toString();
  const read = useEffectEvent(onRead);
  useEffect(() => read(search), [search]);
  return null;
}

type Shown = {
  view: View;
  all: boolean; // every piece of a long list, not only the first ones
  asking: boolean; // "Something else" is chosen as the industry
  sent: boolean; // the view came with the address the page was opened at, not from a choice made here
  turn: number; // counts the changes, so every new set of pieces makes an entrance (the first is simply there)
  kept: Piece[]; // the picks as their tab was opened: a piece that's taken out keeps its place there until the visitor leaves
};

// The Library: every piece, to look through by format, kind of work and industry. A night island (dark in both themes), so
// the work plays against black like it does on a phone. With nothing chosen it opens on a wall of our best and a shelf for
// each format; any choice shows one set of pieces instead, and has an address of its own.
export function Library() {
  const [shown, setShown] = useState<Shown>({ view: everything, all: false, asking: false, sent: false, turn: 0, kept: [] });
  const { view, all, asking, sent, turn, kept } = shown;
  const picks = usePicks();
  const lenis = useLenis();
  const goToBrief = useGoToBrief();
  const section = useRef<HTMLElement>(null);
  const land = useRef<HTMLSpanElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const address = useRef(""); // the part of the address after the "?", as last read or written here

  // ── Changing what's on show ──

  // Where the page and the keyboard go once the new pieces are in place.
  const then = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    then.current?.();
    then.current = null;
  }, [shown]);
  const change = (next: Shown, after?: () => void) => {
    // (if the keyboard is among the pieces that go away, it carries on from the tab that's showing)
    const inside = results.current?.contains(document.activeElement);
    then.current = () => {
      if (inside) tabs.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
      after?.();
    };
    setShown(next);
  };
  const show = (next: View, more: Partial<Shown> = {}, after?: () => void) => {
    const same = next.tab === view.tab && next.kind === view.kind && next.industry === view.industry;
    change({ view: next, all: false, asking: false, sent: false, turn: same ? turn : turn + 1, kept: next.tab === "picks" ? picks : [], ...more }, after);
  };

  // Links to the Library (lib/anchor.ts) and the buttons below stop with the filters at the top of the screen, or right
  // under the header where it will be there: it leaves on the way down and comes back on the way up (Nav.tsx).
  useEffect(() => {
    const el = land.current;
    if (!el) return;
    const watch = new IntersectionObserver((seen) => el.toggleAttribute("data-above", seen.at(-1)!.boundingClientRect.top < 0));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const toFilters = (immediate = wantsLessMotion()) => {
    const el = land.current;
    if (!el) return;
    // (The watch above and Lenis hear of a scroll a moment late, so measure first: a screen reader goes to a button and
    // presses it at once.)
    if (el.getBoundingClientRect().top < 0) el.setAttribute("data-above", "");
    lenis?.resize();
    if (lenis) lenis.scrollTo(el, { duration: 1, immediate, force: true });
    else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  };
  // The filters follow along down the grid. A choice made there starts the pieces again at the first one (at once: all of
  // them have changed anyway), not somewhere above the visitor.
  const restart = () => {
    if (land.current && land.current.getBoundingClientRect().top < 0) toFilters(true);
  };

  // The visitor's choice goes into the address as well, so the view can be sent to someone.
  const choose = (part: Partial<View>, more?: Partial<Shown>) => {
    const next = { ...view, ...part };
    show(next, more, restart);
    const url = new URL(addressOf(next, window.location.search, window.location.hash), window.location.href);
    address.current = url.searchParams.toString();
    window.history.replaceState(null, "", url);
  };
  // It ends with #library only while the Library is on screen: with a # in the address, Back from another page goes to that
  // section, not to where the visitor was. (What the browser keeps with its step stays as it is: an open layer's mark, for
  // one.)
  useEffect(() => {
    let here = false;
    const watch = new IntersectionObserver((seen) => {
      const now = seen.at(-1)!.isIntersecting; // (the newest: a busy browser tells of "gone" and "back" in one go)
      const left = here && !now;
      here = now;
      const { pathname, search, hash } = window.location;
      if (pathname !== "/") return; // (the viewer shows its piece's own address)
      if (left && hash === "#library") window.history.replaceState(window.history.state, "", `/${search}`);
      else if (here && !hash && !isEverything(viewFrom(search))) window.history.replaceState(window.history.state, "", `/${search}#library`);
    });
    watch.observe(section.current!);
    return () => watch.disconnect();
  }, []);
  const read = (search: string) => {
    if (search === address.current) return;
    address.current = search;
    const next = viewFrom(search);
    if (addressOf(next) === addressOf(view)) return;
    // A page that was reloaded or come back to stays where the browser put it.
    const y = window.scrollY;
    const [arrival] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const again = !turn && arrival && arrival.type !== "navigate";
    show(next, { sent: true }, () => {
      if (again) window.scrollTo(0, y);
      else if (window.location.hash === "#library") {
        // (someone who was sent this link sees the header first, with our name in it: the filters stop below it)
        land.current?.setAttribute("data-above", "");
        toFilters(true);
      }
    });
  };

  // ── What's on show ──

  const mine = view.tab === "picks";
  const saved = mine ? picks : null;
  const list = useMemo(() => (saved ? paired([...kept, ...saved.filter((p) => !kept.includes(p))]) : piecesIn(view)), [view, kept, saved]);
  const first = list.length > SHORT ? fold(list) : list.length; // how many a long list starts with
  const folded = first < list.length && !all;
  const items = useMemo(() => (folded ? list.slice(0, first) : list), [list, folded, first]);
  const on = useMemo((): Wall => {
    const parts = [items.slice(0, first), items.slice(first)].filter((part) => part.length).map((part) => part.map(boxOf));
    return { s: rows(parts, "s", !folded), m: rows(parts, "m", !folded), l: rows(parts, "l", !folded) };
  }, [items, first, folded]);

  // The tile that ends a set of pieces: from "I like these" to the brief in one press.
  const count = picks.length;
  const ask = useMemo((): Ask => {
    const title = titleOf(view);
    return {
      title: mine ? "Found your style?" : "Want one like these?",
      text: count ? withPicks(count) : "Start a project",
      onClick: () => {
        track("Style requested", { piece: title });
        openBriefWith({ need: videoAndGraphics, message: mine ? undefined : `We'd like something like the "${title}" in your Library.` });
        goToBrief();
      },
    };
  }, [view, mine, count, goToBrief]);

  return (
    <section ref={section} id="library" className="library night section relative rounded-card sm:rounded-[2.5rem]">
      <Suspense fallback={null}>
        <Address onRead={read} />
      </Suspense>
      <div className="mx-auto max-w-7xl">
        <div className="relative">
          <span ref={land} data-land aria-hidden className="library-land" />
          <SectionHead id="library" lines={["Every format.", "Every industry."]} className="library-head">
            {pieces.length} pieces, sorted by format, kind of work and industry. Open one, save what you like, and send it with your brief.
          </SectionHead>
        </div>

        {/* (the filters follow along until the last of the pieces, and leave with them) */}
        <div>
          <FilterBar
            view={view}
            saved={count}
            asking={asking}
            tabsRef={tabs}
            onTab={(tab) => choose(tab === "picks" ? { tab, kind: null, industry: null } : { tab })}
            onKind={(kind) => choose({ kind, ...(mine && { tab: "all" }) })}
            onIndustry={(industry) => choose({ industry, ...(mine && { tab: "all" }) })}
            onOther={() => choose({ industry: null, ...(mine && { tab: "all" }) }, { asking: true })}
            onSkip={() => results.current?.querySelector<HTMLElement>("[data-piece]")?.focus()}
          />

          {asking && (
            <div className="library-other">
              <p>Don’t see your industry?</p>
              <button
                type="button"
                onClick={() => {
                  track("Style requested", { piece: "another industry" });
                  openBriefWith({ message: "Could you show us what you'd make for our industry?", question: true });
                  goToBrief();
                }}
                className={buttonClass("outline", "md", "text-base!")}
              >
                Ask us
              </button>
            </div>
          )}
          <p role="status" className="sr-only">
            {asking && "Don’t see your industry? Ask us, right after the filters. "}
            {countOf(view, list.length)}
            {isFiltered(view) && ` in ${titleOf(view)}`}
          </p>

          <div key={turn} ref={results} id="library-pieces" role="tabpanel" aria-labelledby={`library-tab-${view.tab}`} data-mine={mine || undefined} className="library-results">
            {isEverything(view) ? (
              <Shelves
                entrance={turn > 0}
                onSeeAll={(tab) => {
                  ignoreSecondTap(); // (a piece will have taken the button's place, here and at the two below)
                  choose({ tab }, { all: true });
                }}
              />
            ) : (
              <>
                {mine || isFiltered(view) ? (
                  <ResultsLine view={view} list={list} sent={sent} onClear={() => choose({ kind: null, industry: null })} />
                ) : (
                  <h3 className="sr-only">{titleOf(view)}</h3>
                )}
                {view.tab === "sample-edits" && <p className="library-note">{SAMPLES}</p>}
                <Grid items={items} list={list} on={on} label={titleOf(view)} entrance part={first} ask={folded ? undefined : ask} />
                {list.length > SHORT && (
                  <div className="library-more">
                    {folded ? (
                      <button
                        type="button"
                        onClick={() => {
                          ignoreSecondTap();
                          track("Library expanded", { pieces: list.length });
                          // (the keyboard goes to the first of the new ones)
                          change({ ...shown, all: true }, () => results.current?.querySelectorAll<HTMLElement>("[data-piece]")[first]?.focus({ preventScroll: true }));
                        }}
                        className={buttonClass("outline", "lg", "text-base!")}
                      >
                        Show all {countOf(view, list.length)}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          ignoreSecondTap();
                          change({ ...shown, all: false }, () => toFilters());
                        }}
                        className="library-text-button"
                      >
                        Show less
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        {/* (a list that ends with the tile above needs no second question) */}
        {(isEverything(view) || folded) && <Closer picks={picks} />}
      </div>
    </section>
  );
}
