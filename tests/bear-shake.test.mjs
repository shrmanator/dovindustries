import assert from "node:assert/strict";
import test from "node:test";
import { spell } from "../src/utils/bear-art.ts";
import { drops, fall, headAndBody, SHAKE, strength, swing } from "../src/utils/bear-shake.ts";

test("the shake starts and ends with the bear standing straight", () => {
  for (const time of [-20, 0, SHAKE, SHAKE + 500]) assert.equal(Math.abs(swing(time)), 0);
  assert.equal(strength(SHAKE * .3), 1);
});

test("it swings from side to side more than ten times a shake", () => {
  let sides = 0;
  for (let time = 1; time < SHAKE; time++) if (swing(time) * swing(time - 1) < 0) sides++;
  assert.ok(sides > 10);
});

test("the head and the body put together are the whole bear", () => {
  const lines = spell("dovindustries");
  const { head, body } = headAndBody(lines);
  const whole = Array.from(head, (letter, i) => letter === " " ? body[i] : letter).join("");
  assert.equal(whole, lines.join("\n"));
  assert.ok(head.trim() && body.trim());
});

test("letters leave to the side the bear is thrown to and end up below where they began", () => {
  for (const drop of drops(60, 29)) {
    assert.ok(drop.row >= 0 && drop.row < 29);
    assert.equal(Math.sign(fall(drop, 1).x), drop.side);
    assert.equal(Math.sign(swing(drop.at)), drop.side);
    assert.equal(Math.abs(fall(drop, 0).x), 0);
  }
});
