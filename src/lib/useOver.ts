"use client";

import { useEffect, useState } from "react";

// What the given height on screen (in px from the top; a function so it can follow the window size) is over: one of
// the dark "night" sections, one of the pale "day" ones, or neither. Fixed elements take the class it returns, so
// they switch to that section's colours whichever theme is on.
export function useOver(y: () => number) {
  const [over, setOver] = useState<"" | "over-night" | "over-day">("");
  useEffect(() => {
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const at = y();
        // (the intro loader is a passing full-screen overlay, not a section, so it never counts)
        const el = [...document.querySelectorAll(".night:not([data-loader]), .day")].find((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= at && r.bottom >= at;
        });
        setOver(!el ? "" : el.classList.contains("day") ? "over-day" : "over-night");
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
    // `y` is read on every check, so a new function each render doesn't need to re-subscribe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return over;
}
