// The site's steps in the browser's history. A layer that opens over the page (overlay.ts) and a link to a section
// (anchor.ts) each add one, so Back returns to where the visitor was, to the pixel.
//
// A # in the address is in the way of that: on the way back to it, the browser may go to that section instead. So a step
// puts its # aside as the visitor leaves it, in the note the browser keeps with every step (history.state), and gets it
// back once they're there again.
type Step = {
  overlay?: string; // the layer that's open on this step
  under?: string; // the address of the page below that layer
  hash?: string; // the # that was put aside
  top?: number; // how far down the page was
};
export const step = () => (window.history.state ?? {}) as Step;

let top: number | undefined; // `top` of the step that Back or Forward has just gone to
let pressed: Element | null = null; // what took the visitor on from the step before

// Call this just before the visitor goes on to another step. `by` is what they pressed: the keyboard returns there with them.
export function leaveStep(by: Element | null = null) {
  pressed = by;
  const { pathname, search, hash } = window.location;
  top = undefined;
  window.history.scrollRestoration = "auto"; // (the next step starts out with the same setting: see overlay.ts)
  window.history.replaceState({ ...window.history.state, hash, top: window.scrollY }, "", pathname + search);
}

// For a page that has just been drawn. The browser puts it where it was, but not if it had to be fetched again (a phone
// had dropped the tab): then it did so too early, on the page before.
export function backInPlace() {
  if (top !== undefined) window.scrollTo({ top, behavior: "instant" });
  top = undefined;
}

// The same for a layer that has turned its own step into the one they're going to (leaveOverlay).
export const cameFrom = (el: Element | null) => (pressed = el);

// (the header comes back on screen by itself, as soon as the keyboard is in it)
const onScreen = (el: HTMLElement) => {
  const { top, bottom, height } = el.getBoundingClientRect();
  return height > 0 && (!!el.closest("header") || (bottom > 0 && top < window.innerHeight));
};

// Gives each step its # back, and the keyboard its place. Returns the function that stops watching.
export function watchSteps() {
  const arrive = () => {
    const { overlay, hash } = step();
    // (without a note of our own: Next then adds its own to it, and learns the address)
    if (hash && !overlay) window.history.replaceState(null, "", window.location.pathname + window.location.search + hash);
    // Left in a field of the brief, now out of sight, the space bar would type there and not scroll. (Let go of first, so
    // that a mouse gets no focus ring.)
    const now = document.activeElement;
    if (now instanceof HTMLElement && pressed instanceof HTMLElement && !onScreen(now) && onScreen(pressed)) {
      now.blur();
      pressed.focus({ preventScroll: true });
    }
    pressed = null;
  };
  // (two frames later the browser has put the page where it was, and Next is listening)
  const soon = () => requestAnimationFrame(() => requestAnimationFrame(arrive));
  const onPop = () => {
    const { overlay, top: noted } = step();
    // (a piece's page that was loaded again while its layer was open: the browser puts that one nowhere, see overlay.ts)
    top = noted ?? (!overlay && window.history.scrollRestoration === "manual" ? 0 : undefined);
    soon();
  };
  // The skip link, or a # typed into the address: the browser makes that step by itself, without a note. Next would load
  // the page again on the way back to it, so it gets to know it here.
  const meet = () => {
    if (!window.history.state) window.history.replaceState(null, "", window.location.href);
  };
  soon();
  window.addEventListener("popstate", onPop);
  window.addEventListener("hashchange", meet);
  return () => {
    window.removeEventListener("popstate", onPop);
    window.removeEventListener("hashchange", meet);
  };
}
