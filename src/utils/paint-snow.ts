import { back, DEEPEST, drift, path, PER } from "./bear-snow.ts";
import { NECK } from "./bear-walk.ts";

/** Where the bear is on its stage, in pixels, and how much larger than itself it is drawn around its eye. */
export type Place = { left: number; top: number; letter: number; row: number; eyeX: number; eyeY: number; pull: number; width: number; height: number };
export type Flake = { x: number; y: number; vx: number; vy: number; size: number };
const FEET = 28.7;
const WHITE = "#fbfcff";
const SHADE = "#cbd8fa";

const seed = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const wrap = (x: number) => x - Math.floor(x);

function begin(context: CanvasRenderingContext2D, { eyeX, eyeY, pull, width, height }: Place) {
  const sharp = context.canvas.width / width;
  context.setTransform(sharp, 0, 0, sharp, 0, 0);
  context.clearRect(0, 0, width, height);
  context.translate(eyeX, eyeY);
  context.scale(pull, pull);
  context.translate(-eyeX, -eyeY);
}

function ground(context: CanvasRenderingContext2D, place: Place, heightAt: (column: number) => number, color: string) {
  const { left, top, letter, row, eyeX, eyeY, pull, width, height } = place;
  const [from, to, floor] = [eyeX - eyeX / pull, eyeX + (width - eyeX) / pull, eyeY + (height - eyeY) / pull + 2];
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(from, floor);
  for (let x = from; x <= to + 4; x += 4) context.lineTo(x, top + (FEET - heightAt((x - left) / letter)) * row);
  context.lineTo(to + 4, floor);
  context.fill();
}

/** The top of the snow in front of the bear, in pixels. */
export const surface = ({ left, top, letter, row }: Place, x: number, walked: number) =>
  top + (FEET - path((x - left) / letter, walked)) * row;

/** Untouched snow behind the bear. */
export function paintFar(context: CanvasRenderingContext2D, place: Place, walked: number) {
  begin(context, place);
  ground(context, place, (column) => drift(column + walked * .55 + 90) + 3.6, "#2953cd");
  ground(context, place, (column) => drift(column + walked) + .6, "#5179e2");
}

type Near = { walked: number; fallen: number; left: Float32Array; body: number; turned: number; sway: number; snowing: number; pace: number; flakes: Flake[] };

/** Snow on the bear's back, the path it makes, and everything in the air. */
export function paintNear(context: CanvasRenderingContext2D, place: Place, { walked, fallen, left, body, turned, sway, snowing, pace, flakes }: Near) {
  begin(context, place);
  const { top, letter, row, eyeX, eyeY, pull, width, height } = place;
  const eye = letter * 1.5 * pull;
  const at = (i: number, lift: number): [number, number] => {
    const column = i / PER;
    const onHead = Math.min(1, Math.max(0, (column - 26) / 3));
    const y = back[i].y - lift + body + onHead * Math.tan(turned * Math.PI / 180) * (column - NECK.column) * letter / row;
    return [place.left + column * letter + sway * (FEET - y) * row, top + y * row];
  };
  for (const [color, under, over] of [[SHADE, .5, .9], [WHITE, .2, 1]] as const) {
    context.fillStyle = color;
    context.beginPath();
    for (let i = 0; i < back.length; i++) context.lineTo(...at(i, back[i].deep * left[i] * DEEPEST * over));
    for (let i = back.length - 1; i >= 0; i--) {
      const here = Math.min(1, back[i].deep * left[i] * 2.4);
      context.lineTo(...at(i, -(under + .22 * Math.sin(i * .21) + .14 * Math.sin(i * .57)) * here));
    }
    context.fill();
  }
  ground(context, place, (column) => path(column, walked), WHITE);

  const sharp = context.canvas.width / width;
  context.setTransform(sharp, 0, 0, sharp, 0, 0);
  context.fillStyle = "#fff";
  if (snowing > 0) {
    const count = Math.min(170, width / 7);
    const light = count * .6; // the rest only falls while the bear walks
    for (let n = 0; n < count; n++) {
      const falling = n < light ? snowing : snowing * pace;
      if (falling < .01) continue;
      const near = .35 + seed(n) * .65;
      const y = wrap(seed(n + 300) + fallen * .02 * (.6 + near)) * height;
      const x = wrap(seed(n + 600) - walked * letter * near / width * 1.1 + Math.sin(y / 70 + n) * .006) * width;
      // While the page is close to the bear, the snow is close too.
      const spread = pull ** (.25 + near * .35);
      const [atX, atY] = [eyeX + (x - eyeX) * spread, eyeY + (y - eyeY) * spread];
      // None comes out from behind the header, and none crosses its eye.
      const clear = Math.min(1, Math.max(0, Math.hypot(atX - eyeX, atY - eyeY) / eye - 1));
      context.globalAlpha = falling * Math.min(1, Math.max(0, atY / 70)) * clear;
      context.beginPath();
      context.arc(atX, atY, (.8 + near * near * 3) * spread, 0, 7);
      context.fill();
    }
    context.globalAlpha = 1;
  }
  for (const { x, y, size } of flakes) {
    context.beginPath();
    context.arc(x, y, size, 0, 7);
    context.fill();
  }
}

/** Moves snow through the air. What reaches the ground is gone. */
export function drop(flakes: Flake[], place: Place, walked: number, seconds: number) {
  const slow = Math.exp(-1.5 * seconds);
  return flakes.filter((flake) => {
    flake.vx *= slow;
    flake.vy = flake.vy * slow + 1150 * seconds;
    flake.x += flake.vx * seconds;
    flake.y += flake.vy * seconds;
    return flake.y < surface(place, flake.x, walked) + 3;
  });
}
