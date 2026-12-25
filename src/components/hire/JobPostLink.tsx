"use client";

import type { ReactNode } from "react";
import { newTab, useGoToBrief } from "@/lib/anchor";
import { openBriefWith } from "@/lib/brief";
import { track } from "@/lib/track";

// "Send us the job post": opens the brief at the end of the page with "Hiring for a role" already chosen, and the service the
// job belongs to (`need`), and glides to it. Without JavaScript it goes to the contact section.
export function JobPostLink({ need, className, children }: { need?: string; className?: string; children: ReactNode }) {
  const goToBrief = useGoToBrief();
  return (
    <a
      href="#contact"
      className={className}
      onClick={(e) => {
        if (newTab(e)) return;
        e.preventDefault();
        track("Start project", { from: "job post" });
        openBriefWith({ role: true, need });
        goToBrief();
      }}
    >
      {children}
    </a>
  );
}
