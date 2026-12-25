"use client";

import { memo, useEffect, useEffectEvent, useRef, type CSSProperties } from "react";
import type { Piece } from "@/content/library";
import { PieceArt } from "../PieceArt";
import { captionOf } from "../pieceLook";
import { ArrowCircle } from "../ui";
import { PieceLink } from "../viewer/PieceLink";
import { SaveButton } from "../viewer/SaveButton";
import { useSavedNote } from "../viewer/SavedNote";
import { ASK, screens, type Arrangement, type Screen } from "./layout";

export type Wall = Record<Screen, Arrangement>;
export type Ask = { title: string; text: string; onClick: () => void };

// Where a tile sits on each of the three screen widths (CSS picks one), or that it's hidden where that screen shows fewer.
function placeOf(id: string, on: Wall) {
  const style: Record<string, string> = {};
  const hidden: string[] = [];
  const size = { s: 0, m: 0, l: 0 };
  for (const k of screens) {
    const spot = on[k].spots.get(id);
    if (!spot) {
      hidden.push(`library-off-${k}`);
      continue;
    }
    style[`--x-${k}`] = spot.x;
    style[`--y-${k}`] = spot.y;
    style[`--w-${k}`] = spot.width;
    if (id === ASK) style[`--h-${k}`] = spot.height; // (a picture brings its own)
    size[k] = spot.size;
  }
  return {
    style,
    className: hidden.join(" "),
    // the picture's width, so each screen fetches an image of the right size
    sizes: `(min-width: 1280px) ${size.l || 1}px, (min-width: 768px) ${Math.round((size.m || 1) / 9)}vw, ${Math.round((size.s || 1) / 3.5)}vw`,
  };
}

// Save, on the corner of a picture. What a press came to is said beside the moon for a moment: a finger has no other way to
// find out what the moon is for. (A piece that's taken out again needs no words: its moon empties.) In parts: on a small tile
// each one is a line of its own.
const said = { first: ["Saved for", "your brief."], again: ["Saved."], full: ["Saved.", "The oldest", "made room."] };
function Save({ p }: { p: Piece }) {
  const { note, onSave, clear } = useSavedNote();
  const words = useRef<HTMLSpanElement>(null);
  const done = useEffectEvent(clear);
  useEffect(() => {
    if (!note) return;
    const fade = window.setTimeout(() => words.current?.setAttribute("data-out", ""), 3000);
    const end = window.setTimeout(done, 3300);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(end);
    };
  }, [note]);
  return (
    <>
      <span role="status" className="library-said" data-note={note ?? undefined}>
        {note && (
          <span ref={words}>
            {said[note].map((part) => (
              <span key={part}>{part} </span>
            ))}
          </span>
        )}
      </span>
      <SaveButton p={p} compact className="library-save" onSave={onSave} />
    </>
  );
}

// A title's lines never break inside "kick-ass" or "24–25". (U+2060 holds what's on both sides of it together.)
const whole = (title: string) => title.replace(/([-–])(?=\w)/g, "$1\u2060");

function Tile({ p, list, on, wait }: { p: Piece; list: Piece[]; on: Wall; wait?: number }) {
  const { style, className, sizes } = placeOf(p.id, on);
  const caption = captionOf(p); // "Talking head + story scenes, 0:16"
  const words = p.duration ? caption.slice(0, -p.duration.length) : caption;
  const [, main, extra, comma] = words.match(/^(.+?)( \+ .+?)?(, )?$/) ?? [];
  return (
    <li data-focus data-in={wait} className={`library-tile group ${className}`} style={{ ...style, "--wait": wait } as CSSProperties}>
      <PieceLink p={p} list={list} className="library-link">
        <span className="relative block">
          <PieceArt p={p} sizes={sizes} />
          {/* with a mouse: the sign that there's more to see (its loop plays either way) */}
          <span aria-hidden className="library-open" data-kind={p.kind} />
        </span>
        <span className="library-caption">
          <span className="library-title line-clamp-3 font-medium leading-[1.25] text-balance transition-colors duration-300 group-hover:text-accent">{whole(p.title)}</span>
          <span className="sr-only">, </span>
          {/* (a small tile leaves out the part after the plus; where that isn't enough the words give way, never the length) */}
          <span className="mt-0.5 flex text-[0.875em] tabular-nums tracking-[-0.02em] text-paper/65">
            <span className="truncate">
              {main}
              {extra && <span className="library-caption-extra">{extra}</span>}
              {comma}
            </span>
            {p.duration && <span className="ml-[0.2em] shrink-0">{p.duration}</span>}
          </span>
        </span>
      </PieceLink>
      <Save p={p} />
    </li>
  );
}

// A wall of pieces, every tile placed by layout.ts. With `entrance` they come in one after the other, and what's added
// after the first `part` starts its own count. `ask` is the tile that ends a list with a question: it takes the room that's
// left in the last row.
export const Grid = memo(function Grid({ items, list = items, on, label, entrance = false, part = items.length, ask }: {
  items: Piece[];
  list?: Piece[]; // what the viewer steps through
  on: Wall;
  label: string;
  entrance?: boolean;
  part?: number;
  ask?: Ask;
}) {
  const heights = { "--h-s": on.s.height, "--h-m": on.m.height, "--h-l": on.l.height } as CSSProperties;
  return (
    <div className="@container">
      <ul role="list" aria-label={label} data-focus-group className="library-grid" style={heights}>
        {items.map((p, i) => (
          <Tile key={p.id} p={p} list={list} on={on} wait={entrance ? Math.min(i < part ? i : i - part, 9) : undefined} />
        ))}
        {ask && (
          <li data-in={9} className="library-tile library-tile-ask" style={{ ...placeOf(ASK, on).style, "--wait": Math.min(items.length, 9) } as CSSProperties}>
            <button type="button" onClick={ask.onClick} className="library-ask group">
              <span className="library-ask-title">{ask.title}</span> <span className="library-ask-text">{ask.text}</span>
              <ArrowCircle tone="outline" className="library-ask-arrow" />
            </button>
          </li>
        )}
      </ul>
    </div>
  );
});
