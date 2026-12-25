import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { halves, hrefOf, roles, titleOf, type Role } from "@/content/hire";
import { founders, site } from "@/content/site";
import { Seam } from "../Seam";
import { buttonClass } from "../ui";
import { Certificates } from "./Certificates";
import { Face } from "./Face";
import { JobPostLink } from "./JobPostLink";
import { SavePdf } from "./SavePdf";

// The person on paper, to be read in five seconds: who, what they take on, what they're certified in. Then, small, the
// other half of the studio and the other roles.
export function Cv({ role }: { role: Role }) {
  const f = role.founder;
  const other = founders.find((x) => x !== f)!;
  return (
    <section className="hire-cv day relative" aria-labelledby="cv">
      <Seam edge="top" />
      <div className="hire-wide">
        <div className="hire-cv-head">
          <div>
            <h2 id="cv" className="title-inner">
              {f.fullName}
            </h2>
            <p className="hire-cv-role">{titleOf(f).join(", ")}</p>
          </div>
          <SavePdf />
        </div>
        <div className="hire-cv-body">
          <div>
            <h3 className="hire-label">What you can hand to {f.name}</h3>
            <Does items={role.does} />
          </div>
          <div>
            <h3 className="hire-label">{role.certified ?? "Certified in"}</h3>
            <Certificates f={f} />
            <h3 className="hire-label">Working with us</h3>
            <p className="hire-facts">We work fully remotely with brands worldwide, and reply within {site.replyTime}.</p>
            <JobPostLink need={role.need} className={buttonClass("primary", "lg", "mt-5 min-h-13 px-7 text-base!")}>Send us the job post</JobPostLink>
          </div>
        </div>

        <div className="hire-other">
          <Face f={other} />
          <p>
            <span className="font-medium text-paper">{other.name}</span> is the other half of the studio, and {halves[other.name]}.
          </p>
          <ul aria-label="The other roles">
            {roles
              .filter((r) => r !== role)
              .map((r) => (
                <li key={r.id}>
                  <Link href={hrefOf(r)} prefetch className="hire-link">
                    {r.name}
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/hire" className="hire-link">
                Both of us
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

// What they take on, large, so it can be scanned down the page. "Short-form editing (Reels, TikTok, Shorts)" keeps what's
// in the brackets as a quiet note at the end of its line.
function Does({ items }: { items: string[] }) {
  return (
    <ul className="hire-does">
      {items.map((item) => {
        const [name, note] = item.replace(")", "").split(" (");
        return (
          <li key={item}>
            {`${name} `}
            {note && <span className="hire-small">{note}</span>}
          </li>
        );
      })}
    </ul>
  );
}
