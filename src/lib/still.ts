"use client";

import { useSyncExternalStore } from "react";
import { STILL_KEY } from "./theme-script";

// "Pause motion": the visitor's own switch (in the header and the menu) for everything that moves by itself. It sets
// data-still on <html>, remembered on this device and set before the first paint by the script in theme-script.ts.
//   CSS loops      stop with a [data-still] rule next to them
//   JS loops       ask useStill() (or wantsLessMotion() outside React)
// A device set to "reduce motion" counts as still too, whatever the switch says.
const root = () => document.documentElement;
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)");

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  const mq = reduce();
  listeners.add(cb);
  mq.addEventListener("change", cb);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", cb);
  };
};

export function setPaused(on: boolean) {
  root().toggleAttribute("data-still", on);
  try {
    if (on) localStorage.setItem(STILL_KEY, "1");
    else localStorage.removeItem(STILL_KEY);
  } catch {}
  listeners.forEach((l) => l());
}

export const wantsLessMotion = () => reduce().matches || root().hasAttribute("data-still");

// Whether anything that moves by itself should hold still.
export const useStill = () => useSyncExternalStore(subscribe, wantsLessMotion, () => false);
// Whether the site's own switch is on, for the switch itself.
export const usePaused = () => useSyncExternalStore(subscribe, () => root().hasAttribute("data-still"), () => false);
