"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useId, useState } from "react";
import { brief, faqs, site } from "@/content/site";
import { useAnchor, useGoToBrief } from "@/lib/anchor";
import { openBriefWith, type BriefPrefill } from "@/lib/brief";
import { useStill } from "@/lib/still";
import { track } from "@/lib/track";
import { CallLink, textLink } from "./CallLink";
import { Seam } from "./Seam";
import { SectionHead } from "./SectionHead";
import { buttonClass } from "./ui";

// An answer that sends the reader to the brief takes them there itself.
const offers: { names: string; label: string; opens: BriefPrefill }[] = [
  { names: `“${brief.role}”`, label: "Send us the job post", opens: { role: true } },
  { names: "“Start a project”", label: "Start a project", opens: {} },
];

// "One-off" and "30-minute" stay in one piece at the end of a line.
const whole = (text: string) =>
  text.split(/(\S*\w-\w\S*)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );

// Printed on paper, like the questions page of a magazine: on wide screens the headline keeps its place in the margin,
// with the way to ask something else under it, while the questions run beside it. Each answer opens straight under its
// question and leaves the others as they are, so what's being read never jumps. The small moon at the end of each row is
// new while the answer is closed and full while it is open.
export function Faq() {
  const [open, setOpen] = useState([0]);
  const id = useId();
  const still = useStill();
  const goToBrief = useGoToBrief();
  const anchor = useAnchor();
  const ask = (opens: BriefPrefill) => {
    track("Start project", { from: "faq" });
    openBriefWith(opens);
    goToBrief();
  };
  const askUs = (
    <div className="close-faq-ask">
      <p className="section-intro">Still wondering about something? We answer within {site.replyTime}.</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={() => ask({ question: true })} className={buttonClass("solid", "lg", "min-h-13 text-base!")}>
          Ask it in your brief
          <ArrowRight aria-hidden className="size-4" />
        </button>
        <CallLink from="faq" className="text-base">
          Book a free 30-min call
        </CallLink>
      </div>
    </div>
  );
  return (
    <section id="faq" className="close-faq day section relative" aria-labelledby={`${id}-title`}>
      <Seam edge="top" />
      <div className="close-faq-page mx-auto max-w-7xl">
        <div className="close-faq-side">
          <SectionHead id="faq" titleId={`${id}-title`} lines={["Before", "you ask."]} />
          {askUs}
        </div>

        <ul className="close-faq-list">
          {faqs.map((f, i) => {
            const { link } = f;
            const isOpen = open.includes(i);
            const offer = offers.find((o) => f.a.includes(o.names));
            return (
              // (the rows below an answer slide to their new place)
              <motion.li key={f.q} layout={still ? false : "position"} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="close-q" data-open={isOpen || undefined}>
                <h3>
                  <button
                    type="button"
                    id={`${id}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${id}-a${i}`}
                    onClick={() => setOpen(isOpen ? open.filter((n) => n !== i) : [...open, i])}
                  >
                    <span className="close-q-text font-display">{f.q}</span>
                    <span aria-hidden className="close-q-moon">
                      <span className="close-q-shade" />
                      <span className="close-q-sign" />
                    </span>
                  </button>
                </h3>
                {/* the answers are always in the page, closed ones hidden from everyone */}
                <div id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`} className="close-a">
                  <p>
                    {whole(f.a)}
                    {link && (
                      <>
                        {" "}
                        {link.href === site.callUrl ? (
                          <CallLink from="faq" className="close-a-link">
                            {link.label}
                          </CallLink>
                        ) : (
                          <Link
                            href={link.href}
                            onClick={(e) => {
                              if (link.href === "/hire") track("Hiring", { from: "faq" });
                              anchor(e);
                            }}
                            className={`${textLink} close-a-link`}
                          >
                            {link.label}
                          </Link>
                        )}
                      </>
                    )}
                  </p>
                  {offer && (
                    <button type="button" onClick={() => ask(offer.opens)} className={buttonClass("outline", "lg", "mt-5 min-h-12 text-base! text-paper!")}>
                      {offer.label}
                      <ArrowRight aria-hidden className="size-4" />
                    </button>
                  )}
                </div>
              </motion.li>
            );
          })}
        </ul>
        {/* (on small screens the way to ask comes after the questions, for the eye and the keyboard alike; close.css shows
            one of the two) */}
        {askUs}
      </div>
    </section>
  );
}
