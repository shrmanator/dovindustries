"use client";

import { useEffect, useRef } from "react";
import { duration, frame, spell } from "../utils/bear-art";
import { advance, ask, rests, standing } from "../utils/bear-gait";
import { SHAKE, strength, SWING, swing } from "../utils/bear-shake";
import { back, bare, brush, DEEPEST, PER, pile, remaining } from "../utils/bear-snow";
import { bob, foot, KNEES, pieces, STRIDE } from "../utils/bear-walk";
import { drop, type Flake, paintFar, paintNear, type Place } from "../utils/paint-snow";
import { afterScenes, followScene, MOVES } from "../utils/scroll-scene";
import { throwLetters } from "./thrown-letters";

const drawn = spell("dovindustries");
const finished = drawn.join("\n");
// In stage heights. It is walking before the page has finished pulling back from its eye, so the two are one move.
const [SETS_OFF, ENDS] = [.15, 2.4]; // the end matches scenes.css
const DISTANCE = STRIDE * 6; // letters it walks before the page ends
const TICK = 80; // its letters change this often as they fall into place, in milliseconds of their own time

function buildBear() {
  const bear = document.createElement("span");
  bear.className = "bear-whole";
  bear.append(...pieces(finished).map((text) => Object.assign(document.createElement("span"), { textContent: text })));
  const eye = document.createElement("span");
  eye.className = "bear-eye";
  bear.children[4].append(eye);
  return bear;
}

