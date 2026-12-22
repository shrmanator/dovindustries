"use client";

import { useEffect, useRef } from "react";
import { duration, frame, spell } from "../utils/bear-art";
import { followScene, MOVES } from "../utils/scroll-scene";

const drawn = spell("dovindustries");
const finished = drawn.join("\n");

// The bear from the top of the page comes back at the end, written in our name.
export function ClosingBear() {
  const mark = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const node = mark.current;
    if (!node || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    followScene(node, { from: .5, to: 1.2, fastest: .8, signal: stop.signal, show: (progress) => {
      node.textContent = progress === 1 ? finished : frame(progress * duration, undefined, drawn);
    } });
    return () => {
      stop.abort();
      node.textContent = finished;
    };
  }, []);

  return <div className="terminal-art" aria-hidden="true"><pre ref={mark}>{finished}</pre></div>;
}
