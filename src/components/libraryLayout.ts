import type { Piece, PieceFormat } from "@/content/library";

// Where every Library tile goes. Pictures keep their real shape, and each caption sits below its picture in a band of
// fixed height, so a whole shelf can be laid out before anything has loaded and nothing ever jumps.
// All sizes are worked out for three screen widths at once (phone, tablet, computer) in units of the grid's own width,
// and CSS picks the right one (.work-tile in styles/work.css): the page is right from its first paint.

export type Screen = "s" | "m" | "l";
export const screens: Screen[] = ["s", "m", "l"];

// height ÷ width of each shape ("long" infographics show their top part)
const tall: Record<PieceFormat, number> = { reel: 16 / 9, square: 1, portrait: 5 / 4, tall: 4 / 3, wide: 9 / 16, landscape: 3 / 4, long: 16 / 9 };
export const shapeOf = (p: Piece) => `${1 / tall[p.format]}`;

const CAPTION = 76; // px under each picture (.work-tile-caption)
const GAP: Record<Screen, number> = { s: 12, m: 16, l: 20 };
const ROW = 20; // px between a caption and the next picture

// A length: a share of the grid's width plus some px.
type Len = readonly [share: number, px: number];
const add = (...ls: Len[]): Len => ls.reduce((a, b) => [a[0] + b[0], a[1] + b[1]] as const, [0, 0] as const);
const times = (l: Len, n: number): Len => [l[0] * n, l[1] * n];
const px = (n: number): Len => [0, n];
const full: Len = [1, 0];
const css = (l: Len) => `calc(${+(l[0] * 100).toFixed(4)}cqw + ${+l[1].toFixed(2)}px)`;
// a typical grid width per screen, to compare lengths and to tell the browser what size of image to fetch
const typical: Record<Screen, number> = { s: 350, m: 900, l: 1280 };
const about = (l: Len, on: Screen) => l[0] * typical[on] + l[1];

export type Spot = { width: string; at: string; size: number };
export type Arrangement = { spots: Map<string, Spot>; height: string };

function place(list: [p: Piece, x: Len, y: Len, w: Len][], height: string, on: Screen): Arrangement {
  return {
    height,
    spots: new Map(list.map(([p, x, y, w]) => [p.id, { width: css(w), at: `translate(${css(x)}, ${css(y)})`, size: Math.round(about(w, on)) }])),
  };
}
const outer = (p: Piece, w: Len) => add(times(w, tall[p.format]), px(CAPTION)); // a tile's whole height

// Columns: each piece drops into whichever is shortest so far, so they end nearly level and the first row still reads
// left to right.
export function columns(items: Piece[], cols: number, on: Screen): Arrangement {
  const w = times([1, -(cols - 1) * GAP[on]], 1 / cols);
  const ends = Array.from({ length: Math.min(cols, Math.max(items.length, 1)) }, (): Len => [0, 0]);
  const list = items.map((p): [Piece, Len, Len, Len] => {
    let c = 0;
    ends.forEach((end, k) => {
      if (about(end, on) < about(ends[c], on) - 1) c = k;
    });
    const y = ends[c];
    ends[c] = add(y, outer(p, w), px(ROW));
    return [p, add(times(w, c), px(c * GAP[on])), y, w];
  });
  return place(list, `max(${ends.map((e) => css(add(e, px(items.length ? -ROW : 0)))).join(", ")})`, on);
}

// A lead piece with two rows of `side` smaller ones beside it, sized so both ends line up. Every piece has the same shape.
export function leadBeside(items: Piece[], side: number, on: Screen): Arrangement {
  const [lead, ...rest] = items;
  const h = tall[lead.format];
  const gap = GAP[on];
  const extra = (CAPTION + ROW) / h; // how much wider the lead is than two small ones, for the caption and gap it spans
  const small = times([1, -side * gap - extra], 1 / (side + 2));
  const big = add(times(small, 2), px(extra));
  const list: [Piece, Len, Len, Len][] = [[lead, px(0), px(0), big]];
  rest.slice(0, side * 2).forEach((p, i) => {
    const c = i % side;
    list.push([p, add(big, px(gap), times(add(small, px(gap)), c)), i < side ? px(0) : add(outer(p, small), px(ROW)), small]);
  });
  return place(list, css(outer(lead, big)), on);
}

// The phone's version: the lead at full width with a pair under it.
export function leadAbove(items: Piece[], on: Screen): Arrangement {
  const [lead, a, b] = items;
  const y = add(outer(lead, full), px(ROW));
  const half = times([1, -GAP[on]], 0.5);
  return place(
    [
      [lead, px(0), px(0), full],
      [a, px(0), y, half],
      [b, add(half, px(GAP[on])), y, half],
    ],
    css(add(y, outer(a, half))),
    on,
  );
}

// Rows of mixed shapes, each row's pictures at one height and filling the width, like prints on a contact sheet.
export function rows(items: Piece[], perRow: number, on: Screen): Arrangement {
  const list: [Piece, Len, Len, Len][] = [];
  let y: Len = [0, 0];
  for (let i = 0; i < items.length; i += perRow) {
    const row = items.slice(i, i + perRow);
    const height = times([1, -(row.length - 1) * GAP[on]], 1 / row.reduce((sum, p) => sum + 1 / tall[p.format], 0));
    let x: Len = [0, 0];
    for (const p of row) {
      const w = times(height, 1 / tall[p.format]);
      list.push([p, x, y, w]);
      x = add(x, w, px(GAP[on]));
    }
    y = add(y, height, px(CAPTION + ROW));
  }
  return place(list, css(add(y, px(-ROW))), on);
}

// The same pieces, reordered so neighbours differ in shape: one of each shape in turn.
export function varied(items: Piece[]) {
  const byShape = new Map<PieceFormat, Piece[]>();
  items.forEach((p) => byShape.set(p.format, [...(byShape.get(p.format) ?? []), p]));
  const piles = [...byShape.values()];
  return items.map((_, i) => i).flatMap((i) => piles.flatMap((pile) => pile[i] ?? []));
}
