"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { markReady } from "@/lib/ready";
import { INTRO_KEY } from "@/lib/theme-script";
import { Crescent } from "./Crescent";

// All counted from the first paint, when the moon came up: on a phone the page's scripts take a second to follow it.
const MIN_MS = 1150; // totality comes no sooner than this, so the eclipse can be watched even when the page is ready at once
const LATE_MS = 2000; // if the scripts only arrive after this, the eclipse has been watched: open straight away
const CLOSE_MS = 760; // the last stretch of the eclipse, once the page is ready
const LOCK_MS = 260; // the mark starts closing this long before totality, out of the last sliver of light
const HOLD_MS = 380; // totality: the corona, then the bright point on the rim
const OPEN_MS = 850; // the light opening the page (the same length as the animations in loader.css)
const COVERS_MS = 250; // the most it waits for the covers on show in the hero (they have another second while the eclipse closes)
const FONTS_MS = 1500; // and for the fonts

// The corona, engraved: fine rays standing on the moon's edge, in three weights, each fading out along its length. Longest above and below, short at the
// sides where the slogan sits. Worked out here once (rounded, so the server and the browser agree to the letter).
const RAYS = 252;
const corona = [0, 1, 2].map((weight) =>
  Array.from({ length: RAYS }, (_, i) => i)
    .filter((i) => (i * 7) % 3 === weight)
    .map((i) => {
      const a = (i / RAYS) * Math.PI * 2;
      const reach = 0.3 + 0.7 * Math.abs(Math.sin(a - 0.35)) ** 1.6;
      const flicker = 0.35 + 0.65 * Math.abs(Math.sin(i * 12.9898) * Math.cos(i * 4.137));
      const from = 203;
      const to = from + 8 + 78 * reach * flicker;
      const at = (r: number) => `${(300 + r * Math.cos(a)).toFixed(1)} ${(300 + r * Math.sin(a)).toFixed(1)}`;
      return `M${at(from)}L${at(to)}`;
    })
    .join(""),
);

type Phase = "approach" | "total" | "open";

