// A bear shaking itself dry. It moves as one body, fast, with its feet planted and its head ahead of the rest.
export const SHAKE = 1350; // milliseconds
const SWING = 68; // from one side to the other

/** How hard it is shaking, from 0 to 1. */
export function strength(elapsed: number) {
  const through = elapsed / SHAKE;
  if (through <= 0 || through >= 1) return 0;
  return Math.min(1, through / .08) * Math.min(1, (1 - through) / .5) ** 1.3;
}

/** Which way it is thrown, from -1 to 1. It snaps from side to side instead of swaying. */
export function swing(elapsed: number) {
  const wave = Math.sin(elapsed / SWING * Math.PI);
  return Math.sign(wave) * Math.abs(wave) ** .7 * strength(elapsed);
}

/** Splits the drawing at the neck, so the head can move on its shoulders. Blank letters keep everything in place. */
export function headAndBody(lines: string[]) {
  const neck = (row: number) => row > 13 ? Infinity : 31 + row * 1.25;
  const keep = (head: boolean) => lines.map((line, row) =>
    Array.from(line, (letter, column) => (column > neck(row)) === head ? letter : " ").join("")).join("\n");
  return { head: keep(true), body: keep(false) };
}

export type Drop = { row: number; side: -1 | 1; at: number; out: number; up: number; turn: number; life: number; size: number };

/** Letters thrown off its coat. They leave in bursts, each to the side it was just thrown to. */
export function drops(count: number, rows: number, random = Math.random): Drop[] {
  return Array.from({ length: count }, () => {
    const turn = 1 + Math.floor(random() ** 1.5 * 13);
    return {
      row: Math.floor(random() ** 1.3 * (rows - 8)),
      side: turn % 2 ? -1 : 1,
      at: (turn + .5) * SWING,
      out: 6 + random() ** 1.5 * 28,
      up: 1 + random() * 9,
      turn: (random() - .5) * 540,
      life: 560 + random() * 480,
      size: .8 + random() ** 3 * 1.3,
    };
  });
}

/** Where a drop is, in letter widths across and rows down, after part of its life. */
export function fall({ side, out, up }: Drop, through: number) {
  return { x: side * out * (1 - (1 - through) ** 1.8), y: -up * through * 2.2 + 22 * through * through };
}
