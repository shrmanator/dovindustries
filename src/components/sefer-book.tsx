"use client";

import { useEffect, useRef } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

const LAST = 59; // the slow start, up to moment 20, keeps every second frame

// One book leaves the shelf as the page scrolls. Only the part of the picture that changes is painted.
export function SeferBook() {
  const cover = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cover.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    whenNear(canvas, "simplysefer-book", stop.signal, (paint) => {
      followScene(canvas, { from: .2, to: 1.2, signal: stop.signal, show: (progress) => {
        const moment = progress * LAST;
        paint(moment < 20.5 ? Math.round(moment / 2) : Math.round(moment) - 10);
      } });
    });
    return () => stop.abort();
  }, []);

  return <canvas ref={cover} width={744} height={1200} aria-hidden="true" />;
}
