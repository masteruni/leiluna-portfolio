import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { asWell, hrefOf, roles, type Founder, type Role } from "@/content/hire";
import type { Project } from "@/content/projects";
import { caseLook, titleLines } from "../caseLook";
import { Moon } from "../MoonArt";
import { PieceArt } from "../PieceArt";
import { shapeOf } from "../pieceLook";
import { ArrowCircle, buttonClass } from "../ui";
import { Face } from "./Face";
import { JobPostLink } from "./JobPostLink";

// "What's the role?": the roles a job post may be for, each a door in a light of its own: the role, who answers it, and a
// glimpse of the work behind it. It leads to that role's page. The one we have no example for is told in words, and leads
// to the brief.
export function Roles() {
  return (
    <section className="hire-proof night" aria-labelledby="roles">
      <div className="hire-wide">
        <h2 id="roles" className="title-section">
          What’s the role?
        </h2>
        <div className="hire-doors">
          {roles.map((r) => (
            <Link key={r.id} href={hrefOf(r)} prefetch className={`hire-door group ${lightOf(r)}`} style={r.stories[0] && caseLook(r.stories[0]).colors}>
              <Words name={r.name} f={r.founder} arrow />
              <Glimpse r={r} />
            </Link>
          ))}
          <article className="hire-door hire-door-plum night">
            <Words name={asWell.name} f={asWell.founder} />
            <div className="hire-runs">
              <ol>
                {asWell.steps.map((step, i) => (
                  <li key={step}>
                    <Moon phase={`${i + 1}` as "1"} sizes="(min-width: 60rem) 8rem, 5rem" />
                    {step}
                  </li>
                ))}
              </ol>
              <div>
                <p>{asWell.text}</p>
                <JobPostLink need={asWell.need} className={buttonClass("solid", "lg", "min-h-13 px-7 text-base!")}>Send us the job post</JobPostLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

// The client's colour for the numbers, black for the films, paper for what's printed on it.
const lightOf = (r: Role) => (r.stories.length ? "work-wings night" : r.pieces.every((p) => p.kind === "graphic") ? "day" : "hire-door-dark night");

function Words({ name, f, arrow = false }: { name: string; f: Founder; arrow?: boolean }) {
  return (
    <div className="hire-door-words">
      <h3>
        {titleLines(name).map((line) => (
          <span key={line} className="block">{`${line} `}</span>
        ))}
      </h3>
      <p>
        <Face f={f} />
        <span className="serif">Meet {f.name}.</span>
        {arrow && <ArrowCircle size="lg" className="ml-auto" />}
      </p>
    </div>
  );
}

function Glimpse({ r }: { r: Role }) {
  return (
    <div aria-hidden className="hire-glimpse">
      {r.stories.map((p) => (
        <Number key={p.slug} p={p} />
      ))}
      {r.glimpse.map((p) => (
        <span key={p.id} style={{ flexGrow: shapeOf(p) }}>
          <PieceArt p={p} sizes="(min-width: 60rem) 16vw, 32vw" />
        </span>
      ))}
    </div>
  );
}

function Number({ p }: { p: Project }) {
  const { scene, lead, ratio, art, colors } = caseLook(p);
  if (!lead) return null;
  const [value, ...label] = ratio ? lead.label.split(" ") : [lead.value, lead.label];
  return (
    <span className={`hire-number ${scene}`} style={colors as CSSProperties}>
      {art && (
        <span className="work-wings-art">
          <Image src={art} alt="" fill sizes="(min-width: 60rem) 30vw, 50vw" />
        </span>
      )}
      <span>{p.client}</span>
      <b>{value}</b>
      <span>{label.join(" ")}</span>
    </span>
  );
}
