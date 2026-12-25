"use client";

import { useState, type ComponentProps, type MouseEvent } from "react";
import type { Piece } from "@/content/library";
import { goEasy } from "@/lib/loops";
import { closeViewer, type ViewerState } from "@/lib/viewer";
import { fitOf, sizesOf, tintOf } from "../pieceLook";
import { PieceActions } from "./PieceActions";
import { PieceMedia } from "./PieceMedia";
import { PieceAbout, PieceHead } from "./PieceText";
import { SlideBar } from "./Slides";

type Props = {
  p: Piece;
  on: boolean; // the one on show; the pieces either side are there already, but still
  closing: boolean;
  fade: boolean;
  from: ViewerState["from"]; // the tile it opened from, on the piece that was opened
  landed: boolean;
  slide: number;
  onSlide: (to: number) => void;
  glide: boolean;
} & Pick<ComponentProps<typeof PieceActions>, "saved" | "forJob">;

// One piece in the viewer: the picture as large as the screen allows, and one column of words.
export function ViewerPage({ p, on, closing, fade, from, landed, slide, onSlide, glide, saved, forJob }: Props) {
  const { pair } = p;
  const [easy] = useState(goEasy); // (asked once: a film that's playing stays when the connection is rated slower)
  // With a mouse, a press beside the picture closes the viewer.
  const onMiss = (e: MouseEvent) => e.target === e.currentTarget && window.matchMedia("(pointer: fine)").matches && closeViewer();
  return (
    // (hidden from screen readers twice over: an older browser doesn't know `inert`)
    <div {...fitOf(p)} inert={!on} aria-hidden={!on || undefined} className="viewer-page viewer-fit" data-fade={fade || undefined} onClick={onMiss}>
      <div className="viewer-stage" onClick={onMiss}>
        <div
          className="viewer-frame"
          style={{
            ...(pair ? {} : tintOf(p)),
            // the tile's own picture holds the place until the large one has loaded
            ...(from?.picture && !pair ? { background: `${p.format === "long" ? "top" : "center"} / cover no-repeat url("${from.picture}")` } : {}),
            opacity: landed ? undefined : 0,
          }}
        >
          <PieceMedia p={p} play={!on ? "off" : easy ? "ask" : "now"} closing={closing} slide={slide} onSlide={onSlide} glide={glide} sizes={sizesOf(p)} />
        </div>
        {p.slides && !p.compare && <SlideBar p={p} at={slide} onSlide={onSlide} />}
      </div>
      <div className="viewer-words">
        <PieceHead p={p} titleId={on ? "viewer-title" : undefined} />
        <div className="mt-5">
          <PieceAbout p={p} aboutId={on ? "viewer-about" : undefined} />
        </div>
        <PieceActions p={p} saved={saved} forJob={forJob} className="viewer-wide" />
      </div>
    </div>
  );
}
