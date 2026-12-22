export type RecordedPose = readonly [time: number, x: number, z: number, facing: number, visible: boolean];
export type ReplayPose = { x: number; z: number; facing: number; visible: boolean };
export function sampleRecordedPose(track: readonly RecordedPose[], time: number): ReplayPose {
  if (!track.length) return { x: 0, z: 0, facing: 0, visible: false };
  const last = track.at(-1)!;
  const index = track.findIndex(p => p[0] >= time);
  const target = index < 0 ? last : track[index];
  if (index <= 0) return { x: target[1], z: target[2], facing: target[3], visible: target[4] };
  const prior = track[index - 1];
  const blend = (time - prior[0]) / (target[0] - prior[0]);
  const turn = ((target[3] - prior[3] + 540) % 360) - 180;
  return { x: prior[1] + (target[1] - prior[1]) * blend, z: prior[2] + (target[2] - prior[2]) * blend,
    facing: prior[3] + turn * blend, visible: time >= target[0] ? target[4] : prior[4] };
}

export function worldToDiagram(x: number, z: number) {
  return { x: 450 + x * 30, y: 304 - z * 30 };
}
