import type { Piece } from "@/content/library";
import { shapeOf } from "../pieceLook";

// Where every Library tile goes. Pictures keep their real shape and hang in rows that fill the width, like prints on a
// contact sheet, each with its caption below it in a band of fixed height. So a whole wall can be laid out before anything
// has loaded, and nothing ever jumps.
// All sizes are worked out for three screen widths at once (phone, tablet, computer) in units of the grid's own width,
// and CSS picks the right one (.library-tile in styles/library.css): the page is right from its first paint.

export type Screen = "s" | "m" | "l";
export const screens: Screen[] = ["s", "m", "l"];

// Anything with a place on the wall. `shape`: width ÷ height.
type Box = { id: string; shape: number };
export const boxOf = (p: Piece): Box => ({ id: p.id, shape: shapeOf(p) });
// The tile that ends a list with "Want one like these?" takes whatever shape fills its row.
export const ASK = "ask";

const CAPTION: Record<Screen, number> = { s: 88, m: 112, l: 92 }; // under each picture: a title of three lines and the small line, two of those on a tablet, where the tiles are at their narrowest (.library-caption)
const ROW = 12; // between a caption and the next picture
const GAP: Record<Screen, number> = { s: 12, m: 16, l: 20 };
const BAND: Record<Screen, number> = { s: 176, m: 168, l: 184 }; // the ask tile on a row of its own
const TALL: Record<Screen, number> = { s: 640, m: 640, l: 760 }; // the most a row gets: one or two upright pieces alone would outgrow the screen
const ASKED = 440; // and the most beside the ask tile, so its words are on the screen together with one or two pieces

// A length: a share of the grid's width plus some px. The px are written as rem, so the captions keep their room when someone
// has set their browser to larger text.
type Len = readonly [share: number, px: number];
const add = (...ls: Len[]): Len => ls.reduce((a, b) => [a[0] + b[0], a[1] + b[1]] as const, [0, 0] as const);
const times = (l: Len, n: number): Len => [l[0] * n, l[1] * n];
const px = (n: number): Len => [0, n];
const full: Len = [1, 0];
const css = (l: Len) => `calc(${+(l[0] * 100).toFixed(4)}cqw + ${+(l[1] / 16).toFixed(4)}rem)`;
// a typical grid width per screen, to compare lengths and to tell the browser what size of image to fetch
const typical: Record<Screen, number> = { s: 350, m: 900, l: 1280 };
const about = (l: Len, on: Screen) => l[0] * typical[on] + l[1];

const sum = (row: Box[]) => row.reduce((n, b) => n + b.shape, 0);
// The height at which a row fills `width`.
const heightOf = (row: Box[], width: Len, on: Screen) => times(add(width, px(-(row.length - 1) * GAP[on])), 1 / sum(row));

type Spot = { x: string; y: string; width: string; height: string; size: number };
export type Arrangement = { spots: Map<string, Spot>; height: string };

type Placed = [id: string, x: Len, y: Len, w: Len, h: Len];
function hung(row: Box[], x: Len, y: Len, h: Len, on: Screen): Placed[] {
  return row.map((b) => {
    const w = times(h, b.shape);
    const placed: Placed = [b.id, x, y, w, h];
    x = add(x, w, px(GAP[on]));
    return placed;
  });
}
const arrangement = (list: Placed[], height: Len, on: Screen): Arrangement => ({
  height: css(height),
  spots: new Map(list.map(([id, x, y, w, h]) => [id, { x: css(x), y: css(y), width: css(w), height: css(h), size: Math.round(about(w, on)) }])),
});

// ── Rows ─────────────────────────────────────────────────────

// How far a row is from ideal. Upright pieces look best at about this height, wide ones lower (three to a row on a
// computer), and no tile should be too narrow for its title.
const IDEAL: Record<Screen, number> = { s: 300, m: 370, l: 430 };
const NARROW: Record<Screen, number> = { s: 138, m: 150, l: 170 };
function cost(row: Box[], on: Screen) {
  const h = about(heightOf(row, full, on), on);
  const ideal = IDEAL[on] * (0.5625 / (sum(row) / row.length)) ** 0.4;
  const thin = Math.max(0, 1 - (h * Math.min(...row.map((b) => b.shape))) / NARROW[on]);
  return Math.log(h / ideal) ** 2 + 4 * thin;
}

// Cuts a list into rows, the way a typesetter breaks a paragraph into lines: of all the ways to do it, the one whose rows
// come out most alike.
function cut(boxes: Box[], on: Screen) {
  const best = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= boxes.length; end++) {
    best[end] = Array.from({ length: end }, (_, from) => ({ cost: best[from].cost + cost(boxes.slice(from, end), on), from })).reduce((a, b) => (b.cost < a.cost ? b : a));
  }
  const rows: Box[][] = [];
  for (let end = boxes.length; end; end = best[end].from) rows.unshift(boxes.slice(best[end].from, end));
  return { rows, cost: best[boxes.length].cost };
}

