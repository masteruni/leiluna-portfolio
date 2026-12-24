// Your portfolio projects. Each one gets a scene on the homepage and its own case-study page at /work/<slug>.
//
// There are three ways to tell one (components/caseLook.ts), and what you fill in decides which:
//   - `metrics`, one of them written "680×": the two numbers behind it are drawn to scale. Its label names both,
//     split by "vs.": "2.6M views vs. 3,804 followers".
//   - `metrics` without one: the first number is set as large as the page allows, over the client's own artwork
//     (the last picture of the `gallery`).
//   - `pieces`: a client whose story is the work itself. The pieces (ids from recent.ts) play on the page.
//
// Only fill in what you know. `metrics`, `challenge`, `approach`, `results` and `year` can all be left out: the page
// then simply doesn't have that part. Every number comes from the client's own screenshots.
//
// Pictures: put the files in /public/work/<slug>/ (.jpg/.png/.webp). `cover` is the client's own page, on the homepage
// and at the top of the case study. Each picture of the `gallery` needs an `alt` (what's in it, with the numbers that
// can be read in it, for people who can't see it and for search engines) and a short `caption`. The card people see when
// the page is shared shows a small JPEG copy of the cover: src/app/og-covers/<slug>.jpg.

export type Category = "Social" | "Video" | "Design" | "Strategy" | "AI";

export type Picture = { src: string; alt: string; caption: string };

export type Project = {
  slug: string;
  title: string; // the result, in a few words: it's also what a forwarded link shows
  client: string; // as in `brands` (recent.ts), which has the link to their page
  year?: string;
  categories: Category[];
  summary: string;
  cover?: string;
  gallery?: Picture[];
  palette: [string, string]; // the client's bright colour and their dark one
  metrics?: { value: string; label: string }[];
  // The page's best reels, drawn to scale (case/ReelMoons.tsx): the views of each, in millions, highest first, and the
  // client's own screenshot they can be read in.
  reels?: { title: string; intro: string; views: string[]; note: string; screenshot: string };
  // `use`: what the piece is for, as a headline. `color`: the film's own backdrop, which fills the room around it;
  // `pale` for a light one, which takes dark words.
  pieces?: { id: string; use: string; color: string; pale?: boolean }[];
  challenge?: string;
  approach?: string[];
  results?: string;
  deliverables: string[];
  platforms?: string[];
};

