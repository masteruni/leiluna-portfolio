import Image from "next/image";
import Link from "next/link";
import { months, totals } from "@/content/month";
import type { Project } from "@/content/projects";
import { caseLook, keepNumbers } from "../caseLook";
import { stillOf } from "../pieceLook";
import { ScaleDisc } from "../ScaleDisc";
import { ArrowCircle } from "../ui";

// The pages we looked after, each in its own colours with its biggest number as large as it goes, and one planned month
// under them. Every one of them leads on: to the whole story, and to the month on the homepage.
export function Stories({ stories }: { stories: Project[] }) {
  return (
    <div className="hire-stories">
      {stories.map((p) => (
        <Story key={p.slug} p={p} />
      ))}
      <Month />
    </div>
  );
}

// (the scenes' colours, artwork and disc are those of Selected work, in work.css)
function Story({ p }: { p: Project }) {
  const { scene, lead, rest, ratio, art, colors } = caseLook(p);
  if (!lead) return null;
  // "2.6M views on one reel vs. 3,804 followers": here the views themselves stand on the disc
  const [views, ...others] = lead.label.split(" ");
  return (
    <Link href={`/work/${p.slug}`} prefetch style={colors} className={`hire-story group ${scene}`}>
      {art && (
        <>
          <span className="work-wings-art">
            <Image src={art} alt="" fill sizes="(min-width: 60rem) 47vw, 92vw" />
          </span>
          <span className="work-wings-shade" />
        </>
      )}
      <span className="hire-story-words">
        <span className="hire-story-name">{p.client}</span>
        <span className="sr-only">. </span>
        <span className="hire-story-text">{p.summary}</span>
      </span>
      {ratio ? (
        <ScaleDisc value={views} ratio={ratio} label={others.join(" ")} />
      ) : (
        <span className="hire-story-lead">
          <span>{lead.value}</span> <span className="hire-story-label">{lead.label}</span>
        </span>
      )}
      <span className="hire-story-foot">
        <span className="hire-story-rest">
          {rest.slice(0, ratio ? 1 : 2).map((m) => (
            <span key={m.label}>
              <b>{m.value}</b>
              {` ${keepNumbers(m.label)}`}
            </span>
          ))}
        </span>
        <span className="work-cta">
          View case study
          <ArrowCircle size="sm" className="work-cta-arrow" />
        </span>
      </span>
    </Link>
  );
}

// Our sample month as a strip of its days, each with a print of what goes out: the plan behind numbers like those.
function Month() {
  return (
    <Link href="/#month" className="hire-month day group">
      <span className="hire-month-words">
        <span className="hire-story-name">A sample month</span>
        <span className="sr-only">. </span>
        <span className="hire-month-title">
          <span className="block">See a month, </span>
          <span className="block">planned post by post.</span>
        </span>
        <span className="hire-story-text">
          {totals[0].value} reels and {totals[1].value} posts, each on its day, with
          <br className="max-sm:hidden" /> stories and replies in between.
        </span>
        <ArrowCircle size="lg" className="hire-month-arrow" />
      </span>
      <span aria-hidden className="hire-days">
        {months[0].days.map((d) => {
          const still = d.piece && stillOf(d.piece);
          return (
            <span key={d.n} data-kind={d.kind}>
              {still && <Image src={still} alt="" fill sizes="(min-width: 60rem) 4vw, (min-width: 40rem) 8vw, 13vw" />}
              <span>{d.n}</span>
            </span>
          );
        })}
      </span>
    </Link>
  );
}
