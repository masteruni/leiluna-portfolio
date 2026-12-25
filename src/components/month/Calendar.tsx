"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Piece } from "@/content/library";
import { kindShort, progressOf, today, weekday, WEEKDAYS, type Day, type Month } from "@/content/month";
import { stillOf, tintOf } from "../pieceLook";
import { PenCircle, Steps } from "./marks";

const goesOut = (d: Day) => d.kind === "reel" || d.kind === "post";
// A day we have no piece of our own to show for.
const isOpen = (d: Day) => goesOut(d) && !d.piece;

// "Luxury product ad" in the middle of a sentence. (UGC and 3D stay as they are.)
const inSentence = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

// A day's name for a screen reader. It starts with what's printed, and it says what the dots show:
// "14, Sunday: Reel, luxury product ad. In production, 3 of 6 steps done".
const nameOf = (d: Day) => {
  const { steps, done, status } = progressOf(d);
  const what = `${kindShort[d.kind]}${d.piece ? `, ${inSentence(d.piece.style)}` : ""}`;
  return `${d.n}, ${weekday(d.n)}${d.n === today ? ", today" : ""}: ${what}. ${status}${status === "In production" ? `, ${done} of ${steps.length} steps done` : ""}`;
};

// The month as a page of a planner: five weeks of seven days, each with a print of the piece that goes out. It's one stop
// for the Tab key; inside it the arrows move by day and by week, and Home and End go to the ends of the week.
// `was`: the month it showed before, whose pictures stay until the new ones are here. `glide`: whether the ink block
// slides to the picked day (not when the keyboard moved it: that should feel instant).
export function Calendar({ month, was, turn, sel, glide, onPick }: {
  month: Month;
  was?: Month;
  turn: number;
  sel: number;
  glide: boolean;
  onPick: (n: number, byKey: boolean) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const last = month.days.length;

  const keys = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const monday = sel - ((sel - 1) % 7);
    const to = { ArrowRight: sel + 1, ArrowLeft: sel - 1, ArrowDown: sel + 7, ArrowUp: sel - 7, Home: monday, End: Math.min(monday + 6, last) }[e.key];
    if (to === undefined) return;
    e.preventDefault(); // (the page doesn't scroll instead, not even at the edge of the month)
    if (to < 1 || to > last) return;
    onPick(to, true);
    grid.current?.querySelector<HTMLElement>(`[data-day="${to}"]`)?.focus();
  };

  return (
    <div ref={grid} role="grid" aria-label="The month, day by day" onKeyDown={keys}>
      <div aria-hidden className="month-week month-weekdays">
        {WEEKDAYS.map((d) => (
          <span key={d}>
            <span className="sm:hidden">{d[0]}</span>
            <span className="max-sm:hidden">{d.slice(0, 3)}</span>
          </span>
        ))}
      </div>
      {Array.from({ length: Math.ceil(last / 7) }, (_, week) => (
        <div key={week} role="row" className="month-week">
          {month.days.slice(week * 7, week * 7 + 7).map((d) => (
            <DayCell key={d.n} day={d} was={was?.days[d.n - 1].piece} turn={turn} on={d.n === sel} glide={glide} onPick={() => onPick(d.n, false)} />
          ))}
          {/* the days the month doesn't have */}
          {(week + 1) * 7 > last && (
            <div role="gridcell" aria-colspan={(week + 1) * 7 - last} className="month-notes">
              <p>
                <span>{`Day ${today} is today, circled in pen. `}</span>
                <span className="month-notes-dots">{"The dots show how far along each piece is. "}</span>
                <span>{month.days.some(isOpen) ? "The empty frames are for your posts." : "Blank days are for stories and replies."}</span>
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function DayCell({ day: d, was, turn, on, glide, onPick }: { day: Day; was?: Piece; turn: number; on: boolean; glide: boolean; onPick: () => void }) {
  const { steps, done } = progressOf(d);
  return (
    <button
      type="button"
      role="gridcell"
      aria-label={nameOf(d)}
      aria-selected={on}
      tabIndex={on ? 0 : -1}
      data-day={d.n}
      data-kind={d.kind}
      onClick={onPick}
      className="month-day"
    >
      {/* the picked day is one block of ink that glides from the last day to this one */}
      {on && (
        <motion.span
          aria-hidden
          layoutId="month-picked"
          transition={glide ? { type: "spring", stiffness: 520, damping: 42 } : { duration: 0 }}
          className="month-picked"
        />
      )}
      {goesOut(d) && (
        <span className="month-print" data-plain={!d.piece || undefined} style={d.piece && tintOf(d.piece)}>
          {was && <Picture key={`${turn - 1}-${was.src}`} p={was} />}
          {d.piece ? <Picture key={`${turn}-${d.piece.src}`} p={d.piece} wait={turn ? d.n * 12 : undefined} /> : <span key={turn} className="month-plain" />}
        </span>
      )}
      <span aria-hidden className="month-numeral">
        {d.n}
        {d.n === today && <PenCircle />}
      </span>
      <span aria-hidden className="month-word">
        {goesOut(d) && <Steps done={done} total={steps.length} className="month-bars" />}
        {kindShort[d.kind]}
      </span>
    </button>
  );
}

// The print of a piece. When another month is asked for, each new picture comes in over the old one once it has loaded,
// day after day (`wait`, in ms), so no day is ever empty in between.
function Picture({ p, wait }: { p: Piece; wait?: number }) {
  const [here, setHere] = useState(wait === undefined);
  return (
    <Image
      src={stillOf(p)!}
      alt=""
      fill
      sizes="(min-width: 1280px) 80px, (min-width: 1024px) 88px, (min-width: 640px) 68px, 15vw"
      onLoad={() => setHere(true)}
      data-here={here || undefined}
      style={{ "--wait": `${wait ?? 0}ms` } as CSSProperties}
      className="month-picture"
    />
  );
}
