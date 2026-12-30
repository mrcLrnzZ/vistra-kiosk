const STABILITY_WINDOW = 8;
const STABILITY_RATIO = 0.6;
const COOLDOWN_MS = 700;
const LEFT_ZONE = 0.33;
const RIGHT_ZONE = 0.67;

// The two sound gestures need a longer hold: a resting hand can look like a fist.
const HOLD_GESTURES = {
  Thumb_Up: { action: 'Select', holdMs: 500 },
  Pointing_Up: { action: 'Continue', holdMs: 500 },
  Thumb_Down: { action: 'Back', holdMs: 500 },
  Victory: { action: 'Replay', holdMs: 900 },
  Closed_Fist: { action: 'Mute', holdMs: 1500 },
};
const NAVIGATION = new Set(['Select', 'Continue', 'Back']);

/**
 * Turns per-frame predictions into single, deliberate gestures.
 * Times are passed in (ms) so the behaviour can be tested frame by frame.
 */
export function createInterpreter({ onStatus, onGesture }) {
  let samples = [];
  let stable = 'None';
  let holdStart = 0;
  let lastFired = null;
  let cooldownEnd = 0;
  let zone = 'Neutral';

  const steady = (name) => {
    samples = [...samples, name].slice(-STABILITY_WINDOW);
    const count = (g) => samples.filter((s) => s === g).length;
    const best = samples.reduce((a, b) => (count(b) > count(a) ? b : a));
    return count(best) / samples.length >= STABILITY_RATIO ? best : 'None';
  };

  return {
    lost(now) {
      samples = [];
      stable = 'None';
      lastFired = null;
      zone = 'Neutral';
      onStatus({ hand: false, gesture: null, progress: 0, release: false, ready: now >= cooldownEnd });
    },

    seen(name, landmarks, now) {
      const previous = stable;
      stable = steady(name);
      if (stable !== previous) holdStart = now;
      if (stable === 'None') lastFired = null; // hand relaxed, same gesture may fire again

      const ready = now >= cooldownEnd;
      const held = HOLD_GESTURES[stable];
      let fired = null;
      let progress = 0;

      if (held && lastFired !== stable && ready) {
        progress = Math.min(1, (now - holdStart) / held.holdMs);
        if (progress === 1) {
          fired = held.action;
          lastFired = stable;
        }
      }

      const x = 1 - landmarks.reduce((sum, p) => sum + p.x, 0) / landmarks.length; // mirrored
      const nextZone = x < LEFT_ZONE ? 'Previous' : x > RIGHT_ZONE ? 'Next' : 'Neutral';
      if (!fired && ready && !NAVIGATION.has(held?.action) && zone === 'Neutral' && nextZone !== 'Neutral') {
        fired = nextZone;
      }
      zone = nextZone;

      if (fired) cooldownEnd = now + COOLDOWN_MS;
      onStatus({
        hand: true,
        gesture: held?.action ?? null,
        progress: Math.round(progress * 10) / 10,
        release: Boolean(held) && lastFired === stable,
        ready: now >= cooldownEnd,
      });
      if (fired) onGesture(fired);
    },
  };
}
