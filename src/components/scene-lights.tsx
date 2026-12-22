"use client";

import { useEffect, useRef } from "react";
import { followScene, HOLDS, MOVES, portion } from "../utils/scroll-scene";

// How long scenes share the window. Both match the overlaps in scenes.css.
const MELT = .5;
const CLOSE = .8;

// The bear's eye, as parts of the width and height of its drawing. The dark scenes open out of the eye
// of the first bear, and go back into the eye of the last one.
const EYE = { x: .8125, y: .241, size: .0125 };

// What the page closes on: between the doorway and the one hiding, as parts of the film.
const STORY = { film: ".mindlab-room", x: .36, y: .42 };

/** Where the story is on its stage. Offsets are used because they do not change while the stage is moved. */
function storyOn(stage: HTMLElement) {
  let node = stage.querySelector<HTMLElement>(STORY.film);
  let x = (node?.offsetWidth ?? 0) * STORY.x;
  let y = (node?.offsetHeight ?? 0) * STORY.y;
  for (; node && node !== stage; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

function eyeOf(bear: Element | null, stage: DOMRect) {
  if (!bear) return;
  const { left, top, width, height, bottom } = bear.getBoundingClientRect();
  const x = left + width * EYE.x - stage.left;
  const y = top + height * EYE.y - stage.top;
  // Far enough to cover the whole window, header included.
  const reach = Math.hypot(Math.max(x, stage.width - x), Math.max(y, stage.height - y) + stage.top) * 1.02;
  return { x, y, reach, size: width * EYE.size, gone: bottom < 0 };
}

/** Moves each scene into the next, and lets the header take the color of the scene under it. */
export function SceneLights() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const site = marker.current?.closest<HTMLElement>(".studio-site");
    if (!site || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    const header = site.querySelector<HTMLElement>(".site-header");
    const [first, ...scenes] = Array.from(site.querySelectorAll<HTMLElement>(".scene"));

    let night = false;
    // The header sits above the stage, so it draws the same circles as the stage under it.
    const open = (stage: HTMLElement, progress: number) => {
      const box = stage.getBoundingClientRect();
      const eye = eyeOf(first.querySelector("pre"), box);
      // It is also open when someone jumps so far down the page that the scene before has gone.
      const opened = progress === 1 || !eye || (progress > 0 && eye.gone);
      const radius = opened ? 0 : (progress ** 2.4 * eye.reach).toFixed(1);
      stage.style.setProperty("--opening", opened ? "none" : `circle(${radius}px at ${eye.x.toFixed(1)}px ${eye.y.toFixed(1)}px)`);
      header?.style.setProperty("--night-circle", opened ? "200vmax at 0 0"
        : `${radius}px at ${(eye.x + box.left).toFixed(1)}px ${(eye.y + box.top).toFixed(1)}px`);
      return opened;
    };

    // The last scene lies over the one before it with a round hole in it. As the hole shrinks to the bear's eye,
    // the room behind it slides over until the story is in the middle, then shrinks along.
    const close = (stage: HTMLElement, room: HTMLElement, progress: number) => {
      const box = stage.getBoundingClientRect();
      const eye = eyeOf(stage.querySelector("pre"), box);
      const story = storyOn(room); // measured before anything changes, so the page is laid out once
      const away = progress === 0 || !eye;
      stage.style.setProperty("--opening", progress === 0 ? "circle(0)" : "none");
      if (away) {
        header?.style.removeProperty("--closing");
        room.style.removeProperty("--shrink");
        return;
      }
      const radius = (1 - progress) ** 2.4 * eye.reach + eye.size;
      const hole = (x: number, y: number, inside: string, outside: string) =>
        `radial-gradient(circle ${radius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${inside} calc(100% - 1px), ${outside})`;
      stage.style.setProperty("--closing", hole(eye.x, eye.y, "transparent", "#000"));
      header?.style.setProperty("--closing", hole(eye.x + box.left, eye.y + box.top, "#171614", "#133fba"));
      const slid = portion(eye.x - radius, 0, Math.max(1, eye.x - story.x));
      const scale = Math.min(1, radius / Math.min(story.x, box.width - story.x));
      room.style.setProperty("--shrink-to", `${story.x.toFixed(1)}px ${story.y.toFixed(1)}px`);
      room.style.setProperty("--shrink", `translate(${((eye.x - story.x) * slid).toFixed(1)}px, ${((eye.y - story.y) * (1 - scale)).toFixed(1)}px) scale(${scale.toFixed(4)})`);
    };

    scenes.forEach((scene, index) => {
      const before = scenes[index - 1] ?? first;
      const stage = scene.firstElementChild as HTMLElement;
      const last = index === scenes.length - 1;
      followScene(stage, { from: 0, to: last ? CLOSE : MELT, fastest: 3, signal: stop.signal, show: (progress) => {
        scene.toggleAttribute("data-away", progress < .5);
        if (last) {
          before.style.setProperty("--words-left", (1 - portion(progress, 0, .14)).toFixed(3));
          return close(stage, before.firstElementChild as HTMLElement, progress);
        }
        if (index === 0) {
          const opened = open(stage, progress);
          if (opened !== night) site.style.setProperty("--night", opened ? "1" : "0"); // every element inherits it
          night = opened;
          site.toggleAttribute("data-turning", progress > 0 && !opened);
          return;
        }
        // The old scene is almost gone before the new one comes, so they never lie on top of each other.
        const arrived = portion(progress, .4, 1);
        scene.style.setProperty("--melt", (arrived * arrived * (3 - 2 * arrived)).toFixed(3));
        before.style.setProperty("--picture-left", (1 - portion(progress, .05, .6)).toFixed(3));
        before.style.setProperty("--words-left", (1 - portion(progress, 0, .42)).toFixed(3));
        scene.style.setProperty("--words", portion(progress, .55, 1).toFixed(3));
      } });
    });
    site.dataset.held = "";
    // Moving by keyboard brings the scene that holds the focused link into view.
    site.addEventListener("focusin", ({ target }) => {
      const scene = (target as HTMLElement).closest<HTMLElement>(".scene");
      if (!scene || !matchMedia(HOLDS).matches || !(target as HTMLElement).matches(":focus-visible")) return;
      const next = scenes[scenes.indexOf(scene) + 1];
      if (scene.hasAttribute("data-away") || (next && !next.hasAttribute("data-away"))) scene.scrollIntoView();
    }, { signal: stop.signal });
    return () => stop.abort();
  }, []);

  return <span ref={marker} hidden />;
}
