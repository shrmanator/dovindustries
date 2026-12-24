import assert from "node:assert/strict";
import test from "node:test";
import { rows } from "../src/utils/bear-art.ts";
import { back, brush, drift, fresh, path, remaining } from "../src/utils/bear-snow.ts";
import { bob, foot, pieces, STRIDE } from "../src/utils/bear-walk.ts";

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
  const left = fresh();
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
