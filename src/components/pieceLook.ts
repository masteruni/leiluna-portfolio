import type { CSSProperties } from "react";
import { industriesOf, type Industry, type Piece } from "@/content/library";

// How a piece from the Library looks and is named wherever it appears: tiles, cards, the viewer, its own page.

// Each industry has its own tint in the Leiluna family: it holds a picture's place while it loads.
const tint: Record<Industry, [string, string]> = {
  "Food & Beverage": ["#ff8a6b", "#ea6a8e"],
  "Beauty & Wellness": ["#f6a6bd", "#b06ab3"],
  "Real Estate": ["#c9b8a6", "#6a4c93"],
  Fitness: ["#ea6a8e", "#ff3d5a"],
  Fashion: ["#ffd1dc", "#a8436a"],
  "Tech & SaaS": ["#8e7cc3", "#3d6bff"],
  Education: ["#ffd27a", "#ea6a8e"],
  Hospitality: ["#ffb199", "#8e7cc3"],
  Automotive: ["#b8c4d6", "#ea6a8e"],
  "Home & Living": ["#d9c2a7", "#a8436a"],
  "Finance & Trading": ["#6bd6a0", "#3d6bff"],
  "Gaming & Creators": ["#b46bff", "#ff4fa3"],
  Consulting: ["#d3ae5d", "#2d5f86"],
};
export const tintOf = (p: Piece): CSSProperties => {
  const [a, b] = tint[industriesOf(p)[0] ?? "Tech & SaaS"];
  return { background: `linear-gradient(160deg, color-mix(in oklab, ${a} 34%, var(--ink-2)), color-mix(in oklab, ${b} 20%, var(--ink-2)))` };
};

// The still picture of a piece: a video's poster, a graphic itself.
export const stillOf = (p: Piece) => (p.kind === "video" ? p.poster : p.src);

// Width ÷ height of each shape. ("long" infographics show their top part.)
const shapes = { reel: 9 / 16, square: 1, portrait: 4 / 5, tall: 3 / 4, wide: 16 / 9, landscape: 4 / 3, long: 9 / 16 } as const;
export const shapeOf = (p: Piece) => shapes[p.format];
// The shape of its large frame: a before and after that lies on top of each other has a cut of its own.
export const frameShapeOf = (p: Piece) => p.compare?.shape ?? shapeOf(p);

// A before and after in two different framings can't lie on top of each other. Each photo's width ÷ height, so they can
// lie side by side.
const pairs: Record<string, [number, number]> = { "re-edit-duplex": [768 / 576, 1080 / 1935] };
export const pairOf = (p: Piece): [number, number] | undefined => pairs[p.id];
// The slide a piece opens on. Of a pair it's the after: that's the picture on its tile.
export const firstSlideOf = (p: Piece) => (pairOf(p) ? 1 : 0);

// What the styles need to know to lay a piece out (viewer.css): its shape, and whether it's one of the special kinds.
export const fitOf = (p: Piece) => ({
  "data-kind": p.format === "long" ? "long" : pairOf(p) ? "pair" : undefined,
  "data-slides": (!!p.slides && !p.compare) || undefined,
  style: { "--shape": frameShapeOf(p) } as CSSProperties,
});

// How wide the large picture gets, for next/image: beside its words on a wide screen, over them on a narrow one.
export const sizesOf = (p: Piece) => {
  if (p.format === "long") return "(min-width: 1024px) 44rem, 96vw";
  const shape = frameShapeOf(p).toFixed(2);
  return `(min-width: 1024px) min(calc(100vw - 26rem), calc(94vh * ${shape})), 96vw`;
};

// What kind of thing it is, in a few words: "Reel, 0:35", "Carousel, 5 slides", "Before and after", "Graphic".
export function factOf(p: Piece) {
  if (p.kind === "video") return `${p.format === "reel" ? "Reel" : "Video"}${p.duration ? `, ${p.duration}` : ""}${p.silent ? ", no sound" : ""}`;
  if (p.slideLabels) return "Before and after";
  if (p.slides) return `Carousel, ${p.slides.length} slides`;
  return p.format === "long" ? "Infographic" : "Graphic";
}

// The small line under a tile's title: "Food commercial, 0:15", "Carousel, 5 slides", "Sample edit, 0:24".
export const captionOf = (p: Piece) =>
  [p.sample ? "Sample edit" : p.style, p.duration ?? (p.slides && !p.slideLabels && `${p.slides.length} slides`)].filter(Boolean).join(", ");

// ── How long, and how it's said ──
export const secondsOf = (p: Piece) => (p.duration ?? "").split(":").reduce((all, part) => all * 60 + Number(part), 0);
const some = (n: number, thing: string) => (n ? `${n} ${thing}${n === 1 ? "" : "s"}` : "");
// "10 seconds", "1 minute 5 seconds"
export const spoken = (seconds: number) => [some(Math.floor(seconds / 60), "minute"), some(seconds % 60, "second")].filter(Boolean).join(" ");
// A handful of them: "5 pieces", and "1 minute 32 seconds of video" (nothing, if they're all graphics).
export const countOf = (list: Piece[]) => (list.length === 1 ? "One piece" : `${list.length} pieces`);
export const videoOf = (list: Piece[]) => {
  const seconds = list.reduce((all, p) => all + secondsOf(p), 0);
  return seconds ? `${spoken(seconds).replace(/(\d) /g, "$1\u00a0")} of video` : ""; // (a line never breaks between "37" and "seconds")
};
// For a screen reader: "Ramen, slurp by slurp. Reel, 10 seconds".
export const spokenOf = (p: Piece) => {
  const fact = p.duration ? factOf(p).replace(p.duration, spoken(secondsOf(p))) : factOf(p);
  return `${p.title}${/[.?!]$/.test(p.title) ? "" : "."} ${fact}`;
};
// The line under a title: "Product film · Reel, 0:17". (An infographic's style is its kind already.) A sample edit says so
// first. Where it needs two lines it breaks after a dot, never inside "Before and after".
export const lineOf = (p: Piece) =>
  [...new Set([p.sample && "Sample edit", p.style, factOf(p)])].filter(Boolean).join("·").replaceAll(" ", "\u00a0").replaceAll("·", "\u00a0· ");
