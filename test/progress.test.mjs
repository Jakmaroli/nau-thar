// "Your progress": the numbers must be the real ones, and Bhima may not make any up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { facts, honest, plain, written } from '../public/progress.js';
import { CODES } from '../public/tongues.js';

const now = new Date(2026, 11, 29, 9);
const diary = { days: ['2026-12-20', '2026-12-27', '2026-12-28'], log: { '2026-12-20': { squat: 10, reach: 1 }, '2026-12-28': { squat: 5, pushup: 8, plank: 40 }, '2026-12-29': { lunge: 3 } } };
test('adds up the diary, with planks apart from the reps', () => {
  assert.deepEqual(facts(diary, now), { streak: 2, days: 3, week: 2, reps: 26, best: 13, today: 3, sums: { squat: 15, pushup: 8, plank: 40, lunge: 3 } });
  assert.deepEqual(facts({}, now), { streak: 0, days: 0, week: 0, reps: 0, best: 0, today: 0, sums: {} });
});
test('only whole numbers are sent', () => {
  assert.deepEqual(plain({ streak: 2, days: -4, reps: 'Asha', best: 1e9, today: 1.5, name: 'Asha' }), { streak: 2, days: 0, week: 0, reps: 0, best: 99999, today: 0 });
  assert.deepEqual(Object.values(plain(null)), [0, 0, 0, 0, 0, 0]);
});
test('a sentence with a number that is not yours is thrown away', () => {
  const f = { streak: 5, days: 9, reps: 214, best: 43 };
  for (const s of ['5 days in a row!', 'Five days! 214 reps!', 'लगातार 5 दिन!', 'पाँच दिन, 214 बार!', 'You are the one!', '৫ দিন!']) assert.ok(honest(s, f), s);
  for (const s of ['6 days in a row!', 'छह दिन!', '215 reps!', '12000 reps!', '৬ দিন!']) assert.ok(!honest(s, f), s);
});
test('there is a written line in every language, and it is honest too', () => {
  for (const f of [{ streak: 4, reps: 120 }, { streak: 1, reps: 26 }, { streak: 0, reps: 0 }]) for (const lang of CODES) {
    const l = written(f, lang);
    assert.ok(l.say && l.rom && !/[{}]|undefined/.test(l.say + l.rom + l.en), lang);
    assert.ok(honest(l.say, f), l.say); assert.ok(honest(l.en, f), l.en);
    assert.equal(l.en === '', lang === 'en');
  }
});
