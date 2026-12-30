import test from 'node:test';
import assert from 'node:assert/strict';
import { createInterpreter } from '../src/gestures/interpreter.js';

const FRAME_MS = 66;

function camera() {
  const fired = [];
  let status = {};
  let now = 10000;
  const interpreter = createInterpreter({
    onStatus: (next) => { status = next; },
    onGesture: (name) => fired.push(name),
  });
  return {
    fired,
    status: () => status,
    /** Show a hand for a while. x is where the visitor sees it: 0 left, 1 right. */
    show(name, ms, x = 0.5) {
      for (let t = 0; t < ms; t += FRAME_MS) {
        now += FRAME_MS;
        interpreter.seen(name, [{ x: 1 - x, y: 0.5 }], now); // camera image is not mirrored
      }
    },
    remove() { now += FRAME_MS; interpreter.lost(now); },
  };
}

for (const [pose, action] of [['Thumb_Up', 'Select'], ['Pointing_Up', 'Continue'], ['Thumb_Down', 'Back'], ['Victory', 'Replay'], ['Closed_Fist', 'Mute']]) {
  test(`${pose} fires ${action} once, however long it is held`, () => {
    const cam = camera();
    cam.show(pose, 6000);
    assert.deepEqual(cam.fired, [action]);
    assert.equal(cam.status().release, true);
  });
}

test('a brief pose does nothing', () => {
  const cam = camera();
  cam.show('Thumb_Up', 300);
  cam.show('None', 1000);
  assert.deepEqual(cam.fired, []);
});

test('a resting fist needs a longer hold than a thumbs up', () => {
  const cam = camera();
  cam.show('Closed_Fist', 1000);
  assert.deepEqual(cam.fired, []);
});

test('relaxing the hand lets the same gesture fire again', () => {
  const cam = camera();
  cam.show('Thumb_Up', 1000);
  cam.show('None', 1000);
  cam.show('Thumb_Up', 1000);
  assert.deepEqual(cam.fired, ['Select', 'Select']);
});

test('left and right follow the direction the visitor sees', () => {
  const cam = camera();
  cam.show('Open_Palm', 500, 0.5);
  cam.show('Open_Palm', 1500, 0.2);
  cam.show('Open_Palm', 1000, 0.5);
  cam.show('Open_Palm', 1500, 0.8);
  assert.deepEqual(cam.fired, ['Previous', 'Next']);
});

test('a thumbs up held off centre selects without also moving', () => {
  const cam = camera();
  cam.show('Thumb_Up', 400, 0.5);
  cam.show('Thumb_Up', 2500, 0.8);
  assert.deepEqual(cam.fired, ['Select']);
});

test('taking the hand away clears the progress', () => {
  const cam = camera();
  cam.show('Thumb_Up', 400);
  cam.remove();
  assert.equal(cam.status().hand, false);
  assert.equal(cam.status().progress, 0);
});
