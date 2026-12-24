"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Piece } from "@/content/library";
import { PieceLink } from "../viewer/PieceLink";
import { isStory, type Example } from "./examples";

// A link to one example: a piece opens in the viewer (which steps through the pieces of its service), a client's story
// opens its own page.
export function ExampleLink({ x, from, className, children }: { x: Example; from: Example[]; className?: string; children: ReactNode }) {
  if (!isStory(x))
    return (
      <PieceLink p={x} list={from.filter((e): e is Piece => !isStory(e))} className={className}>
        {children}
      </PieceLink>
    );
  return (
    <Link href={`/work/${x.slug}`} className={className}>
      <span className="sr-only">Client story: </span>
      {children}
    </Link>
  );
}
