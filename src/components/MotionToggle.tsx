"use client";

import { Pause, Play } from "lucide-react";
import { setPaused, usePaused } from "@/lib/still";

// Stops and starts everything on the site that moves by itself: the covers behind the headline, the drifting names, the
// silent previews (lib/still.ts). Beside the theme button on wide screens; a line of the menu, with its words, below that
// (`words`). Like the button of a player, it says what a press will do, so it reads "Play motion" once things are still.
// The icons swap in CSS, so the button renders the same on the server and in the browser. Left out where the device asks
// for less motion anyway: there is nothing left to pause.
export function MotionToggle({ words = false, className = "" }: { words?: boolean; className?: string }) {
  const paused = usePaused();
  const name = paused ? "Play motion" : "Pause motion";
  return (
    <button type="button" onClick={() => setPaused(!paused)} aria-label={name} data-tip={words ? undefined : name} className={`nav-motion ${className}`}>
      <Pause aria-hidden className="size-4.5 still:hidden" />
      <Play aria-hidden className="hidden size-4.5 still:block" />
      {words && name}
    </button>
  );
}
