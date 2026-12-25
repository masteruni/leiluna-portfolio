import Image from "next/image";
import type { CSSProperties } from "react";
import moon from "@/assets/moons/full.webp";
import { titleOf, type Founder, type Role } from "@/content/hire";
import { brands } from "@/content/recent";
import { founders } from "@/content/site";
import { CallLink } from "../CallLink";
import { HorizonLoop } from "../HorizonLoop";
import { LineReveal } from "../LineReveal";
import { stillOf } from "../pieceLook";
import { Reveal } from "../Reveal";
import { buttonClass } from "../ui";
import { JobPostLink } from "./JobPostLink";
import { ProofLink } from "./ProofLink";

// The two photos, in the order of `founders` in site.ts. `tall`: how tall each stands beside the other, so both heads are the
// same size (like `crops` in Founders.tsx). `most`: as tall as it gets, in rem, before it turns soft. `name`: how far
// from its left edge the name stands, so it lies on the suit. Each photo is placed by the face in it (`face` in site.ts).
// Adjust these when a photo changes.
const photos = [
  { tall: 1.1, most: 58, name: "8%" },
  { tall: 1, most: 68, name: "18%" },
];

const main = buttonClass("primary", "lg", "min-h-14 px-7 text-base!");

// The first of the work that's waiting below: three pieces, or the pictures of the pages we looked after.
function Covers({ role }: { role: Role }) {
  const pages = role.stories.flatMap((p) => brands.find((b) => b.name === p.client)?.logo ?? []);
  const covers = pages.length ? pages : role.pieces.slice(0, 3).flatMap((p) => stillOf(p) ?? []);
  return (
    <span aria-hidden className="hire-covers" data-round={pages.length > 0 || undefined}>
      {covers.map((src) => (
        <span key={src}>
          <Image src={src} alt="" fill sizes="64px" loading="eager" className="object-cover object-top" />
        </span>
      ))}
    </span>
  );
}

// The first screen: the question from their job post and its answer, with the person it names in front of a full moon that
// hangs low over the horizon, where the page begins. All of the entrance runs in CSS, so it shows the moment the page
// arrives: the question first, then who it is.
// Whoever opens a role's page (`role`) has had an application from us: they've written their job post already. So it offers
// the call, and beside it the work, which is what they came to see. On /hire it's the job post that's asked for.
export function Opening({ ask, answer, intro, people, role }: { ask: string[]; answer: string[]; intro: string; people: Founder[]; role?: Role }) {
  const pair = people.length > 1;
  const long = ask.some((line) => line.length > 13);
  return (
    <>
      <header className="hire-open night" data-pair={pair || undefined} data-long={long || undefined}>
        <div className="hire-stage">
          {/* (the full moon of MoonArt.tsx, fetched together with the page, so it's there when the words are) */}
          <div aria-hidden className="hire-moon fade-in">
            <span className="moon" style={{ "--halo": 0.7 } as CSSProperties}>
              <Image src={moon} alt="" loading="eager" sizes="(min-width: 60rem) 56vw, 120vw" className="moon-face" />
            </span>
          </div>
          {people.map((f, i) => {
            const { tall, most, name } = photos[founders.indexOf(f)];
            const style = { "--tall": pair ? tall : 1, "--most": `${most}rem`, "--name": name, "--x": f.face.x, "--y": f.face.y, "--side": pair ? i * 2 - 1 : 0, "--d": `${0.12 + i * 0.08}s` };
            return (
              <figure key={f.name} className="hire-person" style={style as CSSProperties}>
                {f.photo && <Image src={f.photo} alt={`Portrait of ${f.fullName}`} width={720} height={1080} preload sizes="(min-width: 60rem) 42rem, 115vw" className="hero-in" />}
                <figcaption className="fade-in">
                  <span className="serif">{pair ? f.name : f.fullName}</span>
                  <span>{titleOf(f).at(-1)}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
        <div className="hire-wide hire-words">
          {/* (each line is one string with a space at its end, or a screen reader runs them into each other) */}
          <h1 className="hire-title">
            <LineReveal css delay={0.05} lineClassName="hero-line" lines={ask.map((line) => `${line} `)} />
            <LineReveal css delay={0.35} lineClassName="hero-line" className="hire-answer serif hero-aside" lines={answer.map((line) => `${line} `)} />
          </h1>
          <Reveal css y={16} delay={0.3}>
            <p className="hire-intro">{intro}</p>
          </Reveal>
          <Reveal css y={16} delay={0.38} className="hire-actions">
            {role ? (
              <>
                <CallLink from="hire" look={main}>
                  Book a 30-min call
                </CallLink>
                <ProofLink className="hire-see">
                  <Covers role={role} />
                  {role.proof.see}
                </ProofLink>
              </>
            ) : (
              <>
                <JobPostLink className={main}>Send us the job post</JobPostLink>
                <CallLink from="hire" className="inline-flex min-h-11 items-center">
                  Book a free 30-min call
                </CallLink>
              </>
            )}
          </Reveal>
        </div>
      </header>
      <div className="over-night">
        <HorizonLoop />
      </div>
    </>
  );
}
