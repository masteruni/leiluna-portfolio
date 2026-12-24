"use client";

import { useState, type CSSProperties } from "react";
import type { Piece } from "@/content/library";
import { shapeOf, tintOf } from "../pieceLook";
import { PieceMedia } from "./PieceMedia";

// The piece at full size on its own page: the viewer's frame, standing still. A video waits for its play button.
export function PieceStage({ p }: { p: Piece }) {
  const [slide, setSlide] = useState(0);
  return (
    <div className="viewer-frame piece-frame" data-instant style={{ "--shape": p.compare?.shape ?? shapeOf(p), ...tintOf(p) } as CSSProperties}>
      <PieceMedia p={p} slide={slide} onSlide={setSlide} sizes="(min-width: 1024px) 60vw, 92vw" />
    </div>
  );
}
