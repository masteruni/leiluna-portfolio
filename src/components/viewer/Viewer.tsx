"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { Piece } from "@/content/library";
import { useOverlay } from "@/lib/overlay";
import { useStill } from "@/lib/still";
import { closeViewer, pieceUrl, reopenViewer, stepViewer, useViewer, type ViewerState } from "@/lib/viewer";
import { useWant } from "@/lib/want";
import { shapeOf, stillOf, tintOf } from "../pieceLook";
import { buttonClass, IconButton } from "../ui";
import { SharePiece } from "./PieceActions";
import { PieceMedia } from "./PieceMedia";
import { PieceText } from "./PieceText";
import { SaveButton } from "./SaveButton";

const frameSizes = "(min-width: 1024px) 60vw, 92vw";

// The tile of a piece on the page behind (Next keeps the page before in the document, hidden).
const tileOf = (p: Piece) => [...document.querySelectorAll<HTMLElement>(`[data-piece="${p.id}"]`)].find((el) => el.getClientRects().length > 0);

// Full-screen, over whatever page it was opened from: the piece large, what it is, and three things to do with it (ask for
// this style, save it, send it to someone). While it's open the address bar shows the piece's own page (/library/<id>), so
// the link can simply be copied; Back closes it (lib/overlay.ts).
export function Viewer() {
  const { open, list, index } = useViewer();
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const p = list[index];
  useOverlay(dialog, {
    open,
    name: "viewer",
    url: p && pieceUrl(p),
    onClose: closeViewer,
    onReopen: () => reopenViewer(window.location.pathname.split("/").pop() ?? ""),
    focus: closeButton,
    returnTo: () => p && tileOf(p),
  });
  // A link inside it has led to another page.
  const pathname = usePathname();
  const moved = useEffectEvent(() => {
    if (!pathname.startsWith("/library/")) closeViewer();
  });
  useEffect(() => moved(), [pathname]);

  return <AnimatePresence>{open && p && <Dialog key="viewer" dialog={dialog} closeButton={closeButton} />}</AnimatePresence>;
}

