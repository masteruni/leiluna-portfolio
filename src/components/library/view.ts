import { goodFor, industries, industriesOf, pieces, piecesFrom, works, worksOf, type Industry, type Piece, type Work } from "@/content/library";
import { paired, varied } from "./layout";

// What the Library shows, as three answers: which tab, which kind of work, which industry. Everything on screen follows
// from them, and so does the address, so a view can be sent to someone: /?kind=talking-heads&industry=education#library

// The tabs, by the word each one has in the address. Sample edits (pieces with `sample` in library.ts) were made on our
// own, so they have a tab and a shelf of their own whatever their format, and never sit among the client work there.
export const tabs = [
  { id: "all", label: "Everything", short: "All", one: "piece", many: "pieces" },
  { id: "reels", label: "Reels", one: "reel", many: "reels" },
  { id: "videos", label: "Videos", one: "video", many: "videos" },
  { id: "graphics", label: "Graphics", one: "graphic", many: "graphics" },
  { id: "sample-edits", label: "Sample edits", short: "Samples", one: "sample edit", many: "sample edits" },
  { id: "picks", label: "Your picks", one: "piece", many: "pieces" }, // what this visitor saved (lib/picks.ts), never in the address
] as const;
export type Tab = (typeof tabs)[number]["id"];
const tabOf = (p: Piece): Tab => (p.sample ? "sample-edits" : p.kind === "graphic" ? "graphics" : p.format === "reel" ? "reels" : "videos");

export type View = { tab: Tab; kind: Work | null; industry: Industry | null };
export const everything: View = { tab: "all", kind: null, industry: null };
export const isFiltered = (v: View) => !!(v.kind || v.industry);
export const isEverything = (v: View) => v.tab === "all" && !isFiltered(v);

// ── Their order ──────────────────────────────────────────────

// The wall that opens the Library: our most crafted pieces, chosen so that one look shows the range (food, a talking head,
// a product launch, property in 3D, a product film, beauty, a graphic).
const wall = ["ramen-ad", "relationship-story-reel", "lip-veil-launch", "lot-to-home", "lipstick-ad", "muse-beauty-edit", "podcast-cover-unfiltered"];
// What comes next, per format: neighbours that differ. After that the pieces made for clients, then the rest in the order of
// library.ts, except for the two at the very end, which have a small mistake in them.
const next = [
  ...["promotion-reel", "sephora-haul", "lumiere-skincare-ad", "realestate-reel", "trading-reel", "outfit-details"],
  ...["brew-and-bean-identity", "whisk-crumb-opening", "thumbnail-1-vs-10000", "street-food-menu", "wellness-infographic", "re-edit-living-room", "zest-identity", "re-edit-bungalow"],
  ...["editor-tips-reel", "supreme-vanson-puffer-film", "spotify-waveform-logo", "dbtk-jersey-film", "capcut-ad", "supreme-hoodie-film"],
];
const last = ["learning-carousel", "mango-shake"];
const front = piecesFrom([...wall, ...next]);
const rest = pieces.filter((p) => !front.includes(p) && !last.includes(p.id));
const inOrder = [...front, ...rest.filter((p) => p.client), ...varied(rest.filter((p) => !p.client)), ...piecesFrom(last)];
export const opening = inOrder.slice(0, wall.length);

// Once a visitor picks a kind of work or an industry: pieces made for clients come first, then the ones made for that
// industry alone, then the ones it shares with others, then sample edits and our own logo.
const rank = (p: Piece, v: View) => (p.client ? 0 : p.own && p.kind === "graphic" ? 4 : p.sample ? 3 : v.industry && industriesOf(p).length > 1 ? 2 : 1) + (last.includes(p.id) ? 9 : 0);

export function piecesIn(v: View): Piece[] {
  const list = inOrder
    .filter((p) => (v.tab === "all" || tabOf(p) === v.tab) && (!v.kind || worksOf(p).includes(v.kind)))
    // (a piece made for ourselves is no proof that we know an industry)
    .filter((p) => !v.industry || (!p.own && industriesOf(p).includes(v.industry)));
  return paired(isFiltered(v) ? list.sort((a, b) => rank(a, v) - rank(b, v)) : list);
}

// ── What can be chosen ───────────────────────────────────────

// An industry is offered from this many pieces up: with only one or two, "Something else" (ask us) is the better answer.
const ENOUGH = 3;
// With how many pieces each choice would show. One that leads to nothing isn't offered, unless it's the one chosen now.
export const kindsFor = (v: View) => works.map((kind) => [kind, piecesIn({ ...v, kind }).length] as const).filter(([kind, n]) => n || kind === v.kind);
export const industriesFor = (v: View) =>
  industries.map((industry) => [industry, piecesIn({ ...v, industry }).length] as const).filter(([industry, n]) => n >= ENOUGH || industry === v.industry);

// ── In words ─────────────────────────────────────────────────

const tabNamed = (id: Tab) => tabs.find((t) => t.id === id)!;
export const titleOf = (v: View) => (v.kind && v.industry ? `${v.kind} for ${v.industry}` : (v.kind ?? v.industry ?? tabNamed(v.tab).label));
// "7 pieces", "1 reel"
export const countOf = (v: View, n: number) => `${n} ${n === 1 ? tabNamed(v.tab).one : tabNamed(v.tab).many}`;
// What a set is made of: "16 pieces: 11 reels, 3 videos and 2 graphics", or only "12 graphics" where they're all alike.
export function madeOf(v: View, list: Piece[]) {
  const parts = tabs.map((t) => [t.id, list.filter((p) => tabOf(p) === t.id).length] as const).filter(([, n]) => n).map(([tab, n]) => countOf({ ...v, tab }, n));
  return parts.length > 1 ? `${countOf(v, list.length)}: ${new Intl.ListFormat("en-GB").format(parts)}` : parts[0]; // (British: no comma before "and")
}
// "Good for coaches, educators and founders."
export const suits = (kind: Work) => `Good for ${goodFor[kind].charAt(0).toLowerCase()}${goodFor[kind].slice(1)}.`;

// ── In the address ───────────────────────────────────────────

// "Beauty & Wellness" → "beauty-wellness"
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const bySlug = <T extends string>(list: readonly T[], value: string | null) => list.find((name) => slug(name) === value) ?? null;

// The view an address asks for. Words it doesn't know are ignored, and a combination with nothing in it (an old link) opens
// a little wider.
export function viewFrom(search: string): View {
  const q = new URLSearchParams(search);
  const tab = tabs.find((t) => t.id === q.get("format") && t.id !== "picks")?.id ?? "all";
  const v: View = { tab, kind: bySlug(works, q.get("kind")), industry: bySlug(industries, q.get("industry")) };
  return [v, { ...v, tab: "all" as const }, { ...v, tab: "all" as const, industry: null }].find((o) => piecesIn(o).length) ?? everything;
}
// The address of a view, with whatever else is in the current one left as it is.
export function addressOf(v: View, search = "", hash = "") {
  const q = new URLSearchParams(search);
  const words = { format: v.tab === "all" || v.tab === "picks" ? null : v.tab, kind: v.kind && slug(v.kind), industry: v.industry && slug(v.industry) };
  for (const [key, value] of Object.entries(words)) {
    if (value) q.set(key, value);
    else q.delete(key);
  }
  return `/${q.toString() && `?${q}`}${Object.values(words).some(Boolean) ? "#library" : hash}`;
}
