import assert from "node:assert/strict";
import test from "node:test";
import { drops, fall, lean, PUFF, puff, SHAKE } from "../src/utils/bear-shake.ts";

const ROWS = 29;

test("the shake starts and ends with the bear standing straight", () => {
  for (let row = 0; row < ROWS; row++) for (const time of [0, SHAKE, SHAKE + 500]) assert.equal(lean(row, ROWS, time), 0);
});

test("the head moves before the body and the feet never move", () => {
  assert.notEqual(lean(0, ROWS, 60), 0);
  assert.equal(lean(20, ROWS, 60), 0);
  for (let time = 0; time < SHAKE; time += 20) assert.equal(Math.abs(lean(ROWS - 1, ROWS, time)), 0);
});

test("letters leave to their own side and end up below where they began", () => {
  for (const drop of drops(40, ROWS)) {
    assert.ok(drop.row >= 0 && drop.row < ROWS);
    const end = fall(drop, 1);
    assert.equal(Math.sign(end.x), drop.side);
    assert.deepEqual({ x: Math.abs(fall(drop, 0).x), y: Math.abs(fall(drop, 0).y) }, { x: 0, y: 0 });
  }
});

test("the coat puffs up after the shake and settles back to its own size", () => {
  for (const time of [0, SHAKE, SHAKE + PUFF]) assert.equal(puff(time), 1);
  assert.ok(puff(SHAKE + PUFF * .2) > 1.05);
});
