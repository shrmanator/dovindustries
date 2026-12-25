"use client";

import { useEffect, useRef } from "react";
import { duration, frame, spell } from "../utils/bear-art";
import { advance, ask, rests, standing } from "../utils/bear-gait";
import { SHAKE, strength, SWING, swing } from "../utils/bear-shake";
import { back, bare, brush, DEEPEST, PER, pile, remaining } from "../utils/bear-snow";
import { bob, foot, KNEES, STRIDE } from "../utils/bear-walk";
import { drop, type Flake, paintFar, paintNear, type Place } from "../utils/paint-snow";
import { followPageEnd } from "../utils/page-end";
import { afterScenes, followScene, MOVES } from "../utils/scroll-scene";
import { buildBear } from "./build-bear";
import { throwLetters } from "./thrown-letters";

const drawn = spell("dovindustries");
const finished = drawn.join("\n");
// In stage heights. It is walking before the page has finished pulling back from its eye, so the two are one move.
const [SETS_OFF, ENDS] = [.15, 2.4]; // the end matches scenes.css
const DISTANCE = STRIDE * 10; // letters it walks before the page ends. One click of a wheel is about one step
const SNOWFALL = 5; // how much snow comes down in a second, whatever the bear does
const ALREADY = .5; // the part of its back that is snowed on when we meet it
const TICK = 80; // its letters change this often as they fall into place, in milliseconds of their own time

// The bear from the top of the page comes back at the end, written in our name, already walking through snow as the page
// pulls back from its eye. At the end of the page it keeps walking for as long as someone keeps scrolling. The snow can be brushed off
// its back, a tap makes it shake, and falling snow covers it again.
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
    const left = bare().fill(ALREADY); // how much snow is on each part of its back, from 0 to all it can hold
    const { bear, parts, write } = buildBear(finished);
    node.replaceChildren(bear);
    const [legs, face, trunk] = [parts.slice(0, 4), parts[4], parts[5]];
    let whole = false; // once its letters are in place and the page has pulled all the way back
    let loose = 0; // its body stays still around the hole in the stage until it has an eye of its own
    let ghosts: HTMLElement[] = [];
    let flakes: Flake[] = [];
    let gait = standing();
    let fallen = 0; // how much snow has come down
    let snowing = 0; // from 0 to 1 as the scene opens. It keeps snowing while the bear is on screen, walking or not
    let snowed = 0; // when snow last came down. It goes by the clock, so slow frames while scrolling do not hold it up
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
        const moved = `translateY(${(body * here.row).toFixed(2)}px) skewX(${lean.toFixed(4)}rad) scaleY(${(1 - lift * .16).toFixed(3)})`;
        leg.style.transform = moved;
        for (const ghost of ghosts) (ghost.children[i] as HTMLElement).style.transform = moved;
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
      paintNear(nearer, here, { walked, fallen, left, body, turned, snowing, flakes,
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
      // Snow alone does not need more than about 60 frames a second, whatever the screen can do.
      const waited = Math.min(1, (now - snowed) / 1000);
      const still = !shaking && !flakes.length && rests(gait) && (loose > .99 || !whole) && snowing > .99;
      if (still && progress && waited < .012) return wake();
      const elapsed = shaking ? now - shaking : -1;
      if (!rests(gait)) advance(gait, seconds);
      const down = SNOWFALL * waited;
      snowed = now;
      fallen += down;
      if (!shaking) pile(left, down);
      snowing += ((progress ? 1 : 0) - snowing) * (1 - Math.exp(-4 * seconds));
      if (!progress && snowing < .01) snowing = 0;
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
      if (elapsed >= 0 || shaking || flakes.length || snowing || progress || !rests(gait)) wake();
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
      ghosts = [1, 2].map(() => { const ghost = buildBear(finished).bear; ghost.classList.add("bear-ghost"); return ghost; });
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
    // A finger that lands on the snow of the resting page only brushes. Any other finger scrolls, and brushes what it crosses.
    let holding = false;
    const land = ({ touches }: TouchEvent) => {
      brushed = null;
      const { below } = under(place(), touches[0].clientX, touches[0].clientY);
      holding = whole && progress === 1 && touches.length === 1 && Math.abs(below) < 3.5 && remaining(left) > .1;
    };
    const sweep = ({ clientX, clientY }: Touch | PointerEvent, timeStamp: number) => {
      const before = brushed;
      brushed = { x: clientX, y: clientY, at: timeStamp };
      if (!whole || shaking || !before || timeStamp - before.at > 300) return;
      const here = place();
      const [dx, dy] = [clientX - before.x, clientY - before.y];
      const time = Math.max(8, timeStamp - before.at) / 1000;
      const [vx, vy] = [dx, dy].map((moved) => Math.max(-700, Math.min(700, moved / time * .4)));
      // A finger that scrolls is only reported a few times a second, so everything on the way there is brushed too.
      const far = Math.hypot(dx, dy) / here.letter;
      const steps = Math.min(40, Math.ceil(far / 2));
      let came = 0;
      for (let n = 1; n <= steps; n++) {
        const { column, below } = under(here, before.x + dx * n / steps, before.y + dy * n / steps);
        if (!(below > -5 && below < 4)) continue;
        const off = brush(left, column, 3.4, Math.min(1, far / steps / 3));
        if (off < .02) continue;
        came += off;
        throwSnow(here, Math.min(40, Math.ceil(off * 9)), () => column + (Math.random() - .5) * 5,
          () => [vx * (.4 + Math.random()) + (Math.random() - .5) * 160, vy * .5 - 60 - Math.random() * 260]);
      }
      if (!came) return;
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
      if (at !== written) write(whole ? finished : frame(at, undefined, drawn));
      written = at;
      wake();
    } });
    /** Walks on, or back when the page is scrolled back. */
    const walkOn = (letters: number) => {
      ask(gait, letters);
      wake();
    };
    followScene(node, { from: SETS_OFF, to: ENDS, fastest: .8, signal, show: (walk) => {
      const moved = walk - progress;
      progress = walk;
      if (walk === 0) { left.fill(ALREADY); [gait, flakes] = [standing(), []]; }
      else walkOn(moved * DISTANCE);
      wake();
    } });
    // The page has ended, but the bear has not: scrolling on keeps it walking.
    followPageEnd({ stage, signal, busy: () => holding, beyond: (pixels) => walkOn(pixels / stage.offsetHeight / (ENDS - SETS_OFF) * DISTANCE) });
    stage.dataset.snow = "";
    // Once a finger scrolls the page, the browser only reports it as a touch.
    stage.addEventListener("pointermove", (event) => { if (event.pointerType !== "touch") sweep(event, event.timeStamp); }, { signal });
    stage.addEventListener("touchmove", ({ touches, timeStamp }) => { if (touches.length === 1) sweep(touches[0], timeStamp); }, { signal, passive: true });
    stage.addEventListener("touchstart", land, { signal, passive: true });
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
