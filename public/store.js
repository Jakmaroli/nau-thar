// Remembers your days and excuses in this browser only. Everything still works if storage is blocked.
const KEY = 'nau-thar';
export const dayKey = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const data = { days: [], excuses: [], ...load() };
for (const k of ['days', 'excuses']) if (!Array.isArray(data[k])) data[k] = [];
// Kuch Nahi can change which words are shown, so look again when you come back from it.
export const reload = () => { const c = load().choice; if (c) data.choice = c; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} };

export function finishDay(today = dayKey()) {
  if (!data.days.includes(today)) data.days.push(today);
  data.days = data.days.slice(-400);
  save();
}
// For "Save my streak" (streak.js): all the days, and the days from a link next to the ones already here.
export const days = () => [...data.days];
export const withDays = (more) => [...new Set([...data.days, ...more])].sort().slice(-400);
export function addDays(more) { data.days = withDays(more); save(); }
// Days in a row up to today. Yesterday still counts, so the run is not lost before you play.
export function streak(days = data.days, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!days.includes(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.includes(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
// What you did each day, so the end page can add it up, and the words you typed last time.
export function log(move, today = dayKey()) {
  const all = (data.log ||= {}), day = (all[today] ||= {});
  day[move] = (day[move] || 0) + 1;
  for (const k of Object.keys(all).sort().slice(0, -60)) delete all[k];
  save();
}
// Days with any exercise on them, for "Your progress".
export const diary = () => ({ days: days(), log: data.log || {} });
export const played = () => data.days.length > 0 || Object.keys(data.log || {}).length > 0;
export const didToday = () => data.log?.[dayKey()] || {};
export const wish = (text) => { if (text !== undefined) { data.wish = text.slice(0, 120); save(); } return data.wish || ''; };
// Your name, and what you tapped on the first page.
export const choice = (more) => { if (more) { data.choice = { ...data.choice, ...more }; save(); } return data.choice || {}; };
// Today is day 1 of a new run, or the next day of the one you are on.
export const dayNumber = () => streak() + (done() ? 0 : 1);
export const done = (day) => data.days.includes(dayKey(day));
export function keepExcuse(text, cat) {
  data.excuses.push({ day: dayKey(), text: text.slice(0, 160), cat });
  data.excuses = data.excuses.slice(-30);
  save();
}
export function memory() {
  const now = dayKey(), today = data.excuses.filter((e) => e.day === now), old = data.excuses.filter((e) => e.day !== now);
  return { earlier: new Set(old.map((e) => e.cat)), before: old.at(-1)?.text || '', todayText: today.map((e) => e.text) };
}
export const forget = () => { data.excuses = []; delete data.last; save(); };
// What they bring up next time: the kind of your last excuse, how your last deal ended, whether something hurt, and a promise.
export const last = (more) => { if (more) { data.last = { ...data.last, ...more }; save(); } return data.last || {}; };
// The last day you exercised before today, or today, and how many you did.
export function before(today = dayKey()) {
  const days = Object.keys(data.log || {}).sort(), day = days.filter((d) => d < today).at(-1) || days.at(-1);
  return { day, reps: day ? Object.values(data.log[day]).reduce((a, b) => a + b, 0) : 0, today };
}
export const tomorrow = (now = new Date()) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12));
