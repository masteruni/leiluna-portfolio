import type Lenis from "lenis";

// Where Lenis hears of the wheel and of fingers. By itself it has the browser wait for an answer before every swipe, which
// on a busy phone takes a good while. It only glides for the wheel, so for a finger there is nothing to wait for.
export const gestures = {
  addEventListener: (type: string, listener: EventListener) => window.addEventListener(type, listener, { passive: type !== "wheel" }),
  removeEventListener: (type: string, listener: EventListener) => window.removeEventListener(type, listener),
} as unknown as Window;

// Gives Lenis its frames, but only while the page glides: by itself it asks for every one, also when nothing moves, and a
// tablet never comes to rest. Returns the function that stops it.
export function runGlides(lenis: Lenis) {
  const tick = (now: number) => {
    lenis.raf(now);
    frame = lenis.isScrolling === "smooth" ? requestAnimationFrame(tick) : 0;
    if (!frame) lenis.time = 0; // (the next glide starts its own clock, or it would begin with a jump)
  };
  let frame = requestAnimationFrame(tick); // (the wheel may have been turned just before this)
  const scrollTo = lenis.scrollTo.bind(lenis);
  lenis.scrollTo = (...args) => {
    scrollTo(...args);
    frame ||= requestAnimationFrame(tick);
  };
  // Back, pressed while the page glides: it goes where the browser puts it, and the glide gives up.
  const onPop = () => {
    if (lenis.isScrolling !== "smooth" || lenis.isStopped) return;
    lenis.stop();
    lenis.start();
  };
  window.addEventListener("popstate", onPop);
  return () => {
    cancelAnimationFrame(frame);
    lenis.scrollTo = scrollTo;
    window.removeEventListener("popstate", onPop);
  };
}
