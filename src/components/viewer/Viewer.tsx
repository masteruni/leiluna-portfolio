"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { Piece } from "@/content/library";
import { useOverlay } from "@/lib/overlay";
import { useStill } from "@/lib/still";
import { closeViewer, pieceUrl, reopenViewer, stepViewer, tileOnShow, useViewer } from "@/lib/viewer";
import { useWant } from "@/lib/want";
import { firstSlideOf, spokenOf } from "../pieceLook";
import { buttonClass, IconButton } from "../ui";
import { SharePiece } from "./PieceActions";
import { SaveButton } from "./SaveButton";
import { SavedNote, useSavedNote } from "./SavedNote";
import { useFlight } from "./useFlight";
import { useSnapRow } from "./useSnapRow";
import { ViewerPage } from "./ViewerPage";

// Full-screen, over whatever page it was opened from: the piece large, what it is, and three things to do with it (ask for
// this style, save it, send it to someone). While it's open the address bar shows the piece's own page (/library/<id>), so
// the link can simply be copied; Back closes it (lib/overlay.ts).
export function Viewer() {
  const { open, list, index } = useViewer();
  const dialog = useRef<HTMLDivElement>(null);
  const p = list[index];
  useOverlay(dialog, {
    open,
    name: "viewer",
    url: p && pieceUrl(p),
    onClose: closeViewer,
    onReopen: () => reopenViewer(window.location.pathname.split("/").pop() ?? ""),
    returnTo: tileOnShow,
  });
  // A link inside it has led to another page.
  const pathname = usePathname();
  const moved = useEffectEvent(() => {
    if (!pathname.startsWith("/library/")) closeViewer();
  });
  useEffect(() => moved(), [pathname]);

  return <AnimatePresence>{open && p && <Dialog key="viewer" dialog={dialog} />}</AnimatePresence>;
}

function Dialog({ dialog }: { dialog: RefObject<HTMLDivElement | null> }) {
  const { list, index, from } = useViewer();
  const p = list[index];
  const present = useIsPresent(); // false while it fades out: the sound stops at once
  const want = useWant();
  const { note, onSave, clear } = useSavedNote();
  const [openedOn] = useState(p.id);
  const [said, setSaid] = useState(""); // for screen readers: what each step came to

  // How the last step was made. A swipe has already moved the picture; a press on an arrow slides it over on a touch screen
  // and fades it in with a mouse; keyboard actions never animate.
  const still = useStill();
  const [by, setBy] = useState<"swipe" | "press" | "key">("key");
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const goTo = (i: number, how: typeof by) => {
    setBy(how);
    stepViewer(i - index);
    setSaid(`Piece ${i + 1} of ${list.length}: ${spokenOf(list[i])}`);
    clear();
  };
  const step = (d: number, how: typeof by) => goTo((index + d + list.length) % list.length, how);

  const { row, near } = useSnapRow({ at: index, glide: by === "press" && touch && !still, onSettle: (i) => goTo(i, "swipe") });
  const landed = useFlight(dialog, from, p);

  // Carousels go through their slides first, then on to the next piece. Each keeps its place while the viewer is open.
  const [slideOf, setSlideOf] = useState<Record<string, number>>({});
  const slideAt = (o: Piece) => slideOf[o.id] ?? firstSlideOf(o);
  const slide = slideAt(p);
  const showSlide = (n: number, how: typeof by = "press") => {
    setBy(how);
    setSlideOf({ ...slideOf, [p.id]: n });
    setSaid(p.slideLabels?.[n] ?? `Slide ${n + 1} of ${p.slides?.length}`);
  };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const page = dialog.current?.querySelector<HTMLElement>(".viewer-page:not([inert])");
    if (!page || !present || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !(e.target instanceof Element)) return;
    // in the player and on the before-and-after line these keys have a job of their own
    if (e.target.closest("video, input")) return;
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const down = { ArrowDown: 0.15, PageDown: 0.85, ArrowUp: -0.15, PageUp: -0.85 }[e.key];
    if (d) {
      e.preventDefault();
      // (a before and after lying side by side has nothing to go through)
      const turns = page.querySelector(".viewer-slidebar")?.getClientRects().length;
      if (turns && slide + d >= 0 && slide + d < p.slides!.length) showSlide(slide + d, "key");
      else step(d, "key");
    } else if (down && !e.target.closest(".viewer-long")) {
      // Up and down move what can, wherever the keyboard is: a long picture (which does it by itself when it's on that)
      // before the words.
      e.preventDefault();
      const room = [...page.querySelectorAll(".viewer-long, .viewer-words"), page].find((el) =>
        down > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0,
      );
      room?.scrollBy({ top: down * room.clientHeight, behavior: still ? "instant" : "smooth" });
    } else if (e.key === " " && !e.target.closest("button, a")) {
      // the space bar plays and pauses, as people expect of a video
      e.preventDefault();
      const video = page.querySelector("video");
      if (!video) page.querySelector<HTMLButtonElement>(".viewer-play")?.click();
      else if (video.paused) void video.play();
      else video.pause();
    }
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // A new piece starts at the top, and the keyboard stays in the viewer: what it was on may have gone out of view with the
  // last piece. (On the row itself, so that the space bar means the video and not a button. And again when Forward brings
  // it back before it has faded out.)
  useEffect(() => {
    if (!present) return;
    dialog.current?.querySelector(".viewer-page:not([inert])")?.scrollTo(0, 0);
    const focused = document.activeElement;
    if (!dialog.current?.contains(focused) || focused?.closest("[inert]")) row.current?.focus({ preventScroll: true });
  }, [p.id, present, dialog, row]);

  const count = `${index + 1} of ${list.length}`;
  const alone = list.length < 2;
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
        <div className="viewer-tools">
          <SaveButton p={p} onSave={onSave} />
          <SharePiece key={p.id} p={p} />
        </div>
        {!alone && (
          <p className="viewer-count" aria-hidden>
            {count}
          </p>
        )}
        <button type="button" onClick={closeViewer} title="Close (Esc)" className="viewer-tool viewer-close press">
          <span>Close</span> <X aria-hidden className="size-5" />
        </button>
      </div>

      <div ref={row} tabIndex={-1} role="group" aria-label={`Piece ${count}`} className="viewer-row">
        {list.map((o, i) => (
          // (the others are empty places, so the row is as long as the list)
          <div key={o.id} className="viewer-place">
            {(Math.abs(i - index) <= 1 || Math.abs(i - near) <= 1) && (
              <ViewerPage
                p={o}
                on={i === index}
                closing={!present}
                fade={i === index && by === "press" && !touch}
                from={o.id === openedOn ? from : null}
                landed={landed || o.id !== openedOn}
                slide={slideAt(o)}
                onSlide={showSlide}
                glide={by !== "key"}
                saved={{ note: i === index ? note : null, onSave }}
              />
            )}
          </div>
        ))}
      </div>

      <div className="viewer-bar">
        <SavedNote note={note} className="viewer-strip" />
        <p className="viewer-count" aria-hidden>
          {count}
        </p>
        {!alone && (
          <IconButton label="Previous piece" title="Previous piece (left arrow key)" onClick={() => step(-1, "press")} className="viewer-prev size-12 text-lg">
            ←
          </IconButton>
        )}
        <button type="button" onClick={() => want(p)} className={buttonClass("primary", "lg", "viewer-want text-base!")}>
          I want this style
        </button>
        {!alone && (
          <IconButton label="Next piece" title="Next piece (right arrow key)" onClick={() => step(1, "press")} className="viewer-next size-12 text-lg">
            →
          </IconButton>
        )}
      </div>
    </motion.div>
  );
}
