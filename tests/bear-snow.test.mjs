import assert from "node:assert/strict";
import test from "node:test";
import { rows } from "../src/utils/bear-art.ts";
import { back, bare, brush, drift, path, pile, remaining } from "../src/utils/bear-snow.ts";
import { bob, foot, NECK, pieces, STRIDE } from "../src/utils/bear-walk.ts";

test("the six pieces put together are the whole bear", () => {
  const whole = rows.map((line) => line.trimEnd()).join("\n");
  const parts = pieces(whole);
  const joined = Array.from(whole, (letter, i) => parts.map((part) => part[i]).find((one) => one !== " ") ?? " ").join("");
  assert.equal(joined, whole);
  for (const part of parts) assert.ok(part.trim());
});

test("a foot stays where it is on the ground until it is lifted", () => {
  for (let leg = 0; leg < 4; leg++) for (let walked = 0; walked < STRIDE * 2; walked += .1) {
    const [now, next] = [foot(leg, walked, 1), foot(leg, walked + .1, 1)];
    if (now.lift === 0 && next.lift === 0 && next.forward < now.forward) assert.ok(Math.abs(now.forward - next.forward - .1) < 1e-9);
  }
});

test("the bear stands straight when it has stopped", () => {
  for (let leg = 0; leg < 4; leg++) assert.deepEqual([foot(leg, 96, 0).forward, foot(leg, 96, 0).lift].map(Math.abs), [0, 0]);
  assert.deepEqual(Object.values(bob(96, 0)).map(Math.abs), [0, 0]);
});

test("brushing takes snow off one place and it all comes off in the end", () => {
  const left = bare().fill(1);
  assert.equal(remaining(left), 1);
  assert.ok(brush(left, 20, 3, 1) > 0);
  assert.equal(left[45 * 4], 1);
  for (let column = 0; column < 64; column++) brush(left, column, 3, 1);
  assert.ok(remaining(left) < .02);
  assert.ok(brush(left, 20, 3, 1) < .01);
});

test("the snow is flat on its back, thin on its steep side, and dug out behind it", () => {
  assert.ok(back[22 * 4].deep > back[5 * 4].deep);
  assert.ok(path(80, 40) > path(20, 40) + 1);
  assert.ok(Math.abs(path(80, 40) - drift(120)) < 1e-9);
});

test("nothing opens between the head and the body while the bear walks", () => {
  const [head, body] = pieces(rows.map((line) => line.trimEnd()).join("\n")).slice(4).map((part) => part.split("\n"));
  let widest = 0;
  for (let walked = 0; walked < STRIDE; walked += .25) {
    const turned = bob(walked, 1).nod * Math.PI / 180;
    head.forEach((line, row) => Array.from(line, (letter, column) => {
      const touches = [body[row]?.[column - 1], body[row + 1]?.[column]].some((next) => next && next !== " ");
      if (letter === " " || !touches) return;
      // A row is 1.76 letters high.
      widest = Math.max(widest, Math.abs(turned) * Math.hypot(column - NECK.column, (row - NECK.row) * 1.76));
    }));
  }
  assert.ok(widest > 0 && widest < .4, `${widest} letters`);
});

test("falling snow piles up on the bear, but only so high", () => {
  const left = bare();
  pile(left, 20);
  const early = remaining(left);
  assert.ok(early > 0 && early < 1);
  pile(left, 100_000);
  assert.equal(remaining(left), 1);
  brush(left, 20, 3, 1);
  const brushed = remaining(left);
  pile(left, 20);
  assert.ok(remaining(left) > brushed);
  assert.ok(Math.max(...left) <= 1);
});

test("walking back is the same walk the other way", () => {
  for (let leg = 0; leg < 4; leg++) for (let walked = 0; walked < STRIDE; walked += .5) {
    const [there, back] = [foot(leg, walked, 1), foot(leg, walked - STRIDE * 5, 1)];
    assert.ok(Math.abs(there.forward - back.forward) < 1e-9 && Math.abs(there.lift - back.lift) < 1e-9);
  }
});

test("the snow it pushes is as high when it sets off as later on", () => {
  const pushed = (walked) => path(56, walked) - drift(56 + walked);
  assert.ok(pushed(0) > .5);
  for (const walked of [1, 4, 8, 200]) assert.ok(Math.abs(pushed(walked) - pushed(0)) < 1e-9);
});
