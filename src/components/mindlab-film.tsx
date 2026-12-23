"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { nextFrame } from "../utils/film-clock";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

// The same moment twice. You back into a stack of cans and a cat gets the blame. One guard follows its script.
// The other walks away, and then feels that something is off. The story is invented: it shows where
// MindLab is headed, not a recorded run. Numbers are frames of the film.
const FILM = { hold: 265, last: 277, perSecond: 15 };
const UPRIGHT = "(max-aspect-ratio: 1/1) and (max-width: 860px)"; // matches studio-features.css

const alt = "Two identical rooms seen from above, named Scripted and MindLab. In both, someone has backed into a stack of cans by mistake and hidden. A guard comes to look and a cat walks out. The scripted guard thinks: Cat. All clear. It has no heartbeat. The MindLab guard calms down and walks away, then its heart starts to race. It thinks: That was too loud for a cat. It turns back toward the hiding place.";

export function MindlabFilm() {
  const film = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = film.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const upright = matchMedia(UPRIGHT);
    let stop = new AbortController();

    const start = () => {
      const { signal } = stop;
      whenNear(canvas, upright.matches ? "mindlab-cat-upright" : "mindlab-cat", signal, (paint) => {
        let [frame, reached, request, before] = [0, 0, 0, 0];
        let playing = false;
        const step = (now: number) => {
          request = 0;
          frame = nextFrame(frame, reached, Math.min(.1, (now - before) / 1000), FILM);
          before = now;
          paint(Math.round(frame));
          if (playing && frame < FILM.hold) request = requestAnimationFrame(step);
        };
        // The film plays by itself while its scene holds still. Scrolling can move it along, and ends it.
        followScene(canvas, { from: .4, to: 3.8, fastest: .4, signal, show: (progress) => {
          playing = progress > 0 && progress < 1;
          reached = progress * FILM.last;
          if (progress === 0) frame = 0;
          if (request) return;
          before = performance.now();
          request = requestAnimationFrame(step);
        } });
        signal.addEventListener("abort", () => cancelAnimationFrame(request));
      });
    };
    const turn = () => { stop.abort(); stop = new AbortController(); start(); };
    start();
    upright.addEventListener("change", turn);
    return () => { upright.removeEventListener("change", turn); stop.abort(); };
  }, []);

  const wide = getImageProps({ src: "/images/mindlab-cat.webp", alt, width: 1600, height: 900, sizes: "(max-aspect-ratio: 1/1) 100vw, 74vw" }).props;
  const tall = getImageProps({ src: "/images/mindlab-cat-upright.webp", alt, width: 900, height: 1600, sizes: "100vw" }).props;

  return <div className="scene-picture mindlab-room">
    <picture>
      <source media={UPRIGHT} srcSet={tall.srcSet} sizes={tall.sizes} />
      <img {...wide} alt={alt} />
    </picture>
    <canvas ref={film} width={1600} height={900} aria-hidden="true" />
  </div>;
}
