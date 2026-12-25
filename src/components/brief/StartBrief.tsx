"use client";

import { ArrowRight } from "lucide-react";
import type { Ref } from "react";
import { useGoToBrief } from "@/lib/anchor";
import { openBriefWith, setBriefOpen, startOver, undoStartOver, useAsksForJob, useBrief } from "@/lib/brief";
import { track } from "@/lib/track";
import { Magnetic } from "../Magnetic";
import { buttonClass } from "../ui";

// The way into the brief, standing on the pink surface of the moon: the same pill as the hero's "Start a project" at a
// larger size, in moonlight white (the site's button for pink backgrounds), pink on hover. Someone who left a brief half
// done goes on with it, or clears it; clearing can be undone.
export function StartBrief({ ref, stage }: { ref: Ref<HTMLButtonElement>; stage: "new" | "begun" }) {
  const goToBrief = useGoToBrief();
  const { cleared } = useBrief();
  const jobPost = useAsksForJob(stage);
  const begun = stage === "begun";
  const start = () => {
    if (jobPost && !begun) {
      track("Start project", { from: "job post" });
      openBriefWith({ role: true });
    } else {
      track("Start project", { from: "contact" });
      setBriefOpen(true);
    }
    goToBrief();
  };
  const second = begun ? { label: "Start over", act: startOver } : cleared ? { label: "Undo", act: undoStartOver } : null;
  return (
    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
      <Magnetic strength={0.2}>
        <button
          ref={ref}
          type="button"
          onClick={start}
          aria-expanded={false}
          aria-controls="project-brief"
          className="brief-start press group relative inline-flex items-center overflow-hidden rounded-full bg-paper font-semibold tracking-[-0.01em] text-ink hover:text-on-brand"
        >
          <span className="absolute inset-0 translate-y-full rounded-full bg-brand transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-y-0 group-focus-visible:translate-y-0" />
          <span className="relative whitespace-nowrap">
            {begun ? `Continue your ${jobPost ? "job post" : "brief"}` : jobPost ? "Send us the job post" : "Start a project"}
          </span>
          <span className="relative grid size-13 shrink-0 place-items-center rounded-full bg-ink text-paper sm:size-15">
            <ArrowRight aria-hidden className="size-6 transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-0.5" />
          </span>
        </button>
      </Magnetic>
      {second && (
        <button type="button" onClick={second.act} className={buttonClass("outline", "lg", "min-h-13 bg-ink px-6 text-base!")}>
          {!begun && <span className="text-paper/70">Cleared.</span>} {second.label}
        </button>
      )}
      <span role="status" className="sr-only">
        {cleared && "Your answers are cleared."}
      </span>
    </div>
  );
}
