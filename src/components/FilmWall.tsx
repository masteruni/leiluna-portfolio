"use client";

import { ViewTransition } from "react";
import type { Piece } from "@/content/library";
import { openViewer } from "@/lib/viewer";
import { PieceArt } from "./PieceArt";

// The pieces made for one client, hung as one wall (work.css): the first giant, the others beside it in two columns that
// run off the edges. It's the picture of the story, on its homepage scene and at the top of its page, so screen readers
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
  const small = "(min-width: 700px) 18vw, 45vw";
  // The second and fourth in one column, the rest in the other, so films of the same colour don't touch.
  const columns = [others.filter((_, i) => i === 0 || i === 2), others.filter((_, i) => i !== 0 && i !== 2)];
  return (
    <div aria-hidden className="work-wall">
      <ViewTransition name={`cover-${name}`} share="cover-morph" default="none">
        {/* (at the top of its own page it's the largest thing in sight, so it loads first) */}
        <div>{tile(first, "(min-width: 700px) 28vw, 62vw", open)}</div>
      </ViewTransition>
      {columns.map((column, i) => (
        <div key={i} className="work-wall-column">
          {column.map((p) => tile(p, small))}
        </div>
      ))}
    </div>
  );
}
