import test from 'node:test';
import assert from 'node:assert/strict';
import { KEPT, greeting } from '../public/remember.js';
import { CODES } from '../public/tongues.js';

const today = '2026-12-27', said = (x) => greeting({ today, ...x }).map((g) => `${g.who} ${g.kind} ${g.n}`);
test('a new player is not greeted with memories', () => assert.deepEqual(said({}), []));
test('nobody jokes when it hurt last time', () => assert.deepEqual(said({ last: { sore: true, cat: 'food', deal: 'broken', promise: '2026-12-26' }, day: '2026-12-20', reps: 30 }), ['bhima sore 1']));
test('each of them remembers one thing, two at most', () => {
  assert.deepEqual(said({ last: { cat: 'exam', deal: 'kept' }, day: '2026-12-26', reps: 20 }), ['manju dealkept 1', 'bhima back 3']);
  assert.deepEqual(said({ last: { cat: 'other my shoes' }, day: '2026-12-26', reps: 20 }), ['bhima back 5', 'selvi before 20']);
  assert.deepEqual(said({ day: '2026-12-26', reps: 400 }), ['selvi before 100']);
  assert.deepEqual(said({ day: today, reps: 9, last: { cat: 'animal' } }), ['bhima back 2']);
});
test('promises and missed days', () => {
  assert.deepEqual(said({ last: { promise: today }, day: '2026-12-26', reps: 5 }), ['manju promised 1', 'selvi before 5']);
  assert.deepEqual(said({ last: { promise: '2026-12-25', cat: 'food' }, day: '2026-12-24' }), ['manju late 1', 'bhima back 4']);
  assert.deepEqual(said({ last: { promise: '2026-12-28' }, day: today }), []);
  assert.deepEqual(said({ day: '2026-12-24', reps: 5 }), ['bhima waiting 3', 'selvi before 5']);
  assert.deepEqual(said({ day: '2026-01-01' }), ['bhima waiting 30']);
});
test('every line exists in every language', () => {
  for (const kinds of Object.values(KEPT)) for (const all of Object.values(kinds)) {
    assert.equal(all.length % CODES.length, 0);
    all.forEach((l) => assert.ok(l.say && l.rom && !/[{}]|undefined/.test(l.say + l.rom + l.en)));
  }
});
