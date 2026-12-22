"use client";

import { useEffect, useRef } from "react";

const SIZE = 1000;
const OPENING = .2; // drawn without scrolling: the trapeze and the man's legs
const ARRIVED = .68; // drawn by scrolling; the falling woman then draws herself while you watch
const INK = 0x141618; // the drawing's own black, blue first

// Covers the finished drawing in its own black and lifts the cover as the page scrolls.
// CSS keeps the cover solid until data-ready is set, so the finished drawing never flashes first.
// The order map holds when each point appears: 0 first, 255 last. The order is chosen for the page.
export function DrawingReveal() {
  const cover = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cover.current;
    const context = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const uncover = () => { canvas.dataset.ready = ""; };
    if (!context) return uncover();

    let order: Uint8Array | undefined;
    let sheet: ImageData;
    let pixels: Uint32Array;
    let frame = 0;
    let last = 0;
    let shown = 0;

    const paint = () => {
      if (!order) return;
      const tones = Uint32Array.from({ length: 256 }, (_, when) => {
        const lifted = Math.min(1, Math.max(0, (shown * 1.03 - when / 255) / .02));
        return ((Math.round(255 * (1 - lifted)) << 24) | INK) >>> 0;
      });
      for (let i = 0; i < order.length; i++) pixels[i] = tones[order[i]];
      context.putImageData(sheet, 0, 0);
    };

    const step = (now: number) => {
      frame = 0;
      const { top, bottom, height } = canvas.getBoundingClientRect();
      const before = shown;
      let target = 0;
      if (bottom <= 0) shown = target = 1;
      else if (top >= innerHeight) shown = 0;
      else {
        // On tall screens the drawing already shows below the bear, so it starts from where it rests.
        const start = Math.min(innerHeight * .85, top + scrollY);
        const end = Math.min(start - 1, Math.max(innerHeight * .55 - height / 2, 90));
        const scrolled = Math.min(1, Math.max(0, (start - top) / (start - end)));
        target = scrolled === 1 ? 1 : OPENING + (ARRIVED - OPENING) * scrolled;
        const elapsed = Math.min(.05, (now - last) / 1000);
        const change = (target - shown) * (1 - Math.exp(-9 * elapsed));
        shown += Math.sign(change) * Math.min(Math.abs(change), elapsed * (target === 1 && shown >= ARRIVED - .01 ? .2 : .9));
        if (Math.abs(target - shown) < .002) shown = target;
      }
      last = now;
      if (shown !== before) paint();
      if (shown !== target) frame = requestAnimationFrame(step);
    };
    const follow = () => { frame ||= requestAnimationFrame(step); };

    const map = new Image();
    map.onload = () => {
      context.drawImage(map, 0, 0, SIZE, SIZE);
      const { data } = context.getImageData(0, 0, SIZE, SIZE);
      order = Uint8Array.from({ length: SIZE * SIZE }, (_, i) => data[i * 4]);
      sheet = context.createImageData(SIZE, SIZE);
      pixels = new Uint32Array(sheet.data.buffer);
      paint();
      uncover();
      addEventListener("scroll", follow, { passive: true });
      addEventListener("resize", follow);
      follow();
    };
    map.onerror = uncover;
    map.src = "/images/vibe-draw-order.webp";

    return () => {
      map.onload = map.onerror = null;
      cancelAnimationFrame(frame);
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  }, []);

  return <canvas ref={cover} width={SIZE} height={SIZE} aria-hidden="true" />;
}
