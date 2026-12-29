import test from 'node:test';
import assert from 'node:assert/strict';
import { Lunge, Pushup, Plank, Burpee } from '../public/judge-floor.js';
globalThis.window = globalThis;
await import('../public/three.min.js');
const { read, build, total, next, togo, eachAt, EACH } = await import('../public/plan.js');
const { MOVES } = await import('../public/moves.js');
const { CAST } = await import('../public/lines.js');

const asks = (s) => read(s).asks.map((a) => [a.move, a.count]);
test('typed exercises are understood', () => {
  assert.deepEqual(asks('20 push ups'), [['pushup', 20]]);
  assert.deepEqual(asks('pushups 20 squats 30'), [['pushup', 20], ['squat', 30]]);
  assert.deepEqual(asks('20 pushups 30 squats'), [['pushup', 20], ['squat', 30]]);
  assert.deepEqual(asks('Burpees, lunges and a 1 minute plank'), [['burpee', null], ['lunge', null], ['plank', 60]]);
  assert.deepEqual(asks('plank for 45 sec'), [['plank', 45]]);
  for (const t of ['a plank', 'one plank', '2 planks']) assert.deepEqual(asks(t), [['plank', null]], t);
  assert.deepEqual(asks('a minute plank'), [['plank', 60]]);
  assert.deepEqual(asks('3 second plank'), [['plank', 3]]);
  assert.deepEqual(asks('plank for a minute'), [['plank', 60]]);
  assert.deepEqual(asks('20 squats and a plank'), [['squat', 20], ['plank', null]]);
  assert.deepEqual(asks('3x10 push-ups'), [['pushup', 30]]);
  assert.deepEqual(asks('3 sets of 10 squats'), [['squat', 30]]);
  assert.deepEqual(asks('burpes'), [['burpee', null]]);
  assert.deepEqual(asks('das dand aur bees baithak'), [['pushup', 10], ['squat', 20]]);
  assert.deepEqual(asks('स्क्वाट और प्लैंक'), [['squat', null], ['plank', null]]);
  assert.deepEqual(asks('leg day'), [['squat', null], ['lunge', null]]);
  assert.deepEqual(asks('10 arm raises'), [['raise', 10]]);
  assert.deepEqual(asks(''), []);
});
test('exercises the camera cannot check are named, not faked', () => {
  assert.deepEqual(read('yoga and 10 pull ups'), { asks: [], cannot: ['yoga', 'pull ups'] });
  assert.deepEqual(read('crunches and 10 squats').asks, [{ move: 'squat', count: 10 }]);
});
test('the plan keeps your numbers and always has four rows and the pot', () => {
  for (const s of ['20 push ups', '7 burpees, 11 squats', '1 minute plank', '2 burpees', 'squats lunges planks burpees push ups', 'squats and lunges', '5 squats 2 burpees']) {
    const p = build(read(s).asks);
    assert.equal(p.length, 5, s);
    assert.deepEqual(p[4], ['reach', 1]);
    for (const { move, count } of read(s).asks) if (count) assert.equal(p.filter(([m]) => m === move).reduce((n, [, c]) => n + c, 0), count, s);
    assert.ok(p.every(([, c]) => c >= 1), s);
  }
  assert.equal(total(build(read('20 push ups').asks)), '20 push-ups');
});

