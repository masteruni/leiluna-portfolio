"use client";

import { useId, useState } from "react";
import { faqs } from "@/content/site";
import { CallLink } from "./CallLink";
import { Seam } from "./Seam";
import { SectionHead } from "./SectionHead";

// Printed on paper, like the questions page of a magazine: on wide screens the headline keeps its place in the margin
// while the questions run beside it, and each answer opens straight under its question. The small moon at the end of each row is new while the answer
// is closed and full while it is open.
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <section id="faq" className="close-faq day section relative" aria-labelledby={`${id}-title`}>
      <Seam edge="top" />
      <div className="close-faq-page mx-auto max-w-7xl">
        {/* (on small screens the closing line comes after the questions instead) */}
        <div className="close-faq-side">
          <SectionHead id="faq" titleId={`${id}-title`} lines={["Before you", "ask."]} />
          <p className="section-intro">Still wondering about something? Ask it in your brief and we&apos;ll answer within one business day.</p>
        </div>

        <ul className="close-faq-list">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q} className="close-q" data-open={isOpen || undefined}>
                <h3>
                  <button type="button" id={`${id}-q${i}`} aria-expanded={isOpen} aria-controls={`${id}-a${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                    <span className="close-q-text font-display">{f.q}</span>
                    <span aria-hidden className="close-q-moon">
                      <span className="close-q-shade" />
                      <span className="close-q-sign" />
                    </span>
                  </button>
                </h3>
                {/* the answers are always in the page (closed ones hidden from everyone), so opening one is pure CSS */}
                <div id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`} className="close-a">
                  <div className="close-a-clip">
                    <p>
                      {f.a}
                      {f.link && (
                        <>
                          {" "}
                          <CallLink from="faq">{f.link.label}</CallLink>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
