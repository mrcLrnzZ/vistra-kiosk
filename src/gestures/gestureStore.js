// Shared gesture state, kept outside React so 15 camera updates a second only
// re-render the components that show them.
//
// Each screen declares what it can do with useGestureActions(). The dock shows
// those same actions, so on-screen hints can never disagree with behaviour.

import { useEffect, useId, useSyncExternalStore } from 'react';
import { replay, toggleMuted } from '../services/voiceService';

// Sound controls work on every screen
const ALWAYS = { Replay: replay, Mute: toggleMuted };

const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// --- Camera status --------------------------------------------------------

/** camera: loading | ready | error */
let status = { camera: 'loading', hand: false, gesture: null, progress: 0, release: false, ready: true };
let lastActivity = Date.now();

export function setStatus(patch) {
  const next = { ...status, ...patch };
  if (next.hand) lastActivity = Date.now();
  if (Object.keys(next).every((key) => next[key] === status[key])) return;
  status = next;
  notify();
}

export const useGestureStatus = () => useSyncExternalStore(subscribe, () => status);
export const useHandPresent = () => useSyncExternalStore(subscribe, () => status.hand);

export const markActivity = () => { lastActivity = Date.now(); };
export const getLastActivity = () => lastActivity;

// --- Actions --------------------------------------------------------------

const layers = new Map();
let visibleActions = [];
let signature = '';

const topLayer = () => {
  let top = null;
  for (const layer of layers.values()) if (!top || layer.priority >= top.priority) top = layer;
  return top;
};

function refreshActions() {
  const actions = (topLayer()?.actions ?? []).filter(({ hidden }) => !hidden);
  const next = JSON.stringify(actions.map(({ gesture, label, primary }) => [gesture, label, primary]));
  if (next === signature) return;
  signature = next;
  visibleActions = actions.map(({ gesture, label, primary }) => ({ gesture, label, primary }));
  notify();
}

export function emitGesture(gesture) {
  markActivity();
  if (ALWAYS[gesture]) return ALWAYS[gesture]();
  topLayer()?.actions.find((action) => action.gesture === gesture)?.run();
}

/**
 * Declare the gestures available right now. The highest priority layer wins,
 * so overlays silence the screen underneath them. "hidden" actions work without
 * a hint in the dock; use it only for a second gesture that does the same thing.
 * @param {{gesture: string, label: string, run: () => void, primary?: boolean, hidden?: boolean}[]} actions
 */
export function useGestureActions(actions, priority = 0) {
  const id = useId();
  useEffect(() => {
    layers.set(id, { actions, priority });
    refreshActions();
  });
  useEffect(() => () => {
    layers.delete(id);
    refreshActions();
  }, [id]);
}

export const useVisibleActions = () => useSyncExternalStore(subscribe, () => visibleActions);
