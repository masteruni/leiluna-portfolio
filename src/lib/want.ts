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

// "I want this style": the piece joins the visitor's picks, which the brief lists and sends along, and the brief opens
// with the right service ticked.
export function useWant() {
  const goToBrief = useGoToBrief();
  return (p: Piece) => {
    track("Style requested", { piece: p.id });
    addPick(p);
    openBriefWith({ need: videoAndGraphics });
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
