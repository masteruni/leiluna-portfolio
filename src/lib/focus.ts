"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

// Keeps keyboard focus inside an open dialog (menu, lightbox, showreel): Tab wraps around instead of
// escaping into the page behind it. Pass `active` so the trap only runs while the dialog is open, and `before` for a
// button outside the dialog that belongs to it (the header's Close button, which comes just before the menu).
export function useFocusTrap<T extends HTMLElement>(ref: RefObject<T | null>, active: boolean, before?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return;
    const root = ref.current;
    if (!root) return;

    const items = () =>
      Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.getClientRects().length > 0 && n.getAttribute("aria-hidden") !== "true");

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = before?.current ? [before.current, ...items()] : items();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const current = document.activeElement;
      if (!list.includes(current as HTMLElement) && !root.contains(current)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [ref, active, before]);
}
