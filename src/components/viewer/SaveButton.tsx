"use client";

import type { Piece } from "@/content/library";
import { togglePick, usePicks } from "@/lib/picks";
import { MoonPhase } from "../Eyebrow";
import { SwapLabel } from "../ui";

const labels = [
  ["save", "Save"],
  ["saved", "Saved"],
] as const;

// Saves a piece to "Your picks" (lib/picks.ts): an empty moon that turns full. `compact` is the moon alone, for the corner
// of a tile (put it beside the link, never inside it). Its name stays "Save <title>"; whether it's on is said by the button
// itself. `onSave` hears what the press did.
export function SaveButton({ p, compact = false, className = "", onSave }: { p: Piece; compact?: boolean; className?: string; onSave?: (saved: boolean) => void }) {
  const saved = usePicks().some((o) => o.id === p.id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${p.title}`}
      onClick={() => {
        togglePick(p);
        onSave?.(!saved);
      }}
      className={`press ${compact ? "save-moon" : "viewer-tool"} ${className}`}
    >
      <MoonPhase lit={saved ? 1 : 0} className="size-5" />
      {!compact && <SwapLabel current={saved ? "saved" : "save"} labels={labels} />}
    </button>
  );
}