// The bear from the top of the page comes back at the end, written in our name, already walking through snow as the page
// pulls back from its eye. At the end of the page it keeps walking for as long as someone keeps scrolling. The snow can be brushed off
// its back, a tap makes it shake, and more settles as it walks on.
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
    const left = bare(); // how much snow is on each part of its back, from 0 to all it can hold
    const bear = buildBear();
    node.replaceChildren(bear);
    const parts = Array.from(bear.children) as HTMLElement[];
    const [legs, face, trunk] = [parts.slice(0, 4), parts[4], parts[5]];
    let whole = false; // once its letters are in place and the page has pulled all the way back
    let loose = 0; // its body stays still around the hole in the stage until it has an eye of its own
    let ghosts: HTMLElement[] = [];
    let flakes: Flake[] = [];
    let gait = standing();
    let coming = 0; // snow still to settle on its back, in letters walked
    let fallen = 0; // how far the snow has come down, which it does whichever way the bear walks
    let [progress, shaking, turn] = [0, 0, 0];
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
      const { walked, pace } = gait;
      const sharp = Math.min(2, devicePixelRatio);
      for (const { canvas } of [farther, nearer]) {
        const [width, height] = [Math.round(here.width * sharp), Math.round(here.height * sharp)];
        if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      }
      const { body, nod } = bob(walked, pace * loose);
      const turned = nod + swing(elapsed) * 4;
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
      paintFar(farther, here, walked);
      paintNear(nearer, here, { walked, fallen, left, body, turned, falling: pace, flakes,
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
    // Everything that moves is painted here, once a frame, after the scenes have moved.
    const step = (now: number, seconds: number) => {
      if (signal.aborted) return;
      const elapsed = shaking ? now - shaking : -1;
      const before = gait.walked;
      if (!rests(gait)) advance(gait, seconds);
      fallen += Math.abs(gait.walked - before);
      const lands = coming < .01 ? coming : coming * (1 - Math.exp(-5 * seconds));
      coming -= lands;
      pile(left, lands);
      loose = whole ? loose + (1 - loose) * (1 - Math.exp(-3 * seconds)) : 0;
      const here = paint(elapsed);
      flakes = drop(flakes, here, gait.walked, seconds);
      if (elapsed >= 0 && elapsed < SHAKE) {
        const side = Math.floor(elapsed / SWING);
        if (side !== turn) {
          turn = side;
          const [way, on] = [side % 2 ? -1 : 1, remaining(left)];
          throwSnow(here, Math.min(110, on * 190), () => 3 + Math.random() * 57,
            () => [way * (120 + Math.random() * 720) * strength(elapsed), -80 - Math.random() * 520]);
        }
        for (let i = 0; i < left.length; i++) left[i] *= Math.exp(-4.6 * strength(elapsed) * seconds);
      }
      if (elapsed > SHAKE + 700) endShake();
      else if (elapsed > SHAKE) { left.fill(0); stage.removeAttribute("data-shaking"); }
      if (elapsed >= 0 || shaking || flakes.length || coming || !rests(gait)) wake();
    };
    const wake = () => afterScenes(step);
    const endShake = () => {
      shaking = 0;
      stage.removeAttribute("data-shaking");
      for (const extra of node.querySelectorAll(".bear-ghost, .thrown-letter")) extra.remove();
      ghosts = [];
    };
    const shake = () => {
      if (shaking || !whole) return;
      // Two fainter bears just behind it blur the movement.
      ghosts = [1, 2].map(() => { const ghost = buildBear(); ghost.classList.add("bear-ghost"); return ghost; });
      node.prepend(...ghosts.toReversed());
      // With no snow on its back, it loses letters instead.
      if (remaining(left) < .1) node.append(...throwLetters(node, drawn));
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
      holding = whole && progress === 1 && touches.length === 1 && Math.abs(below) < 3.5 && remaining(left) > .1;
    };
    const hold = (event: TouchEvent) => { if (holding && event.cancelable) event.preventDefault(); };
    const sweep = ({ clientX, clientY, timeStamp, pointerType, buttons }: PointerEvent) => {
      const before = brushed;
      brushed = { x: clientX, y: clientY, at: timeStamp };
      if (!whole || shaking || !before || timeStamp - before.at > 120 || (pointerType !== "mouse" && !buttons)) return;
      const here = place();
      const { column, below } = under(here, clientX, clientY);
      if (!(below > -5 && below < 4)) return;
      const [dx, dy] = [clientX - before.x, clientY - before.y];
      const off = brush(left, column, 3.4, Math.min(1, Math.hypot(dx, dy) / here.letter / 3));
      if (off < .02) return;
      const time = Math.max(8, timeStamp - before.at) / 1000;
      const [vx, vy] = [dx, dy].map((moved) => Math.max(-700, Math.min(700, moved / time * .4)));
      throwSnow(here, Math.min(40, Math.ceil(off * 9)), () => column + (Math.random() - .5) * 5,
        () => [vx * (.4 + Math.random()) + (Math.random() - .5) * 160, vy * .5 - 60 - Math.random() * 260]);
      if (remaining(left) < .22) shake(); // it takes care of the rest itself
      else wake();
    };

    // As the page pulls back, the browser resizes a picture of its letters. Drawing them again at every size is too slow,
    // so they are only drawn sharp again once it rests.
    let rested = 0;
    followScene(node, { from: 0, to: 1.2, fastest: 3, signal, show: () => {
      stage.setAttribute("data-zooming", "");
      clearTimeout(rested);
      rested = window.setTimeout(() => stage.removeAttribute("data-zooming"), 250);
      wake();
    } });
    let written = Infinity;
    followScene(node, { from: .5, to: 1.2, fastest: .8, signal, show: (drawing) => {
      whole = drawing === 1;
      if (!whole) endShake();
      stage.toggleAttribute("data-walking", whole);
      const at = whole ? Infinity : Math.floor(drawing * duration / TICK) * TICK;
      if (at !== written) pieces(whole ? finished : frame(at, undefined, drawn)).forEach((text, i) => {
        const letters = parts[i].firstChild as Text;
        if (letters.data !== text) letters.data = text;
      });
      written = at;
      wake();
    } });
    /** Walks on, or back when the page is scrolled back. More snow settles either way. */
    const walkOn = (letters: number) => {
      if (shaking) endShake();
      ask(gait, letters);
      coming += Math.abs(letters);
      wake();
    };
    followScene(node, { from: SETS_OFF, to: ENDS, fastest: .8, signal, show: (walk) => {
      const moved = walk - progress;
      progress = walk;
      if (walk === 0) { left.fill(0); [gait, coming, flakes] = [standing(), 0, []]; }
      else walkOn(moved * DISTANCE);
      wake();
    } });
    // The page has ended, but the bear has not: scrolling on keeps it walking.
    const beyond = (pixels: number) => {
      if (pixels > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) walkOn(pixels / stage.offsetHeight / (ENDS - SETS_OFF) * DISTANCE);
    };
    let finger = 0;
    addEventListener("wheel", ({ deltaY, deltaMode, ctrlKey }) => { if (!ctrlKey) beyond(deltaY * [1, 18, innerHeight][deltaMode]); }, { signal, passive: true });
    addEventListener("touchstart", ({ touches }) => { finger = touches[0].clientY; }, { signal, passive: true });
    addEventListener("touchmove", ({ touches }) => {
      if (!holding) beyond(finger - touches[0].clientY);
      finger = touches[0].clientY;
    }, { signal, passive: true });
    addEventListener("keydown", ({ key }) => beyond({ ArrowDown: 40, PageDown: innerHeight * .6, " ": innerHeight * .6 }[key] ?? 0), { signal });
    stage.dataset.snow = "";
    stage.addEventListener("pointermove", sweep, { signal });
    stage.addEventListener("touchstart", land, { signal, passive: true });
    stage.addEventListener("touchmove", hold, { signal, passive: false });
    node.addEventListener("click", shake, { signal });
    return () => {
      stop.abort();
      clearTimeout(rested);
      for (const state of ["shaking", "walking", "zooming", "snow"]) stage.removeAttribute(`data-${state}`);
      node.textContent = finished;
    };
  }, []);

  return <>
    <canvas ref={far} className="closing-snow" aria-hidden="true" />
    <div className="terminal-art" aria-hidden="true"><pre ref={mark}>{finished}</pre></div>
    <canvas ref={near} className="closing-snow" aria-hidden="true" />
  </>;
}
