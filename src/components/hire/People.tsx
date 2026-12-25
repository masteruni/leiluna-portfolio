import Image from "next/image";
import type { CSSProperties } from "react";
import { titleOf } from "@/content/hire";
import { founders, site } from "@/content/site";
import { Seam } from "../Seam";
import { buttonClass } from "../ui";
import { Certificates } from "./Certificates";
import { JobPostLink } from "./JobPostLink";
import { SavePdf } from "./SavePdf";

// Both of us on paper, side by side like two pages of one CV: who, what each looks after, and what they're certified in.
export function People() {
  return (
    <section className="hire-cv day relative" aria-labelledby="people">
      <Seam edge="top" />
      <div className="hire-wide">
        <div className="hire-cv-head">
          <h2 id="people" className="title-inner">
            Who does what.
          </h2>
          <SavePdf />
        </div>
        <div className="hire-people">
          {founders.map((f) => (
            <article key={f.name} aria-label={f.fullName}>
              <div className="hire-who">
                {f.photo && (
                  <span className="hire-portrait" style={{ "--zoom": f.face.zoom, "--x": f.face.x, "--y": f.face.y } as CSSProperties}>
                    <Image src={f.photo} alt={`Portrait of ${f.fullName}`} width={720} height={1080} sizes="20rem" />
                  </span>
                )}
                <div>
                  <h3>{f.name}</h3>
                  <p className="serif">{f.fullName}</p>
                  <p>
                    {titleOf(f).map((part) => (
                      <span key={part} className="block">{`${part} `}</span>
                    ))}
                  </p>
                </div>
              </div>
              <p className="hire-bio">{f.bio}</p>
              <div>
                <h4 className="hire-label">Looks after</h4>
                <ul className="hire-leads">
                  {f.leads.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="hire-label">Certified in</h4>
                <Certificates f={f} />
              </div>
            </article>
          ))}
        </div>
        <div className="hire-ask">
          <p>We work fully remotely with brands worldwide, and reply within {site.replyTime}.</p>
          <JobPostLink className={buttonClass("primary", "lg", "min-h-13 px-7 text-base!")}>Send us the job post</JobPostLink>
        </div>
      </div>
    </section>
  );
}
