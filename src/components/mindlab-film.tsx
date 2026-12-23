"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

// The same moment twice. You back into a stack of cans and a cat gets the blame. One guard follows its script.
// The other walks away, and then feels that something is off. The story is invented: it shows where
// MindLab is headed, not a recorded run.
const LAST = 300;
const UPRIGHT = "(max-aspect-ratio: 1/1) and (max-width: 860px)"; // matches studio-features.css

const alt = "Two identical rooms seen from above, named Scripted and MindLab. In both, someone has backed into a tall stack of cans by mistake, sent them flying, and hidden. A guard comes to look and a cat walks out. The scripted guard thinks: Cat. All clear. It has no heartbeat. The MindLab guard calms down and walks away, then its heart starts to race. It thinks: That was too loud for a cat. It turns back toward the hiding place.";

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
        // It moves only when the page does, and catches up at once after a quick scroll.
        followScene(canvas, { from: .4, to: 4.1, fastest: 1.5, signal, show: (progress) => paint(Math.round(progress * LAST)) });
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
