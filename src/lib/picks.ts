"use client";

import { useSyncExternalStore } from "react";
import { piecesFrom, type Piece } from "@/content/library";
import { track } from "./track";
import { LIMITS } from "./validate";

// "Your picks": the Library pieces a visitor has saved while browsing. They can be sent along with the brief, or shared as
// a link (/picks?p=<id>,<id>), so a marketing manager can show a shortlist to the team. Kept on this device only.
const KEY = "leiluna:picks";
export const MOST = LIMITS.pieces;
const none: Piece[] = [];

let picks: Piece[] | null = null; // null until read from the device
const listeners = new Set<() => void>();

function read() {
  if (picks) return picks;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    picks = Array.isArray(saved) ? piecesFrom(saved.filter((v) => typeof v === "string")).slice(0, MOST) : none;
  } catch {
    picks = none;
  }
  return picks;
}
function write(next: Piece[]) {
  picks = next;
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next.map((p) => p.id)));
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

export const addPick = (p: Piece) => {
  if (read().some((o) => o.id === p.id)) return;
  track("Piece saved", { piece: p.id });
  write([...read(), p].slice(-MOST)); // (one more than fits: the oldest makes room)
};
export const removePick = (id: string) => write(read().filter((p) => p.id !== id));
export const togglePick = (p: Piece) => (read().some((o) => o.id === p.id) ? removePick(p.id) : addPick(p));
// Exactly these, in this order: a shortlist someone else made ("Start a project with these"), or a removal undone.
export const setPicks = (list: Piece[]) => write(list.slice(0, MOST));
export const clearPicks = () => write(none);

export const picksPath = (list: Piece[]) => `/picks?p=${list.map((p) => p.id).join(",")}`;

export const usePicks = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => none,
  );
