// Progress through a sensor's animated guide. A reading may only start once
// advance() returns null, which needs every step to have been watched.

export const startGuide = () => ({ step: 0, watched: -1 });

/** Has the current step's animation played through at least once? */
export const isWatched = ({ step, watched }) => watched >= step;

export const markWatched = (guide) => ({ ...guide, watched: Math.max(guide.watched, guide.step) });

/** The next position, the same guide if the step is not watched yet, or null when finished. */
export function advance(guide, total) {
  if (!isWatched(guide)) return guide;
  return guide.step + 1 < total ? { ...guide, step: guide.step + 1 } : null;
}

export const goBack = (guide) => ({ ...guide, step: Math.max(0, guide.step - 1) });
