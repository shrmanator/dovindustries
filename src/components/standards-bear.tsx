"use client";

import { useEffect, useRef } from "react";
import { bear, columns, duration, frame, rows, type Ripple } from "../utils/bear-art";

export function StandardsBear() {
  const mark = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const node = mark.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let ripple: Ripple | undefined;
    let timer: number | undefined;
    const finish = () => {
      window.clearInterval(timer);
      timer = undefined;
      ripple = undefined;
      node.textContent = bear;
    };
    const draw = () => {
      const elapsed = performance.now() - start;
      if (elapsed >= duration && (!ripple || elapsed - ripple.start > 730)) finish();
      else node.textContent = frame(elapsed, ripple);
    };
    const animate = () => {
      if (timer === undefined) timer = window.setInterval(draw, 50);
    };
    const disturb = (event: PointerEvent) => {
      if (reduced.matches) return;
      const bounds = node.getBoundingClientRect();
      ripple = {
        x: (event.clientX - bounds.left) * columns / bounds.width - .5,
        y: (event.clientY - bounds.top) * rows.length / bounds.height - .5,
        start: performance.now() - start,
      };
      animate();
    };
    if (!reduced.matches) animate();
    node.addEventListener("pointermove", disturb);
    node.addEventListener("pointerdown", disturb);
    reduced.addEventListener("change", finish);
    return () => {
      finish();
      node.removeEventListener("pointermove", disturb);
      node.removeEventListener("pointerdown", disturb);
      reduced.removeEventListener("change", finish);
    };
  }, []);

  return <div className="terminal-art" aria-hidden="true">
    <pre ref={mark}>{bear}</pre>
  </div>;
}
