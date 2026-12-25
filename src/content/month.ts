// "A month with us, day by day" on the homepage: one sample month on a content plan, laid out as a calendar, so a visitor
// can see exactly what goes out and when. Every picture is a real piece from the Library (by its `id` in library.ts).
//
//   To change the plan itself (how many reels, on which days), edit `schedule`.
//   To change which pieces a month shows, edit `plans`.
//
// NOTE: the quantities are a sample plan. Adjust them to match what you actually offer.

import { industriesOf, pieceById, pieces, worksOf, type Industry, type Piece, type Work } from "./library";

export type DayKind = "plan" | "reel" | "post" | "report" | "stories";

const LENGTH = 30;
// Day number → what goes out. Days not listed are stories and community days.
const schedule: Record<number, DayKind> = {
  1: "plan", 2: "reel", 3: "post", 4: "reel", 7: "reel",
  8: "post", 9: "reel", 11: "reel", 12: "post", 14: "reel",
  16: "reel", 17: "post", 18: "reel", 19: "post", 21: "reel",
  22: "post", 23: "reel", 25: "reel", 26: "post", 28: "reel",
  29: "post", 30: "report",
};
const daysOf = (kind: DayKind) => Object.keys(schedule).map(Number).filter((n) => schedule[n] === kind);

// What the month adds up to, shown under the calendar.
export const totals = [
  { value: `${daysOf("reel").length}`, label: "reels, scripted and edited" },
  { value: `${daysOf("post").length}`, label: "carousels and graphic posts" },
  { value: "Daily", label: "stories, community replies and scheduling" },
  { value: "1", label: "monthly report and strategy call" },
];

/* ── Which pieces fill it ─────────────────────────────────── */

type Plan = {
  id: string;
  name: string;
  // The pieces for the reel days and the post days, in order, picked so neighbours don't look alike. "quote-cards/2" is that
  // carousel's second slide; "" leaves the day open. A piece comes back once at most, two weeks later.
  reel?: string[];
  post?: string[];
  // Whatever else in the Library fits takes the open days: by industry, or by kind of work.
  industry?: Industry[];
  work?: Work;
};

// The months a visitor can ask for ("Show a month for"). One is only offered while the Library can fill it (see `months`):
// "Food and drink" and "Property and home" appear by themselves once there are enough reels for them, about ten more each.
const plans: Plan[] = [
  {
    id: "all",
    name: "All kinds of brands",
    reel: ["promotion-reel", "muse-beauty-edit", "ramen-ad", "trading-reel", "relationship-story-reel", "kabogera-perfect-bar-3d-ad", "realestate-reel", "outfit-details", "kabogera-serum-ugc", "ai-edge-meeting-notes", "lot-to-home", "kabogera-perfect-series"],
    post: ["quote-cards", "street-food-menu", "zest-identity", "wellness-infographic", "whisk-crumb-opening", "re-edit-bungalow", "brew-and-bean-identity", "kabogera-new-look"],
  },
  {
    id: "beauty",
    name: "Beauty and fashion",
    reel: ["sephora-haul", "muse-beauty-edit", "outfit-details", "fenty-foundation-review", "lumiere-skincare-ad", "kabogera-perfect-bar-3d-ad", "kabogera-serum-ugc", "muse-beauty-edit", "kabogera-glow-app-promo", "dior-foundation-review", "kabogera-perfect-series", "kabogera-distributor-call"],
    post: ["kabogera-new-look", "wellness-infographic", "", "", "kabogera-new-look", "", "wellness-infographic"],
    industry: ["Beauty & Wellness", "Fashion"],
  },
  {
    id: "coaches",
    name: "Coaches and educators",
    reel: ["trading-reel", "ai-edge-meeting-notes", "relationship-story-reel", "realestate-reel", "overtrading-reel", "promotion-reel", "kinetic-typography", "trading-reel", "ai-edge-meeting-notes", "", "realestate-reel", "overtrading-reel"],
    post: ["quote-cards", "wellness-infographic", "quote-cards/2", "", "quote-cards/3", "wellness-infographic", "quote-cards/4"],
    industry: ["Coaching & Education", "Finance & Trading", "Consulting", "Fitness"],
    work: "Talking heads", // (who that suits, in library.ts: "Coaches, educators and founders")
  },
  { id: "food", name: "Food and drink", industry: ["Food & Beverage", "Hospitality"] },
  { id: "property", name: "Property and home", industry: ["Real Estate", "Home & Living"] },
];

