import { columns, rows } from "./bear-art.ts";

// Snow on the bear and on the ground. Distances are in letters across and rows down, like the bear.
export const PER = 4; // measurements in each letter
const COUNT = columns * PER;

const tops = Array.from({ length: columns }, (_, column) => rows.findIndex((line) => line[column] === "#"));
const smooth = (values: number[], reach: number) => values.map((_, i) => {
  const near = values.slice(Math.max(0, i - reach), i + reach + 1);
  return near.reduce((sum, value) => sum + value, 0) / near.length;
});
const wobble = (x: number) => Math.sin(x * .9) * .5 + Math.sin(x * 2.3 + 1) * .3 + Math.sin(x * 5.1 + 2) * .2;

/** The top of the bear, from its tail to its nose. Letters it does not reach are left out. */
export const back = (() => {
  const known = tops.map((top, column) => top < 0 ? tops[column < 32 ? 1 : columns - 2] : top);
  const edge = smooth(Array.from({ length: COUNT }, (_, i) => {
    const at = Math.min(columns - 1, Math.max(0, i / PER - .5));
    const [low, high] = [Math.floor(at), Math.min(columns - 1, Math.floor(at) + 1)];
    return known[low] + (known[high] - known[low]) * (at - low);
  }), 7);
  const slope = smooth(edge.map((y, i) => Math.abs((edge[Math.min(COUNT - 1, i + 3)] - edge[Math.max(0, i - 3)]) / 6 * PER)), 5);
  const ends = (i: number) => Math.min(1, Math.max(0, (i - 6) / 12), Math.max(0, (COUNT - 3 - i) / 10));
  // Steep places hold little snow.
  const deep = smooth(slope.map((steep, i) => Math.max(0, 1.25 - steep * 1.15) * ends(i)), 6)
    .map((depth, i) => Math.min(1, depth) * (.86 + .14 * wobble(i / PER)));
  return edge.map((y, i) => ({ y, deep: Math.max(0, deep[i]) }));
})();

export const DEEPEST = 3; // rows

/** Takes snow away around a place on its back. Gives back how much came off, in letters times rows. */
export function brush(left: Float32Array, column: number, reach: number, force: number) {
  let off = 0;
  const from = Math.max(0, Math.floor((column - reach) * PER));
  const to = Math.min(COUNT - 1, Math.ceil((column + reach) * PER));
  for (let i = from; i <= to; i++) {
    const near = 1 - ((i / PER - column) / reach) ** 2;
    const less = Math.min(left[i], Math.max(0, near) * force);
    left[i] -= less;
    off += less * back[i].deep * DEEPEST / PER;
  }
  return off;
}

/** The part of the snow that is still on its back, from 0 to 1. */
export function remaining(left: Float32Array) {
  let [on, all] = [0, 0];
  back.forEach(({ deep }, i) => { on += left[i] * deep; all += deep; });
  return on / all;
}
export const bare = () => new Float32Array(COUNT);

const FULL = 100; // how much snow has to come down until its back can hold no more
/** Falling snow settles on its back, up to as much as each part can hold. */
export function pile(left: Float32Array, down: number) {
  for (let i = 0; i < left.length; i++) left[i] = Math.min(1, left[i] + down / FULL);
}

/** The height of untouched snow, in rows above the bear's feet, at a place in the world. */
export function drift(x: number) {
  return 3.3 + Math.sin(x * .061) * .55 + Math.sin(x * .17 + 2) * .28 + Math.sin(x * .43) * .08;
}

const CHEST = 51; // the letter where it breaks the snow

/** The snow in front of the bear's legs. It leaves a path behind it, with a hollow for every step. */
export function path(column: number, walked: number) {
  const x = column + walked;
  if (x < -1.5) return drift(x) * Math.min(1, (-1.5 - x) / 5 + .45);
  const steps = .62 * Math.max(0, Math.sin(x / 9 * Math.PI * 2 + Math.sin(x * .37) * .5)) ** 2 * Math.min(1, Math.max(.15, (8 - column) / 10));
  const low = 1.3 + Math.sin(x * .31) * .14 - steps;
  if (column < CHEST) return low;
  const through = Math.min(1, (column - CHEST) / 5);
  const pushed = Math.exp(-(((column - CHEST - 4.5) / 2.6) ** 2)) * .75; // always there, so it does not grow as the bear sets off
  return low + (drift(x) - low) * through * through * (3 - 2 * through) + pushed;
}
