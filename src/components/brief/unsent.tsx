"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { asEmail, mailto } from "@/lib/message";
import { buttonClass } from "../ui";
import { CopyBox, useCopy } from "./copy";

// What the brief and the free audit say when the site couldn't send them. Nothing typed is ever lost: the message can go
// from the visitor's own email app, or be copied and sent from anywhere.
type Message = { what: "brief" | "job post" | "request"; subject: string; text: string };

// It didn't go through. Said plainly, beside the button that tries again, with both ways round it.
export function NotSent({ what, subject, text, busy }: Message & { busy: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [copied, copy] = useCopy();
  useEffect(() => {
    // (in braces: newer browsers give a promise back, which React would take for a clean-up function)
    box.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <div ref={box} role="alert" className="brief-alert">
      <p className="font-medium text-accent">{busy ? "That’s a lot of tries in a row." : `We couldn’t send your ${what}.`}</p>
      <p className="mt-1 text-paper/75">
        Everything you wrote is still here. {busy ? "Give it a few minutes and try again" : "Try again"}, or send it to {site.email} yourself.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <a href={mailto(subject, text)} className={buttonClass("outline", "md")}>
          Open it in your email app
        </a>
        <button type="button" onClick={() => copy(asEmail(subject, text))} className={buttonClass("outline", "md")}>
          {copied === "copied" ? "Copied" : `Copy the ${what}`}
        </button>
      </div>
      {copied === "blocked" && <CopyBox text={asEmail(subject, text)} className="mt-4" />}
    </div>
  );
}

let told = ""; // the message HandedOver last took the keyboard for: in the page it does that once, not on every page opened afterwards

// The site has no way of sending set up, so it's written out in the visitor's own email app: one press there and it's
// gone. Said as the next step it is, not as something that went wrong.
export function HandedOver({ what, subject, text, onDone, onBack, titleId }: Message & { onDone: () => void; onBack: () => void; titleId?: string }) {
  const title = useRef<HTMLHeadingElement>(null);
  const [copied, copy] = useCopy();
  useEffect(() => {
    if (told === text && !titleId) return; // (a window, which has the title for its name, asks for it each time it opens)
    told = text;
    title.current?.focus({ preventScroll: true });
  }, [titleId, text]);
  return (
    <div>
      {/* (in the brief on large screens, the Close button is beside it) */}
      <h3 ref={title} id={titleId} tabIndex={-1} className="brief-title font-display lg:pr-24">
        Now press send in your email app.
      </h3>
      <p className="mt-3 max-w-xl text-lg leading-relaxed text-paper/75 [overflow-wrap:anywhere]">
        Your {what} is written out there, in a new email to {site.email}. Didn’t open? Open it again, or copy the {what} and send it from any account.
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <button type="button" onClick={onDone} className={buttonClass("primary", "lg", "min-h-13 text-base!")}>
          I’ve sent it
        </button>
        <a href={mailto(subject, text)} className={buttonClass("outline", "lg", "min-h-13 text-base!")}>
          Open it again
        </a>
        <button type="button" onClick={() => copy(asEmail(subject, text))} className={buttonClass("outline", "lg", "min-h-13 text-base!")}>
          {copied === "copied" ? "Copied" : `Copy the ${what}`}
        </button>
      </div>
      {copied === "blocked" && <CopyBox text={asEmail(subject, text)} className="mt-5" />}
      <button
        type="button"
        onClick={() => {
          told = "";
          onBack();
        }}
        className="brief-link mt-6 text-[0.9375rem]"
      >
        Change something first
      </button>
    </div>
  );
}
