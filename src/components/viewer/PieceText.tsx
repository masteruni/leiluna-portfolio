import Image from "next/image";
import { goodFor, industriesOf, worksOf, type Piece } from "@/content/library";
import { projects } from "@/content/projects";
import { brandOf } from "@/content/recent";
import { lineOf } from "../pieceLook";
import { StoryLink } from "./StoryLink";

// What's said about a piece, in the viewer and on its own page. First its title (`as`: the heading level) and what it is.
export function PieceHead({ p, as: Title = "h2", titleId }: { p: Piece; as?: "h1" | "h2"; titleId?: string }) {
  return (
    <>
      <Title id={titleId} className="piece-title" data-long={p.title.length > 34 || undefined}>
        {p.title}
      </Title>
      <p className="mt-3 text-[0.9375rem] tabular-nums text-paper/70">{lineOf(p)}</p>
    </>
  );
}

// Then what's on screen, who it was for and who it suits.
export function PieceAbout({ p, aboutId }: { p: Piece; aboutId?: string }) {
  const industries = industriesOf(p);
  const brand = brandOf(p.client);
  const story = projects.find((o) => p.client && o.client === p.client);
  return (
    <>
      <p id={aboutId} className="piece-about">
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
      {story && <StoryLink slug={story.slug} client={story.client} />}
      {p.sample && <p className="mt-4 text-[0.9375rem] text-paper/70">A sample edit to show the style. {p.sampleNote ?? `Not made for or with ${p.sample}.`}</p>}
    </>
  );
}
