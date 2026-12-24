"use client";

import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { piecesFrom } from "@/content/library";
import { founders, site } from "@/content/site";
import { useGoToBrief } from "@/lib/anchor";
import { announceSent, setBriefOpen, useBrief } from "@/lib/brief";
import { track } from "@/lib/track";
import { Moon } from "../MoonArt";
import { buttonClass } from "../ui";
import { answersOf, stepsOf } from "./answers";
import { Cover } from "./Liked";

// The brief has gone, and this stays in its place for the rest of the visit: the two people who have it now, in front of
// the full moon the page has been waxing toward, where the reply will go and by when, and the one thing left to do.
export function BriefSent() {
  const { sent, justSent } = useBrief();
  const [enter] = useState(justSent); // (after a reload it's simply there)
  const title = useRef<HTMLHeadingElement>(null);
  const goToBrief = useGoToBrief();
  const shown = useRef(-Infinity); // when it came up

  // The card comes into view (the last step was longer) and the keyboard lands on the good news, so it's read out.
  useEffect(() => {
    if (!announceSent()) return;
    shown.current = performance.now();
    title.current?.focus({ preventScroll: true });
    goToBrief({ stay: true, focus: false });
  }, [goToBrief]);

  if (!sent) return null;
  const answers = answersOf(sent);
  const names = stepsOf(sent.role).map((s) => s.name);
  const liked = piecesFrom(sent.pieces);
  return (
    <motion.div
      initial={enter ? { opacity: 0 } : false}
      animate={{ opacity: 1, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      // The second tap of a double tap on "Send brief" lands about here, and would open the calendar.
      onClickCapture={(e: MouseEvent) => {
        if (performance.now() - shown.current > 600) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      className="brief-card brief-sent"
    >
      <div className="brief-sent-words">
        <h3 ref={title} tabIndex={-1} className="brief-sent-title font-display">
          Brief sent.
        </h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-paper/75 [overflow-wrap:anywhere] sm:text-xl sm:leading-relaxed">
          Thanks, {sent.name.trim().split(/\s+/)[0]}. We&apos;ll reply to <span className="text-paper">{sent.email.trim()}</span> within {site.replyTime}.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={site.callUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("Call booked", { from: "brief sent" })}
            className={buttonClass("solid", "lg", "min-h-13 text-base! max-sm:w-full")}
          >
            Book a free 30-min call
            <ArrowUpRight aria-hidden className="size-4" />
            <span className="sr-only"> (opens Calendly in a new tab)</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setBriefOpen(true);
              goToBrief();
            }}
            className="brief-link text-[15px]"
          >
            Send another brief
          </button>
        </div>
        {(answers.slice(1).some(Boolean) || liked.length > 0) && (
          <dl className="brief-readback mt-8 border-t border-line pt-6">
            {names.map((name, n) =>
              n && answers[n] ? (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd className="line-clamp-2">{answers[n]}</dd>
                </div>
              ) : null,
            )}
            {liked.length > 0 && (
              <div>
                <dt>You liked</dt>
                <dd className="flex flex-wrap gap-1.5 pt-0.5">
                  {liked.map((p) => (
                    <span key={p.id} className="w-8">
                      <Cover p={p} />
                      <span className="sr-only">{p.title}</span>
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
      <Pair enter={enter} />
    </motion.div>
  );
}

// Mj and Sven, side by side in front of the full moon.
function Pair({ enter }: { enter: boolean }) {
  if (founders.some((f) => !f.photo)) return null;
  const names = founders.map((f) => f.name).join(" and ");
  return (
    <div className="brief-pair" data-enter={enter || undefined}>
      <div role="img" aria-label={`${names}, the founders`} className="absolute inset-0 isolate">
        <Moon phase="full" halo={0.7} sizes="(min-width: 1024px) 30rem, 90vw" className="brief-pair-moon" />
        {founders.map((f) => (
          <span key={f.name} className="brief-pair-person">
            <Image src={f.photo!} alt="" fill sizes="(min-width: 1024px) 30rem, 20rem" className="object-cover object-top" />
          </span>
        ))}
      </div>
      <p className="brief-pair-sign serif">Talk soon, {names}</p>
    </div>
  );
}
