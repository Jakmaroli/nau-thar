import test from 'node:test';
import assert from 'node:assert/strict';
import { Calls, FORM } from '../public/form.js';
import { CAST } from '../public/lines.js';
import { CODES } from '../public/tongues.js';

// Plays a squat, given as [depth, seconds] steps, at 30 pictures a second.
const squat = (calls, steps, at = 0) => {
  const heard = [];
  let a = 0, t = at;
  for (const [to, secs] of steps) for (let i = 1, n = Math.round(secs * 30), from = a; i <= n; i++) { a = from + ((to - from) * i) / n; const c = calls.push(a, (t += 1 / 30)); if (c) heard.push(c); }
  return heard;
};
test('stopping on the way down and then going deeper brings both calls', () => {
  assert.deepEqual(squat(new Calls(), [[0.55, 0.5], [0.56, 0.6], [1.15, 0.4], [0, 0.7]]), ['more', 'yes']);
});
test('a deep squat in one go needs no help, fast or slow', () => {
  for (const s of [0.3, 0.8, 2, 4]) assert.deepEqual(squat(new Calls(), [[1.25, s], [1.25, 1], [0, s]]), []);
});
test('someone who gives up is told once, and is not praised', () => {
  assert.deepEqual(squat(new Calls(), [[0.5, 0.4], [0.5, 2], [0.45, 2], [0, 0.5]]), ['more']);
});
test('coming back up is not a stop, and standing with soft knees is not a squat', () => {
  assert.deepEqual(squat(new Calls(), [[0.6, 0.3], [0, 0.6]]), []);
  assert.deepEqual(squat(new Calls(), [[1.2, 0.5], [0.5, 0.3], [0.5, 1], [0, 0.4]]), []);
  assert.deepEqual(squat(new Calls(), [[0.3, 0.3], [0.3, 5], [0, 0.4]]), []);
});
test('the next squat starts afresh', () => {
  const c = new Calls(), one = [[0.5, 0.4], [0.5, 0.6], [1.15, 0.3], [0, 0.5], [0, 0.5]];
  assert.deepEqual([...squat(c, one), ...squat(c, one, 10)], ['more', 'yes', 'more', 'yes']);
});
test('Bhima has every line in every language', () => {
  for (const kind in FORM) { assert.equal(CAST.bhima[kind].length, CODES.length); CAST.bhima[kind].forEach((l) => assert.ok(l.say && l.rom && !/undefined/.test(l.say + l.rom))); }
});
