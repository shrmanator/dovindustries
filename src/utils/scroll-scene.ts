// A scene is a section whose first child, its stage, holds still while the section scrolls by.
// Distances are in stage heights, counted from the moment the stage takes hold.

export const MOVES = "(prefers-reduced-motion: no-preference)";
export const HOLDS = `${MOVES} and (min-height: 440px)`; // matches scenes.css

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

/** Calls `show` with 0 to 1 as the section around `element` scrolls between two distances. */
export function followScene(element: HTMLElement, { from, to, fastest = 1, signal, show }: Scene) {
  const section = element.closest<HTMLElement>(".scene");
  if (!section) return;
  let shown = sceneProgress(section, from, to);
  let request = 0;
  let last = 0;
  const step = (now: number) => {
    request = 0;
    const target = sceneProgress(section, from, to);
    shown = approach(shown, target, Math.min(.05, (now - last) / 1000), fastest);
    last = now;
    show(shown);
    if (shown !== target) request = requestAnimationFrame(step);
  };
  const follow = () => { request ||= requestAnimationFrame(step); };
  addEventListener("scroll", follow, { passive: true, signal });
  addEventListener("resize", follow, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(request));
  show(shown);
}
