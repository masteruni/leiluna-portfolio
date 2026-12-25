"use client";

import { useState, type FocusEvent, type KeyboardEvent } from "react";

// An arrow pressed together with one of these belongs to the browser (Alt and left is Back), so it's left alone.
export const isShortcut = (e: { altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }) => e.altKey || e.ctrlKey || e.metaKey || e.shiftKey;

const moves: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// Makes a row of buttons one stop for the Tab key, with the arrow keys (and Home and End) moving inside it: a row of
// twelve takes one press of Tab to pass, not twelve. Spread `row` on the element around them and `stop(i)` on each one.
// `start` is the button Tab arrives on (the chosen one, where there is one).
export function useRoving(count: number, start = 0) {
  const [at, setAt] = useState<number | null>(null);
  const here = Math.min(at ?? start, count - 1);
  return {
    row: {
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        if (isShortcut(e)) return;
        const stops = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-stop]")];
        const i = stops.indexOf(e.target as HTMLElement);
        const to = e.key === "Home" ? 0 : e.key === "End" ? stops.length - 1 : e.key in moves ? (i + moves[e.key] + stops.length) % stops.length : -1;
        if (i < 0 || to < 0) return;
        e.preventDefault();
        stops[to].focus();
      },
      onBlur: (e: FocusEvent<HTMLElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAt(null);
      },
    },
    stop: (i: number) => ({ "data-stop": "", tabIndex: i === here ? 0 : -1, onFocus: () => setAt(i) }),
  };
}
