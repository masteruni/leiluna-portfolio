"use client";

import type { Piece } from "@/content/library";
import { useGoToBrief } from "./anchor";
import { openBriefWith } from "./brief";
import { leaveOverlay } from "./overlay";
import { addPick } from "./picks";
import { track } from "./track";
import { closeViewer } from "./viewer";

// "I want this style": the piece joins the visitor's picks, which the brief lists and sends along, and the brief opens
// with the right service ticked.
export function useWant() {
  const goToBrief = useGoToBrief();
  return (p: Piece) => {
    track("Style requested", { piece: p.id });
    addPick(p);
    openBriefWith({ need: "Content Creation & Production" });
    leaveOverlay("#contact");
    closeViewer();
    goToBrief();
  };
}
