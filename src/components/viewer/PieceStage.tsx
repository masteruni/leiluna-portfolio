"use client";

import { useState, type KeyboardEvent } from "react";
import type { Piece } from "@/content/library";
import { isShortcut } from "@/lib/roving";
import { firstSlideOf, sizesOf, tintOf } from "../pieceLook";
import { PieceMedia } from "./PieceMedia";
import { SlideBar, slideName, slidesTurn } from "./Slides";

// The piece at full size on its own page: the viewer's frame, standing still. A video plays without sound until its button
// is pressed.
export function PieceStage({ p }: { p: Piece }) {
  const [slide, setSlide] = useState(firstSlideOf(p));
  const [byKey, setByKey] = useState(false); // (an arrow key doesn't wait for a slide to move over)
  const slides = p.compare ? undefined : p.slides;
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (isShortcut(e)) return;
    const to = slide + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? 0);
    if (to === slide || !slides?.[to] || !slidesTurn(e.currentTarget)) return;
    e.preventDefault();
    setByKey(true);
    setSlide(to);
  };
  const onSlide = (to: number) => {
    setByKey(false);
    setSlide(to);
  };
  return (
    <div className="viewer-stage" onKeyDown={onKey}>
      <div className="viewer-frame" style={p.pair ? undefined : tintOf(p)}>
        <PieceMedia p={p} play="ask" onPage slide={slide} onSlide={onSlide} glide={!byKey} sizes={sizesOf(p)} />
      </div>
      {slides && <SlideBar p={p} at={slide} onSlide={onSlide} />}
      <p aria-live="polite" className="sr-only">
        {byKey && slideName(p, slide)}
      </p>
    </div>
  );
}
