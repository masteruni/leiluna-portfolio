// Recent work: our newest pieces for client brands, shown on the homepage right under "Trusted by", in this order.
// The order is ours, not strictly by date: brands take turns, and the first two are the ones a visitor sees first.
// Every piece here also joins the Library (under its brand's industry) and gets its own page at /library/<id>.
//
// Adding a piece:
//   1. Put the file in /public/recent/  (e.g. /public/recent/ai-edge-chatgpt-tips.mp4 or ...-carousel.webp)
//   2. Add an entry to `recent`. Use the brand's name exactly as in `brands`, so it picks up the logo.
//   3. Videos: add a `poster` (the still shown before it plays) and a small silent `preview` that loops on the card;
//      tapping the card plays the full `src` with sound. Both should open on the product or the person, not on a title.
//   4. `about`: one plain sentence that says what's on screen.
//   5. `link` (optional): the live post, e.g. "https://www.instagram.com/reel/...". The viewer then links to it.
// Images: 9:16 or 4:5 .webp/.jpg. Videos: .mp4 under ~10MB. Replacing a file? Give the new one a new name (-v2).
//
// A brand you've stopped working with: remove it from `brands` and its pieces from `recent`
// (its case study, if it has one, stays in Selected work).

import type { Industry, Piece } from "./library";

export type Brand = { name: string; logo: string; handle?: string; url?: string; industry?: Industry };

// The brands behind the pieces below. The site never says which of them are current.
export const brands: Brand[] = [
  { name: "Kabogera Beauty", logo: "/clients/kabogera-beauty.webp", industry: "Beauty & Wellness" },
  { name: "MD Raymundo Consulting Services", logo: "/clients/md-raymundo.webp", industry: "Consulting" },
  {
    name: "Business Resilience Mindset",
    logo: "/clients/business-resilience-mindset.webp",
    handle: "@resilientsuccessmindset",
    url: "https://www.instagram.com/resilientsuccessmindset/",
    industry: "Education",
  },
  {
    name: "The AI Edge Daily",
    logo: "/clients/the-ai-edge-daily.webp",
    handle: "@theaiedgedaily",
    url: "https://www.instagram.com/theaiedgedaily/",
    industry: "Tech & SaaS",
  },
];

// A piece as in library.ts, for one of the brands above (which gives it its industry).
export type RecentPiece = Omit<Piece, "client" | "industry"> & {
  brand: string; // one of `brands`
  date?: string; // when it went live, e.g. "Oct 2026"
};

