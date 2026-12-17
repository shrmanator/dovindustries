"use client";

import { useEffect, useRef } from "react";

// The terminal mark printed by @dovindustries/standards setup.
const bear = `                  ########
               ##############
              ################
      ##########################
   ###############################
 #################################
################################
############################
############################
###########################
############################
############################
#########     ######## #####
####### ###### ####### #####
#######  #####   ######  ####`;

const rows = bear.split("\n").map(row => row.padEnd(34));
const symbols = "const{}=>[]lint()&&test();typecheck./*+-";
const duration = 3200;

// A diagonal wave resolves fragments of code into the package's terminal mark.
type Ripple = { x: number; y: number; start: number };

function frame(elapsed: number, ripple?: Ripple) {
  const tick = Math.floor(elapsed / 85);
  return rows.map((row, y) => Array.from(row, (character, x) => {
    const seed = x * 17 + y * 43 + x * y;
    if (ripple) {
      const distance = Math.hypot(x - ripple.x, (y - ripple.y) * 1.65);
      const age = elapsed - ripple.start - distance * 26;
      if (distance < 13 && age >= 0 && age < 380 - distance * 17) {
        return character === " " ? "·" : symbols[(seed + tick) % symbols.length];
      }
    }
    if (character === " ") return character;
    const settle = 300 + (33 - x) * 57 + y * 40 + seed % 390;
    if (elapsed >= settle) return character;
    if (elapsed < settle - 1200) return seed % 4 === 0 ? "·" : character;
    return symbols[(seed + tick) % symbols.length];
  }).join("")).join("\n");
}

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
        x: (event.clientX - bounds.left) * 34 / bounds.width - .5,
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
