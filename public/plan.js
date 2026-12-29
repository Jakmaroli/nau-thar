// Turns what you type, such as "20 push ups and a 1 minute plank", into the four rows of the pyramid.
import { MOVES } from './moves.js';

const WORDS = {
  squat: ['squat', 'squats', 'sqats', 'baithak', 'uthakbaithak', 'situpstandup', 'स्क्वाट', 'स्क्वैट', 'बैठक'],
  lunge: ['lunge', 'lunges', 'longes', 'लंज', 'लंजेस'],
  pushup: ['pushup', 'pushups', 'pressup', 'pressups', 'dand', 'danda', 'पुशअप', 'पुशअप्स', 'पुश-अप', 'दंड'],
  plank: ['plank', 'planks', 'planking', 'प्लैंक', 'प्लांक'],
  burpee: ['burpee', 'burpees', 'burpie', 'burpies', 'burpi', 'burpis', 'बर्पी', 'बर्पीज़'],
  raise: ['armraise', 'armraises', 'armsup', 'raises', 'handraise', 'handraises'],
  jack: ['jumpingjack', 'jumpingjacks', 'jack', 'jacks', 'starjump', 'starjumps', 'जंपिंगजैक', 'जैक'],
};
const GOALS = [
  [/^(legs?|thighs?|glutes?|knees?|pair)$/, ['squat', 'lunge']],
  [/^(chest|triceps?|biceps?|seena)$/, ['pushup']],
  [/^(arms?|shoulders?|upperbody)$/, ['pushup', 'raise']],
  [/^(abs|core|belly|stomach|tummy|pet|sixpack)$/, ['plank']],
  [/^(cardio|hiit|sweat|weightloss|fat|fatloss|fullbody)$/, ['jack', 'burpee', 'squat']],
];
const CANNOT = /^(yoga|crunch|crunches|situps?|pullups?|chinups?|running|run|jog|jogging|skipping|cycling|zumba|dance|dumbbells?|deadlifts?|benchpress|suryanamaskar|mountainclimbers?|highknees|stretch|stretching|swimming|walk|walking)$/;
const NUMBERS = { ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100, five: 5, two: 2, three: 3, four: 4, six: 6, eight: 8, twelve: 12, one: 1, das: 10, bees: 20, paanch: 5, half: 0.5 };
export const EACH = { squat: 5, raise: 6, jack: 10, lunge: 6, pushup: 4, plank: 10, burpee: 3 };
// How much each row asks for, by level. Easy is EACH.
export const LEVELS = { Easy: 1, Medium: 1.5, Hard: 2 };
export const eachAt = (level) => Object.fromEntries(Object.entries(EACH).map(([m, n]) => [m, Math.round(n * (LEVELS[level] || 1))]));
const MOST = { plank: 300 };

// How many letters differ, up to 2. Enough for a typing slip.
function slip(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0, j = 0, n = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++n > 1) return 2;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else { i++; j++; }
  }
  return n + (a.length - i) + (b.length - j);
}
function find(w) {
  for (const m in WORDS) if (WORDS[m].includes(w)) return [m];
  const g = GOALS.find(([r]) => r.test(w));
  if (g) return g[1];
  if (w.length > 4 && !CANNOT.test(w)) for (const m in WORDS) if (WORDS[m].some((k) => k.length > 4 && slip(w, k) < 2)) return [m];
  return null;
}

// Returns { asks: [{ move, count }], cannot: [words] }. count is null when no number was given.
export function read(text) {
  const t = String(text || '').slice(0, 200).toLowerCase().normalize('NFC').replace(/(\d)([^\d\s.])/g, '$1 $2').replace(/([^\d\s.])(\d)/g, '$1 $2').replace(/[,;+&]/g, ' , ').replace(/[^\p{L}\p{M}\p{N}.,\s]/gu, ' ');
  const w = t.split(/\s+/).map((s) => s.replace(/^\.+|\.+$/g, '')).filter(Boolean), asks = [], cannot = [];
  // a number waiting for its exercise, whether it is a time, and the exercise that may still take one
  let num = null, timed = false, after = null, spot = -9;
  // "a plank" and "2 planks" say nothing about how long to hold it
  const fits = (move, n) => move !== 'plank' || timed || n >= 5;
  const add = (moves) => {
    for (const move of moves) {
      let a = asks.find((q) => q.move === move);
      if (!a) asks.push((a = { move, count: null }));
      if (num !== null && fits(move, num)) a.count = (a.count || 0) + num;
      after = num === null ? a : null;
    }
    num = null;
  };
  // "squats but no burpees" must not bring burpees
  const refused = (i) => { while (i > 0 && /^(any|do|t|the|more|want|to|like)$/.test(w[i - 1])) i--; return /^(no|not|without|except|skip|avoid|dont|don|nahi|nahin)$/.test(w[i - 1] || ''); };
  for (let i = 0; i < w.length; i++) {
    const at = i;
    let n = /^\d+(\.\d+)?$/.test(w[i]) ? +w[i] : (Object.hasOwn(NUMBERS, w[i]) ? NUMBERS[w[i]] : null);
    if (/^an?$/.test(w[i]) && /^(min|minute|sec|second|minat)$/.test(w[i + 1] || '')) n = 1;
    if (n !== null) {
      timed = false;
      if ((w[i + 1] === 'x' || w[i + 1] === 'sets' || w[i + 1] === 'set') && /^(of)$/.test(w[i + 2] || '') && +w[i + 3]) { n *= +w[i + 3]; i += 3; }
      else if (w[i + 1] === 'x' && +w[i + 2]) { n *= +w[i + 2]; i += 2; }
      if (/^(m|min|mins|minute|minutes|minat)$/.test(w[i + 1] || '')) { n *= 60; i++; timed = true; }
      else if (/^(s|sec|secs|second|seconds)$/.test(w[i + 1] || '')) { i++; timed = true; }
      const next = w.slice(i + 1, i + 5), soon = next.findIndex((x, k) => find(x) || find(x + (next[k + 1] || '')));
      if (after && (soon < 0 || at === spot + 1)) { if (fits(after.move, n)) after.count = n; after = null; } else num = n;
      continue;
    }
    const three = w.slice(i, i + 3).join(''), pair = w.slice(i, i + 2).join('');
    if (refused(i) && (find(w[i]) || find(pair))) { if (!find(w[i])) i++; num = null; }
    else if (w.length > i + 1 && find(pair) && !find(w[i])) { add(find(pair)); spot = ++i; }
    else if (w.length > i + 1 && WORDS.raise.includes(pair)) { add(['raise']); spot = ++i; }
    else if (find(w[i])) { add(find(w[i])); spot = i; }
    else if (CANNOT.test(pair)) { cannot.push(w.slice(i, i + 2).join(' ')); i++; num = null; }
    else if (CANNOT.test(w[i]) || CANNOT.test(three)) { cannot.push(w[i]); num = null; }
  }
  return { asks: asks.slice(0, 4), cannot };
}