export const recent: RecentPiece[] = [
  {
    id: "kabogera-perfect-series",
    brand: "Kabogera Beauty",
    kind: "video",
    format: "reel",
    style: "Product film",
    work: "Product ads",
    title: "The five-piece Perfect Series",
    about: "Five skincare products take turns under studio light, from bar soap to night cream, each named as it appears.",
    src: "/recent/kabogera-perfect-series.mp4",
    preview: "/recent/kabogera-perfect-series-preview-v2.mp4",
    poster: "/recent/kabogera-perfect-series-poster-v2.webp",
    duration: "0:17",
    date: "Nov 2026",
  },
  {
    id: "ai-edge-meeting-notes",
    brand: "The AI Edge Daily",
    kind: "video",
    format: "reel",
    style: "How-to reel",
    work: "3D and motion graphics",
    title: "Messy meeting notes to a clean email with AI",
    about: "One prompt is typed into an AI chat, and a page of rough notes becomes a recap email with everyone’s task marked.",
    src: "/recent/ai-edge-meeting-notes-prompt-v2.mp4",
    preview: "/recent/ai-edge-meeting-notes-prompt-preview.mp4",
    poster: "/recent/ai-edge-meeting-notes-prompt-poster.webp",
    duration: "0:22",
    date: "Nov 2026",
  },
  {
    id: "kabogera-serum-ugc",
    brand: "Kabogera Beauty",
    kind: "video",
    format: "reel",
    style: "UGC-style ad",
    work: ["Product ads", "Reviews and vlogs"],
    title: "Perfect Ultimate Serum, tried at the mirror",
    about: "Someone holds up the serum, squeezes out a few drops, smooths them in and talks through how it feels.",
    src: "/recent/kabogera-serum-ugc.mp4",
    preview: "/recent/kabogera-serum-ugc-preview-v2.mp4",
    poster: "/recent/kabogera-serum-ugc-poster-v2.webp",
    captions: "/library/captions/kabogera-serum-ugc.en.vtt",
    duration: "0:15",
    date: "Nov 2026",
  },
  {
    id: "md-raymundo-logo-reveal",
    brand: "MD Raymundo Consulting Services",
    kind: "video",
    format: "reel",
    style: "Logo animation",
    work: "Logos and branding",
    title: "Logo reveal for MD Raymundo",
    about: "White dots draw out the letters M and D, a gold arrow climbs through them, and the name settles underneath.",
    src: "/recent/md-raymundo-logo-reveal-v2.mp4",
    preview: "/recent/md-raymundo-logo-reveal-preview.mp4",
    poster: "/recent/md-raymundo-logo-reveal-poster.webp",
    duration: "0:06",
    date: "Nov 2026",
  },
  {
    id: "kabogera-perfect-bar-3d-ad",
    brand: "Kabogera Beauty",
    kind: "video",
    format: "reel",
    style: "3D product ad",
    work: ["Product ads", "3D and motion graphics"],
    title: "Perfect Bar Soap, unboxed in 3D",
    about: "The new soap box turns on a violet stage, opens by itself and lifts out the bar while its ingredients appear.",
    src: "/recent/kabogera-perfect-bar-3d-ad.mp4",
    preview: "/recent/kabogera-perfect-bar-3d-ad-preview-v2.mp4",
    poster: "/recent/kabogera-perfect-bar-3d-ad-poster-v2.webp",
    duration: "0:15",
    date: "Nov 2026",
  },
  {
    id: "kabogera-glow-app-promo",
    brand: "Kabogera Beauty",
    kind: "video",
    format: "reel",
    style: "App promo",
    work: "3D and motion graphics",
    title: "A tour of the Kabogera Beauty app",
    about: "A phone floats through the shop’s app: products, a saved list, a daily routine, a magazine and the order page.",
    src: "/recent/kabogera-glow-app-promo.mp4",
    preview: "/recent/kabogera-glow-app-promo-preview-v2.mp4",
    poster: "/recent/kabogera-glow-app-promo-poster-v2.webp",
    duration: "0:20",
    date: "Nov 2026",
  },
  {
    id: "kabogera-distributor-call",
    brand: "Kabogera Beauty",
    kind: "video",
    format: "reel",
    style: "Recruitment video",
    work: "3D and motion graphics",
    title: "Finding new distributors abroad",
    about: "The product range, a globe and a circle of sellers around one empty place marked “You?” invite distributors to join.",
    src: "/recent/kabogera-distributor-call.mp4",
    preview: "/recent/kabogera-distributor-call-preview-v2.mp4",
    poster: "/recent/kabogera-distributor-call-poster-v2.webp",
    duration: "0:25",
    date: "Nov 2026",
  },
  {
    id: "kabogera-new-look",
    brand: "Kabogera Beauty",
    kind: "graphic",
    format: "portrait",
    style: "Launch post",
    work: "Posters and menus",
    title: "The bar soap’s new look",
    about: "The old soap box and the new one side by side on deep purple, the new one large and in front.",
    src: "/recent/kabogera-new-look.webp",
    date: "Nov 2026",
  },
];

export const brandOf = (name: string | undefined, from = brands) => from.find((b) => b.name === name);

// The same pieces as the Library, the viewer and their own pages use them.
export const asPiece = ({ brand, ...p }: RecentPiece, from = brands): Piece => ({
  id: p.id,
  kind: p.kind,
  format: p.format,
  style: p.style,
  work: p.work,
  title: p.title,
  about: p.about,
  src: p.src,
  slides: p.slides,
  slideLabels: p.slideLabels,
  poster: p.poster,
  preview: p.preview,
  captions: p.captions,
  duration: p.duration,
  link: p.link,
  client: brand,
  industry: brandOf(brand, from)?.industry ?? [],
});
export const clientPieces: Piece[] = recent.map((p) => asPiece(p));
