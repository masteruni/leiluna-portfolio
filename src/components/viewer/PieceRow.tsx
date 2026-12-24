import type { CSSProperties } from "react";
import type { Piece } from "@/content/library";
import { PieceArt } from "../PieceArt";
import { captionOf, shapeOf } from "../pieceLook";
import { PieceLink } from "./PieceLink";

// A few pieces side by side, all at one height, each at its own shape ("More like this", a shortlist).
export function PieceRow({ list, label }: { list: Piece[]; label?: string }) {
  return (
    <ul aria-label={label} data-focus-group className="piece-row">
      {list.map((p) => (
        <li key={p.id} style={{ "--shape": shapeOf(p) } as CSSProperties}>
          <PieceLink p={p} list={list} data-focus="" className="group block">
            <PieceArt p={p} sizes={`(min-width: 768px) ${Math.round(28 * shapeOf(p))}rem, 60vw`} />
            <span className="mt-3 line-clamp-2 font-medium leading-[1.25] transition-colors duration-300 group-hover:text-accent">{p.title}</span>
            <span className="sr-only">, </span>
            <span className="mt-0.5 block truncate text-[0.87em] tabular-nums text-paper/65">{captionOf(p)}</span>
          </PieceLink>
        </li>
      ))}
    </ul>
  );
}
