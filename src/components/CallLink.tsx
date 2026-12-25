"use client";

import type { ReactNode } from "react";
import { site } from "@/content/site";
import { track } from "@/lib/track";
import { textLink } from "./ui";

// A link to the free 30-minute intro call (Calendly), opened in a new tab so the visitor keeps their place here. (`look`:
// a button's, where the call is the main thing to do.)
export function CallLink({ from, look = textLink, className = "", children }: { from: string; look?: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={site.callUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("Call booked", { from })}
      className={`${look} ${className}`}
    >
      {children}
      <span className="sr-only"> (opens Calendly in a new tab)</span>
    </a>
  );
}
