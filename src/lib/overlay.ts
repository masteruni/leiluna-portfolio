"use client";

import { useLenis } from "lenis/react";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";
import { useFocusTrap } from "./focus";
import { cameFrom, leaveStep, step } from "./steps";

// What every full-screen layer shares: the viewer, the audit form, the menu. While one is open the page behind holds still
// and its moving parts stop (data-overlay on <html>), the keyboard stays inside the layer, and Esc closes it. So does
// Back, which is how people close things on a phone: opening adds a step to the browser's history (steps.ts), closing takes
// it away.
// When it closes, the keyboard goes back to where it was.
type Overlay = {
  open: boolean;
  name: string; // names its step in the history
  onClose: () => void;
  url?: string; // the address shown while it's open (the viewer shows its piece's own page)
  onReopen?: () => void; // Forward came back to its step
  focus?: RefObject<HTMLElement | null>; // takes the keyboard as it opens
  before?: RefObject<HTMLElement | null>; // a button outside the layer that belongs to it (the header's Close)
  returnTo?: () => HTMLElement | null | undefined; // takes the keyboard when it closes; the button that opened it if left out
};

const stack: string[] = []; // the open layers, the top one last
let leaving = false; // the visitor is off to somewhere else on the page, which takes the keyboard

// Brings what the keyboard has gone back to on screen, if it isn't there already: down the page, and along a row.
function show(el: HTMLElement) {
  if (el.closest("header")) return; // that's always in the same place on the screen
  const { top, left, right, height } = el.getBoundingClientRect();
  const middle = top + height / 2;
  if (middle < 100 || middle > window.innerHeight - 40) el.scrollIntoView({ block: "center", behavior: "instant" });
  if (left < 0 || right > window.innerWidth) el.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
}

export function useOverlay(ref: RefObject<HTMLElement | null>, { open, name, onClose, url, onReopen, focus, before, returnTo }: Overlay) {
  const lenis = useLenis();
  useFocusTrap(ref, open, before);

  const close = useEffectEvent(onClose);
  const reopen = useEffectEvent(() => onReopen?.());
  // (noted before anything inside the layer can take the keyboard)
  const opener = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (open && !ref.current?.contains(document.activeElement)) opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }, [open, ref]);
  const home = useEffectEvent(() => returnTo?.() ?? opener.current);
  const start = useRef<{ to?: HTMLElement | null; top?: number; width?: number; height?: number }>({}); // how things were as it opened
  const keep = useRef<number | undefined>(undefined); // how far down the page has to be once it's closed, if the browser wouldn't know
  const opened = useEffectEvent(() => {
    // (Forward comes back to a step that's already there)
    if (step().overlay !== name) {
      const here = window.location.pathname + window.location.search + window.location.hash;
      leaveStep();
      window.history.pushState({ ...window.history.state, hash: undefined, top: undefined, overlay: name, under: here }, "", url ?? here);
    }
    // Loaded again, this step is the piece's own page: that has to open at the top, not as far down as the page below is.
    if (url) window.history.scrollRestoration = "manual";
    start.current = { to: home(), top: window.scrollY, width: window.innerWidth, height: document.documentElement.scrollHeight };
    keep.current = undefined;
    focus?.current?.focus({ preventScroll: true });
  });

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    stack.push(name);
    root.setAttribute("data-overlay", name);
    opened();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || stack.at(-1) !== name) return;
      e.preventDefault(); // one press, one layer
      close();
    };
    window.addEventListener("keydown", onKey);
    // A film's own buttons keep what's pressed on them to themselves, so onKey never hears an Esc there. The browser does.
    // (Not on a touch screen: Android's Back would come here as well, and that's for the history.)
    const { CloseWatcher } = window as Window & { CloseWatcher?: new () => { onclose: () => void; destroy: () => void } };
    const esc = CloseWatcher && window.matchMedia("(pointer: fine)").matches ? new CloseWatcher() : null;
    if (esc) esc.onclose = () => stack.at(-1) === name && close();
    return () => {
      esc?.destroy();
      window.removeEventListener("keydown", onKey);
      stack.splice(stack.lastIndexOf(name), 1);
      const below = stack.at(-1);
      if (below) root.setAttribute("data-overlay", below);
      else root.removeAttribute("data-overlay");
      const to = home();
      if (leaving) {
        leaving = false;
        cameFrom(to);
        return;
      }
      to?.focus({ preventScroll: true });
      // Closed with its own button: its step goes too, so the next Back leaves the page as usual. (A moment later, and
      // only if it's still closed: React may run this twice in a row.)
      window.setTimeout(() => {
        if (stack.includes(name)) return;
        const settle = () =>
          requestAnimationFrame(() => {
            if (keep.current !== undefined) window.scrollTo({ top: keep.current, behavior: "instant" });
            requestAnimationFrame(() => {
              if (!to || stack.length) return;
              if (document.activeElement === document.body) to.focus({ preventScroll: true });
              // The visitor may have ended on something further along, or have turned their phone. (Otherwise it's what they
              // pressed: that was on screen, and the page doesn't move.)
              if (to !== start.current.to || window.innerWidth !== start.current.width) show(to);
            });
          });
        if (step().overlay === name) {
          window.addEventListener("popstate", settle, { once: true });
          window.history.back();
        } else settle();
      });
    };
  }, [open, name]);

  // The page behind holds still. (On its own: pausing the motion, which the menu has a button for, makes a new Lenis, and
  // the layer shouldn't close and open again for that.)
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    // Its scrollbar goes too. Where that takes up room (Windows), the page and the header keep it free, or both would jump
    // sideways: see --bar in globals.css. (Always right after the lock, so the page is laid out once, at its own width.)
    const bar = window.innerWidth - root.clientWidth;
    lenis?.stop();
    if (bar) root.style.setProperty("--bar", `${bar}px`);
    return () => {
      if (stack.length) return;
      lenis?.start();
      root.style.removeProperty("--bar");
    };
  }, [open, lenis]);

  // Moving on to another piece changes the address of the same step.
  useEffect(() => {
    if (open && url && step().overlay === name) window.history.replaceState(window.history.state, "", url);
  }, [open, name, url]);

  // A page loaded again on a layer's step (the address is the piece's own page by then): no layer is open, so it's an
  // ordinary step from here on.
  useEffect(() => {
    if (stack.length || step().overlay !== name) return;
    window.history.replaceState({ ...window.history.state, overlay: undefined, under: undefined }, "");
  }, [name]);

  useEffect(() => {
    const onPop = () => {
      const here = step().overlay === name;
      // The browser is about to put the page as far down as it was. If the page has grown or shrunk in the meantime (the
      // menu's "Pause motion" does that), it has already moved along with it, and that's the place to keep.
      if (step().top === start.current.top && document.documentElement.scrollHeight !== start.current.height) keep.current = window.scrollY;
      if (open && !here) close();
      if (!open && here) reopen();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [open, name]);
}

// Call this just before closing a layer to go somewhere else (the brief, a section, the top of the page): its step becomes
// an ordinary one with that address, instead of being taken back.
export function leaveOverlay(hash = "") {
  const { overlay, under = "/" } = step();
  if (!overlay) return;
  leaving = true;
  window.history.scrollRestoration = "auto";
  // (without a note of our own, so that Next learns the address: after Back from another page to a piece it has the piece's)
  window.history.replaceState(null, "", under.split("#")[0] + hash);
}
