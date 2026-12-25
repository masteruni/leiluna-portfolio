import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Role } from "@/content/hire";
import { brands } from "@/content/recent";
import { textLink } from "../ui";
import { Stories } from "./Stories";
import { Wall } from "./Wall";

// What the role is judged by, right after the opening: the work itself for the creative roles, and the pages we looked after
// for social media.
export function Proof({ role }: { role: Role }) {
  const { proof, pieces, stories, more } = role;
  const pages = stories.flatMap((p) => brands.find((b) => b.name === p.client && b.url) ?? []);
  return (
    <section className="hire-proof night" aria-labelledby="proof">
      <div className="hire-wide">
        <div className="hire-head">
          <h2 id="proof" className="title-inner">
            {proof.title.map((line) => (
              <span key={line} className="block">{`${line} `}</span>
            ))}
          </h2>
          <p className="section-intro">
            {proof.intro}{" "}
            {pages.length > 0 && (
              <span className="hire-pages">
                {pages.map((b) => (
                  <a key={b.name} href={b.url} target="_blank" rel="noopener noreferrer" className={textLink}>
                    {b.handle}
                    <span className="sr-only"> (opens Instagram in a new tab)</span>
                  </a>
                ))}
              </span>
            )}
          </p>
        </div>
        {stories.length > 0 ? <Stories stories={stories} /> : <Wall list={pieces} across={pieces.some((p) => p.kind === "video") ? 3 : 2.5} />}
        {more && (
          <Link href={more.href} className="hire-more">
            {more.label}
            <ArrowRight aria-hidden className="size-5" />
          </Link>
        )}
      </div>
    </section>
  );
}
