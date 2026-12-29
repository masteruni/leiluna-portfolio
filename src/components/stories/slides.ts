import type { Piece } from "@/content/library";
import { projects, type Project } from "@/content/projects";
import { clientPieces } from "@/content/recent";
import { clients } from "@/content/site";
import { caseLook } from "../caseLook";

// What a client's story on the homepage shows, one slide after the other, read from their project in
// src/content/projects.ts: nothing here is written twice.
export type Slide =
  | { kind: "picture"; src: string; alt: string }
  | { kind: "number"; value: string; label: string; art?: string }
  | { kind: "scale"; value: string; ratio: number; what: string; than?: string }
  | { kind: "piece"; piece: Piece; color?: string }
  | { kind: "reels"; reels: NonNullable<Project["reels"]> };

// The strongest first: a number drawn to scale, or the client's own page. Then the films and pictures we made, and the
// list of the best reels.
function slidesOf(p: Project): Slide[] {
  const { lead, ratio, art, films } = caseLook(p);
  const slides: Slide[] = [];
  if (p.cover && !films.length) slides.push({ kind: "picture", src: p.cover, alt: p.coverAlt ?? `${p.client} on Instagram` });
  if (lead && ratio) {
    const [what, than] = lead.label.split(/ vs\.? /);
    slides.unshift({ kind: "scale", value: lead.value, ratio, what, than });
  } else if (lead) {
    slides.push({ kind: "number", value: lead.value, label: lead.label, art });
  }
  for (const { piece, color } of films) slides.push({ kind: "piece", piece, color });
  for (const g of p.gallery ?? []) {
    const piece = "piece" in g && clientPieces.find((c) => c.id === g.piece);
    if (piece) slides.push({ kind: "piece", piece });
  }
  if (p.reels) slides.push({ kind: "reels", reels: p.reels });
  return slides;
}

export const stories = projects.map((p) => {
  const { ratio, lead, films, colors } = caseLook(p);
  return {
    p,
    colors,
    slides: slidesOf(p),
    face: clients.find((c) => c.name === p.client)?.logo,
    // beside the words: every number, but the one that has just been drawn to scale
    figures: (p.metrics ?? []).filter((m) => !(ratio && m === lead)),
    cta: films.length ? "See them all" : "View case study",
  };
});

// For a screen reader: what is on this slide, in a few words.
export function spokenSlide(s: Slide) {
  switch (s.kind) {
    case "picture":
      return s.alt;
    case "number":
      return `${s.value} ${s.label}`;
    case "scale":
      return `${s.value}: ${s.what}${s.than ? ` vs. ${s.than}` : ""}`;
    case "piece":
      return `${s.piece.style ?? "Piece"}: ${s.piece.title}`;
    case "reels":
      return s.reels.caption;
  }
}
