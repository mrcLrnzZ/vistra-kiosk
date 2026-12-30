// Spoken guidance through the browser's speech synthesis.

import { useSyncExternalStore } from 'react';

let muted = false;
let voice = null;
let lastText = '';
const listeners = new Set();

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

/** Pick a US English voice, preferring one installed locally so it works offline. */
export function initVoiceService() {
  if (!synth) return;
  const pick = () => {
    const english = synth.getVoices().filter((v) => v.lang.startsWith('en-US'));
    voice = english.find((v) => v.localService) ?? english[0] ?? null;
  };
  pick();
  synth.onvoiceschanged = pick;
}

/** Speak, replacing anything already playing. Resolves when finished or cut off. */
export function speak(text) {
  lastText = text;
  if (!synth || muted) return Promise.resolve();
  synth.cancel();
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.lang = 'en-US';
    if (voice) utterance.voice = voice;
    utterance.onend = resolve;
    utterance.onerror = resolve;
    synth.speak(utterance);
  });
}

export const stopSpeaking = () => synth?.cancel();

export function replay() {
  if (muted) setMuted(false);
  if (lastText) speak(lastText);
}

export function setMuted(next) {
  muted = next;
  if (muted) stopSpeaking();
  listeners.forEach((listener) => listener());
}
export const toggleMuted = () => setMuted(!muted);

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useMuted = () => useSyncExternalStore(subscribe, () => muted);
