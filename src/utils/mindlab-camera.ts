// Hugs the outer walls so the plan lines up with the panel text.
const overview = [88, 62, 724, 484] as const;
const settledAt = 2750;
const subjectView = [315, 305, 400, 400 * overview[3] / overview[2]] as const;

/** The seeker stands at the edge of the opening close-up, where its label would be cut off. */
export function showsSeekerLabel(elapsedMs: number, reducedMotion = false) {
  return elapsedMs >= (reducedMotion ? 2000 : settledAt);
}

export function mindlabViewBox(elapsedMs: number, reducedMotion = false) {
  const elapsed = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const focus = elapsed < 2000 ? 1 : reducedMotion ? 0 : Math.max(0, 1 - (elapsed - 2000) / (settledAt - 2000));
  return overview.map((value, index) => value + (subjectView[index] - value) * focus).join(" ");
}
