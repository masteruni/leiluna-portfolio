"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Over = "" | "over-night" | "over-day";

// What the given height on screen (in px from the top; a function so it can follow the window size) is over: one of
// the dark "night" sections, one of the pale "day" ones, or neither. Fixed elements take the class it returns, so
// they switch to that section's colours whichever theme is on.
// The browser itself says when a section crosses that line, so nothing here runs, or measures, while the page scrolls.
export function useOver(y: () => number) {
  const [over, setOver] = useState<Over>("");
  const pathname = usePathname();
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    let raf = 0;
    const watch = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        io?.disconnect();
        // (the page's own sections: not the intro or a viewer that passes over them, nor a page Next keeps hidden)
        const sections = [...document.querySelectorAll(":is(main, footer):is(.night, .day), main :is(.night, .day)")];
        const here = new Set<Element>();
        const line = Math.round(y());
        io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) here[e.isIntersecting ? "add" : "delete"](e.target);
            const top = sections.find((el) => here.has(el));
            setOver(top ? (top.classList.contains("day") ? "over-day" : "over-night") : "");
          },
          { rootMargin: `${-line}px 0px ${line + 1 - window.innerHeight}px 0px` },
        );
        sections.forEach((el) => io?.observe(el));
        if (!sections.length) setOver("");
      });
    };
    watch();
    // (a page that changes height may have gained or lost a section)
    const size = new ResizeObserver(watch);
    size.observe(document.body);
    window.addEventListener("resize", watch);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      size.disconnect();
      window.removeEventListener("resize", watch);
    };
    // `y` is read on every check, so a new function each render doesn't need to re-subscribe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return over;
}
