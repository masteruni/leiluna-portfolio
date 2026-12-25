"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { leaveOverlay } from "@/lib/overlay";
import { MOST, usePicks } from "@/lib/picks";
import { closeViewer } from "@/lib/viewer";

const said = {
  first: "Saved. It goes along with your brief.",
  again: "Saved.",
  full: `Saved. Your list holds ${MOST}, so the oldest made room.`,
};
let explained = false; // once a visit is enough

// What a press on Save came to, for the line below.
export function useSavedNote() {
  const [note, setNote] = useState<keyof typeof said | null>(null);
  const full = usePicks().length >= MOST;
  const onSave = (saved: boolean) => {
    setNote(!saved ? null : full ? "full" : explained ? "again" : "first");
    if (saved) explained = true;
  };
  return { note, onSave, clear: () => setNote(null) };
}

// After a press on Save, in the same place: what saving is for (the first time) and the way to the list.
export function SavedNote({ note, className = "" }: { note: keyof typeof said | null; className?: string }) {
  const picks = usePicks();
  return (
    <p role="status" className={`viewer-note ${className}`}>
      {note && (
        <>
          <span>{said[note]}</span> <PicksLink>See your picks ({picks.length})</PicksLink>
        </>
      )}
    </p>
  );
}

// A link to another page closes the viewer by itself. Opened over a shortlist, the viewer hears nothing: the page stays
// the same one and only shows another list (the visitor's own instead of a shared one), or the very same.
function PicksLink({ children }: { children: ReactNode }) {
  const here = usePathname() === "/picks";
  const shared = useSearchParams().has("p");
  return (
    <Link
      href="/picks"
      replace={here}
      onNavigate={(e) => {
        if (!here) return;
        if (shared) leaveOverlay();
        else e.preventDefault();
        closeViewer();
      }}
    >
      {children}
    </Link>
  );
}
