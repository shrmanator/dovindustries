import assert from "node:assert/strict";
import { test } from "node:test";
import { sampleRecordedPose, worldToDiagram } from "../src/utils/mindlab-replay.ts";
import { mindlabSeekerTrack } from "../src/content/mindlab-discovery-run.ts";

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

test("world coordinates preserve room and doorway geometry", () => {
  assert.deepEqual(worldToDiagram(-12, 8), { x: 90, y: 64 });
  assert.deepEqual(worldToDiagram(12, -8), { x: 810, y: 544 });
  assert.deepEqual(worldToDiagram(4, 0), { x: 570, y: 304 });
});