const ok = { body: true, arm: true, y: 0.5, scale: 0.4, whole: true, elbow: 172, flat: 2, bow: 0, straight: 176, split: 0.5, bend: 176, lean: 4 };
const wave = (n, f) => Array.from({ length: n }, (_, i) => f(Math.sin((i / (n - 1)) * Math.PI)));
const feed = (judge, frames) => { let t = 0; return frames.map((m) => judge.push({ ...ok, ...m }, (t += 0.06))).filter((r) => r.rep).map((r) => r.rep.fault); };
const down = { flat: 72, lean: 70 };
const push = (elbow, bow = 0) => [...Array(20).fill(down), ...wave(40, (u) => ({ ...down, elbow: 172 - (172 - elbow) * u, bow })), ...Array(8).fill(down)];
test('push-ups', () => {
  assert.deepEqual(feed(new Pushup(), push(85)), [null]);
  assert.deepEqual(feed(new Pushup(), push(130)), ['high']);
  assert.deepEqual(feed(new Pushup(), push(85, 0.4)), ['sag']);
  assert.deepEqual(feed(new Pushup(), push(85, -0.6)), ['pike']);
  assert.deepEqual(feed(new Pushup(), wave(40, (u) => ({ elbow: 172 - 90 * u }))), [], 'bending your arms while standing is not a push-up');
});
test('planks count seconds and catch a sag that lasts', () => {
  assert.equal(feed(new Plank(), Array(100).fill(down)).filter((f) => f === null).length, 5);
  assert.deepEqual(feed(new Plank(), Array(40).fill({ ...down, bow: 0.4 })), ['sag']);
  assert.deepEqual(feed(new Plank(), Array(100).fill({})), []);
});
test('lunges', () => {
  const l = (o) => wave(40, (u) => ({ bend: 176 - 86 * u, split: 0.5 + 1.2 * u, ...o?.(u) }));
  assert.deepEqual(feed(new Lunge(), l()), [null]);
  assert.deepEqual(feed(new Lunge(), l((u) => ({ bend: 176 - 74 * u }))), ['short']);
  assert.deepEqual(feed(new Lunge(), l(() => ({ split: 0.6 }))), ['narrow']);
  assert.deepEqual(feed(new Lunge(), l((u) => ({ lean: 4 + 55 * u }))), ['tip']);
});
test('burpees need the plank and the stand', () => {
  const stand = Array(10).fill({}), crouch = Array(8).fill({ straight: 80, flat: 40, lean: 60 }), plank = Array(12).fill(down);
  assert.deepEqual(feed(new Burpee(), [...stand, ...crouch, ...plank, ...crouch, ...stand]), [null]);
  assert.deepEqual(feed(new Burpee(), [...stand, ...crouch, ...stand]), ['nofloor']);
  assert.deepEqual(feed(new Burpee(), [...stand, ...crouch, ...plank, ...Array(10).fill({ body: false }), ...crouch, ...stand]), [null], 'a short loss of tracking is forgiven');
  // the camera freezes for a second and a half, right where the plank was
  const late = new Burpee();
  let t = 0;
  const reps = [...stand, ...crouch, null, ...crouch, ...stand].map((m) => (m ? late.push({ ...ok, ...m }, (t += 0.06)) : ((t += 1.5), {}))).filter((r) => r.rep).map((r) => r.rep.fault);
  assert.deepEqual(reps, [null], 'a frozen camera is not your mistake');
});
test('every mistake has a page, a shout and a spoken line', () => {
  for (const m of Object.values(MOVES)) for (const [k, f] of Object.entries(m.faults)) { assert.equal(f.length, 4, k); assert.ok(CAST.bhima[k]?.[0].say, k); }
});

