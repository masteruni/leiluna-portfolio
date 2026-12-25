"use client";

import { Link2 } from "lucide-react";
import type { Piece } from "@/content/library";
import { sharedWords, useShare } from "@/lib/share";
import { pieceUrl } from "@/lib/viewer";
import { useWant, wantWords } from "@/lib/want";
import { buttonClass, SwapLabel } from "../ui";
import { SaveButton } from "./SaveButton";
import { SavedNote, useSavedNote } from "./SavedNote";

const labels = [
  ["idle", "Share"],
  ["copied", "Copied"],
  ["shared", "Shared"],
] as const;

// Send a piece to someone: the phone's share sheet, or its link copied.
export function SharePiece({ p, className = "" }: { p: Piece; className?: string }) {
  const [state, share] = useShare({ title: p.title, text: p.about, url: pieceUrl(p), what: "piece" });
  return (
    <>
      <button type="button" onClick={share} aria-label={`Share ${p.title}`} className={`viewer-tool press ${className}`}>
        <Link2 aria-hidden className="size-5" />
        <SwapLabel current={state} labels={labels} />
      </button>
      <span role="status" className="sr-only">
        {sharedWords[state]}
      </span>
    </>
  );
}

// The three things to do with a piece, in a row: ask for its style (or send the job post, see want.ts), save it, send it to
// someone. (`saved`: the viewer keeps the line after a press on Save itself, so it's gone with the next piece.)
export function PieceActions({ p, saved, forJob, className = "" }: { p: Piece; saved?: Pick<ReturnType<typeof useSavedNote>, "note" | "onSave">; forJob?: boolean; className?: string }) {
  const want = useWant(forJob);
  const own = useSavedNote();
  const { note, onSave } = saved ?? own;
  return (
    <div className={`viewer-do ${className}`}>
      <button type="button" onClick={() => want(p)} className={buttonClass("primary", "lg", "viewer-want text-base!")}>
        {wantWords(forJob)}
      </button>
      <SaveButton p={p} onSave={onSave} className="viewer-pill" />
      <SharePiece p={p} className="viewer-pill" />
      <SavedNote note={note} />
    </div>
  );
}
