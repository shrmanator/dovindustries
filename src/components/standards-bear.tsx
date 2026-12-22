"use client";

import { useEffect, useRef } from "react";

// The bear logo drawn in the character that starts every rule heading.
const bear = `                                     ####
                                   ##############
                                  ###################
                                  #####################
                                ########################
                              ###########################
                            #######################  ######
                ###################################  #########
            ####################################################
          #####################################################
        #######################################################
      #######################################################
     #####################################################
     ################################################
    ###############################################
   ###############################################
   ###############################################
   ##############################################
  ###############################################
  ###############################################
  ##############################################
  ##############################################
 ###################################### ########
 ###############         #############  ########
 ##############  #######  ############  ########
 #############  #########  ###########  ########
##############  #########  ############  #########
##############  ##########  ############  #########
 #############   #########   ############ #########`;

const columns = 64;
const rows = bear.split("\n").map(row => row.padEnd(columns));
const symbols = "const{}=>[]lint()&&test();typecheck./*+-";
const duration = 3200;

// The lines slip out of place, then the rules put them straight one by one, top to bottom.
type Ripple = { x: number; y: number; start: number };

function slipped(row: string, y: number, elapsed: number) {
  const straight = 750 + y * 75;
  if (elapsed >= straight + 100) return row;
  const start = row.length - row.trimStart().length;
  const slip = Math.max(-start, (y * 7) % 13 - 6);
  const by = Math.round(slip * (elapsed >= straight ? .3 : Math.min(1, elapsed / 420)));
  return by < 0 ? row.slice(-by).padEnd(columns) : " ".repeat(by) + row;
}

function frame(elapsed: number, ripple?: Ripple) {
  const tick = Math.floor(elapsed / 85);
  return rows.map((row, y) => Array.from(slipped(row, y, elapsed), (character, x) => {
    const seed = x * 17 + y * 43 + x * y;
    if (ripple) {
      const distance = Math.hypot(x - ripple.x, (y - ripple.y) * 1.65);
      const age = elapsed - ripple.start - distance * 14;
      if (distance < 24 && age >= 0 && age < 380 - distance * 9) {
        return character === " " ? "·" : symbols[(seed + tick) % symbols.length];
      }
    }
    if (character === " ") return character;
    const settle = 300 + (columns - x) * 6 + y * 75 + seed % 390;
    if (elapsed >= settle) return character;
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
