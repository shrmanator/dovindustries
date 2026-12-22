"use client";

import { useEffect, useRef } from "react";
import { followScene, HOLDS, MOVES, portion } from "../utils/scroll-scene";

const MELT = .5; // matches the overlap between scenes in scenes.css

// Melts each scene into the next, and lets the header take the color of the scene under it.
export function SceneLights() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const site = marker.current?.closest<HTMLElement>(".studio-site");
    if (!site || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    const [first, ...scenes] = Array.from(site.querySelectorAll<HTMLElement>(".scene"));
    scenes.forEach((scene, index) => {
      const before = scenes[index - 1] ?? first;
      const stage = scene.firstElementChild as HTMLElement;
      followScene(stage, { from: 0, to: MELT, fastest: 3, signal: stop.signal, show: (progress) => {
        const melted = progress * progress * (3 - 2 * progress);
        scene.style.setProperty("--melt", melted.toFixed(3));
        // The old words are gone before the new ones come, so they never lie on top of each other.
        before.style.setProperty("--words-left", (1 - (index ? portion(progress, 0, .42) : portion(progress, .15, .65))).toFixed(3));
        scene.style.setProperty("--words", portion(progress, .55, 1).toFixed(3));
        scene.toggleAttribute("data-away", progress < .5);
        if (index === 0) site.style.setProperty("--night", melted.toFixed(3));
        if (index === scenes.length - 1) site.style.setProperty("--blue-hour", melted.toFixed(3));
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
