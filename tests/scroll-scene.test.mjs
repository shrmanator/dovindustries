import assert from "node:assert/strict";
import { test } from "node:test";
import { duration, frame, rows, spell } from "../src/utils/bear-art.ts";
import { approach, portion } from "../src/utils/scroll-scene.ts";
import { unpackFrames } from "../src/utils/frame-pack.ts";

test("a scene stays between its start and its end", () => {
  assert.equal(portion(-3, .2, 1.2), 0);
  assert.equal(portion(2, 1, 3), .5);
  assert.equal(portion(9, .2, 1.2), 1);
});

test("a jump plays out at a limited speed and then arrives exactly", () => {
  let shown = 0;
  let seconds = 0;
  while (shown !== 1 && seconds < 5) {
    const next = approach(shown, 1, 1 / 60, .9);
    assert.ok(next > shown && next - shown <= .9 / 60 + 1e-9);
    shown = next;
    seconds += 1 / 60;
  }
  assert.equal(shown, 1);
  assert.ok(seconds > 1.1 && seconds < 2.5);
});

test("a frame pack gives back each frame whole and in order", async () => {
  const file = new Uint8Array([2, 0, 0, 0, 1, 0, 0, 0, 3, 0, 0, 0, 9, 5, 6, 7]);
  const frames = await Promise.all(unpackFrames(file.buffer).map(async (frame) => [...new Uint8Array(await frame.arrayBuffer())]));
  assert.deepEqual(frames, [[9], [5, 6, 7]]);
});

test("the closing bear keeps its shape and ends on the contact address", () => {
  const word = "contact@dovindustries.com";
  const drawn = spell(word);
  assert.deepEqual(drawn.map((row) => row.replace(/\S/g, "#")), rows);
  assert.ok(drawn.join("").replace(/\s/g, "").startsWith(word + word));
  assert.equal(frame(duration, undefined, drawn), drawn.join("\n"));
  assert.equal(frame(duration), rows.join("\n"));
});
