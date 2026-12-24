import { pieceById, type Piece } from "@/content/library";
import { getProject, type Project } from "@/content/projects";
import type { services } from "@/content/site";
import { captionOf } from "../pieceLook";

export type Service = (typeof services)[number];

// What each service has to show for itself, by its id in site.ts.
//   first  the items that say most about it, set larger; the rest of the sheet follows in its own order
//   shown  real work that belongs to it: the first is the picture in the round window, phones show them side by side
//   look   where the window looks at that picture, from its top to its bottom (its middle, if this doesn't say)
//   start  the second its film starts at there, when the best of it comes later
//   more   where to see more of it
// Honest examples only. We don't know which of our pieces were made with AI, so "AI images, video and voice" shows none
// and keeps the studio's mark in its window; "AI automation" shows a reel that is about using AI, and says so.
export type Example = Piece | Project;

type Shown = { first: string[]; shown: Example[]; look?: string; start?: number; more?: { label: string; href: string } };

// (a piece or a story that has been taken off the site simply drops out)
const real = (...list: (Example | undefined)[]) => list.filter((x): x is Example => !!x);

export const examples: Record<string, Shown> = {
  social: {
    first: ["Account management", "Content calendar planning", "Community management"],
    shown: real(getProject("business-resilience-mindset"), getProject("the-ai-edge-daily"), pieceById("ai-edge-meeting-notes")),
    look: "0%",
    more: { label: "See client stories", href: "/#work" },
  },
  content: {
    first: ["Short-form editing (Reels, TikTok, Shorts)", "Long-form video editing", "Social graphics & carousels"],
    shown: real(pieceById("lipstick-ad"), pieceById("promotion-reel"), pieceById("kabogera-new-look")),
    more: { label: "See examples", href: "/#library" },
  },
  ai: {
    first: ["AI graphics & visual generation", "AI video generation", "AI voiceovers & narration"],
    shown: [],
  },
  automation: {
    first: ["Lead capture & qualification", "Client onboarding automation", "Email & follow-up sequences"],
    shown: real(pieceById("ai-edge-meeting-notes")),
    // (the chat, as the email starts to write itself)
    look: "64%",
    start: 7.5,
  },
  strategy: {
    first: ["Audience research", "Content pillar development", "Monthly content planning"],
    shown: real(pieceById("whisk-crumb-opening"), pieceById("quote-cards"), pieceById("wellness-infographic")),
    look: "70%",
    more: { label: "See a sample month", href: "/#month" },
  },
};

export const isStory = (x: Example): x is Project => "slug" in x;
export const pictureOf = (x: Example) => (isStory(x) ? x.cover : x.kind === "video" ? x.poster : x.src);

// An example's name and the line under it: "Lipstick in violet light" and "Luxury product ad, 0:10", or a client's name
// and "Instagram page, 306K followers".
export function wordsFor(x: Example): [name: string, line: string] {
  if (!isStory(x)) return [x.title, x.client ? `${x.style}, ${x.client}` : captionOf(x)];
  // (one written "680×" is a comparison, which needs both its sides to make sense)
  const number = x.metrics?.find((m) => !m.value.endsWith("×"));
  return [x.client, [x.platforms && `${x.platforms[0]} page`, number && `${number.value} ${number.label.toLowerCase()}`].filter(Boolean).join(", ")];
}
