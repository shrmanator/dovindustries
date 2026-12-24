"use client";

import { useEffect, useRef } from "react";
import { duration, frame, spell } from "../utils/bear-art";
import { SHAKE, strength, SWING, swing } from "../utils/bear-shake";
import { back, brush, DEEPEST, fresh, PER, remaining } from "../utils/bear-snow";
import { bob, foot, KNEES, pieces, STRIDE } from "../utils/bear-walk";
import { drop, type Flake, paintFar, paintNear, type Place } from "../utils/paint-snow";
import { followScene, MOVES, portion } from "../utils/scroll-scene";
import { throwLetters } from "./thrown-letters";

const drawn = spell("dovindustries");
const finished = drawn.join("\n");
const parts = pieces(finished);
const DISTANCE = STRIDE * 8;

function buildBear() {
  const bear = document.createElement("span");
  bear.className = "bear-whole";
  bear.append(...parts.map((text) => Object.assign(document.createElement("span"), { textContent: text })));
  const eye = document.createElement("span");
  eye.className = "bear-eye";
  bear.children[4].append(eye);
  return bear;
}

// The bear from the top of the page comes back at the end, written in our name, and walks through snow as the page
// scrolls. Where it stops, the snow can be brushed off its back, and a tap makes it shake.
export function ClosingBear() {
  const mark = useRef<HTMLPreElement>(null);
  const far = useRef<HTMLCanvasElement>(null);
  const near = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = mark.current;
    const stage = node?.closest<HTMLElement>(".scene-stage");
    const [farther, nearer] = [far.current?.getContext("2d"), near.current?.getContext("2d")];
    if (!node || !stage || !farther || !nearer || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    const { signal } = stop;
    const left = fresh(); // how much of the snow is still on each part of its back
    let bear: HTMLElement | null = null; // in pieces once it stands on its own feet
    let ghosts: HTMLElement[] = [];
    let flakes: Flake[] = [];
    let [progress, shaking, turn, request, last] = [0, 0, 0, 0, 0];
    let brushed: { x: number; y: number; at: number } | null = null;

    const place = (): Place => {
      const [box, on] = [node.getBoundingClientRect(), stage.getBoundingClientRect()];
      const [wide, high] = [node.offsetWidth, node.offsetHeight];
      const [eyeX, eyeY] = [box.left - on.left + box.width * .8125, box.top - on.top + box.height * .241];
      return { eyeX, eyeY, left: eyeX - wide * .8125, top: eyeY - high * .241, letter: wide / 64, row: high / drawn.length,
        pull: box.width / wide, width: on.width, height: on.height };
    };
    const paint = (elapsed = -1) => {
      const here = place();
      const sharp = Math.min(2, devicePixelRatio);
      for (const { canvas } of [farther, nearer]) {
        const [width, height] = [Math.round(here.width * sharp), Math.round(here.height * sharp)];
        if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      }
      const walked = progress * DISTANCE;
      const pace = Math.min(1, progress / .04, (1 - progress) / .05);
      const { body, nod } = bob(walked, pace);
      const turned = nod + swing(elapsed) * 4;
      if (bear) {
        const [legs, face, trunk] = [Array.from(bear.children).slice(0, 4), bear.children[4], bear.children[5]] as [HTMLElement[], HTMLElement, HTMLElement];
        legs.forEach((leg, i) => {
          const { forward, lift } = foot(i, walked, pace);
          const lean = Math.atan(forward * here.letter / ((drawn.length - KNEES) * here.row));
          leg.style.transform = `translateY(${(body * here.row).toFixed(2)}px) skewX(${lean.toFixed(4)}rad) scaleY(${(1 - lift * .16).toFixed(3)})`;
        });
        trunk.style.transform = `translateY(${(body * here.row).toFixed(2)}px)`;
        [bear, ...ghosts].forEach((one, behind) => {
          const time = elapsed - behind * 20;
          one.style.transform = `skewX(${(swing(time - 14) * -5).toFixed(3)}deg)`;
          const head = one === bear ? face : one.children[4] as HTMLElement;
          head.style.transform = `translate(${(swing(time) * .7).toFixed(3)}ch, ${(body * here.row).toFixed(2)}px) rotate(${(nod + swing(time) * 4).toFixed(3)}deg)`;
          if (behind) one.style.opacity = (strength(elapsed) * (behind === 1 ? .4 : .2)).toFixed(3);
        });
      }
      const falling = portion(progress, 0, .08) * (1 - portion(progress, .86, 1));
      paintFar(farther, here, walked);
      paintNear(nearer, here, { walked, left, cover: portion(progress, .02, .92), body, turned, falling, flakes,
        sway: Math.tan(swing(elapsed - 14) * 5 * Math.PI / 180) });
      return here;
    };

    /** Throws snow into the air from its back. */
    const throwSnow = (here: Place, count: number, column: () => number, speed: () => [number, number]) => {
      for (let n = 0; n < count; n++) {
        const i = Math.min(back.length - 1, Math.max(0, Math.round(column() * PER)));
        const [vx, vy] = speed();
        flakes.push({ x: here.left + i / PER * here.letter, y: here.top + (back[i].y - Math.random() * DEEPEST * back[i].deep) * here.row,
          vx, vy, size: 1 + Math.random() ** 3 * here.letter * .42 });
      }
      if (flakes.length > 900) flakes.splice(0, flakes.length - 900);
    };
    const step = (now: number) => {
      const seconds = Math.min(.04, (now - last) / 1000);
      last = now;
      const elapsed = shaking ? now - shaking : -1;
      const here = paint(elapsed);
      flakes = drop(flakes, here, progress * DISTANCE, seconds);
      if (elapsed >= 0 && elapsed < SHAKE) {
        const side = Math.floor(elapsed / SWING);
        if (side !== turn) {
          turn = side;
          const [way, on] = [side % 2 ? -1 : 1, remaining(left) * portion(progress, .02, .92)];
          throwSnow(here, Math.min(110, on * 190), () => 3 + Math.random() * 57,
            () => [way * (120 + Math.random() * 720) * strength(elapsed), -80 - Math.random() * 520]);
        }
        for (let i = 0; i < left.length; i++) left[i] *= Math.exp(-4.6 * strength(elapsed) * seconds);
      }
      if (elapsed > SHAKE + 700) endShake();
      else if (elapsed > SHAKE) { left.fill(0); stage.removeAttribute("data-shaking"); }
      request = shaking || flakes.length ? requestAnimationFrame(step) : 0;
      if (!request) paint();
    };
    const wake = () => { if (!request) { last = performance.now(); request = requestAnimationFrame(step); } };
    const endShake = () => {
      shaking = 0;
      stage.removeAttribute("data-shaking");
      for (const extra of node.querySelectorAll(".bear-ghost, .thrown-letter")) extra.remove();
      ghosts = [];
    };
    const shake = () => {
      if (shaking || !bear) return;
      // Two fainter bears just behind it blur the movement.
      ghosts = [1, 2].map(() => { const ghost = buildBear(); ghost.classList.add("bear-ghost"); return ghost; });
      node.prepend(...ghosts.toReversed());
      // With no snow on its back, it loses letters instead.
      if (remaining(left) * portion(progress, .02, .92) < .1) node.append(...throwLetters(node, drawn));
      stage.setAttribute("data-shaking", "");
      [shaking, turn] = [performance.now(), 0];
      wake();
    };
    /** The place on the bear under a finger or the mouse, and how far it is below the top of its back. */
    const under = (here: Place, clientX: number, clientY: number) => {
      const on = stage.getBoundingClientRect();
      const column = (clientX - on.left - here.left) / here.letter;
      return { column, below: (clientY - on.top - here.top) / here.row - (back[Math.round(column * PER)]?.y ?? Infinity) };
    };
    // A finger that lands on the snow brushes it until it lifts. Anywhere else it scrolls the page.
    let holding = false;
    const land = ({ touches }: TouchEvent) => {
      const { below } = under(place(), touches[0].clientX, touches[0].clientY);
      holding = !!bear && progress === 1 && touches.length === 1 && Math.abs(below) < 3.5 && remaining(left) > .1;
    };
    const hold = (event: TouchEvent) => { if (holding && event.cancelable) event.preventDefault(); };
    const sweep = ({ clientX, clientY, timeStamp, pointerType, buttons }: PointerEvent) => {
      const before = brushed;
      brushed = { x: clientX, y: clientY, at: timeStamp };
      if (!bear || shaking || !before || timeStamp - before.at > 120 || (pointerType !== "mouse" && !buttons)) return;
      const here = place();
      const { column, below } = under(here, clientX, clientY);
      if (!(below > -5 && below < 4)) return;
      const [dx, dy] = [clientX - before.x, clientY - before.y];
      const off = brush(left, column, 3.4, Math.min(1, Math.hypot(dx, dy) / here.letter / 3)) * portion(progress, .02, .92);
      if (off < .02) return;
      const time = Math.max(8, timeStamp - before.at) / 1000;
      const [vx, vy] = [dx, dy].map((moved) => Math.max(-700, Math.min(700, moved / time * .4)));
      throwSnow(here, Math.min(40, Math.ceil(off * 9)), () => column + (Math.random() - .5) * 5,
        () => [vx * (.4 + Math.random()) + (Math.random() - .5) * 160, vy * .5 - 60 - Math.random() * 260]);
      if (remaining(left) < .22) shake(); // it takes care of the rest itself
      else wake();
    };

    followScene(node, { from: .5, to: 1.2, fastest: .8, signal, show: (drawing) => {
      const whole = drawing === 1;
      endShake();
      if (whole === !!bear && whole) return;
      bear = whole ? buildBear() : null;
      stage.toggleAttribute("data-walking", whole);
      if (bear) node.replaceChildren(bear);
      else node.textContent = frame(drawing * duration, undefined, drawn);
      paint();
    } });
    followScene(node, { from: 1.25, to: 3, fastest: .8, signal, show: (walk) => {
      if (shaking && walk !== progress) endShake();
      const more = Math.abs(walk - progress) * 2.4; // it keeps snowing while it walks
      for (let i = 0; i < left.length; i++) left[i] = Math.min(1, left[i] + more);
      progress = walk;
      paint();
    } });
    stage.dataset.snow = "";
    stage.addEventListener("pointermove", sweep, { signal });
    stage.addEventListener("touchstart", land, { signal, passive: true });
    stage.addEventListener("touchmove", hold, { signal, passive: false });
    node.addEventListener("click", shake, { signal });
    return () => {
      stop.abort();
      cancelAnimationFrame(request);
      for (const state of ["shaking", "walking", "snow"]) stage.removeAttribute(`data-${state}`);
      node.textContent = finished;
    };
  }, []);

  return <>
    <canvas ref={far} className="closing-snow" aria-hidden="true" />
    <div className="terminal-art" aria-hidden="true"><pre ref={mark}>{finished}</pre></div>
    <canvas ref={near} className="closing-snow" aria-hidden="true" />
  </>;
}
