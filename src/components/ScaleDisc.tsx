"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { wantsLessMotion } from "@/lib/still";

// A "680×" figure drawn to scale: the disc is the views of one reel, the small dot beside it the followers of the page it
// was on, and the disc really is that many times the dot's area. `label` reads "2.6M views on one reel vs. 3,804
// followers", and is split at "vs." so each number stands on the shape it is.
// The first time it scrolls into view the disc grows out of the dot's size. It's full size in the page itself, so
// without JavaScript, or with motion paused or reduced, it's simply there.
export function ScaleDisc({ value, ratio, label }: { value: string; ratio: number; label: string }) {
  const disc = useRef<HTMLSpanElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const [what, than] = label.split(/ vs\.? /);
  const dot = 1 / Math.sqrt(ratio); // areas compare, so widths compare by the square root

  useEffect(() => {
    const [d, w] = [disc.current, words.current];
    if (!d || !w || wantsLessMotion()) return;
    if (d.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it be
    const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
    const grow = d.animate([{ transform: `scale(${dot})` }, { transform: "none" }], { duration: 1500, easing: ease, fill: "backwards" });
    const show = w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 450, easing: "ease", fill: "backwards" });
    grow.pause();
    show.pause();
    const io = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        grow.play();
        show.play();
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(d.parentElement!);
    return () => {
      io.disconnect();
      grow.cancel();
      show.cancel();
    };
  }, [dot]);

  return (
    <div className="work-disc" style={{ "--dot": dot } as CSSProperties}>
      <span ref={disc} aria-hidden className="work-disc-body" />
      <span ref={words} className="work-disc-words">
        <span className="work-disc-value">{value}</span>
        <span className="sr-only">, </span>
        <span className="work-disc-label">{what}</span>
      </span>
      {than && (
        <span className="work-disc-dot">
          <span>
            <span className="sr-only"> vs. </span>
            {than}
          </span>
        </span>
      )}
    </div>
  );
}
