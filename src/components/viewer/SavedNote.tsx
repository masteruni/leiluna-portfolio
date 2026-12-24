"use client";

import Link from "next/link";
import { useState } from "react";
import { MOST, usePicks } from "@/lib/picks";

const said = {
  first: "Saved. Your picks go along with your brief.",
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
          <span>{said[note]}</span> <Link href="/picks">See your picks ({picks.length})</Link>
        </>
      )}
    </p>
  );
}
