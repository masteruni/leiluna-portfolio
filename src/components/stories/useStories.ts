import { useCallback, useEffect, useRef, useState } from "react";
import { recheckLoops } from "@/lib/loops";
import { spokenSlide, stories } from "./slides";

// `now` is the story in the middle, `at` the slide each one is on, `turn` counts every change, so the bar starts afresh.
type Place = { now: number; at: number[]; turn: number };

const set = (list: number[], i: number, value: number) => list.map((v, k) => (k === i ? value : v));
const open = (s: Place, i: number): Place => ({ now: i, at: set(s.at, i, 0), turn: s.turn + 1 });
const step = (s: Place, by: 1 | -1): Place => {
  const next = s.at[s.now] + by;
  if (next >= 0 && next < stories[s.now].slides.length) return { ...s, at: set(s.at, s.now, next), turn: s.turn + 1 };
  const now = (s.now + by + stories.length) % stories.length;
  return by > 0 ? open(s, now) : { ...s, now, turn: s.turn + 1 }; // (going back, a story is still where it was left)
};

// Where the visitor is in the stories, and every way of moving through them: the bar that runs out (`auto`), a tap, a
// swipe, the arrow keys, a circle. Whatever the visitor does is also said to a screen reader; what moves by itself isn't.
export function useStories() {
  const view = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Place>({ now: 0, at: stories.map(() => 0), turn: 0 });
  // The turn it was paused on (null: playing). A slide reached while paused shows its bar full, not empty.
  const [paused, setPaused] = useState<number | null>(null);
  const [live, setLive] = useState(false);
  const [said, setSaid] = useState("");

  // Nothing runs until the stories are first on screen, and nothing while they're off it.
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (seen) => {
        const here = seen.at(-1)!.isIntersecting;
        el.toggleAttribute("data-away", !here);
        if (here) setLive(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(recheckLoops, [paused]);

  const move = (to: (s: Place) => Place) => {
    const next = to(place);
    const { p, slides } = stories[next.now];
    const at = next.at[next.now];
    setPlace(next);
    setSaid(`${p.client}, ${at + 1} of ${slides.length}. ${spokenSlide(slides[at])}`);
  };
  const auto = useCallback(() => setPlace((s) => step(s, 1)), []);

  // A finger or the mouse held on a story holds it, as on Instagram, and letting go carries on. A swipe goes to the next
  // client. Neither counts as a tap.
  const spent = useRef(false);
  const onPointerDown = (e: React.PointerEvent) => {
    const el = view.current;
    if (!el || !e.isPrimary || e.button) return;
    const { clientX: x, clientY: y, timeStamp: t, pointerType } = e;
    const ends = ["pointerup", "pointercancel"] as const;
    const end = (up: PointerEvent) => {
      if (up.pointerId !== e.pointerId) return;
      ends.forEach((n) => window.removeEventListener(n, end));
      el.removeAttribute("data-pressed");
      recheckLoops();
      if (up.type === "pointercancel") return;
      const [dx, dy] = [up.clientX - x, up.clientY - y];
      const swiped = pointerType !== "mouse" && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4;
      spent.current = swiped || up.timeStamp - t > 400;
      if (swiped) move((s) => open(s, (s.now + (dx < 0 ? 1 : -1) + stories.length) % stories.length));
    };
    spent.current = false;
    el.setAttribute("data-pressed", "");
    recheckLoops();
    ends.forEach((n) => window.addEventListener(n, end));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    move((s) => step(s, e.key === "ArrowRight" ? 1 : -1));
  };
  // (a press of a key is a click without a count)
  const tapped = (e: React.MouseEvent) => !(e.detail && spent.current);

  return {
    view,
    place,
    live,
    said,
    playing: paused === null,
    full: paused !== null && paused !== place.turn,
    auto,
    toggle: () => setPaused((p) => (p === null ? place.turn : null)),
    open: (i: number) => move((s) => open(s, i)),
    tap: (by: 1 | -1) => (e: React.MouseEvent) => tapped(e) && move((s) => step(s, by)),
    peek: (i: number) => (e: React.MouseEvent) => tapped(e) && move((s) => open(s, i)),
    hands: { onPointerDown, onKeyDown },
  };
}
