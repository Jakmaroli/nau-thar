// "Your progress": your real numbers, read from the diary on this device, and what Bhima says about them.
// With a Sarvam key the server asks for one fresh sentence. Without one, or if its numbers are wrong, a written line is used.
import { CODES, TONGUES, roman } from './tongues.js';
import { dayKey, streak } from './store.js';

// days: like 2026-12-29. log: { day: { move: how many } }. Planks are seconds, so they are kept apart from the reps.
export function facts({ days = [], log = {} }, now = new Date()) {
  const sums = {}, today = dayKey(now), week = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 12));
  let best = 0, reps = 0;
  for (const day in log) {
    let n = 0;
    for (const [move, k] of Object.entries(log[day] || {})) {
      if (move === 'reach' || !(k > 0)) continue;
      sums[move] = (sums[move] || 0) + k;
      if (move !== 'plank') n += k;
    }
    reps += n; best = Math.max(best, n);
  }
  return { streak: streak(days, now), days: days.length, week: days.filter((d) => d >= week && d <= today).length, reps, best, today: Object.entries(log[today] || {}).reduce((n, [m, k]) => n + (m === 'reach' || m === 'plank' ? 0 : k), 0), sums };
}
// Only plain numbers go to the server, and nothing else is accepted there.
const PLAIN = ['streak', 'days', 'week', 'reps', 'best', 'today'];
export const plain = (f) => Object.fromEntries(PLAIN.map((k) => [k, Number.isInteger(f?.[k]) ? Math.max(0, Math.min(99999, f[k])) : 0]));
// A sentence may only use numbers that are true, in digits or in words. "One" is let through, because it is also a small word in most
// languages, and so is "दो", which also means "let".
const WORDS = new Map(CODES.flatMap((t) => TONGUES[t].numbers.map((w, i) => [w.toLowerCase(), i + 1])));
WORDS.delete('दो');
const said = (text) => text.normalize('NFC').toLowerCase().replace(/[\u0966-\u0D6F]/g, (c) => (/\p{Nd}/u.test(c) ? (c.charCodeAt(0) - 0x966) % 0x80 : c)).match(/\d+|[\p{L}\p{M}\u200c\u200d]+/gu)?.map((w) => (/^\d/.test(w) ? +w : WORDS.get(w))).filter((n) => n > 1) || [];
export const honest = (text, f) => { const real = new Set(Object.values(plain(f))); return said(text).every((n) => real.has(n)); };

