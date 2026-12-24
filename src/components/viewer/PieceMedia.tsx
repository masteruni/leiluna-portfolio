"use client";

import Image from "next/image";
import type { Piece } from "@/content/library";
import { Compare } from "./Compare";
import { Film } from "./Film";
import { Slides } from "./Slides";

type Props = {
  p: Piece;
  play: "off" | "ask" | "now"; // a video: see Film.tsx
  onPage?: boolean; // on the piece's own page, where it's the first thing to load
  closing?: boolean;
  slide: number;
  onSlide: (to: number) => void;
  glide?: boolean; // slides slide over; without it (an arrow key) they switch at once
  sizes: string;
};

// A piece at full size: its video with sound, its slides, its before and after, or the picture itself. It fills the frame
// it's put in, which has the piece's shape.
export function PieceMedia({ p, play, onPage, closing, slide, onSlide, glide = true, sizes }: Props) {
  if (p.kind === "video") return <Film p={p} play={play} onPage={onPage} closing={closing} sizes={sizes} />;
  if (p.compare) return <Compare p={{ ...p, compare: p.compare }} sizes={sizes} />;
  if (p.slides) return <Slides p={p} at={slide} onSlide={onSlide} glide={glide} sizes={sizes} />;
  // A long infographic opens at a width it can be read at and scrolls inside its frame.
  if (p.format === "long")
    return (
      <div data-lenis-prevent tabIndex={0} role="region" aria-label={`${p.title}, scroll to read`} className="viewer-long">
        <Image src={p.src} alt={p.about} width={0} height={0} sizes={sizes} loading="eager" fetchPriority={onPage ? "high" : undefined} className="h-auto w-full" />
      </div>
    );
  // (in the viewer the picture is always a stop for the Tab key, whatever it is)
  return <Image src={p.src} alt={p.about} fill sizes={sizes} loading="eager" fetchPriority={onPage ? "high" : undefined} tabIndex={onPage ? undefined : 0} className="object-cover" />;
}
