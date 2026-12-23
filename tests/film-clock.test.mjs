import assert from "node:assert/strict";
import test from "node:test";
import { nextFrame } from "../src/utils/film-clock.ts";

const film = { hold: 100, last: 120, perSecond: 10 };

test("a film plays by itself and waits at its hold frame", () => {
  assert.equal(nextFrame(0, 0, .5, film), 5);
  assert.equal(nextFrame(98, 0, 1, film), 100);
  assert.equal(nextFrame(100, 0, 1, film), 100);
});

test("scrolling moves a film along but never pulls it back before the hold", () => {
  assert.equal(nextFrame(10, 60, .1, film), 60);
  assert.equal(nextFrame(60, 20, .1, film), 61);
});

test("the ending follows scrolling both ways", () => {
  assert.equal(nextFrame(100, 110, .1, film), 110);
  assert.equal(nextFrame(120, 105, .1, film), 105);
  assert.equal(nextFrame(120, 40, .1, film), 100);
  assert.equal(nextFrame(100, 500, .1, film), 120);
});
