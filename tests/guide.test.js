import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, goBack, isWatched, markWatched, startGuide } from '../src/lib/guide.js';

test('a step cannot be passed before its animation has played', () => {
  const guide = startGuide();
  assert.equal(advance(guide, 3), guide);
});

test('finishing needs every step', () => {
  let guide = startGuide();
  for (let step = 0; step < 3; step += 1) {
    assert.equal(guide.step, step);
    assert.notEqual(advance(guide, 3), null);
    guide = advance(markWatched(guide), 3);
  }
  assert.equal(guide, null);
});

test('going back does not lock steps already watched, or unlock new ones', () => {
  const second = advance(markWatched(startGuide()), 3);
  const back = goBack(second);
  assert.equal(isWatched(back), true);
  assert.equal(isWatched(advance(back, 3)), false);
  assert.equal(goBack(startGuide()).step, 0);
});
