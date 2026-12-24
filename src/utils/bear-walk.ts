import { rows } from "./bear-art.ts";

// The closing bear in pieces, so that it can walk. Distances are in letters across and rows down.
export const KNEES = 23; // the first row where the legs are apart
// Everything above the shoulders is head, so the only seam is across the neck, where it turns.
const neck = (row: number) => row < 7 ? -1 : row > 13 ? Infinity : 35 + (row - 7) * 1.8;
export const NECK = { column: 40, row: 11.5 };

/** Which piece each letter of the bear belongs to: 0 to 3 for the legs from back to front, 4 the head, 5 the body. */
const piece = rows.map((line, row) => {
  const runs = Array.from(line.matchAll(/#+/g), (run) => ({ from: run.index, to: run.index + run[0].length }));
  const legs = runs.length === 3 ? [0, 2, 3] : [0, 1, 2, 3]; // one leg hides behind another at the top
  return Array.from(line, (_, column) => {
    if (row < KNEES) return column > neck(row) ? 4 : 5;
    return legs[Math.max(0, runs.findLastIndex(({ from }) => column >= from))];
  });
});

/** Where each piece lies in each row, as whole stretches: cutting those out is much quicker than letter by letter. */
const stretches = Array.from({ length: 6 }, (_, wanted) => piece.map((row) => {
  const starts = row.flatMap((one, column) => one === wanted && row[column - 1] !== wanted ? column : []);
  return starts.map((from) => {
    const end = row.findIndex((one, column) => column > from && one !== wanted);
    return { from, to: end < 0 ? row.length : end };
  });
}));

/** The six pieces of the drawing. Blank letters keep each one in its place. */
export function pieces(text: string) {
  const lines = text.split("\n");
  return stretches.map((places) => lines.map((line, row) => places[row]
    .reduce((cut, { from, to }) => cut.padEnd(from) + line.slice(from, to), "").padEnd(line.length).slice(0, line.length)).join("\n"));
}

export const STRIDE = 12; // letters covered by one round of all four legs
const DOWN = .64; // the part of a round that a foot is on the ground
const PHASES = [0, .5, .25, .75];

/** How far forward a foot is, and how far off the ground, after walking some letters. `pace` is 0 when it stands. */
export function foot(leg: number, walked: number, pace: number) {
  const round = (((walked / STRIDE + PHASES[leg]) % 1) + 1) % 1;
  const reach = STRIDE * DOWN / 2;
  if (round < DOWN) return { forward: (reach - round * STRIDE) * pace, lift: 0 };
  const through = (round - DOWN) / (1 - DOWN);
  const eased = through * through * (3 - 2 * through);
  return { forward: (eased * 2 - 1) * reach * pace, lift: Math.sin(through * Math.PI) * pace };
}

/** The body dips each time weight lands on a front foot, in rows. The head rides on it and nods a little later, in degrees. */
export function bob(walked: number, pace: number) {
  const at = walked / STRIDE * Math.PI * 4;
  return { body: Math.sin(at) * .24 * pace, nod: Math.sin(at - .9) * 1.1 * pace };
}
