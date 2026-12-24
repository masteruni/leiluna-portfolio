import Image from "next/image";
import type { Piece } from "@/content/library";
import { LoopVideo } from "./LoopVideo";
import { shapeOf, stillOf, tintOf } from "./pieceLook";

// A piece's picture on a tile: its still over a tint that holds the place while it loads, and a video's silent preview on
// top of that. The words beside it name the piece, so the picture itself needs no alt text. Goes inside a `group`.
// `first`: it's in sight when the page opens, so it doesn't wait its turn.
export function PieceArt({ p, sizes, first = false, className = "" }: { p: Piece; sizes: string; first?: boolean; className?: string }) {
  const still = stillOf(p);
  return (
    <span data-art className={`work-tile-art ${className}`} style={{ aspectRatio: shapeOf(p), ...tintOf(p) }}>
      <span className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]">
        {still && (
          <Image
            src={still}
            alt=""
            fill
            sizes={sizes}
            loading={first ? "eager" : undefined}
            fetchPriority={first ? "high" : undefined}
            className={`object-cover ${p.format === "long" ? "object-top" : ""}`}
          />
        )}
        {p.preview && <LoopVideo src={p.preview} />}
      </span>
    </span>
  );
}
