import assert from "node:assert/strict";
import test from "node:test";
import { advance, ask, FASTEST, rests, standing } from "../src/utils/bear-gait.ts";
import { foot, STRIDE } from "../src/utils/bear-walk.ts";

// How far someone has scrolled, in letters, after some seconds. A click of a wheel is about 4 letters.
const click = 3.8;
const scrolls = {
  "one click": (t) => t > .1 ? click : 0,
  "slow clicks": (t) => Math.floor(t / .5) * click,
  "steady clicks": (t) => Math.floor(t / .14) * click,
  "a spinning wheel": (t) => Math.floor(t / .03) * click,
  "a slow finger": (t) => t * 4,
  "a touchpad": (t) => t * 25,
  "a hard flick": (t) => 90 * (1 - Math.exp(-t * 4)),
  "page down": (t) => Math.floor(t / .8) * 23,
  "a jump to the end": () => 72,
  "stop and go": (t) => (Math.floor(t) + Math.min(.4, t % 1) / .4) * 12,
  "back up": (t) => t * -25,
  "a spinning wheel, back up": (t) => Math.floor(t / .03) * -click,
  "down, then up": (t) => t < 1 ? t * 25 : 50 - t * 25,
  "back and forth": (t) => Math.sin(t * 5) * 12,
  "a shaky finger": (t) => t * 14 + Math.sin(t * 60) * .6,
};
const screens = {
  "30 a second": () => 1 / 30,
  "60 a second": () => 1 / 60,
  "175 a second": () => 1 / 175,
  "a busy computer": (n) => n % 9 === 0 ? .05 : n % 4 === 0 ? 1 / 30 : 1 / 60,
};
const SCROLLING = 3;

function walk(scroll, screen) {
  const gait = standing();
  const frames = [];
  let [time, before] = [0, 0];
  for (let n = 0; time < SCROLLING + 3; n++) {
    const seconds = screen(n);
    time += seconds;
    const now = scroll(Math.min(time, SCROLLING));
    if (now !== before) ask(gait, now - before);
    before = now;
    const last = { ...gait };
    if (!rests(gait)) advance(gait, seconds);
    frames.push({ ...gait, time, seconds, asked: now, last });
  }
  return frames;
}

for (const [how, scroll] of Object.entries(scrolls)) {
  test(`the bear walks evenly with ${how}`, () => {
    const ends = Object.entries(screens).map(([kind, screen]) => {
      const frames = walk(scroll, screen);
      for (const { speed, last, seconds, walked } of frames) {
        assert.ok(Math.abs(speed) <= FASTEST + 1e-9, `${kind}: too fast`);
        // From standing to its fastest walk takes it a while, however hard it is pushed.
        assert.ok(Math.abs(speed - last.speed) <= FASTEST * 2 * 12 * seconds + .2, `${kind}: it lurches`);
        assert.ok(Math.abs(walked - last.walked) <= FASTEST * seconds + 1e-9, `${kind}: it jumps`);
      }
      const stopped = frames.find((frame) => frame.time > SCROLLING && rests(frame));
      assert.ok(stopped && stopped.time < SCROLLING + 2, `${kind}: it does not stop`);
      return frames.at(-1).walked;
    });
    assert.ok(Math.max(...ends) - Math.min(...ends) < STRIDE / 2, `it ends up in different places: ${ends}`);
  });
}

test("the bear keeps walking between the clicks of a wheel", () => {
  const speeds = walk(scrolls["steady clicks"], screens["60 a second"]).filter(({ time }) => time > 1 && time < SCROLLING).map(({ speed }) => speed);
  assert.ok(Math.min(...speeds) > Math.max(...speeds) * .75, `${Math.min(...speeds)} to ${Math.max(...speeds)}`);
});

test("the bear turns back at once, and never walks past where it was going", () => {
  const frames = walk(scrolls["down, then up"], screens["60 a second"]);
  const turned = frames.find(({ time, speed }) => time > 1 && speed < 0);
  assert.ok(turned.time < 1.35, `after ${turned.time - 1} seconds`);
  for (const { walked, asked } of walk(scrolls["one click"], screens["60 a second"])) assert.ok(walked <= asked + .01);
});

test("its feet never flicker, even at its fastest", () => {
  let most = 0;
  for (let leg = 0; leg < 4; leg++) for (let walked = 0; walked < STRIDE; walked += .1) {
    most = Math.max(most, Math.abs(foot(leg, walked + FASTEST / 60, 1).forward - foot(leg, walked, 1).forward));
  }
  assert.ok(most < 1.7, `${most} letters in one frame`);
});
