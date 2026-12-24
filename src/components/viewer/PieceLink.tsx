"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { Piece } from "@/content/library";
import { openViewer, pieceUrl } from "@/lib/viewer";

// Whatever shows a piece on a page is one of these: a real link to the piece's own page (so it can be copied, opened in a
// new tab, followed without JavaScript and found by search engines) that opens the viewer in place when it's pressed.
// `list`: the pieces the viewer steps through. The picture inside it needs data-art (PieceArt has it).
export function PieceLink({ p, list, children, ...rest }: { p: Piece; list: Piece[]; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  return (
    <a
      {...rest}
      href={pieceUrl(p)}
      data-piece={p.id}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openViewer(list, p, e.currentTarget);
      }}
    >
      <span className="sr-only">{p.kind === "video" ? "Play" : "View"} </span>
      {children}
    </a>
  );
}