// Opens out of the tile: a copy of the tile's picture travels to the viewer's frame, which then takes over. The copy lies
// above the dialog, so the dialog's fade can't dim it on the way.
function useFlight(frame: RefObject<HTMLElement | null>, from: ViewerState["from"], p: Piece) {
  const still = useStill();
  const [flies] = useState(!!from && !still);
  const [landed, setLanded] = useState(!flies);
  useLayoutEffect(() => {
    const el = frame.current;
    if (!flies || !from || !el) return;
    const to = el.getBoundingClientRect();
    const picture = from.picture ?? stillOf(p);
    const copy = document.createElement("div");
    copy.setAttribute("aria-hidden", "true");
    Object.assign(copy.style, {
      position: "fixed",
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
      zIndex: "86",
      borderRadius: "1rem",
      pointerEvents: "none",
      transformOrigin: "top left",
      background: picture ? `${p.format === "long" ? "top" : "center"} / cover no-repeat url("${picture}")` : "var(--ink-2)",
    });
    document.body.appendChild(copy);
    const { rect } = from;
    const flight = copy.animate(
      [{ transform: `translate(${rect.left - to.left}px, ${rect.top - to.top}px) scale(${rect.width / to.width}, ${rect.height / to.height})` }, { transform: "none" }],
      { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    flight.onfinish = () => {
      setLanded(true);
      // one more frame, so the real one has painted before the copy goes
      requestAnimationFrame(() => copy.remove());
    };
    return () => {
      flight.cancel();
      copy.remove();
    };
    // Once, for the piece the viewer opened on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return landed;
}

function Dialog({ dialog, closeButton }: { dialog: RefObject<HTMLDivElement | null>; closeButton: RefObject<HTMLButtonElement | null> }) {
  const { list, index, from } = useViewer();
  const p = list[index];
  const present = useIsPresent(); // false while it fades out: the sound stops at once
  const want = useWant();
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [openedOn] = useState(p.id);
  const landed = useFlight(frame, from, p);

  // Carousels go through their slides first, then on to the next piece. Arrow keys switch at once (keyboard actions never
  // animate); swipes and clicks keep the crossfade.
  const [at, setAt] = useState({ id: p.id, slide: 0 });
  const slides = p.compare ? 0 : (p.slides?.length ?? 0);
  const slide = at.id === p.id ? at.slide : 0;
  const [instant, setInstant] = useState(false);
  const [said, setSaid] = useState(""); // for screen readers: what each step came to
  const showSlide = (n: number) => {
    setAt({ id: p.id, slide: n });
    setSaid(p.slideLabels?.[n] ?? `Slide ${n + 1} of ${slides}`);
  };
  const step = (d: number) => {
    const to = (index + d + list.length) % list.length;
    stepViewer(d);
    setSaid(`${list[to].title}, ${to + 1} of ${list.length}`);
  };
  const go = (d: number, viaKey = false) => {
    setInstant(viaKey);
    if (slide + d >= 0 && slide + d < slides) showSlide(slide + d);
    else step(d);
  };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d || !present || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    // in the player and on the before-and-after line the arrow keys have a job of their own
    if (e.target instanceof Element && e.target.closest("video, input")) return;
    go(d, true);
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // A new piece starts at the top. Its frame has buttons of its own, so if the keyboard was on one of the last piece's, it
  // goes to Close.
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
    if (dialog.current && !dialog.current.contains(document.activeElement)) closeButton.current?.focus({ preventScroll: true });
  }, [p.id, dialog, closeButton]);

  // What comes next is fetched ahead, so stepping on never shows an empty frame.
  const after = list[(index + 1) % list.length];
  const nextPicture = slides && slide < slides - 1 ? p.slides![slide + 1] : after.kind === "graphic" ? after.src : null;
  const nextPoster = nextPicture ? null : after.poster;

  return (
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-title"
      aria-describedby="viewer-about"
      data-lenis-prevent // (the page behind is held still, but this scrolls and zooms)
      className="viewer night"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
      <div className="viewer-top">
        <SaveButton p={p} />
        <SharePiece key={p.id} p={p} />
        <button ref={closeButton} type="button" onClick={closeViewer} className="viewer-tool press ml-auto">
          Close <X aria-hidden className="size-5" />
        </button>
      </div>

      <div ref={scroller} className="viewer-scroll">
        <div className="viewer-stage" onClick={(e) => e.target === e.currentTarget && window.matchMedia("(pointer: fine)").matches && closeViewer()}>
          <motion.div
            key={p.id}
            ref={frame}
            data-instant={instant || p.id === openedOn || undefined}
            className="viewer-frame"
            style={
              {
                "--shape": p.compare?.shape ?? shapeOf(p),
                ...tintOf(p),
                // the tile's own picture holds the place until the large one has loaded
                ...(p.id === openedOn && from?.picture ? { background: `${p.format === "long" ? "top" : "center"} / cover no-repeat url("${from.picture}")` } : {}),
                opacity: landed || p.id !== openedOn ? undefined : 0,
              } as CSSProperties
            }
            data-swipe={(p.kind === "graphic" && !p.compare) || undefined}
            // A sideways swipe moves through slides, then on to the next piece; a quick flick counts as much as a long drag.
            // (Not on a video, whose own bar is dragged sideways, nor on the before-and-after line.)
            onPanEnd={(_, info) => {
              if (p.kind === "video" || p.compare || document.documentElement.hasAttribute("data-zoomed")) return;
              if (Math.abs(info.offset.y) > Math.abs(info.offset.x)) return;
              const dx = Math.abs(info.offset.x) > 40 ? info.offset.x : Math.abs(info.velocity.x) > 500 ? info.velocity.x : 0;
              if (dx) go(dx < 0 ? 1 : -1);
            }}
          >
            <PieceMedia p={p} play={present} slide={slide} onSlide={showSlide} instant={instant} sizes={frameSizes} />
          </motion.div>
        </div>
        <div key={p.id} className="viewer-text" data-instant={instant || undefined}>
          <PieceText p={p} titleId="viewer-title" aboutId="viewer-about" />
        </div>
      </div>

      <div className="viewer-bar">
        <IconButton label="Previous piece" onClick={() => step(-1)} className="size-12 text-lg">
          ←
        </IconButton>
        <button type="button" onClick={() => want(p)} className={buttonClass("primary", "lg", "min-h-12 px-5! py-2! text-base!")}>
          I want this style
        </button>
        <IconButton label="Next piece" onClick={() => step(1)} className="size-12 text-lg">
          →
        </IconButton>
        <p className="viewer-count" aria-hidden>
          {index + 1} of {list.length}
          <span className="hidden pointer-fine:inline">. Arrow keys to browse, Esc to close</span>
        </p>
      </div>

      <div hidden>
        {nextPicture && <Image key={nextPicture} src={nextPicture} alt="" width={10} height={10} sizes={frameSizes} loading="eager" />}
        {/* eslint-disable-next-line @next/next/no-img-element -- the player uses the poster file as it is */}
        {nextPoster && <img key={nextPoster} src={nextPoster} alt="" />}
      </div>
    </motion.div>
  );
}
