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

let picks = none;
let kept: string | null = null; // that list as it stands on the device, where every open tab of the site keeps it
const listeners = new Set<() => void>();

// Looks at the device every time: another tab may have saved something. (If the browser won't keep anything for us, the
// list lasts as long as the page is open.)
function read() {
  try {
    const now = localStorage.getItem(KEY);
    if (now !== kept) {
      kept = now;
      const saved: unknown = JSON.parse(now ?? "[]");
      picks = Array.isArray(saved) ? piecesFrom(saved.filter((v) => typeof v === "string")).slice(0, MOST) : none;
    }
  } catch {}
  return picks;
}
function write(next: Piece[]) {
  picks = next;
  try {
    const now = next.length ? JSON.stringify(next.map((p) => p.id)) : null;
    if (now) localStorage.setItem(KEY, now);
    else localStorage.removeItem(KEY);
    kept = now;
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
      window.addEventListener("storage", cb); // (saved in another tab)
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", cb);
      };
    },
    read,
    () => none,
  );
