"use client";

import { Link2 } from "lucide-react";
import type { Piece } from "@/content/library";
import { useShare } from "@/lib/share";
import { pieceUrl } from "@/lib/viewer";
import { useWant } from "@/lib/want";
import { buttonClass, SwapLabel } from "../ui";
import { SaveButton } from "./SaveButton";

const labels = [
  ["idle", "Share"],
  ["copied", "Copied"],
  ["shared", "Shared"],
] as const;

// Send a piece to someone: the phone's share sheet, or its link copied.
export function SharePiece({ p, className = "" }: { p: Piece; className?: string }) {
  const [state, share] = useShare({ title: p.title, text: p.about, url: pieceUrl(p), what: "piece" });
  return (
    <button type="button" onClick={share} aria-live="polite" className={`viewer-tool press ${className}`}>
      <Link2 aria-hidden className="size-5" />
      <SwapLabel current={state} labels={labels} />
    </button>
  );
}

// What a visitor can do with a piece on its own page.
export function PieceActions({ p }: { p: Piece }) {
  const want = useWant();
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-3">
      <button type="button" onClick={() => want(p)} className={buttonClass("primary", "lg", "mr-2 min-h-13 px-7 text-base!")}>
        I want this style
      </button>
      <SaveButton p={p} />
      <SharePiece p={p} />
    </div>
  );
}
