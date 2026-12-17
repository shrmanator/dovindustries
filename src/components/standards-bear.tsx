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

const rows = bear.split("\n");
const symbols = "const{}=>[]lint()&&test();typecheck./*+-";
const duration = 3200;

// A diagonal wave resolves fragments of code into the package's terminal mark.
function frame(elapsed: number) {
  const tick = Math.floor(elapsed / 85);
  return rows.map((row, y) => Array.from(row, (character, x) => {
    if (character === " ") return character;
    const seed = x * 17 + y * 43 + x * y;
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
    if (reduced.matches) return;
    const start = performance.now();
    const finish = () => {
      window.clearInterval(timer);
      node.textContent = bear;
    };
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      if (elapsed >= duration) finish();
      else node.textContent = frame(elapsed);
    }, 85);
    reduced.addEventListener("change", finish);
    return () => {
      finish();
      reduced.removeEventListener("change", finish);
    };
  }, []);

  return <div className="terminal-art" aria-hidden="true">
    <pre ref={mark}>{bear}</pre>
  </div>;
}
