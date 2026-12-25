import { Play } from "lucide-react";
import type { CSSProperties } from "react";
import type { Piece } from "@/content/library";
import { PieceArt } from "../PieceArt";
import { captionOf, shapeOf } from "../pieceLook";
import { fitRows } from "../viewer/fitRows";
import { PieceLink } from "../viewer/PieceLink";

// The pieces behind a role, large, side by side at their own shapes in rows that fill the width (the grid is PieceRow's, in
// viewer.css). On a phone the first has the whole width to itself, unless it's a reel: one that wide would fill the screen.
export function Wall({ list, across }: { list: Piece[]; across: number }) {
  const shapes = list.map(shapeOf);
  const alone = shapes[0] > 0.6 ? 1 : 0;
  const phone = [...fitRows(shapes.slice(0, alone), 1), ...fitRows(shapes.slice(alone), 1.5)];
  const tablet = fitRows(shapes, 1.9);
  const wide = fitRows(shapes, across);
  return (
    <ul data-focus-group data-large className="piece-row">
      {list.map((p, i) => (
        <li key={p.id} data-focus="" style={{ "--phone": widthOf(phone[i]), "--tablet": widthOf(tablet[i]), "--side": widthOf(wide[i]), "--wide": widthOf(wide[i]) } as CSSProperties}>
          <PieceLink p={p} list={list} className="group block">
            <span className="relative block">
              <PieceArt p={p} sizes={`(min-width: 1024px) ${Math.round(wide[i].share * 96)}vw, (min-width: 640px) ${Math.round(tablet[i].share * 94)}vw, ${Math.round(phone[i].share * 94)}vw`} />
              {p.kind === "video" && (
                <span aria-hidden data-top={p.own || undefined} className="piece-play">
                  <Play className="size-5 fill-current" />
                </span>
              )}
            </span>
            <span className="piece-name">{p.title}</span>
            <span className="sr-only">, </span>
            <span className="piece-caption">
              {captionOf(p)}
              {p.client && <span className="block">Made for {p.client}</span>}
            </span>
          </PieceLink>
        </li>
      ))}
    </ul>
  );
}

// (rounded down, or the last one in a row might not fit by a hair)
const widthOf = ({ share, gaps }: { share: number; gaps: number }) => `calc((100% - ${gaps} * var(--gap)) * ${Math.floor(share * 1e4) / 1e4})`;
