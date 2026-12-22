"use client";

import { useEffect, useRef } from "react";
import { followScene, MOVES } from "../utils/scroll-scene";

const SIZE = 1000;
const INK = 0x141618; // the drawing's own black, blue first

// Covers the finished drawing in its own black and lifts the cover as the page scrolls.
// CSS keeps the cover solid until data-ready is set, so the finished drawing never flashes first.
// The order map holds when each point appears: 0 first, 255 last. The order is chosen for the page.
export function DrawingReveal() {
  const cover = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cover.current;
    if (!canvas) return;
    const uncover = () => { canvas.dataset.ready = ""; };
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context || !matchMedia(MOVES).matches) return uncover();

    const stop = new AbortController();
    const map = new Image();
    map.onerror = uncover;
    map.onload = () => {
      context.drawImage(map, 0, 0, SIZE, SIZE);
      const { data } = context.getImageData(0, 0, SIZE, SIZE);
      const order = Uint8Array.from({ length: SIZE * SIZE }, (_, i) => data[i * 4]);
      const sheet = context.createImageData(SIZE, SIZE);
      const pixels = new Uint32Array(sheet.data.buffer);
      let painted = -1;
      followScene(canvas, { from: .02, to: 1.05, fastest: .9, signal: stop.signal, show: (progress) => {
        if (progress === painted) return;
        painted = progress;
        const tones = Uint32Array.from({ length: 256 }, (_, when) => {
          const lifted = Math.min(1, Math.max(0, (progress * 1.03 - when / 255) / .02));
          return ((Math.round(255 * (1 - lifted)) << 24) | INK) >>> 0;
        });
        for (let i = 0; i < order.length; i++) pixels[i] = tones[order[i]];
        context.putImageData(sheet, 0, 0);
      } });
      uncover();
    };
    map.src = "/images/vibe-draw-order.webp";
    return () => {
      map.onload = map.onerror = null;
      stop.abort();
    };
  }, []);

  return <canvas ref={cover} width={SIZE} height={SIZE} aria-hidden="true" />;
}
