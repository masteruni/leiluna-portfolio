"use client";

import { Moon, Sun } from "lucide-react";
import { wantsLessMotion } from "@/lib/still";
import { setTheme, useTheme } from "@/lib/theme";
import { track } from "@/lib/track";

// Switches between the night (dark) and moonlight (light) themes. The icons swap in CSS, so the button
// renders the same on the server and in the browser. (They follow the theme itself, not the `light:` variant, which is on
// over a pale section of the dark theme too.)
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const next = theme === "light" ? "dark" : "light";
  const name = theme ? `Switch to ${next} mode` : "Switch theme";
  return (
    <button
      type="button"
      onClick={() => {
        track("Theme changed", { to: next });
        // The whole page changes colour at once, so it crossfades (a quarter second, on the GPU) instead of snapping.
        // Instant with motion paused or reduced, or in browsers without View Transitions.
        if (wantsLessMotion() || !document.startViewTransition) return setTheme(next);
        const root = document.documentElement;
        root.dataset.vt = "theme";
        const vt = document.startViewTransition(() => setTheme(next));
        vt.ready.catch(() => {}); // (skipped, if they go to another page at the same moment)
        vt.finished.finally(() => delete root.dataset.vt);
      }}
      aria-label={name}
      data-tip={name}
      className={className}
    >
      <Sun aria-hidden className="hidden size-4.5 [[data-theme=light]_&]:block" />
      <Moon aria-hidden className="size-4.5 [[data-theme=light]_&]:hidden" />
    </button>
  );
}
