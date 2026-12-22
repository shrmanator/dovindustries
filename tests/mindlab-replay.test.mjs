import assert from "node:assert/strict";
import { test } from "node:test";
import { sampleRecordedPose, worldToDiagram } from "../src/utils/mindlab-replay.ts";
import { loopedTime, sightArea } from "../src/utils/mindlab-sight.ts";
import { mindlabRecordedRun, mindlabSeekerTrack } from "../src/content/mindlab-discovery-run.ts";

function contains(area, { x, y }) {
  return area.reduce((inside, a, i) => {
    const b = area.at(i - 1);
    return (a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x ? !inside : inside;
  }, false);
}

test("positions clamp to real samples and interpolate facing through the shortest turn", () => {
  const track = [[1, 2, 4, 350, false], [3, 6, 8, 10, true]];
  assert.deepEqual(sampleRecordedPose(track, 0), { x: 2, z: 4, facing: 350, visible: false });
  assert.deepEqual(sampleRecordedPose(track, 2), { x: 4, z: 6, facing: 360, visible: false });
  assert.deepEqual(sampleRecordedPose(track, 8), { x: 6, z: 8, facing: 10, visible: true });
});

test("visibility changes at recorded sightings rather than between samples", () => {
  assert.equal(sampleRecordedPose(mindlabSeekerTrack, 114.82).visible, false);
  assert.equal(sampleRecordedPose(mindlabSeekerTrack, 114.83).visible, true);
  assert.equal(sampleRecordedPose(mindlabSeekerTrack, 117.72).visible, false);
  assert.equal(sampleRecordedPose(mindlabSeekerTrack, 118.29).visible, true);
});

test("the drawn light agrees with recorded sightings, apart from two degrees at its edge", () => {
  const [personX, personZ] = mindlabRecordedRun.person;
  const person = worldToDiagram(personX, personZ);
  const clear = mindlabSeekerTrack.filter(([, x, z, facing]) => {
    const bearing = Math.atan2(personX - x, personZ - z) * 180 / Math.PI;
    return Math.abs(Math.abs((bearing - facing + 540) % 360 - 180) - 35) > 2;
  });
  assert.ok(clear.length >= mindlabSeekerTrack.length - 3);
  for (const [time, x, z, facing, visible] of clear)
    assert.equal(contains(sightArea(worldToDiagram(x, z), facing), person), visible, `at ${time}`);
});

test("walls stop the light but doorways let it through", () => {
  const facingWall = sightArea({ x: 450, y: 420 }, 270);
  assert.ok(facingWall.slice(1).every(point => point.x >= 390 - 1e-6 || (point.y > 268 && point.y < 340)));
  assert.ok(sightArea({ x: 450, y: 304 + 10 }, 270).some(point => point.x < 390));
});

test("the replay loops within the recording and rests on its last frame", () => {
  assert.equal(loopedTime(0, 100, 110), 100);
  assert.equal(loopedTime(11, 100, 110), 110);
  assert.equal(loopedTime(12, 100, 110), 100);
});

test("world coordinates preserve room and doorway geometry", () => {
  assert.deepEqual(worldToDiagram(-12, 8), { x: 90, y: 64 });
  assert.deepEqual(worldToDiagram(12, -8), { x: 810, y: 544 });
  assert.deepEqual(worldToDiagram(4, 0), { x: 570, y: 304 });
});