// Four rows, then the reach for the pot. Each exercise is finished before the next one starts, and none comes back.
export function build(asks, each = EACH) {
  const rows = [];
  let n = asks.map((a) => a.count === null ? Infinity : Math.max(1, Math.min(MOST[a.move] || 100, Math.round(a.count))));
  const least = (m) => (m === 'plank' ? 5 : 1), turns = asks.map(() => 0);
  for (let i = 0, idle = 0; rows.length < 4 && idle < asks.length; i++) {
    const k = i % asks.length;
    if (turns[k] && n[k] < least(asks[k].move) * (turns[k] + 1)) { idle++; continue; }
    idle = 0; turns[k]++; rows.push(k);
  }
  rows.sort((a, b) => a - b);
  const left = [...n], t = [...turns];
  const plan = rows.map((k) => {
    const m = asks[k].move, c = left[k] === Infinity ? each[m] : Math.ceil(left[k] / t[k]);
    if (left[k] !== Infinity) left[k] -= c;
    t[k]--;
    return [m, c];
  });
  while (plan.length < 4) plan.push(['raise', each.raise]);
  return [...plan, ['reach', 1]];
}
// One exercise shared out over all four rows, for a deal made on the phone.
export function only(move, count, each = EACH) {
  const n = Math.max(4, count ?? each[move] * 4), at = (i) => Math.round((n * i) / 4);
  return [...[0, 1, 2, 3].map((i) => [move, at(i + 1) - at(i)]), ['reach', 1]];
}
// Today's challenge: the same for everyone on the same day, and a different one the next day.
const DARES = [
  [['jack', 20], ['squat', 12]], [['pushup', 8], ['lunge', 12]], [['plank', 30], ['raise', 16]], [['squat', 20], ['jack', 16]],
  [['burpee', 6], ['raise', 14]], [['lunge', 16], ['plank', 20]], [['jack', 24], ['pushup', 8]], [['squat', 15], ['burpee', 5]],
  [['raise', 20], ['lunge', 14]], [['plank', 40], ['squat', 12]], [['pushup', 10], ['jack', 20]],
];
export const dare = (now = new Date()) => DARES[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) % DARES.length].map(([move, count]) => ({ move, count }));

// The round after this one: two other exercises, the ones you haven't done yet first.
const ORDER = ['squat', 'pushup', 'lunge', 'plank', 'raise', 'jack', 'burpee'];
export function next(plan, done, each = EACH) {
  const just = new Set(plan.map(([m]) => m)), others = ORDER.filter((m) => !just.has(m));
  for (const m of just) done.add(m);
  const pick = [...others.filter((m) => !done.has(m)), ...others.filter((m) => done.has(m))].slice(0, 2);
  if (ORDER.every((m) => done.has(m) || pick.includes(m))) done.clear();
  return build(pick.map((move) => ({ move, count: null })), each);
}
// How many are left of this exercise, counting the rows after this one that have the same exercise.
export function togo(plan, stage, left) {
  for (let i = stage + 1; i < plan.length && plan[i][0] === plan[stage][0]; i++) left += plan[i][1];
  return left;
}
// A deal: only n more of this exercise, shared out over the rows it still has. Every row keeps at least one.
export function shorten(plan, stage, left, n) {
  let rows = 1;
  while (plan[stage + rows]?.[0] === plan[stage][0]) rows++;
  n = Math.max(rows, Math.min(n, togo(plan, stage, left)));
  const out = plan.map((r) => [...r]), first = Math.ceil(n / rows);
  let rest = n - first;
  for (let i = 1; i < rows; i++) { const c = Math.ceil(rest / (rows - i)); out[stage + i][1] = c; rest -= c; }
  return { plan: out, left: first };
}
export const say = (move, n) => `${n} ${MOVES[move].unit[n === 1 ? 0 : 1]}`;
export const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
export function total(plan, words = (all) => list(all.map(([m, n]) => say(m, n)))) {
  const sum = new Map();
  for (const [m, n] of plan) if (m !== 'reach') sum.set(m, (sum.get(m) || 0) + n);
  return words([...sum]);
}