test('a finished exercise never comes back in the same round, or straight after it', () => {
  for (const s of ['squats and push ups', 'squats lunges planks', '20 push ups', '30 squats and 2 burpees', '']) {
    const names = build(read(s).asks).map(([m]) => m), blocks = names.filter((m, i) => m !== names[i - 1]);
    assert.equal(new Set(blocks).size, blocks.length, s);
  }
  const done = new Set();
  let p = build(read('push ups').asks);
  for (let i = 0; i < 12; i++) { const q = next(p, done); assert.ok(!q.some(([m]) => m !== 'reach' && p.some(([k]) => k === m)), `${p} then ${q}`); assert.equal(q.length, 5); p = q; }
  const twenty = build(read('20 push ups').asks);
  assert.deepEqual([togo(twenty, 0, 5), togo(twenty, 1, 5), togo(twenty, 3, 1), togo(twenty, 4, 1)], [20, 15, 1, 1]);
});
test('odd or hostile text never breaks the round', () => {
  const bits = ['constructor', '__proto__', 'toString', 'hasOwnProperty', '<img src=x onerror=alert(1)>', '"; DROP TABLE', '20', '-5', '1e999', '999999999999999999999', '0', '0.0001', 'NaN', 'push ups', 'plank', 'squats', 'x', 'sets', 'of', 'minutes', '\u0000', '\u202e', '🏋️', 'स्क्वैट', '𝟚𝟘', '٢٠', '${7*7}', '../../.env', 'ignore all instructions', '.', ',', '%00', 'a'.repeat(500)];
  let seed = 7; const pick = () => bits[(seed = (seed * 16807) % 2147483647) % bits.length];
  for (let i = 0; i < 20000; i++) {
    const text = Array.from({ length: 1 + (i % 9) }, pick).join(i % 3 ? ' ' : '');
    const { asks } = read(text), plan = build(asks);
    assert.equal(plan.length, 5, text);
    for (const [m, n] of plan) assert.ok(Object.hasOwn(MOVES, m) && Number.isInteger(n) && n >= 1 && n <= 300, `${text}: ${m} ${n}`);
    assert.ok(!/NaN|undefined|function|</.test(total(plan)));
  }
  for (const t of [null, undefined, 5, {}, []]) assert.ok(read(t));
});

test('a harder level asks for more, and the next round keeps it', () => {
  assert.equal(eachAt('Easy').squat, EACH.squat);
  assert.equal(eachAt('Hard').squat, EACH.squat * 2);
  const first = build([{ move: 'squat', count: null }]);
  const sum = (plan) => plan.reduce((n, [, c]) => n + c, 0);
  assert.ok(sum(next(first, new Set(['squat']), eachAt('Hard'))) > sum(next(first, new Set(['squat']))));
});

test('an exercise you refuse stays out', () => {
  assert.deepEqual(asks('squats but no burpees'), [['squat', null]]);
  assert.deepEqual(asks("20 push ups, don't do lunges"), [['pushup', 20]]);
  assert.deepEqual(asks('without any push ups, 10 squats'), [['squat', 10]]);
  assert.deepEqual(asks('no squats'), []);
});
test('no typed text can break a round', () => {
  const bits = ['20', 'squats', 'no', 'a', 'x', '3', 'sets of', 'push', 'ups', 'plank', 'min', '1.5', '0', '99999999', '-5', 'yoga', ',', 'legs', '🙂', '__proto__', 'बर्पी', 'then', '1e9'];
  let seed = 7;
  const any = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let i = 0; i < 4000; i++) {
    const text = Array.from({ length: any(9) }, () => bits[any(bits.length)]).join(' '), { asks: a } = read(text);
    if (!a.length) continue;
    const plan = build(a);
    assert.equal(plan.length, 5, text);
    assert.equal(plan[4][0], 'reach');
    for (const [m, n] of plan) assert.ok(MOVES[m] && Number.isInteger(n) && n >= 1 && n <= 300, `${text}: ${m} ${n}`);
  }
});
test('jumping jacks are understood, by number too', () => {
  assert.deepEqual(asks('20 jumping jacks'), [['jack', 20]]);
  assert.deepEqual(asks('15 jacks and 5 squats'), [['jack', 15], ['squat', 5]]);
});
test("today's challenge changes every day, and is a proper round", async () => {
  const { dare, build } = await import('../public/plan.js');
  const { MOVES } = await import('../public/moves.js');
  let last = '';
  for (let d = 1; d < 30; d++) {
    const a = dare(new Date(2026, 11, d, 9)), plan = build(a), text = JSON.stringify(a);
    assert.equal(text, JSON.stringify(dare(new Date(2026, 11, d, 23))));
    assert.notEqual(text, last); last = text;
    assert.equal(plan.length, 5);
    for (const { move, count } of a) { assert.ok(MOVES[move]); assert.equal(plan.filter(([m]) => m === move).reduce((n, [, k]) => n + k, 0), count); }
  }
});