// Real client work only.
export const projects: Project[] = [
  {
    slug: "business-resilience-mindset",
    title: "Eleven reels past 3M views",
    client: "Business Resilience Mindset",
    year: "2025–26",
    categories: ["Social", "Video", "Strategy", "Design"],
    summary:
      "We planned, edited and posted daily quote reels for @resilientsuccessmindset, wrote the captions and designed its phoenix logo.",
    cover: "/work/business-resilience-mindset/profile.webp",
    gallery: [
      {
        src: "/work/business-resilience-mindset/profile.webp",
        alt: "Instagram profile of Business Resilience Mindset: 306K followers, 672 posts, three pinned reels with 9M, 8.2M and 6.2M views",
        caption: "The page: 672 posts, 306K followers. The reel marked 8.2M here is the 8.3M one below.",
      },
      {
        src: "/work/business-resilience-mindset/brand.webp",
        alt: "Glowing blue phoenix logo on black",
        caption: "The phoenix we designed for the page.",
      },
    ],
    palette: ["#5ab8e8", "#1b3a5c"],
    metrics: [
      { value: "306K", label: "Followers" },
      { value: "9M", label: "Top reel views" },
      { value: "1.1M", label: "Likes on one reel" },
    ],
    reels: {
      title: "Eleven moons",
      intro: "One for every reel past 3 million views. The bigger the moon, the more views.",
      views: ["9M", "8.3M", "6.2M", "4.3M", "4.0M", "3.9M", "3.9M", "3.9M", "3.7M", "3.5M", "3.3M"],
      note: "The 9M and 6.2M reels are pinned on the page above. The other nine are in the client’s own list, all posted within 14 weeks of each other. People sent those nine on 546K times.",
      screenshot: "/work/business-resilience-mindset/top-reels.webp",
    },
    challenge:
      "Mindset and motivation is one of the most crowded corners of Instagram, with countless quote pages posting look-alike content. The page needed an identity people would recognize at a glance and reels worth stopping for, saving and sending.",
    approach: [
      "Content strategy: chose the emotional angles and hooks (resilience, relationships, self-worth) that people save and send.",
      "Video editing: cut quote reels from powerful moments, with clean captions, pacing and music.",
      "Account management: consistent daily posting, scheduling and community engagement.",
      "Graphics & branding: the glowing blue phoenix identity, profile and visual style.",
      "SEO captions: written so reels get found in Instagram search, not just the feed.",
    ],
    results:
      "Eleven reels have passed 3 million views each, led by 9M, 8.3M and 6.2M. The 8.3M reel alone drew 1.1M likes, 147K reposts and 183K sends.",
    deliverables: ["Content strategy", "Short-form video editing", "Account management", "Branding & profile graphics", "SEO captions"],
    platforms: ["Instagram"],
  },
  {
    slug: "the-ai-edge-daily",
    title: "2.6M views on a 3.8K page",
    client: "The AI Edge Daily",
    year: "2025–26",
    categories: ["Social", "Video", "Strategy", "Design"],
    summary:
      "For @theaiedgedaily we picked the topics, edited fast reels with bold on-screen text, posted every day and looked after the community.",
    cover: "/work/the-ai-edge-daily/profile.webp",
    gallery: [
      {
        src: "/work/the-ai-edge-daily/profile.webp",
        alt: "Instagram profile of The AI Edge Daily: 3,804 followers, 248 posts, three pinned reels with 2.6M, 2.2M and 852K views",
        caption: "The page: 248 posts, 3,804 followers, and three reels with 5.6M+ views between them.",
      },
      {
        src: "/work/the-ai-edge-daily/brand.webp",
        alt: "Logo: a silver robot head in profile inside a blue ring with lightning bolts",
        caption: "The logo we designed for the page.",
      },
    ],
    palette: ["#3d9bff", "#0b2a4a"],
    metrics: [
      { value: "680×", label: "2.6M views vs. 3,804 followers" },
      { value: "5.6M+", label: "Views on 3 pinned reels" },
      { value: "2.2M", label: "Views on the next best reel" },
    ],
    challenge:
      "A young AI tips page with a small following, in a space flooded with recycled “10 AI tools” posts. The reels had to reach people who didn’t follow the page yet.",
    approach: [
      "Content strategy: picked AI topics and curiosity-driven hooks that stop non-followers mid-scroll.",
      "Video editing: fast, punchy reels with bold on-screen text built for the Explore and Reels feeds.",
      "Account management: a consistent daily posting rhythm, scheduling and community engagement.",
      "Graphics & branding: the AI-head logo with lightning accents, profile and the blue visual identity.",
    ],
    results:
      "Three reels on this page have 2.6M, 2.2M and 852K views: over 5.6M between them, on an account of 3,804 followers and 248 posts. The top one has about 680 views for every follower.",
    deliverables: ["Content strategy", "Short-form video editing", "Account management", "Branding & profile graphics"],
    platforms: ["Instagram"],
  },
  {
    // No numbers, dates or brief for this one: it says only what can be seen in the pieces and what each is for.
    slug: "kabogera-beauty",
    title: "One brand, six ways to show it",
    client: "Kabogera Beauty",
    categories: ["Video", "Design"],
    summary:
      "A product film, a UGC-style ad, a 3D ad, an app promo, a video to find distributors and a launch post, all for one skincare brand.",
    cover: "/recent/kabogera-perfect-series-poster-v2.webp",
    palette: ["#ddb877", "#2c1463"],
    pieces: [
      { id: "kabogera-perfect-series", use: "Show the whole range", color: "#1a1229" },
      { id: "kabogera-serum-ugc", use: "Demo the serum", color: "#ddd3c6", pale: true },
      { id: "kabogera-perfect-bar-3d-ad", use: "Show what’s in the box", color: "#1c0d60" },
      { id: "kabogera-glow-app-promo", use: "Promote the app", color: "#24074b" },
      { id: "kabogera-distributor-call", use: "Find distributors", color: "#f4eef9", pale: true },
      { id: "kabogera-new-look", use: "Launch the new look", color: "#2b2052" },
    ],
    deliverables: ["Product films", "UGC-style ad", "App promo", "Distributor video", "Launch graphic"],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