// A real piece in the right shape: never the studio's own, never a sample edit. (A YouTube thumbnail or a podcast cover
// isn't a post.)
const feed = ["reel", "portrait", "tall", "square", "long"];
// Right shape, but nothing you'd post on a given day: two logos.
const never = ["md-raymundo-logo-reveal", "resilience-phoenix"];
const fits = (p: Piece, kind: "reel" | "post") =>
  !p.own && !p.sample && !never.includes(p.id) && (kind === "reel" ? p.kind === "video" && p.format === "reel" : p.kind === "graphic" && feed.includes(p.format));

// The pieces of a month, by day. A piece that has left the Library leaves its day open.
function fill(plan: Plan, kind: "reel" | "post") {
  const named = (plan[kind] ?? []).map((ref) => {
    const [id, slide] = ref.split("/");
    const p = pieceById(id);
    return p && fits(p, kind) ? { ...p, src: (slide && p.slides?.[Number(slide) - 1]) || p.src } : undefined;
  });
  const others = pieces.filter(
    (p) =>
      fits(p, kind) &&
      !named.some((x) => x?.id === p.id) &&
      (industriesOf(p).some((i) => plan.industry?.includes(i)) || (!!plan.work && worksOf(p).includes(plan.work))),
  );
  return new Map(daysOf(kind).map((n, i) => [n, named[i] ?? others.shift()]));
}

// `piece`: what goes out that day (its `src` is the slide to print), or nothing yet.
export type Day = { n: number; kind: DayKind; piece?: Piece };
export type Month = { id: string; name: string; days: Day[] };

export const months: Month[] = plans.flatMap((plan) => {
  const by = { reel: fill(plan, "reel"), post: fill(plan, "post") };
  // never a thin month: four days in five that should show a piece do, and at least half of each kind
  const shown = (kind: "reel" | "post") => [...by[kind].values()].filter(Boolean).length;
  if (shown("reel") + shown("post") < (by.reel.size + by.post.size) * 0.8 || shown("reel") < by.reel.size / 2 || shown("post") < by.post.size / 2) return [];
  const days = Array.from({ length: LENGTH }, (_, i): Day => {
    const kind = schedule[i + 1] ?? "stories";
    return { n: i + 1, kind, piece: kind === "reel" || kind === "post" ? by[kind].get(i + 1) : undefined };
  });
  return [{ id: plan.id, name: plan.name, days }];
});

/* ── What's behind each day ───────────────────────────────── */

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekday = (n: number) => WEEKDAYS[(n - 1) % 7];

// Short names, as printed in the calendar.
export const kindShort: Record<DayKind, string> = { plan: "Plan", reel: "Reel", post: "Post", report: "Report", stories: "Stories" };

// The production checklist, shown when a day is picked. Each step is due a set number of days before the post goes out
// (`before`); against the sample "today", a step is done, in progress or still to come.
export const today = 12;

type Task = { label: string; before: number };
export type TaskState = "done" | "now" | "next";

const lastStep = (n: number) => (n < today ? "Published" : "Scheduled to publish");

function tasksOf(kind: DayKind, n: number): Task[] {
  switch (kind) {
    case "reel":
      return [
        { label: "Content ideation", before: 7 },
        { label: "Scriptwriting", before: 6 },
        { label: "Video editing", before: 4 },
        { label: "Caption and hashtags", before: 2 },
        { label: "Review and approval", before: 1 },
        { label: lastStep(n), before: 0 },
      ];
    case "post":
      return [
        { label: "Content ideation", before: 7 },
        { label: "Copywriting", before: 6 },
        { label: "Design", before: 4 },
        { label: "Caption and hashtags", before: 2 },
        { label: "Review and approval", before: 1 },
        { label: lastStep(n), before: 0 },
      ];
    case "plan":
      return [
        { label: "Review last month’s results", before: 0 },
        { label: "Agree content pillars and hooks", before: 0 },
        { label: "Lock the posting calendar", before: 0 },
      ];
    case "report":
      return [
        { label: "Pull insights from Instagram", before: 1 },
        { label: "Write the monthly report", before: 0 },
        { label: "Strategy call for next month", before: 0 },
      ];
    case "stories":
      return [
        { label: "Post daily stories", before: 0 },
        { label: "Reply to comments and DMs", before: 0 },
        { label: "Schedule the next posts", before: 0 },
      ];
  }
}

// How far a day has got: its steps, how many are done, and the word stamped on it.
export function progressOf({ kind, n }: Day) {
  const steps = tasksOf(kind, n).map(({ label, before }) => {
    const due = n - before;
    const state: TaskState = due < today ? "done" : due === today ? "now" : "next";
    return { label, due, state };
  });
  const done = steps.filter((s) => s.state === "done").length;
  const status = done === steps.length ? (kind === "reel" || kind === "post" ? "Published" : "Done") : done || n === today ? "In production" : "Planned";
  return { steps, done, status };
}
