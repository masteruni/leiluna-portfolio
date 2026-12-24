"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";

// A row of screens side by side, one in view at a time: the pieces in the viewer, the slides of a carousel. Swiping is the
// browser's own scrolling with snap points: it follows the finger, a flick is enough, scrolling up and down and pinching to
// zoom work as everywhere, and a carousel at its last slide hands the swipe on to the row around it.
//   at        the one in view. Change it and the row goes there: sliding (`glide`) or at once
//   onSettle  a swipe has brought another one
// `near` is the one closest by while the row is moving.
export function useSnapRow({ at, glide, onSettle }: { at: number; glide: boolean; onSettle: (to: number) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(at);
  const swiped = useRef(-1); // the row is on its way there by itself

  useLayoutEffect(() => {
    const el = row.current;
    if (!el?.clientWidth || swiped.current === at) return;
    swiped.current = -1;
    const far = Math.abs(el.scrollLeft / el.clientWidth - at);
    if (far > 0.01) el.scrollTo({ left: at * el.clientWidth, behavior: glide && far < 1.5 ? "smooth" : "instant" });
  }, [at, glide]);

  const settle = useEffectEvent((within: number) => {
    const el = row.current;
    if (!el?.clientWidth) return;
    const here = el.scrollLeft / el.clientWidth;
    const to = Math.round(here);
    if (to === at || Math.abs(here - to) > within) return;
    swiped.current = to;
    onSettle(to);
  });
  // The screen was turned or the window changed size: the same one stays in view.
  const stay = useEffectEvent(() => row.current?.scrollTo({ left: at * row.current.clientWidth, behavior: "instant" }));

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    let timer = 0;
    let width = el.clientWidth;
    let released = false;
    const onTouch = (e: TouchEvent) => {
      released = !e.touches.length;
    };
    const onScroll = () => {
      if (el.clientWidth) setNear(Math.round(el.scrollLeft / el.clientWidth));
      window.clearTimeout(timer);
      // Once the finger is off, a row this close to the next one always ends there. Its last stretch takes the browser
      // most of a second, too long to wait with the video. Otherwise: when nothing has moved for a moment.
      if (released) settle(0.12);
      timer = window.setTimeout(() => settle(0.02), 100);
    };
    const resized = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      stay();
    });
    const touches = ["touchstart", "touchend", "touchcancel"] as const;
    touches.forEach((t) => el.addEventListener(t, onTouch, { passive: true }));
    el.addEventListener("scroll", onScroll, { passive: true });
    resized.observe(el);
    return () => {
      window.clearTimeout(timer);
      touches.forEach((t) => el.removeEventListener(t, onTouch));
      el.removeEventListener("scroll", onScroll);
      resized.disconnect();
    };
  }, []);

  return { row, near };
}
