"use client";

import { ArrowRight, ArrowUpRight, Check, Copy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { brief, founders, site } from "@/content/site";
import { useAnchor, useGoToBrief } from "@/lib/anchor";
import { openBriefWith, useAsksForJob, type Stage } from "@/lib/brief";
import { spark } from "@/lib/spark";
import { teamSummary } from "@/lib/summary";
import { track } from "@/lib/track";
import { CopyBox, useCopy } from "./copy";

// Under the moon: who answers, and the smaller ways in, for people who'd rather not start with the brief.
export function Ways({ stage }: { stage: Stage }) {
  const goToBrief = useGoToBrief();
  const address = useRef<HTMLAnchorElement>(null);
  const [email, copyEmail] = useCopy();
  const [name, domain] = site.email.split("@");
  const sent = stage === "sent";
  // the other thing they may come with: a project next to a job post, a job post next to a project
  const other = useAsksForJob(stage)
    ? ({ label: "Have a project?", button: "Start a project", role: false, from: "contact" } as const)
    : ({ label: `${brief.role}?`, button: "Send us the job post", role: true, from: "job post" } as const);
  return (
    <div className="close-ways" data-sent={sent || undefined}>
      {/* (once a brief has gone, its confirmation shows the founders and the call) */}
      {!sent && (
        <>
          <People />
          <div className="close-way">
            <p className="close-way-label">Not sure where to start?</p>
            <a href={site.callUrl} target="_blank" rel="noopener noreferrer" onClick={() => track("Call booked", { from: "contact" })} className="close-way-value close-way-go">
              Book a free 30-min call
              <ArrowUpRight aria-hidden className="close-way-arrow" />
              <span className="sr-only"> (opens Calendly in a new tab)</span>
            </a>
          </div>
        </>
      )}
      <div className="close-way">
        <p className="close-way-label">{other.label}</p>
        <button
          type="button"
          onClick={() => {
            track("Start project", { from: other.from });
            openBriefWith({ role: other.role });
            goToBrief();
          }}
          className="close-way-value close-way-go"
        >
          {other.button}
          <ArrowRight aria-hidden className="close-way-arrow" />
        </button>
      </div>
      <div className="close-way">
        <p className="close-way-label">Prefer email?</p>
        <p className="flex items-center gap-1">
          <a ref={address} href={`mailto:${site.email}`} onClick={() => track("Email clicked", { from: "contact" })} className="close-way-value close-way-go">
            {/* (in a narrow column it breaks here) */}
            {name}@<wbr />
            {domain}
          </a>
          <button
            type="button"
            aria-label={email === "copied" ? "Email copied" : "Copy email"}
            onClick={async (e) => {
              spark(e);
              if (await copyEmail(site.email)) track("Email copied", { from: "contact" });
              // (a browser that won't copy: the address is selected, ready to be copied by hand)
              else if (address.current) window.getSelection()?.selectAllChildren(address.current);
            }}
            className="press grid size-11 shrink-0 place-items-center rounded-full text-paper/70 hover:text-paper"
          >
            {email === "copied" ? <Check aria-hidden className="size-5 text-accent" /> : <Copy aria-hidden className="size-5" />}
          </button>
        </p>
        <TeamSummary />
      </div>
    </div>
  );
}

// Everything someone who signs off would ask, as plain text to send on: through the phone's own share sheet where there is
// one, copied everywhere else.
function TeamSummary() {
  const [state, copy] = useCopy();
  const share = async () => {
    const text = teamSummary(window.location.pathname);
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.canShare?.({ text })) {
      try {
        await navigator.share({ title: site.name, text });
        track("Shared", { what: "team summary", how: "share sheet" });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // they closed the sheet
      }
    }
    if (await copy(text)) track("Shared", { what: "team summary", how: "text copied" });
  };
  return (
    <>
      <button type="button" onClick={share} className="brief-link close-way-summary">
        {state === "copied" ? "Copied. Paste it in an email or a chat." : "Copy a summary for your team"}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Summary copied" : ""}
      </span>
      {state === "blocked" && <CopyBox text={teamSummary(window.location.pathname)} className="mt-3 text-left" />}
    </>
  );
}

// The two people a visitor will be writing to, with their faces large enough to recognise. Links to the founders
// section. Driven by `founders` in src/content/site.ts; it only shows once every founder has a photo.
function People() {
  const anchor = useAnchor();
  if (founders.some((f) => !f.photo)) return null;
  return (
    <Link href="/#founders" onClick={anchor} className="close-way close-people">
      <span className="flex shrink-0 -space-x-5">
        {founders.map((f) => (
          <span key={f.name} className="close-face">
            {/* the whole portrait, enlarged and slid so the face lands in the middle of the circle */}
            <Image
              src={f.photo!}
              alt=""
              width={360}
              height={540}
              sizes="230px"
              className="absolute left-1/2 top-1/2 h-auto max-w-none"
              style={{ width: `${f.face.zoom * 100}%`, translate: `${-f.face.x * 100}% ${-f.face.y * 100}%` }}
            />
          </span>
        ))}
      </span>
      <span>
        <span className="close-way-label block">You work directly with</span>
        <span className="close-way-value close-way-go">{founders.map((f) => f.name).join(" and ")}</span>
      </span>
    </Link>
  );
}
