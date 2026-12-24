"use client";

import { useEffect, useRef } from "react";
import { duration, frame, spell } from "../utils/bear-art";
import { drops, fall, lean, PUFF, puff, SHAKE } from "../utils/bear-shake";
import { followScene, MOVES } from "../utils/scroll-scene";

const word = "dovindustries";
const drawn = spell(word);
const finished = drawn.join("\n");
const STEPS = [0, .2, .4, .6, .8, 1];

function throwLetters(bear: HTMLElement) {
  const [wide, high] = [bear.offsetWidth / 64, bear.offsetHeight / drawn.length];
  return drops(130, drawn.length).map((drop, i) => {
    const letter = document.createElement("span");
    const line = drawn[drop.row];
    letter.className = "thrown-letter";
    letter.textContent = word[i % word.length];
    letter.style.left = `${(drop.side < 0 ? line.search(/\S/) : line.trimEnd().length - 1) * wide}px`;
    letter.style.top = `${drop.row * high}px`;
    letter.animate(STEPS.map((through) => {
      const { x, y } = fall(drop, through);
      return { opacity: 1 - through ** 3, transform: `translate(${x * wide}px, ${y * high}px) rotate(${drop.turn * through}deg) scale(${drop.size})` };
    }), { delay: drop.at, duration: drop.life, fill: "forwards" });
    return letter;
  });
}

// The bear from the top of the page comes back at the end, written in our name. Touch it and it shakes itself dry.
export function ClosingBear() {
  const mark = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const node = mark.current;
    if (!node || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    const { signal } = stop;
    const stage = node.closest<HTMLElement>(".scene-stage");
    let text = finished;
    let shown = 0;
    let request = 0;

    const settle = () => {
      cancelAnimationFrame(request);
      request = 0;
      stage?.removeAttribute("data-shaking");
      node.textContent = text;
    };
    const shake = () => {
      if (request || shown < .9) return;
      const lines = text.split("\n").map((line) => {
        const row = document.createElement("span");
        row.className = "bear-row";
        row.textContent = line;
        return row;
      });
      const letters = throwLetters(node);
      node.replaceChildren(...lines, ...letters);
      stage?.setAttribute("data-shaking", ""); // it shuts its eye, as they do
      const start = performance.now();
      const step = (now: number) => {
        const elapsed = now - start;
        if (elapsed > SHAKE + PUFF) return settle();
        const wide = puff(elapsed).toFixed(4);
        lines.forEach((line, row) => { line.style.transform = `translateX(${(lean(row, lines.length, elapsed) * 5).toFixed(3)}ch) scaleX(${wide})`; });
        if (elapsed > SHAKE) stage?.removeAttribute("data-shaking");
        request = requestAnimationFrame(step);
      };
      request = requestAnimationFrame(step);
    };

    followScene(node, { from: .5, to: 1.2, fastest: .8, signal, show: (progress) => {
      shown = progress;
      text = progress === 1 ? finished : frame(progress * duration, undefined, drawn);
      settle();
    } });
    node.addEventListener("pointerenter", ({ pointerType }) => { if (pointerType === "mouse") shake(); }, { signal });
    node.addEventListener("click", shake, { signal });
    return () => {
      stop.abort();
      text = finished;
      settle();
    };
  }, []);

  return <div className="terminal-art" aria-hidden="true"><pre ref={mark}>{finished}</pre></div>;
}
