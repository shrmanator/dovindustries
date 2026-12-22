export type Point = { x: number; y: number };
type Wall = readonly [x1: number, y1: number, x2: number, y2: number];

// The game's own vision settings: 12 metres, 35 degrees either side. One metre is 30 diagram units.
const SIGHT_RANGE = 360;
const HALF_ANGLE = 35;

export const houseWalls: readonly Wall[] = [
  [90, 64, 810, 64], [810, 64, 810, 544], [810, 544, 90, 544], [90, 544, 90, 64],
  [390, 64, 390, 268], [390, 340, 390, 544], [390, 304, 540, 304], [600, 304, 810, 304],
  [600, 64, 600, 169], [600, 241, 600, 304],
];

function distanceToWall(eye: Point, dx: number, dy: number, [x1, y1, x2, y2]: Wall) {
  const [wallX, wallY] = [x2 - x1, y2 - y1];
  const cross = dx * wallY - dy * wallX;
  if (Math.abs(cross) < 1e-9) return Infinity;
  const distance = ((x1 - eye.x) * wallY - (y1 - eye.y) * wallX) / cross;
  const along = ((x1 - eye.x) * dy - (y1 - eye.y) * dx) / cross;
  return distance >= 0 && along >= -1e-9 && along <= 1 + 1e-9 ? distance : Infinity;
}

/** The area lit by a view from `eye`, stopped by walls. Facing is in degrees clockwise from up. */
export function sightArea(eye: Point, facing: number): Point[] {
  const area = [eye];
  for (let offset = -HALF_ANGLE; offset <= HALF_ANGLE; offset += .5) {
    const angle = (facing + offset) * Math.PI / 180;
    const [dx, dy] = [Math.sin(angle), -Math.cos(angle)];
    const reach = Math.min(SIGHT_RANGE, ...houseWalls.map(wall => distanceToWall(eye, dx, dy, wall)));
    area.push({ x: eye.x + dx * reach, y: eye.y + dy * reach });
  }
  return area;
}

const LOOP_SECONDS = 12;
const HOLD_SECONDS = 2.5;

/** Maps seconds on the page to the recording, slowed down, with a pause on the last frame. */
export function loopedTime(seconds: number, start: number, end: number) {
  const moment = seconds % LOOP_SECONDS;
  return start + (end - start) * Math.min(1, moment / (LOOP_SECONDS - HOLD_SECONDS));
}
