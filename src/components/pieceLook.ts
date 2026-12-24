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
