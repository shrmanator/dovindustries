"use client";

import { useEffect, useRef } from "react";
import { followScene, HOLDS, MOVES, portion } from "../utils/scroll-scene";

// How long scenes share the window. Both match the overlaps in scenes.css.
const MELT = .5;
const CLOSE = 1.2;

// The bear's eye, as parts of the width and height of its drawing. The dark scenes open out of the eye
// of the first bear, and go back into the eye of the last one.
const EYE = { x: .8125, y: .241, size: .0125 };

// The glint the last film ends on, as parts of its picture.
const GLINT = { film: ".mindlab-room", x: .31, y: .5 };

function eyeOf(bear: Element | null, stage: DOMRect) {
  if (!bear) return;
  // The eye is what the closing bear is scaled around, so it stays where it is. The bear's own width does not.
  const { left, top, width, height, bottom } = bear.getBoundingClientRect();
  const x = left + width * EYE.x - stage.left;
  const y = top + height * EYE.y - stage.top;
  // Far enough to cover the whole window, header included.
  const reach = Math.hypot(Math.max(x, stage.width - x), Math.max(y, stage.height - y) + stage.top) * 1.02;
  return { x, y, reach, size: (bear as HTMLElement).offsetWidth * EYE.size, gone: bottom < 0 };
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

    // The last scene lies over the one before it with a round hole in it. The film behind has gone black,
    // so the hole reads as the pupil of an eye: it draws back at an even pace until the whole bear is there.
    const close = (stage: HTMLElement, room: HTMLElement, progress: number) => {
      const box = stage.getBoundingClientRect();
      const eye = eyeOf(stage.querySelector("pre"), box);
      const film = room.querySelector(GLINT.film)?.getBoundingClientRect(); // measured before anything changes
      const away = progress === 0 || !eye || !film;
      if (away) {
        stage.style.setProperty("--opening", progress === 0 ? "circle(0)" : "none");
        header?.style.removeProperty("--closing");
        room.style.removeProperty("--glint");
        return;
      }
      const back = progress * progress * (3 - 2 * progress);
      const radius = eye.reach * (eye.size / eye.reach) ** back;
      // Plain shapes: a soft gradient would make the graphics card stop for a tenth of a second at its first use.
      const [r, across] = [radius.toFixed(1), (radius * 2).toFixed(1)];
      stage.style.setProperty("--opening", `path(evenodd, "M0 -9H${Math.ceil(box.width)}V${Math.ceil(box.height) + 9}H0Z`
        + `M${(eye.x - radius).toFixed(1)} ${eye.y.toFixed(1)}a${r} ${r} 0 1 0 ${across} 0a${r} ${r} 0 1 0 -${across} 0Z")`);
      header?.style.setProperty("--closing", `radial-gradient(circle ${r}px at ${(eye.x + box.left).toFixed(1)}px ${(eye.y + box.top).toFixed(1)}px, #171614 100%, #133fba 0)`);
      stage.style.setProperty("--pull", ((radius / eye.size) ** .35).toFixed(3));
      stage.style.setProperty("--signed", portion(progress, .8, 1).toFixed(3));
      // The glint starts where the film left it, stays inside the shrinking eye and settles up and to the right.
      const x = film.left + film.width * GLINT.x - box.left - eye.x;
      const y = film.top + film.height * GLINT.y - box.top - eye.y;
      const drift = portion(progress, .1, 1); // it waits until the film has faded, so there is never a second glint
      const inside = Math.min(1, radius * (.95 - .45 * drift) / Math.hypot(x, y));
      const at = (from: number, to: number) => (from * inside * (1 - drift) + to * radius * drift).toFixed(1);
      const size = 1 + (eye.size / 30 - 1) * drift;
      room.style.setProperty("--glint", `translate(calc(${eye.x.toFixed(1)}px + ${at(x, .3)}px), calc(${eye.y.toFixed(1)}px + ${at(y, -.3)}px)) scale(${size.toFixed(3)})`);
    };

    scenes.forEach((scene, index) => {
      const before = scenes[index - 1] ?? first;
      const stage = scene.firstElementChild as HTMLElement;
      const last = index === scenes.length - 1;
      followScene(stage, { from: 0, to: last ? CLOSE : MELT, fastest: 3, signal: stop.signal, show: (progress) => {
        scene.toggleAttribute("data-away", progress < .5);
        if (last) {
          before.style.setProperty("--words-left", (1 - portion(progress, 0, .14)).toFixed(3));
          before.style.setProperty("--picture-left", (1 - portion(progress, 0, .1)).toFixed(3));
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
