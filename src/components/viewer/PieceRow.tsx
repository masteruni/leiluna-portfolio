import { Play } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { Piece } from "@/content/library";
import { PieceArt } from "../PieceArt";
import { captionOf, shapeOf } from "../pieceLook";
import { fitRows } from "./fitRows";
import { PieceLink } from "./PieceLink";

type Props = {
  list: Piece[];
  // how much goes into a row (fitRows.ts) on a phone, a tablet and a wide screen, and on a phone held sideways if that isn't
  // the same as on a tablet; 0: one piece to a row
  rows?: [phone: number, tablet: number, wide: number, side?: number];
  across?: number; // how much of a wide screen the rows take, in vw, for next/image
  large?: boolean; // the pieces are what the page is about (a shortlist), not an extra under something else
  action?: (p: Piece) => ReactNode; // a button for each piece, under its name
};

// Pieces side by side, each at its own shape, in rows that fill the width: "More like this", a shortlist.
export function PieceRow({ list, rows = [1.4, 2.2, 4.4], across = 94, large = false, action }: Props) {
  const shapes = list.map(shapeOf);
  const places = rows.map((ideal) => (ideal ? fitRows(shapes, ideal) : shapes.map(() => ({ share: 1, gaps: 0 }))));
  return (
    <ul data-focus-group data-large={large || undefined} className="piece-row">
      {list.map((p, i) => {
        const [phone, tablet, wide, side = tablet] = places.map((all) => all[i]);
        return (
          <li key={p.id} data-focus="" style={{ "--phone": widthOf(phone), "--tablet": widthOf(tablet), "--wide": widthOf(wide), "--side": widthOf(side) } as CSSProperties}>
            <PieceLink p={p} list={list} className="group block">
              <span className="relative block">
                <PieceArt p={p} first={large && i === 0} sizes={`(min-width: 1280px) ${Math.round(wide.share * across)}vw, ${Math.round(Math.max(tablet.share, phone.share) * 94)}vw`} />
                {large && p.kind === "video" && (
                  <span aria-hidden data-top={p.own || undefined} className="piece-play">
                    <Play className="size-5 fill-current" />
                  </span>
                )}
              </span>
              <span className="piece-name">{p.title}</span>
              <span className="sr-only">, </span>
              <span className="piece-caption">
                {captionOf(p)}
                {large && p.client && <span className="block">Made for {p.client}</span>}
              </span>
            </PieceLink>
            {action?.(p)}
          </li>
        );
      })}
    </ul>
  );
}

// (rounded down, or the last one in a row might not fit by a hair)
const widthOf = ({ share, gaps }: { share: number; gaps: number }) => `calc((100% - ${gaps} * var(--gap)) * ${Math.floor(share * 1e4) / 1e4})`;
