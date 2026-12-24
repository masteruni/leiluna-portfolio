"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import type { Piece } from "@/content/library";
import { useStill } from "@/lib/still";
import type { ViewerState } from "@/lib/viewer";
import { stillOf } from "../pieceLook";

// The viewer opens out of the tile: a copy of the tile's picture travels to the viewer's frame, which then takes over. The
// copy lies above the dialog, so the dialog's fade can't dim it on the way. Says when it has landed.
export function useFlight(dialog: RefObject<HTMLElement | null>, from: ViewerState["from"], p: Piece) {
  const still = useStill();
  const [flies] = useState(!!from && !still);
  const [landed, setLanded] = useState(!flies);
  useLayoutEffect(() => {
    // (of a before and after side by side, the after: that's the picture on the tile)
    const el = dialog.current?.querySelector(".viewer-page:not([inert]) :is(.viewer-frame:not(:has([data-lands])), [data-lands])");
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
