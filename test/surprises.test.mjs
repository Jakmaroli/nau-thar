import test from 'node:test';
import assert from 'node:assert/strict';
import { surprises } from '../public/kuch-nahi/surprises.js';

const ALL = ['back', 'tunnel', 'rush', 'call', 'ulta', 'gold', 'chaos', 'monkey'];

test('the monkey comes at most once a stop, and no surprise returns at once', () => {
  for (let game = 0; game < 300; game++) {
    const s = surprises(ALL);
    let last = [];
    for (let stop = 0; stop < 5; stop++) {
      s.arrive(stop);
      const seen = Array.from({ length: 12 }, () => s.next());
      assert.ok(seen.every((k) => ALL.includes(k)));
      assert.ok(seen.filter((k) => k === 'monkey').length <= 1);
      for (const k of seen) { assert.ok(!last.includes(k), `${k} came back too soon`); last = [...last, k].slice(-2); }
      if (stop < 1) assert.ok(!seen.includes('ulta') && !seen.includes('call'));
      if (stop < 2) assert.ok(!seen.includes('chaos'));
    }
  }
});

test('a stop can open with chaos', () => {
  const s = surprises(ALL);
  s.arrive(3, 'chaos');
  assert.equal(s.next(), 'chaos');
  assert.notEqual(s.next(), 'chaos');
});
