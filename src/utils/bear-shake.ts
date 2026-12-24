// A bear shaking itself dry: the head starts, the body follows, the feet stay where they are. Then its coat puffs up.
export const SHAKE = 1500; // milliseconds
export const PUFF = 750;
const LAG = 13; // each row starts a little after the one above it
const TURNS = 5.2; // a second

/** How far a row of the drawing leans, from -1 to 1. */
export function lean(row: number, rows: number, elapsed: number) {
  const time = elapsed - row * LAG;
  const length = SHAKE - rows * LAG;
  if (time <= 0 || time >= length) return 0;
  const through = time / length;
  const strength = Math.min(1, through / .14) * (1 - through) ** .8;
  const planted = Math.min(1, (rows - 1 - row) / 8);
  return Math.sin(time / 1000 * TURNS * Math.PI * 2) * strength * planted;
}

/** How much wider than itself the bear is while its coat puffs up and settles. */
export function puff(elapsed: number) {
  const through = (elapsed - SHAKE) / PUFF;
  if (through <= 0 || through >= 1) return 1;
  return 1 + .16 * Math.sin(through * Math.PI * 2.5) * (1 - through) ** 1.8;
}

export type Drop = { row: number; side: -1 | 1; at: number; out: number; up: number; turn: number; life: number; size: number };

/** Letters thrown off its coat, most of them while it shakes hardest. */
export function drops(count: number, rows: number, random = Math.random): Drop[] {
  return Array.from({ length: count }, (_, i) => ({
    row: Math.floor(random() ** 1.3 * (rows - 8)),
    side: i % 2 ? 1 : -1,
    at: 130 + random() ** 1.4 * 780,
    out: 5 + random() ** 1.5 * 26,
    up: 2 + random() * 10,
    turn: (random() - .5) * 540,
    life: 620 + random() * 520,
    size: .8 + random() ** 3 * 1.3,
  }));
}

/** Where a drop is, in letter widths across and rows down, after part of its life. */
export function fall({ side, out, up }: Drop, through: number) {
  return { x: side * out * (1 - (1 - through) ** 1.6), y: -up * through * 2.2 + 22 * through * through };
}
