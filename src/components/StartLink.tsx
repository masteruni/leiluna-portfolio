"use client";

import type { ReactNode } from "react";
import { services } from "@/content/site";
import { useStartProject } from "@/lib/anchor";
import { openBriefWith } from "@/lib/brief";
import { track, type StartedFrom } from "@/lib/track";

// "Start a project", right where the work has just been seen: opens the project brief further down the same page and glides
// to it. `service` (an id from site.ts) ticks that service in it, `from` is where on the page it stands. Without JavaScript
// it goes to the contact section.
export function StartLink({ from, service, className, children }: { from: StartedFrom; service?: string; className?: string; children: ReactNode }) {
  const startProject = useStartProject();
  const need = services.find((s) => s.id === service)?.title;
  return (
    <a
      href="#contact"
      className={className}
      onClick={(e) => {
        track("Start project", { from });
        startProject(e);
        if (need && e.defaultPrevented) openBriefWith({ need }); // (a click held with a key opens a new tab instead)
      }}
    >
      {children}
    </a>
  );
}
