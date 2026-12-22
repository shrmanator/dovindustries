"use client";

import { useEffect, useRef } from "react";

const WIDTH = 744;
const HEIGHT = 1200;
const LAST = 59; // the slow start, up to moment 20, keeps every second frame

// One book leaves the shelf as the page scrolls. The file holds the part of the picture that changes:
// a count, the size of each frame, then the frames themselves as AVIF, one after another.
export function SeferBook() {
  const cover = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cover.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stop = new AbortController();
    let frames: Blob[] = [];
    let request = 0;
    let last = 0;
    let shown = 0;
    let drawn = -1;
    let busy = false;

    const draw = async () => {
      const moment = shown * LAST;
      const wanted = moment < 20.5 ? Math.round(moment / 2) : Math.round(moment) - 10;
      if (!frames.length || busy || wanted === drawn) return;
      busy = true;
      const picture = await createImageBitmap(frames[wanted]).catch(() => null);
      busy = false;
      drawn = wanted;
      if (!picture || stop.signal.aborted) return;
      context.drawImage(picture, 0, 0, WIDTH, HEIGHT);
      picture.close();
      void draw();
    };

    const step = (now: number) => {
      request = 0;
      const { top, height } = canvas.getBoundingClientRect();
      // Out in front when the shelf arrives, gone before it fades out.
      const start = innerHeight * .8;
      const end = Math.max(innerHeight / 2 - height / 2, 84) - height * .42;
      const target = Math.min(1, Math.max(0, (start - top) / (start - end)));
      const elapsed = Math.min(.05, (now - last) / 1000);
      const change = (target - shown) * (1 - Math.exp(-9 * elapsed));
      shown += Math.sign(change) * Math.min(Math.abs(change), elapsed * .8);
      if (Math.abs(target - shown) < .002 || top > innerHeight || top < -height) shown = target;
      last = now;
      void draw();
      if (shown !== target) request = requestAnimationFrame(step);
    };
    const follow = () => { request ||= requestAnimationFrame(step); };

    const load = async () => {
      const response = await fetch(`/images/simplysefer-book${innerWidth > 860 ? "" : "-small"}.bin`, { signal: stop.signal });
      if (!response.ok) return;
      const file = await response.arrayBuffer();
      const [count] = new Uint32Array(file, 0, 1);
      let at = 4 + count * 4;
      frames = Array.from(new Uint32Array(file, 4, count), (size) => {
        at += size;
        return new Blob([file.slice(at - size, at)], { type: "image/avif" });
      });
      addEventListener("scroll", follow, { passive: true, signal: stop.signal });
      addEventListener("resize", follow, { signal: stop.signal });
      follow();
    };
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      load().catch(() => {}); // the still picture underneath stays
    }, { rootMargin: "150% 0px" });
    near.observe(canvas);

    return () => {
      stop.abort();
      near.disconnect();
      cancelAnimationFrame(request);
    };
  }, []);

  return <canvas ref={cover} width={WIDTH} height={HEIGHT} aria-hidden="true" />;
}
