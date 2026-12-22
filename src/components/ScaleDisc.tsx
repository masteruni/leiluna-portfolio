"use client";

import { useEffect, useRef, type CSSProperties } from "react";

// A "680×" figure drawn to scale: the disc is the reel's reach, the small dot beside it the followers it started from,
// and the disc really is that many times the dot's area. `label` reads "Top reel reach vs. followers", and is split at
// "vs." so each part sits on the shape it names.
// The first time it scrolls into view the disc grows out of the dot's size. It's full size in the page itself, so
// without JavaScript, or with reduced motion, it's simply there.
export function ScaleDisc({ value, ratio, label, className = "" }: { value: string; ratio: number; label: string; className?: string }) {
  const disc = useRef<HTMLSpanElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const [what, than] = label.split(/ vs\.? /);
  const dot = 1 / Math.sqrt(ratio); // areas compare, so widths compare by the square root

  useEffect(() => {
    const [d, w] = [disc.current, words.current];
    if (!d || !w || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (d.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it be
    const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
    const grow = d.animate([{ transform: `scale(${dot})` }, { transform: "none" }], { duration: 1500, easing: ease, fill: "backwards" });
    const show = w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 450, easing: "ease", fill: "backwards" });
    grow.pause();
    show.pause();
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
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
    <div className={`work-disc ${className}`} style={{ "--dot": dot } as CSSProperties}>
      <span ref={disc} aria-hidden className="work-disc-body" />
      <span ref={words} className="work-disc-words">
        <span className="work-disc-value">{value}</span>
        <span className="work-disc-label">{what}</span>
      </span>
      {than && (
        <span className="work-disc-dot">
          <span className="sr-only">vs. </span>
          {than.charAt(0).toUpperCase() + than.slice(1)}
        </span>
      )}
    </div>
  );
}
