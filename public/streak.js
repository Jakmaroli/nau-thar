// "Save my streak": your days as a link to keep. There is no login, so nothing is stored on the server.
// The days sit after the # of the link, a part that browsers never send to a server.
import { CODES } from './tongues.js';

const DAY = 864e5, MOST = 400;
const number = (day) => Date.parse(day) / DAY; // days are like 2026-12-28
const name = (n) => new Date(n * DAY).toISOString().slice(0, 10);

// hi-g7k-5-3-1-2 means: Hindi, the last day, 5 days in all, then 3 days played, 1 missed, 2 played, going back in time.
export function pack(days, lang) {
  const all = [...new Set(days)].map(number).filter(Number.isInteger).sort((a, b) => b - a), last = all[0];
  const kept = all.filter((n) => n > last - MOST), runs = [];
  if (!kept.length) return '';
  kept.forEach((n, i) => {
    const missed = i ? kept[i - 1] - n - 1 : 0;
    if (!i) runs.push(1); else if (missed) runs.push(missed, 1); else runs[runs.length - 1]++;
  });
  return [lang, ...[last, kept.length, ...runs].map((n) => n.toString(36))].join('-');
}
