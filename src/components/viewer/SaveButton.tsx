"use client";

import type { Piece } from "@/content/library";
import { togglePick, usePicks } from "@/lib/picks";
import { MoonPhase } from "../Eyebrow";
import { SwapLabel } from "../ui";

const labels = [
  ["save", "Save"],
  ["saved", "Saved"],
] as const;

// Saves a piece to "Your picks" (lib/picks.ts): an empty moon that turns full.
export function SaveButton({ p, className = "" }: { p: Piece; className?: string }) {
  const saved = usePicks().some((o) => o.id === p.id);
  return (
    <button type="button" onClick={() => togglePick(p)} className={`viewer-tool press ${className}`}>
      <MoonPhase lit={saved ? 1 : 0} className="size-5" />
      <SwapLabel current={saved ? "saved" : "save"} labels={labels} />
      <span className="sr-only">{saved ? `: ${p.title}. Press to take it off your picks` : ` ${p.title} to your picks`}</span>
    </button>
  );
}
