"use client";

import { useSyncExternalStore } from "react";
import { pieces, type Piece } from "@/content/library";
import { track } from "./track";

// The one viewer of the site (components/viewer/Viewer.tsx, mounted once in the layout). Anything that shows a piece opens
// it with openViewer(), passing the list it belongs to, so the visitor can step through that list.
export type ViewerState = {
  open: boolean;
  list: Piece[];
  index: number;
  // the picture of the tile that opened it, and where it sits on screen: it flies from there into the viewer
  from: { rect: DOMRect; picture?: string } | null;
};
const initial: ViewerState = { open: false, list: [], index: 0, from: null };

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
  set({
    open: true,
    list,
    index: Math.max(list.findIndex((p) => p.id === piece.id), 0),
    from: art ? { rect: art.getBoundingClientRect(), picture: art.querySelector("img")?.currentSrc } : null,
  });
}
export const stepViewer = (by: number) => set({ index: (state.index + by + state.list.length) % state.list.length });
export const closeViewer = () => state.open && set({ open: false });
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
