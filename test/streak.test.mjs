import test from 'node:test';
import assert from 'node:assert/strict';
import { pack, unpack } from '../public/streak.js';
import { streak } from '../public/store.js';

const today = '2026-12-28', run = (n, end = today) => Array.from({ length: n }, (_, i) => new Date(Date.parse(end) - (n - 1 - i) * 864e5).toISOString().slice(0, 10));
test('days come back from a link exactly as they went in', () => {
  for (const days of [[today], run(9), [...run(5, '2026-12-20'), '2026-12-23', ...run(2)], run(400), ['2024-02-28', '2024-02-29', '2024-03-01']])
    assert.deepEqual(unpack(pack(days, 'hi'), today), { lang: 'hi', days });
  assert.equal(streak(unpack(pack(run(9), 'en'), today).days, new Date(2026, 11, 28)), 9);
});
test('a long streak still makes a short link, and nothing else is in it', () => {
  assert.match(pack(run(365), 'ta'), /^ta-[0-9a-z]+-a5-a5$/);
  assert.equal(pack([], 'ta'), '');
  assert.equal(pack(['nonsense'], 'ta'), '');
});
test('the order and repeats do not matter', () => assert.equal(pack([today, '2026-12-27', today], 'hi'), pack(['2026-12-27', today], 'hi')));
test('a link that was cut off or made up is refused', () => {
  const code = pack(['2026-12-01', '2026-12-03', ...run(3)], 'hi');
  for (let i = 0; i < code.length; i++) assert.equal(unpack(code.slice(0, i), today), null, code.slice(0, i));
  for (const bad of ['', 'xx-g7k-1-1', 'hi-g7k-zzzz-zzzz', 'hi-g7k-1-1-<b>', 'hi--1-1', 'hi-g7k-0-0', '%', 'x'.repeat(9999)]) assert.equal(unpack(bad, today), null, bad);
});
test('days that have not come yet do not count', () => {
  assert.deepEqual(unpack(pack(run(4, '2026-12-30'), 'hi'), today).days, ['2026-12-27', today]);
  assert.equal(unpack(pack(['2027-01-05'], 'hi'), today), null);
});
