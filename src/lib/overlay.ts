"use client";

import { useLenis } from "lenis/react";
import { useEffect, useEffectEvent, type RefObject } from "react";
import { useFocusTrap } from "./focus";

// What every full-screen layer shares: the viewer, the audit form, the menu. While one is open the page behind holds still
// and its moving parts stop (data-overlay on <html>), the keyboard stays inside the layer, and Esc closes it. So does
// Back, which is how people close things on a phone: opening adds a step to the browser's history, closing takes it away.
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

type Step = { overlay?: string; under?: string }; // `under`: the address of the page below
const step = () => (window.history.state ?? {}) as Step;
const stack: string[] = []; // the open layers, the top one last
let leaving = false; // the visitor is off to somewhere else on the page, which takes the keyboard

export function useOverlay(ref: RefObject<HTMLElement | null>, { open, name, onClose, url, onReopen, focus, before, returnTo }: Overlay) {
  const lenis = useLenis();
  useFocusTrap(ref, open, before);

  const close = useEffectEvent(onClose);
  const reopen = useEffectEvent(() => onReopen?.());
  const opened = useEffectEvent(() => {
    // (Forward comes back to a step that's already there)
    if (step().overlay !== name) {
      const here = window.location.pathname + window.location.search + window.location.hash;
      window.history.pushState({ ...window.history.state, overlay: name, under: here }, "", url);
    }
    focus?.current?.focus({ preventScroll: true });
  });
  const back = useEffectEvent((opener: HTMLElement | null) => (returnTo?.() ?? opener)?.focus({ preventScroll: true }));

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    stack.push(name);
    root.setAttribute("data-overlay", name);
    lenis?.stop();
    opened();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || stack.at(-1) !== name) return;
      e.preventDefault(); // one press, one layer
      close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stack.splice(stack.lastIndexOf(name), 1);
      const below = stack.at(-1);
      if (below) root.setAttribute("data-overlay", below);
      else {
        root.removeAttribute("data-overlay");
        lenis?.start();
      }
      if (!leaving) back(opener);
      leaving = false;
      // Closed with its own button: its step goes too, so the next Back leaves the page as usual. (A moment later, and
      // only if it's still closed: React may run this twice in a row.)
      window.setTimeout(() => {
        if (!stack.includes(name) && step().overlay === name) window.history.back();
      });
    };
  }, [open, name, lenis]);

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
      if (open && !here) close();
      if (!open && here) reopen();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [open, name]);
}

// Call this just before closing a layer to go somewhere else on the page (the brief, a section): its step becomes an
// ordinary one with that address, instead of being taken back.
export function leaveOverlay(hash = "") {
  const { overlay, under = "/" } = step();
  if (!overlay) return;
  leaving = true;
  window.history.replaceState({ ...window.history.state, overlay: undefined, under: undefined }, "", hash ? under.split("#")[0] + hash : under);
}
