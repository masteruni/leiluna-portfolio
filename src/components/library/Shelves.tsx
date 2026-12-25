"use client";

import type { Piece } from "@/content/library";
import { Grid, type Wall } from "./Grid";
import { boxOf, led, rows } from "./layout";
import { countOf, everything, opening, piecesIn, tabs, type Tab } from "./view";

const boxes = (items: Piece[]) => items.map(boxOf);
const row = (items: Piece[], from: number, to: number) => boxes(items.slice(from, to));

// The wall that opens the Library, before anything is chosen: one big piece with two rows beside it on a computer.
const wall: Wall = {
  s: rows([row(opening, 0, 5)], "s"),
  m: rows([row(opening, 0, 3), row(opening, 3, 7)], "m"),
  l: led(boxOf(opening[0]), [row(opening, 1, 4), row(opening, 4, 7)], "l"),
};

// Below it a shelf for each format, with what isn't on the wall yet. Each has its own rhythm: reels stand in one row, the
// videos are led by a wide one, graphics hang in rows of mixed shapes. `most`: how many a screen has room for.
const arrange: Partial<Record<Tab, (items: Piece[]) => Wall>> = {
  reels: (p) => ({ s: rows([row(p, 0, 2)], "s"), m: rows([row(p, 0, 4)], "m"), l: rows([row(p, 0, 6)], "l") }),
  videos: (p) => ({ s: rows([row(p, 0, 1)], "s"), m: led(boxOf(p[0]), [row(p, 1, 2), row(p, 2, 3)], "m"), l: led(boxOf(p[0]), [row(p, 1, 2), row(p, 2, 3)], "l") }),
  graphics: (p) => ({ s: rows([row(p, 0, 3)], "s"), m: rows([row(p, 0, 3), row(p, 3, 6)], "m"), l: rows([row(p, 0, 4), row(p, 4, 8)], "l") }),
  "sample-edits": (p) => ({ s: rows([row(p, 0, 2)], "s"), m: rows([row(p, 0, 4)], "m"), l: rows([row(p, 0, 6)], "l") }),
};
const shelves = tabs.flatMap(({ id, label }) => {
  const all = piecesIn({ ...everything, tab: id });
  const left = all.filter((p) => !opening.includes(p));
  const on = left.length ? arrange[id]?.(left) : undefined; // (no shelf for a format with nothing left to show)
  return on ? [{ id, label, count: countOf({ ...everything, tab: id }, all.length), on, items: all.filter((p) => Object.values(on).some((a) => a.spots.has(p.id))) }] : [];
});
// What the viewer steps through, in the order it's seen here.
const list = [...opening, ...shelves.flatMap((s) => s.items)];

export const SAMPLES = "Made on our own to show a style. Not made for or with the brands shown.";

export function Shelves({ entrance, onSeeAll }: { entrance: boolean; onSeeAll: (tab: Tab) => void }) {
  return (
    <>
      <Grid items={opening} list={list} on={wall} label="A first look" entrance={entrance} />
      {shelves.map((s) => (
        <div key={s.id} className="library-shelf">
          <div className="library-shelf-head">
            <h3 className="library-shelf-title">{s.label}</h3>
            <button type="button" onClick={() => onSeeAll(s.id)} className="library-text-button">
              See all {s.count}
            </button>
            {s.id === "sample-edits" && <p className="library-note">{SAMPLES}</p>}
          </div>
          <Grid items={s.items} list={list} on={s.on} label={s.label} />
        </div>
      ))}
    </>
  );
}
