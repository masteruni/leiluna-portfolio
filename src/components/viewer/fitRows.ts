// Pieces of all shapes side by side, in rows that fill the width, with every picture in a row at the same height. This works
// out where one row ends and the next begins, so that they hold about as much each and nothing is left over at the end.
//   shapes  the width ÷ height of each piece, in order
//   ideal   how much goes into a row, counted in square pictures. The less, the larger they get
export const LARGE = 1.65; // two or three reels, or one film
export function rowsOf(shapes: number[], ideal: number) {
  const off = (row: number[]) => Math.log(load(row) / ideal) ** 2;
  // best[n]: the best way to lay out the first n, by where its last row begins
  const best = [{ off: 0, start: 0 }];
  for (let n = 1; n <= shapes.length; n++) {
    const ways = shapes.slice(0, n).map((_, start) => ({ off: best[start].off + off(shapes.slice(start, n)), start }));
    best.push(ways.reduce((a, b) => (b.off < a.off ? b : a)));
  }
  const rows: number[][] = [];
  for (let end = shapes.length; end > 0; end = best[end].start) rows.unshift(shapes.slice(best[end].start, end));
  return rows;
}

// The same, said for each piece: its share of its row's width, and how many gaps that row has.
export const fitRows = (shapes: number[], ideal: number) =>
  rowsOf(shapes, ideal).flatMap((row) => {
    // (one reel on its own isn't blown up to the full width)
    const full = row.length > 1 ? 1 : Math.min(1, load(row) / (ideal * 0.75));
    return row.map((s) => ({ share: (full * s) / sum(row), gaps: row.length - 1 }));
  });

// A list in the order that makes good rows: upright pieces beside each other, and each film on a row of its own. (A film
// between two reels would make all three small.) A row comes where its first piece stood, so little moves.
export function inRows<T>(list: T[], shapeOf: (item: T) => number, ideal: number) {
  const upright = list.filter((item) => shapeOf(item) <= 1);
  if (upright.length < 2 || upright.length === list.length) return list;
  let taken = 0;
  const rows = rowsOf(upright.map(shapeOf), ideal).map((row) => upright.slice(taken, (taken += row.length)));
  const films = list.filter((item) => shapeOf(item) > 1).map((item) => [item]);
  return [...rows, ...films].sort((a, b) => list.indexOf(a[0]) - list.indexOf(b[0])).flat();
}

const sum = (list: number[]) => list.reduce((all, n) => all + n, 0);
// A wide picture counts for less than its width says, or a row of films would come out half as tall as a row of reels.
// (A square is 1, a reel 0.65, a film 1.54.)
const load = (row: number[]) => sum(row.map((s) => s ** 0.75));
