"use client";

import Image from "next/image";
import type { Piece } from "@/content/library";
import { stillOf, tintOf } from "../pieceLook";
import { StartLink } from "../StartLink";
import { buttonClass } from "../ui";

export const withPicks = (n: number) => `Start a project with your ${n === 1 ? "pick" : `${n} picks`}`;

// Where the pieces end: the way on, for someone who has found what they like. What they've saved is in the brief already.
export function Closer({ picks }: { picks: Piece[] }) {
  return (
    <div className="library-closer">
      {picks.length > 0 && (
        <span aria-hidden className="library-closer-picks">
          {picks.slice(0, 4).map((p) => (
            <span key={p.id} style={tintOf(p)}>
              <Image src={stillOf(p)!} alt="" fill sizes="56px" className="object-cover object-top" />
            </span>
          ))}
        </span>
      )}
      <p className="library-closer-title">Found your style?</p>
      <StartLink from="library" service="content" className={buttonClass(picks.length ? "primary" : "outline", "lg", "text-base!")}>
        {picks.length ? withPicks(picks.length) : "Start a project"}
      </StartLink>
    </div>
  );
}
