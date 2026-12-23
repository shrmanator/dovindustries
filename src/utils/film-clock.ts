type Film = { hold: number; last: number; perSecond: number };

/**
 * The frame to show next. A film plays by itself up to `hold`, and never falls behind the frame that
 * scrolling has reached. Frames after `hold` belong to scrolling alone, in both directions.
 */
export function nextFrame(frame: number, reached: number, seconds: number, { hold, last, perSecond }: Film) {
  if (reached > hold) return Math.min(last, reached);
  return Math.max(reached, Math.min(hold, Math.min(hold, frame) + seconds * perSecond));
}