// The same with the ask tile at the end, in the shape that fills the last row best, or on a row of its own.
function cutWithAsk(boxes: Box[], on: Screen) {
  const alone = cut(boxes, on);
  const tries = [0.5625, 0.65, 0.75, 0.9, 1.05, 1.2, 1.4, 1.6].map((shape) => {
    const t = cut([...boxes, { id: ASK, shape }], on);
    return { ...t, cost: t.rows.at(-1)!.length > 1 ? t.cost + 0.06 * Math.log(shape / 0.8) ** 2 : Infinity };
  });
  return [{ rows: [...alone.rows, [{ id: ASK, shape: 0 }]], cost: alone.cost + 0.05 }, ...tries].reduce((a, b) => (b.cost < a.cost ? b : a)).rows;
}

// Each part is cut on its own, so showing more pieces never moves the ones already there.
export function rows(parts: Box[][], on: Screen, ask = false): Arrangement {
  const list: Placed[] = [];
  let y: Len = [0, 0];
  for (const row of parts.flatMap((part, i) => (ask && i === parts.length - 1 ? cutWithAsk(part, on) : cut(part, on).rows))) {
    if (y[0] || y[1]) y = add(y, px(ROW));
    if (row.length === 1 && !row[0].shape) {
      list.push([ASK, px(0), y, full, px(BAND[on])]);
      y = add(y, px(BAND[on]));
      continue;
    }
    const fill = heightOf(row, full, on);
    const most = row.at(-1)!.id === ASK ? ASKED : TALL[on];
    const h = about(fill, on) > most ? px(most) : fill;
    const placed = hung(row, px(0), y, h, on);
    const last = placed.at(-1)!;
    if (last[0] === ASK) last[3] = add(full, times(last[1], -1)); // (as wide as what's left of the row)
    list.push(...placed);
    y = add(y, h, px(CAPTION[on]));
  }
  return arrangement(list, y, on);
}

// ── A lead with rows beside it ───────────────────────────────

// One big piece and rows of smaller ones to its right, sized so that both ends line up. (With nothing to put beside it, it
// has the width to itself.)
export function led(lead: Box, beside: Box[][], on: Screen): Arrangement {
  const side = beside.filter((row) => row.length);
  if (!side.length) return rows([[lead]], on);
  const gap = GAP[on];
  const between = CAPTION[on] + ROW;
  // The lead's height is the heights of the rows plus what's between them, and the rows get the width the lead leaves:
  // solved for the lead's width.
  const tall = add(...side.map((row) => times(add(full, px(-row.length * gap)), 1 / sum(row))), px((side.length - 1) * between));
  const width = times(tall, 1 / (1 / lead.shape + side.reduce((n, row) => n + 1 / sum(row), 0)));
  const height = times(width, 1 / lead.shape);
  const list: Placed[] = [[lead.id, px(0), px(0), width, height]];
  let y: Len = [0, 0];
  for (const row of side) {
    const h = heightOf(row, add(full, times(width, -1), px(-gap)), on);
    list.push(...hung(row, add(width, px(gap)), y, h, on));
    y = add(y, h, px(between));
  }
  return arrangement(list, add(height, px(CAPTION[on])), on);
}

// ── Order ────────────────────────────────────────────────────

// The same pieces, reordered so neighbours differ in shape: one of each shape in turn.
export function varied(items: Piece[]) {
  const byShape = new Map<string, Piece[]>();
  items.forEach((p) => byShape.set(p.format, [...(byShape.get(p.format) ?? []), p]));
  const piles = [...byShape.values()];
  return items.flatMap((_, i) => piles.flatMap((pile) => pile[i] ?? []));
}

// On a phone upright pieces hang two to a row. A wide one that would split a pair waits until the pair is complete, and
// an upright one left over at the end goes last, beside the ask tile.
const upright = (p: Piece) => shapeOf(p) < 1;
export function paired(items: Piece[]) {
  const out: Piece[] = [];
  let waiting: Piece[] = [];
  let single: Piece | null = null;
  for (const p of items) {
    if (!upright(p)) (single ? waiting : out).push(p);
    else if (!single) single = p;
    else {
      out.push(single, p, ...waiting);
      waiting = [];
      single = null;
    }
  }
  return [...out, ...waiting, ...(single ? [single] : [])];
}

// How many pieces of a long list show before "Show all": ten, or as many as leaves no upright one without its partner.
export function fold(items: Piece[]) {
  let n = 10;
  while (items.slice(0, n).filter(upright).length % 2) n--;
  return n;
}