// A first visit to the homepage: an eclipse. A pale moon hangs between the two halves of the slogan and a dark disc
// crosses it as the page really loads (fonts, then the covers on show in the hero), so the lit crescent thins with the
// progress. At totality only a fine rim is left, the corona stands on it, and the moon's last sliver closes into the
// mark. Then one bright point flares on the rim, the dark disc moves on, and the light it uncovers is the page itself:
// the moon's outline opens to the edges of the screen while the mark flies to its place in the header.
// The look and the timed parts are CSS (styles/loader.css), so the first painted frame is already the moon and the
// eclipse is under way before any JavaScript runs. Any key or tap skips ahead. The head script (lib/theme-script.ts)
// decides who gets it: anyone who saw it in the last fortnight, asks for reduced motion or opens another page (a case
// study someone forwarded) gets the page straight away.
export function Loader() {
  const [show, setShow] = useState(true);
  const [phase, setPhase] = useState<Phase>("approach");
  const root = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  // Runs exactly once. (Settings are read here rather than through hooks in the dependency list, so a re-render
  // can never restart the intro or mark it as "seen" twice.)
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "pending") {
      const id = requestAnimationFrame(() => {
        setShow(false);
        markReady();
      });
      return () => cancelAnimationFrame(id);
    }
    window.clearTimeout((window as { introLimit?: number }).introLimit); // from here on, the times below keep the limit

    const now = performance.now();
    const t0 = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? now;
    const steps = { fonts: false, covers: false };
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const input = new AbortController(); // the listeners that skip it, gone the moment it opens
    let move: Animation | null = null;

    // Slides the dark disc along its path from wherever it is now. `to` is in moon widths: 0 is totality, -1.06 is
    // clear of the moon on the far side. A plain transform, so it stays smooth while the page is busy loading.
    const slide = (to: number, duration: number, easing: string) => {
      const el = shadow.current;
      if (!el) return;
      const from = new DOMMatrix(getComputedStyle(el).transform).m41;
      // Held in place first: on a busy page the new move can start a few frames late, and the disc must not jump back.
      el.style.animation = "none";
      el.style.transform = `translateX(${from}px)`;
      const next = el.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to * el.offsetWidth}px)` }], {
        duration,
        easing,
        fill: "forwards",
      });
      move?.cancel();
      move = next;
    };

    const finish = () => {
      delete html.dataset.docking;
      setShow(false);
    };
    const onEnd = (e: AnimationEvent) => e.animationName === "loader-open" && finish();
    const el = root.current;
    el?.addEventListener("animationend", onEnd);

    const open = () => {
      if (started.current) return;
      started.current = true;
      input.abort(); // left on, they would swallow every space typed into the page
      // Marked as seen only once the intro has actually played, so a cancelled first run (React's development
      // double-mount, a quick back-navigation) doesn't count.
      try {
        localStorage.setItem(INTRO_KEY, String(Date.now()));
      } catch {}
      const m = mark.current;
      if (el && m) {
        // How far the moon's outline has to grow to clear the corners of the screen.
        const moon = shadow.current?.offsetWidth || 300;
        el.style.setProperty("--open", String((Math.hypot(window.innerWidth, window.innerHeight) / moon) * 1.05));
        // The mark flies to the header's own mark, which stays hidden until it lands (see .nav-mark in loader.css).
        const dock = [...document.querySelectorAll<HTMLElement>(".nav-mark img")].map((i) => i.getBoundingClientRect()).find((r) => r.height && r.bottom > 0);
        if (dock) {
          el.style.setProperty("--dock-x", `${dock.left + dock.width / 2 - window.innerWidth / 2}px`);
          el.style.setProperty("--dock-y", `${dock.top + dock.height / 2 - window.innerHeight / 2}px`);
          el.style.setProperty("--dock-scale", String(dock.height / m.offsetHeight));
          el.dataset.dock = "";
          html.dataset.docking = "";
        }
      }
      setPhase("open");
      slide(-1.06, OPEN_MS * 0.8, "cubic-bezier(0.55, 0, 0.3, 1)");
      markReady(); // the hero starts its entrance as the light breaks
      later(finish, OPEN_MS * 2); // (normally it goes the moment the opening ends: see onEnd)
    };

    // The eclipse follows real work: each finished step carries the dark disc further across, and it reaches totality
    // when both are done.
    let closing = false;
    const advance = (step: keyof typeof steps) => {
      steps[step] = true;
      if (closing || started.current) return;
      if (!(steps.fonts && steps.covers)) return slide(0.34, 900, "cubic-bezier(0.3, 0, 0.3, 1)");
      closing = true;
      const close = Math.max(CLOSE_MS, MIN_MS - (performance.now() - t0));
      slide(0, close, "cubic-bezier(0.4, 0, 0.25, 1)");
      // (each step starts the next, so none is skipped if the page is too busy to run them on time)
      later(() => {
        if (started.current) return;
        setPhase("total");
        later(open, LOCK_MS + HOLD_MS);
      }, close - LOCK_MS);
    };

    // Any key or tap skips it. The keys that scroll are kept from doing so, or the page behind would open past its first
    // screen.
    const skip = (e: KeyboardEvent) => {
      if ([" ", "PageDown", "PageUp", "End", "Home", "ArrowDown", "ArrowUp"].includes(e.key)) e.preventDefault();
      open();
    };
    window.addEventListener("keydown", skip, { signal: input.signal });
    window.addEventListener("pointerdown", open, { signal: input.signal });

    if (now - t0 > LATE_MS) {
      later(open, 0);
    } else {
      document.fonts.ready.then(() => advance("fonts"));
      later(() => advance("fonts"), FONTS_MS);
      // Only the covers that can be seen: the ones off screen can go on loading behind the open page.
      const onShow = [...document.querySelectorAll<HTMLImageElement>(".hero-wall img")].filter((img) => {
        const r = img.getBoundingClientRect();
        return r.width && r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight;
      });
      Promise.all(onShow.map((img) => img.decode().catch(() => {}))).then(() => advance("covers"));
      later(() => advance("covers"), COVERS_MS);
    }

    const disc = shadow.current;
    return () => {
      input.abort();
      timers.forEach((t) => window.clearTimeout(t));
      move?.cancel();
      disc?.removeAttribute("style");
      el?.removeEventListener("animationend", onEnd);
      delete html.dataset.docking;
    };
  }, []);

  if (!show) return null;

  const [your, story] = site.headline[0].split(" ");
  return (
    <div ref={root} data-loader data-phase={phase} aria-hidden className="night loader" style={{ background: "transparent" }}>
      {/* everything that grows with the light: the dark sheet with the moon-sized opening in it, and what fills it */}
      <div className="loader-sky">
        <span className="loader-sheet" />
        <svg viewBox="0 0 600 600" className="loader-corona">
          <radialGradient id="loader-ray" gradientUnits="userSpaceOnUse" cx="300" cy="300" r="290">
            <stop offset="0.69" stopColor="#fbd3dd" />
            <stop offset="0.8" stopColor="var(--brand)" stopOpacity="0.6" />
            <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
          </radialGradient>
          {corona.map((d, i) => (
            <path key={i} d={d} stroke="url(#loader-ray)" />
          ))}
        </svg>
        <span className="loader-moon" />
        <span className="loader-path">
          <span ref={shadow} className="loader-shadow" />
          <span className="loader-bead" />
        </span>
      </div>

      <p className="loader-slogan">
        <span>
          <Line at={0.1}>{your}</Line> <Line at={0.18}>{story}</Line>
        </span>
        <span>
          <Line at={0.45}>{site.headline[1]}</Line>{" "}
          <Line at={0.53}>
            <span className="serif text-accent">{site.headline[2]}</span>
          </Line>
        </span>
      </p>

      <div ref={mark} className="loader-mark">
        <Crescent tone="paper" className="loader-pale" />
        <Crescent tone="brand" className="loader-pink" />
      </div>
    </div>
  );
}

// A line of the slogan, rising out of its own mask.
function Line({ at, children }: { at: number; children: React.ReactNode }) {
  return (
    <span className="loader-line">
      <span style={{ animationDelay: `${at}s` }}>{children}</span>
    </span>
  );
}
