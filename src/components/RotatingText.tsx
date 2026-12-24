"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

// Cycles through words in place at the start of a centred line: the old word lifts away, the rest of the line
// (`children`) glides to meet the new word, and the new word's letters rise in one after another. The line takes its new
// width in one step and everything then moves with transforms alone, so nothing is laid out again frame by frame.
// The words sit on the line like any other text (nothing here hides overflow, which would move the baseline).
// The page loads with the first word as plain text, so search engines and screen readers read the headline as written;
// once it starts cycling, they keep getting that first word.
export function RotatingText({ words, play = true, interval = 2600, children }: { words: string[]; play?: boolean; interval?: number; children?: ReactNode }) {
  // how many times the word has changed; 0 = still the headline as it loaded
  const [turn, setTurn] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const old = useRef<HTMLSpanElement>(null);
  const tail = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const onScreen = useInView(box);

  useEffect(() => {
    if (!play || reduce || !onScreen || words.length < 2) return;
    const t = window.setInterval(() => {
      // hold the word while the page is pinch-zoomed (set in lib/zoom.ts)
      if (document.documentElement.dataset.zoomed === undefined) setTurn((n) => n + 1);
    }, interval);
    return () => window.clearInterval(t);
  }, [play, reduce, onScreen, words.length, interval]);

  useLayoutEffect(() => {
    if (!turn || !word.current || !old.current || !tail.current) return;
    // The line is centred, so a longer or shorter word moves both its ends by half the difference.
    const shift = (word.current.offsetWidth - old.current.offsetWidth) / 2;
    const moves = [
      old.current.animate([{ transform: `translate(${shift}px, 0)` }, { transform: `translate(${shift}px, -150%)` }], {
        duration: 280,
        easing: "cubic-bezier(0.5, 0, 0.75, 0)",
        fill: "both",
      }),
      tail.current.animate([{ transform: `translateX(${-shift}px)` }, { transform: "none" }], { duration: 650, delay: 220, easing: EASE, fill: "backwards" }),
      ...[...word.current.children].map((letter, k) =>
        letter.animate([{ transform: "translateY(125%)" }, { transform: "none" }], { duration: 750, delay: 300 + k * 25, easing: EASE, fill: "backwards" }),
      ),
    ];
    return () => moves.forEach((m) => m.cancel());
  }, [turn]);

  const now = words[turn % words.length];
  return (
    <>
      {turn > 0 && <span className="sr-only">{words[0]}</span>}
      <span ref={box} aria-hidden={turn > 0 || undefined} className="hero-word relative inline-block whitespace-pre">
        {turn > 0 && (
          <span key={`old-${turn}`} ref={old} className="absolute left-0 top-0">
            {words[(turn - 1) % words.length]}
          </span>
        )}
        <span key={turn} ref={word} className="inline-block">
          {turn > 0
            ? [...now].map((ch, k) => (
                <span key={k} className="inline-block">
                  {ch}
                </span>
              ))
            : now}
        </span>
      </span>
      <span ref={tail} className="inline-block whitespace-pre">
        {children}
      </span>
    </>
  );
}
