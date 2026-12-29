import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, Reel, depth } from '../public/reel.js';
import { ROUND, sample } from '../public/watch.js';

test('the film has one counted rep for every rep in the round, bargaining and all', () => {
  const asked = ROUND.map(() => 0);
  let at = 0;
  const g = new Proxy({}, { get: (_, k) => ({
    exercise: (i) => { at = i; },
    rep: function* () { asked[at]++; },
    reach: function* () { asked[at]++; },
    rest: function* () {},
  })[k] || (() => {}) });
  for (const _ of sample(g));
  assert.deepEqual(ROUND.map((_, i) => PARTS.filter((p) => p.of === i).reduce((n, p) => n + p.reps.length, 0)), asked);
});
test('the parts follow each other, and every count is inside its own part', () => {
  PARTS.forEach((p, i) => {
    assert.equal(p.at, i ? PARTS[i - 1].end : 0);
    const order = [p.at, ...(p.lead ? [p.lead] : []), ...p.reps, p.idle, p.end];
    assert.deepEqual(order, order.toSorted((a, b) => a - b));
  });
});
test('people move between two counts and stand still while the pyramid talks', () => {
  for (const p of PARTS.filter((p) => p.of !== 4)) {
    let from = p.lead ?? p.at;
    for (const r of p.reps) { let deep = 0; for (let t = from; t < r; t += 0.04) deep = Math.max(deep, depth(t)); assert.ok(deep > 0.4, `${r}`); from = r; }
    for (let t = p.idle + 0.2; t < p.end - 0.2; t += 0.1) assert.ok(depth(t) < 0.2, `${t}`);
  }
});
test('a quiet moment repeats until the next rep is wanted, then the film goes on', () => {
  const v = { currentTime: 0, playbackRate: 1, paused: false, pause() { this.paused = true; }, play() { this.paused = false; return Promise.resolve(); } }, r = new Reel(v);
  r.go(0);
  for (const cue of PARTS[0].reps) { assert.equal(r.cue(), cue); v.currentTime = cue; r.keep(); assert.equal(v.currentTime, cue); }
  v.currentTime = PARTS[0].end - 0.01; r.keep();
  assert.equal(v.currentTime, PARTS[0].idle);
  r.exercise(1); assert.equal(v.currentTime, PARTS[1].at);
  r.exercise(1); assert.equal(r.part, 1);
  v.paused = true; r.keep(); assert.equal(v.paused, false);
});
test('with two copies of the film, a jump waits for the next picture and then swaps', () => {
  const copy = () => ({ currentTime: 0, seeking: false, readyState: 4, paused: true, pause() { this.paused = true; }, play() { this.paused = false; return Promise.resolve(); } });
  const a = copy(), b = copy(), r = new Reel(a, b);
  r.keep();
  assert.equal(b.currentTime, PARTS[0].idle); // the other copy waits where the film will go next
  for (const cue of PARTS[0].reps) { r.cue(); a.currentTime = cue; r.keep(); }
  a.currentTime = PARTS[0].end - 0.01; r.keep();
  assert.equal(r.v, b); assert.equal(b.paused, false); assert.equal(a.paused, true);
  a.seeking = true; r.exercise(1);
  assert.equal(r.v, b); assert.equal(r.time, PARTS[1].at); // still showing the old place, but counting from the new one
  a.seeking = false; r.keep();
  assert.equal(r.v, a); assert.equal(a.currentTime, PARTS[1].at); assert.equal(r.time, PARTS[1].at);
});
