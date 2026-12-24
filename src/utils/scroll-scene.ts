// A scene is a section whose first child, its stage, holds still while the section scrolls by.
// Distances are in stage heights, counted from the moment the stage takes hold.

export const MOVES = "(prefers-reduced-motion: no-preference)";
export const HOLDS = `${MOVES} and (min-height: 220px)`; // matches scenes.css

export function portion(value: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (value - from) / (to - from)));
}

/** One frame of easing toward a target, never faster than `fastest` a second. */
export function approach(shown: number, target: number, seconds: number, fastest: number) {
  const change = (target - shown) * (1 - Math.exp(-9 * seconds));
  const next = shown + Math.sign(change) * Math.min(Math.abs(change), seconds * fastest);
  return Math.abs(target - next) < .002 ? target : next;
}

function sceneProgress(section: HTMLElement, from: number, to: number) {
  const stage = section.firstElementChild as HTMLElement;
  const { top } = section.getBoundingClientRect();
  if (section.offsetHeight > stage.offsetHeight + 1) {
    return portion((parseFloat(getComputedStyle(stage).top) - top) / stage.offsetHeight, from, to);
  }
  // Small windows, where nothing is held. The last scene may never reach the top, so the end of the page counts too.
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return 1;
  return portion(innerHeight * .85 - top, 0, innerHeight * .8);
}

type Scene = { from: number; to: number; fastest?: number; signal: AbortSignal; show: (progress: number) => void };
type Follower = { target: () => number; fastest: number; show: (progress: number) => void; shown: number };

const followers = new Set<Follower>();
let request = 0;
let last = 0;
let resized = false;
let moving = false;
const after = new Set<(now: number, seconds: number) => void>();

function step(now: number) {
  request = 0;
  const seconds = Math.min(.05, Math.max(0, now - last) / 1000);
  last = now;
  // Measure every scene before changing any, so the browser lays the page out once a frame.
  const moves = Array.from(followers, (follower) => ({ follower, target: follower.target() }));
  moving = true;
  for (const { follower, target } of moves) {
    const next = approach(follower.shown, target, seconds, follower.fastest);
    if (next !== follower.shown || resized) follower.show(next);
    follower.shown = next;
    if (next !== target) request ||= requestAnimationFrame(step);
  }
  moving = false;
  resized = false;
  const due = Array.from(after);
  after.clear();
  for (const run of due) run(now, seconds);
}

function follow() {
  if (request) return;
  // After a rest, the first frame is an ordinary one. Counting the rest would make everything jump.
  if (performance.now() - last > 60) last = performance.now() - 16;
  request = requestAnimationFrame(step);
}

/** Calls `run` once, after the scenes have moved in this frame, or in the next one if they already have. */
export function afterScenes(run: (now: number, seconds: number) => void) {
  after.add(run);
  if (!moving) follow();
}

/** Calls `show` with 0 to 1 as the section around `element` scrolls between two distances. */
export function followScene(element: HTMLElement, { from, to, fastest = 1, signal, show }: Scene) {
  const section = element.closest<HTMLElement>(".scene");
  if (!section) return;
  const target = () => sceneProgress(section, from, to);
  const follower = { target, fastest, show, shown: target() };
  followers.add(follower);
  addEventListener("scroll", follow, { passive: true, signal });
  addEventListener("resize", () => { resized = true; follow(); }, { signal });
  signal.addEventListener("abort", () => followers.delete(follower));
  show(follower.shown);
}
