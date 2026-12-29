// Decides which silent preview loops play. A tablet or phone can only decode a few videos at a time without dropping
// frames, and nobody watches nine at once: the ones nearest the middle of the screen play, the rest show their poster.
// All of them hold while the page is being zoomed (data-zoomed), while a layer is open over it (data-overlay), while
// the visitor has paused the motion (data-still) and in a background tab. One inside something the visitor holds or has
// paused (data-held, data-pressed: the stories) waits for that: recheckLoops() after it changes. Used by LoopVideo.
type Loop = { box: Element; video: HTMLVideoElement; seen: number };

// Whether to go easy on this visitor's connection: they've asked for less data, or it's slow. Previews stay stills then,
// and a video only loads once its play button is pressed. (Browsers that don't tell count as fast.)
export const goEasy = () => {
  const line = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!line && (!!line.saveData || /2g|3g/.test(line.effectiveType ?? ""));
};

const loops = new Set<Loop>();
let watching: (() => void) | null = null;
let timer = 0;

const most = () => {
  if (!window.matchMedia("(pointer: coarse)").matches) return 8;
  return Math.min(window.innerWidth, window.innerHeight) < 600 ? 2 : 4;
};
const held = () => document.hidden || ["data-zoomed", "data-overlay", "data-still"].some((a) => document.documentElement.hasAttribute(a));

function choose() {
  timer = 0;
  const middle = window.innerHeight / 2;
  const off = (l: Loop) => {
    const r = l.box.getBoundingClientRect();
    return Math.abs(r.top + r.height / 2 - middle);
  };
  const near = held() ? [] : [...loops].filter((l) => l.seen >= 0.45 && !l.box.closest("[data-held], [data-pressed]"));
  const cap = near.length ? most() : 0;
  const on = new Set(near.length > cap ? near.map((l) => [off(l), l] as const).sort((a, b) => a[0] - b[0]).slice(0, cap).map(([, l]) => l) : near);
  for (const l of loops) {
    if (on.has(l)) l.video.play().catch(() => {});
    else if (!l.video.paused) l.video.pause();
  }
}
// (at most every 150ms: scrolling only changes the choice when more loops are in view than may play)
const later = () => {
  timer ||= window.setTimeout(choose, 150);
};

export const recheckLoops = () => {
  if (loops.size) choose();
};

export function addLoop(box: Element, video: HTMLVideoElement) {
  const loop: Loop = { box, video, seen: 0 };
  loops.add(loop);
  if (!watching) {
    const state = new MutationObserver(choose);
    state.observe(document.documentElement, { attributes: true, attributeFilter: ["data-zoomed", "data-overlay", "data-still"] });
    document.addEventListener("visibilitychange", choose);
    window.addEventListener("scroll", later, { passive: true });
    watching = () => {
      state.disconnect();
      document.removeEventListener("visibilitychange", choose);
      window.removeEventListener("scroll", later);
      window.clearTimeout(timer);
      timer = 0;
    };
  }
  const io = new IntersectionObserver(
    (seen) => {
      loop.seen = seen.at(-1)!.intersectionRatio;
      choose();
    },
    { threshold: [0, 0.45, 0.75] },
  );
  io.observe(box);
  return () => {
    io.disconnect();
    loops.delete(loop);
    video.pause();
    if (!loops.size) {
      watching?.();
      watching = null;
    }
  };
}
