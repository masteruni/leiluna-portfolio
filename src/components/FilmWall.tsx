"use client";

import { ViewTransition } from "react";
import type { Piece } from "@/content/library";
import { openViewer } from "@/lib/viewer";
import { PieceArt } from "./PieceArt";

// how wide the giant one and the others are shown (the same sums as in work.css), so the right size of each picture is fetched
const widths = {
  scene: ["(min-width: 700px) 25vw, 60vw", "(min-width: 700px) 16vw, 48vw"],
  open: [
    "(min-width: 1024px) max(28vw, min(56vh - 6.75rem, 28rem)), (min-width: 700px) 42vw, 60vw",
    "(min-width: 1024px) max(19vw, min(38vh - 4.5rem, 19rem)), (min-width: 700px) 27vw, 40vw",
  ],
};

// The pieces made for one client, hung as one wall (work.css): the first giant, the others beside it in two columns that
// run off the edges. It's the picture of the story, at the top of its page and on the pages for employers, so screen readers
// and the keyboard skip it: the words are beside it, and the page lists every piece below. `open`: a press plays the film.
// The giant one keeps its name from one page to the next, so opening the story carries it over instead of cutting.
export function FilmWall({ list, name, open = false }: { list: Piece[]; name: string; open?: boolean }) {
  const [first, ...others] = list;
  const tile = (p: Piece, sizes: string, soon = false) => {
    const art = <PieceArt p={p} sizes={sizes} first={soon} />;
    if (!open) return <span key={p.id} className="block">{art}</span>;
    return (
      <button key={p.id} type="button" tabIndex={-1} data-piece={p.id} onClick={(e) => openViewer(list, p, e.currentTarget)} className="group block w-full">
        {art}
      </button>
    );
  };
  const [giant, small] = widths[open ? "open" : "scene"];
  // The second and fourth in one column, the rest in the other, so films of the same colour don't touch.
  const columns = [others.filter((_, i) => i === 0 || i === 2), others.filter((_, i) => i !== 0 && i !== 2)];
  return (
    <div aria-hidden className="work-wall">
      <ViewTransition name={`cover-${name}`} share="cover-morph" default="none">
        {/* (at the top of its own page it's the largest thing in sight, so it loads first) */}
        <div>{tile(first, giant, open)}</div>
      </ViewTransition>
      {columns.map((column, i) => (
        <div key={i} className="work-wall-column">
          {column.map((p) => tile(p, small))}
        </div>
      ))}
    </div>
  );
}
