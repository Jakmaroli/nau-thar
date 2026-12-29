// Every word that can be translated must still be the same as the one the games use.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CODES as ALL } from '../public/tongues.js';
import { EN, WRITTEN } from '../public/written.js';
import { written, wanted } from '../public/words.js';
import { LONG } from '../server/long.mjs';
const CODES = ALL.filter((c) => c !== 'en');
globalThis.window = globalThis;
await import('../public/three.min.js');
const { MOVES } = await import('../public/moves.js');
const { EXCUSES } = await import('../public/lines.js');

const file = (f) => readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');
const CODE = ['main.js', 'watch.js', 'index.html', 'kuch-nahi/index.html', 'moves.js', 'lines.js', 'kuch-nahi/main.js', 'plan.js'].map(file).join('\n').replaceAll("\\'", "'");
const known = new Set([...LONG, ...written('hi').keys()]);

test('each language has every button and step, with the same gaps', () => {
  const gaps = (s) => (s.match(/\{\w+\}/g) || []).join();
  assert.deepEqual(Object.keys(WRITTEN).sort(), [...CODES].sort());
  for (const lang of CODES) {
    assert.equal(WRITTEN[lang].length, EN.length, lang);
    WRITTEN[lang].forEach((s, i) => { assert.ok(s); assert.equal(gaps(s), gaps(EN[i]), `${lang} ${EN[i]}`); });
  }
});
test('every translatable word is still used by a game', () => {
  for (const s of [...LONG, ...[...written('hi').keys()].filter((k) => k !== 'Today' && k !== 'Language')]) assert.ok(CODE.includes(s), s);
  assert.equal(new Set(LONG).size, LONG.length);
});
test('the words the games ask for can be translated', () => {
  for (const m of Object.values(MOVES)) for (const s of [m.name, m.far, m.how, ...Object.values(m.faults).flatMap((f) => f.slice(0, 2))]) assert.ok(known.has(s), s);
  for (const s of EXCUSES) assert.ok(known.has(s), s);
  for (const [, , s] of CODE.matchAll(/\bt\((['"])(.+?)\1[,)]/g)) assert.ok(known.has(s), s);
});
test('the screen is in English until a language is picked, or when English is asked for', () => {
  assert.equal(wanted({}), 'en');
  assert.equal(wanted({ lang: 'ta' }), 'ta');
  assert.equal(wanted({ lang: 'ta', words: 'en' }), 'en');
  assert.equal(wanted({ lang: 'xx' }), 'en');
  assert.equal(wanted({ lang: 'en', words: 'own' }), 'en');
});
test('no two parts of the page share a name, so every button does its own job', () => {
  for (const f of ['index.html', 'kuch-nahi/index.html']) {
    const ids = [...readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
  }
});
