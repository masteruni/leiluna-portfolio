"use client";

import Link from "next/link";
import type { Piece } from "@/content/library";
import { picksPath, usePicks } from "@/lib/picks";
import { ShareButton } from "../ShareButton";
import { buttonClass } from "../ui";
import { PieceRow } from "./PieceRow";

// The pieces of a shared link, or this visitor's own picks when the link carries none.
export function PicksList({ shared }: { shared: Piece[] }) {
  const own = usePicks();
  const list = shared.length ? shared : own;
  return (
    <section className="mx-auto box-content min-h-svh max-w-7xl px-5 pb-20 pt-32 sm:px-10 sm:pt-40">
      <h1 className="title-inner">{shared.length ? "A shortlist." : "Your picks."}</h1>
      <p className="section-intro">
        {list.length
          ? `${list.length === 1 ? "One piece" : `${list.length} pieces`} from the Leiluna Studio Library. Open any of them to watch it in full.`
          : "Nothing saved yet. Open a piece in the Library and press Save to keep it here."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {list.length > 0 && <ShareButton title="A shortlist from Leiluna Studio" url={picksPath(list)} what="shortlist" label="Share this list" />}
        <Link href="/#library" className={buttonClass(list.length ? "outline" : "primary", "md")}>
          {list.length ? "See the whole Library" : "Browse the Library"}
        </Link>
      </div>
      {list.length > 0 && <PieceRow list={list} />}
    </section>
  );
}
