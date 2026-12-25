import { Maximize2 } from "lucide-react";
import type { Piece } from "@/content/library";

// The mark on a piece in a client story: "Play with sound" on a film. A post has words of its own down there, so its mark is
// small enough to leave them free. (The link around it, PieceLink, says the first word to a screen reader.)
export function PlayMark({ p }: { p: Piece }) {
  if (p.kind !== "video") {
    return (
      <span className="case-play case-play-look">
        <Maximize2 aria-hidden size={20} />
        <span className="sr-only">{p.title}</span>
      </span>
    );
  }
  return (
    <span className="case-play">
      <svg aria-hidden viewBox="0 0 10 12" className="h-3 w-2.5 fill-current">
        <path d="M0 0v12l10-6z" />
      </svg>
      <span>
        <span aria-hidden>Play</span>
        {!p.silent && " with sound"}
        <span className="sr-only">: {p.title}</span>
      </span>
    </span>
  );
}
