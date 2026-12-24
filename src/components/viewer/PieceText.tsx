import Image from "next/image";
import { goodFor, industriesOf, worksOf, type Piece } from "@/content/library";
import { brandOf } from "@/content/recent";
import { factOf } from "../pieceLook";

// What's said about a piece, in the viewer and on its own page: what it is, what's on screen, who it was for and who it
// suits. `as` is the title's heading level.
export function PieceText({ p, as: Title = "h2", titleId, aboutId }: { p: Piece; as?: "h1" | "h2"; titleId?: string; aboutId?: string }) {
  const industries = industriesOf(p);
  const brand = brandOf(p.client);
  return (
    <>
      <p className="text-[15px] text-accent">
        {p.style} <span className="text-paper/70">· {factOf(p)}</span>
      </p>
      <Title id={titleId} className="mt-3 text-balance font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-[2.5rem]">
        {p.title}
      </Title>
      <p id={aboutId} className="mt-4 text-[1.0625rem] leading-relaxed text-paper/80">
        {p.about}
      </p>
      <dl className="viewer-facts">
        {p.client && (
          <div>
            <dt>Made for</dt>
            <dd className="flex items-center gap-2.5">
              {brand && <Image src={brand.logo} alt="" width={28} height={28} className="size-7 rounded-full border border-line" />}
              {p.client}
            </dd>
          </div>
        )}
        <div>
          <dt>Good for</dt>
          <dd>{goodFor[worksOf(p)[0]]}</dd>
        </div>
        {industries.length > 0 && (
          <div>
            <dt>{industries.length > 1 ? "Industries" : "Industry"}</dt>
            <dd>{industries.join(", ")}</dd>
          </div>
        )}
      </dl>
      {p.sample && <p className="mt-5 text-[15px] text-paper/70">A sample edit to show the style. {p.sampleNote ?? `Not made for or with ${p.sample}.`}</p>}
    </>
  );
}
