"use client";

import { useSyncExternalStore } from "react";
import { pieces, type Piece } from "@/content/library";
import { isForEmployers } from "./brief";
import { ignoreSecondTap } from "./secondTap";
import { track } from "./track";

// The one viewer of the site (components/viewer/Viewer.tsx, mounted once in the layout). Anything that shows a piece opens
// it with openViewer(), passing the list it belongs to, so the visitor can step through that list.
export type ViewerState = {
  open: boolean;
  list: Piece[];
  index: number;
  // the picture of the tile that opened it, and where it sits on screen: it flies from there into the viewer
  from: { rect: DOMRect; picture?: string } | null;
  tile: HTMLElement | null; // that tile
  forJob: boolean; // opened from a page for employers, where a piece is proof for a role
};
const initial: ViewerState = { open: false, list: [], index: 0, from: null, tile: null, forJob: false };

// `list` and `index` stay set after closing, so the viewer keeps showing the same piece while it fades out.
let state = initial;
const listeners = new Set<() => void>();
const set = (next: Partial<ViewerState>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

export const pieceUrl = (p: Piece) => `/library/${p.id}`;

// `tile` is the element that was pressed. Give the picture inside it data-art, and the tile itself data-piece={p.id}, so
// the keyboard can go back to the tile of the piece that was on show last.
export function openViewer(list: Piece[], piece: Piece, tile?: HTMLElement | null) {
  const art = tile && (tile.querySelector("[data-art]") ?? tile);
  track("Library piece opened", { piece: piece.id, kind: piece.kind });
  ignoreSecondTap(); // (a double click would open the film and pause it at once)
  set({
    open: true,
    list,
    index: Math.max(list.findIndex((p) => p.id === piece.id), 0),
    from: art ? { rect: art.getBoundingClientRect(), picture: art.querySelector("img")?.currentSrc } : null,
    tile: tile ?? null,
    forJob: isForEmployers(window.location.pathname),
  });
}
export const stepViewer = (by: number) => set({ index: (state.index + by + state.list.length) % state.list.length });
export const closeViewer = () => state.open && set({ open: false });

// Where the visitor finds themselves again when it closes: the tile of the piece on show, in the part of the page they came
// from (a piece can be on a page twice). If that part doesn't show it, the nearest one before it in the list that it does.
// (Next keeps the page before in the document, hidden: those don't count.)
export function tileOnShow() {
  const { list, index, tile } = state;
  const place = (tile?.isConnected && tile.closest("section")) || document;
  for (let i = index; i >= 0; i--) {
    const found = [...place.querySelectorAll<HTMLElement>(`[data-piece="${list[i].id}"]`)].find((el) => el.getClientRects().length > 0);
    if (found) return found;
  }
  return tile;
}
// Forward, after Back closed it: the piece whose address the browser went to.
export const reopenViewer = (id: string) => {
  const list = state.list.some((p) => p.id === id) ? state.list : pieces;
  const index = list.findIndex((p) => p.id === id);
  if (index >= 0) set({ open: true, list, index, from: null });
};

export const useViewer = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => initial,
  );
