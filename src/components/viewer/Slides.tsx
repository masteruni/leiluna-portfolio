"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import type { Piece } from "@/content/library";
import { useStill } from "@/lib/still";
import { useSnapRow } from "./useSnapRow";

export const slideName = (p: Piece, i: number) => p.slideLabels?.[i] ?? `Slide ${i + 1} of ${p.slides!.length}`;

// Whether the arrow keys have slides to go through: a before and after lying side by side has none, and no bar under it.
export const slidesTurn = (stage: Element) => !!stage.querySelector(".viewer-slidebar")?.getClientRects().length;

type Props = { p: Piece; at: number; onSlide: (to: number) => void };

// A carousel, one slide at a time. The two photos of a before and after with different framings are slides too; where
// there's room they lie side by side instead (viewer.css). It takes the keyboard itself: what the arrow keys do is up to the
// viewer or the piece's page.
export function Slides({ p, at, onSlide, glide, sizes }: Props & { glide: boolean; sizes: string }) {
  const still = useStill();
  const { pair } = p;
  const { row } = useSnapRow({ at, glide: glide && !still, onSettle: onSlide });
  return (
    <div ref={row} tabIndex={0} role="group" aria-label={p.slideLabels ? "Before and after" : `${p.slides!.length} slides`} className="viewer-slides">
      {p.slides!.map((src, i) => (
        <div key={src} className="viewer-slide">
          <div className="viewer-photo" data-lands={(pair && i === 1) || undefined} style={pair && ({ "--own": pair[i] } as CSSProperties)}>
            <Image src={src} alt={[slideName(p, i), p.slideAlts?.[i] ?? (i ? "" : p.about)].filter(Boolean).join(". ")} fill sizes={sizes} loading={Math.abs(i - at) <= 1 ? "eager" : "lazy"} className="object-cover" />
            {pair && (
              <span aria-hidden className="viewer-word left-3">
                {p.slideLabels![i]}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Under the slides, so it never covers them: an arrow either way with a dot for each between them, or the two names of a
// before and after. For the mouse and for touch; the keyboard turns the slides themselves.
export function SlideBar({ p, at, onSlide }: Props) {
  const turn = (d: number) => (
    <button type="button" tabIndex={-1} aria-hidden onClick={() => onSlide(at + d)} disabled={at + d < 0 || at + d >= p.slides!.length} className="viewer-turn press">
      {d < 0 ? "←" : "→"}
    </button>
  );
  return (
    <div className="viewer-slidebar" data-pair={!!p.slideLabels || undefined}>
      {!p.slideLabels && turn(-1)}
      {p.slides!.map((src, i) => (
        <button
          key={src}
          type="button"
          tabIndex={-1}
          onClick={() => onSlide(i)}
          aria-label={p.slideLabels ? undefined : slideName(p, i)}
          aria-current={i === at || undefined}
          className={p.slideLabels ? "viewer-side press" : "viewer-dot"}
        >
          {p.slideLabels?.[i]}
        </button>
      ))}
      {!p.slideLabels && turn(1)}
    </div>
  );
}
