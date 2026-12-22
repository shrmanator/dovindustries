"use client";

import { useEffect, useRef } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

const LAST = 63;

// One book leaves the shelf as the page scrolls, and turns to show its front cover.
export function SeferBook() {
  const cover = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cover.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    whenNear(canvas, "simplysefer-book", stop.signal, (paint) => {
      followScene(canvas, { from: .2, to: 1.35, signal: stop.signal, show: (progress) => paint(Math.round(progress * LAST)) });
    });
    return () => stop.abort();
  }, []);

  return <canvas ref={cover} width={1200} height={1200} aria-hidden="true" />;
}
