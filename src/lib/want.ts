"use client";

import type { Piece } from "@/content/library";
import { services } from "@/content/site";
import { useGoToBrief } from "./anchor";
import { openBriefWith } from "./brief";
import { leaveOverlay } from "./overlay";
import { addPick, setPicks } from "./picks";
import { track } from "./track";
import { closeViewer } from "./viewer";

const videoAndGraphics = services.find((s) => s.id === "content")!.title;

// What a piece's pink button says and does. "I want this style": the piece joins the visitor's picks, which the brief lists
// and sends along, and the brief opens with the right service ticked. In a viewer that was opened from a page for employers
// (`forJob`) the piece is proof for a role, so there it asks for the job post.
export const wantWords = (forJob?: boolean) => (forJob ? "Send us the job post" : "I want this style");
export function useWant(forJob?: boolean) {
  const goToBrief = useGoToBrief();
  return (p: Piece) => {
    if (forJob) {
      track("Start project", { from: "job post" });
      openBriefWith({ role: true });
    } else {
      track("Style requested", { piece: p.id });
      addPick(p);
      openBriefWith({ need: videoAndGraphics });
    }
    leaveOverlay("#contact");
    closeViewer();
    goToBrief();
  };
}

// "Start a project with these": a whole shortlist becomes the visitor's picks, and the brief opens with them.
export function useStartWith() {
  const goToBrief = useGoToBrief();
  return (list: Piece[]) => {
    track("Start project", { from: "picks" });
    setPicks(list);
    openBriefWith({ need: videoAndGraphics });
    goToBrief();
  };
}
