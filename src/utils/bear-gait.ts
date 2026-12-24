import { STRIDE } from "./bear-walk.ts";

// How the closing bear answers scrolling. Wheels and fingers come in jumps, but a heavy animal cannot: it gathers speed,
// has a fastest walk, and slows down before it stops. Distances are in letters.
export type Gait = { walked: number; goal: number; speed: number; pace: number }; // pace goes from 0 standing to 1 walking

export const FASTEST = STRIDE * 2.8; // letters a second
const BEHIND = STRIDE * 1.5; // how far it may fall behind a quick scroll before it gives up on catching up
const EAGER = 3; // letters a second for every letter it is behind
const HEAVY = EAGER * 4; // the quickest it can change speed without walking past its goal

export const standing = (): Gait => ({ walked: 0, goal: 0, speed: 0, pace: 0 });
const NEAR = .05; // too little to take a step for. It is kept, so slow scrolling still adds up
export const rests = ({ walked, goal, speed, pace }: Gait) => Math.abs(goal - walked) < NEAR && !speed && !pace;

const within = (value: number, most: number) => Math.min(most, Math.max(-most, value));

/** Asks it to walk on, or back. A change of direction drops what was left of the old one. */
export function ask(gait: Gait, letters: number) {
  const left = gait.goal - gait.walked;
  gait.goal = gait.walked + within(left * letters < 0 ? letters : left + letters, BEHIND);
}

/** Moves it along. Small steps of time keep the walk the same on slow and fast screens. */
export function advance(gait: Gait, seconds: number) {
  const steps = Math.ceil(seconds * 240);
  const each = seconds / steps;
  for (let i = 0; i < steps; i++) {
    const wanted = within((gait.goal - gait.walked) * EAGER, FASTEST);
    gait.speed += (wanted - gait.speed) * (1 - Math.exp(-HEAVY * each));
    gait.walked += gait.speed * each;
    gait.pace += (Math.min(1, Math.abs(gait.speed) / 2.5) - gait.pace) * (1 - Math.exp(-10 * each));
  }
  if (Math.abs(gait.goal - gait.walked) < NEAR && Math.abs(gait.speed) < .2) {
    gait.speed = 0;
    if (gait.pace < .01) gait.pace = 0;
  }
}
