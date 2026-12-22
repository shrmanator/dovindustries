// A frame pack is one file: a count, the size of each frame, then the frames as AVIF, one after another.

export function unpackFrames(file: ArrayBuffer) {
  const [count] = new Uint32Array(file, 0, 1);
  let at = 4 + count * 4;
  return Array.from(new Uint32Array(file, 4, count), (size) => {
    at += size;
    return new Blob([file.slice(at - size, at)], { type: "image/avif" });
  });
}

/** Loads a pack once the canvas is near the window, then hands over a function that paints a frame. */
export function whenNear(canvas: HTMLCanvasElement, name: string, signal: AbortSignal, ready: (paint: (frame: number) => void) => void) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const load = async () => {
    const response = await fetch(`/images/${name}${innerWidth > 860 ? "" : "-small"}.bin`, { signal });
    if (!response.ok) return;
    const frames = unpackFrames(await response.arrayBuffer());
    (await createImageBitmap(frames[0])).close(); // an older browser that cannot read AVIF stops here
    let wanted = -1;
    let painted = -1;
    let busy = false;
    const paint = async () => {
      if (busy || wanted === painted) return;
      busy = true;
      const frame = wanted;
      const picture = await createImageBitmap(frames[frame]).catch(() => null);
      busy = false;
      painted = frame;
      if (!picture || signal.aborted) return;
      if (canvas.width !== picture.width) Object.assign(canvas, { width: picture.width, height: picture.height });
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      picture.close();
      void paint();
    };
    ready((frame) => { wanted = Math.min(frames.length - 1, Math.max(0, frame)); void paint(); });
  };
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    load().catch(() => {}); // the still picture underneath stays
  }, { rootMargin: "200% 0px" });
  near.observe(canvas);
  signal.addEventListener("abort", () => near.disconnect());
}
