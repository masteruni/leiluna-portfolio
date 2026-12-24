"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import type { Piece } from "@/content/library";

// Before and after in one picture: the same view twice, with a line to drag across it. The control is a real slider laid
// over the whole picture, so it works by finger, mouse and arrow keys, and a screen reader says where it stands.
export function Compare({ p, sizes }: { p: Piece & { compare: NonNullable<Piece["compare"]> }; sizes: string }) {
  const [at, setAt] = useState(50);
  const { before, after } = p.compare;
  return (
    <div className="compare" style={{ "--at": `${at}%` } as CSSProperties}>
      <Image src={after} alt={`After: ${p.about}`} fill sizes={sizes} className="object-cover" />
      <div className="compare-before">
        <Image src={before} alt="Before: the original photo" fill sizes={sizes} className="object-cover" />
      </div>
      <span aria-hidden className="compare-word left-3" data-off={at < 14 || undefined}>
        Before
      </span>
      <span aria-hidden className="compare-word right-3" data-off={at > 86 || undefined}>
        After
      </span>
      <span aria-hidden className="compare-line" />
      <input
        type="range"
        min={0}
        max={100}
        value={at}
        onChange={(e) => setAt(Number(e.target.value))}
        aria-label="Move the line between before and after"
        aria-valuetext={`${at}% before, ${100 - at}% after`}
        className="compare-range"
      />
    </div>
  );
}
