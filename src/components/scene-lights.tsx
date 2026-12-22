"use client";

import { useEffect, useRef } from "react";
import { followScene, HOLDS, MOVES, portion } from "../utils/scroll-scene";

const MELT = .5; // matches the overlap between scenes in scenes.css

// Where a new scene opens out from: a point on something in the scene before it, as parts of its width and height.
type Opening = { from: string; x: number; y: number };
const EYE: Opening = { from: ".standards-project pre", x: .8125, y: .241 };
const LIGHT: Opening = { from: ".mindlab-room", x: .205, y: .455 };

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
    // The scene opens as a growing circle. The header sits above the stage, so it draws the same circle.
    const open = (stage: HTMLElement, { from, x, y }: Opening, color: string, progress: number) => {
      const start = site.querySelector(from)?.getBoundingClientRect();
      // It is also open when someone jumps so far down the page that the scene before has gone.
      if (progress === 1 || !start || (progress > 0 && start.bottom < 0)) {
        stage.style.setProperty("--opening", "none");
        header?.style.setProperty(`--${color}-circle`, "200vmax at 0 0");
        return true;
      }
      const { left, top, width, height } = stage.getBoundingClientRect();
      const at = [start.left + start.width * x - left, start.top + start.height * y - top];
      const reach = Math.hypot(Math.max(at[0], width - at[0]), Math.max(at[1], height - at[1]) + top);
      const radius = (progress ** 2.4 * reach * 1.02).toFixed(1);
      stage.style.setProperty("--opening", `circle(${radius}px at ${at[0].toFixed(1)}px ${at[1].toFixed(1)}px)`);
      header?.style.setProperty(`--${color}-circle`, `${radius}px at ${(at[0] + left).toFixed(1)}px ${(at[1] + top).toFixed(1)}px`);
      return false;
    };

    scenes.forEach((scene, index) => {
      const before = scenes[index - 1] ?? first;
      const stage = scene.firstElementChild as HTMLElement;
      const opening = index === 0 ? EYE : index === scenes.length - 1 ? LIGHT : undefined;
      followScene(stage, { from: 0, to: MELT, fastest: 3, signal: stop.signal, show: (progress) => {
        scene.toggleAttribute("data-away", progress < .5);
        if (opening) {
          const opened = open(stage, opening, index ? "blue" : "night", progress);
          if (index === 0) {
            if (opened !== night) site.style.setProperty("--night", opened ? "1" : "0"); // every element inherits it
            night = opened;
            site.toggleAttribute("data-turning", progress > 0 && !opened);
          }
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
