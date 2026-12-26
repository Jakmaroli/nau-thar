// Puts the words on the screen in the player's language. Buttons and steps come from written.js.
// Longer ones come from the server, which asks Sarvam once and keeps the answer. Whatever is missing stays in English.
import { EN, WRITTEN } from './written.js';

const fill = (list) => list.map((s) => s.replace(/\{(\d+)\}/g, (_, i) => list[i]));
const KEYS = fill(EN), ALSO = { Squat: 'Squats', Lunge: 'Lunges', 'Push up': 'Push-ups', Burpee: 'Burpees' };
export function written(lang) {
  const to = fill(WRITTEN[lang]), all = new Map(KEYS.map((k, i) => [k, to[i]]));
  for (const k in ALSO) all.set(k, all.get(ALSO[k]));
  all.set('Today', all.get('Today: {list}.').split(':')[0]);
  return all;
}
export const load = () => { try { return JSON.parse(localStorage.getItem('nau-thar'))?.choice || {}; } catch { return {}; } };
// English until the player has picked a language, and again whenever they ask for it.
export const wanted = (choice = load()) => (Object.hasOwn(WRITTEN, choice.lang ?? '') && choice.words !== 'en' ? choice.lang : 'en');

// For Kuch Nahi, which has no settings of its own.
export const keep = (words) => { try { const all = JSON.parse(localStorage.getItem('nau-thar')) || {}; localStorage.setItem('nau-thar', JSON.stringify({ ...all, choice: { ...all.choice, words } })); } catch {} };

export let now = 'en';
let dict = new Map();
export const t = (en, slots) => {
  const s = dict.get(en) ?? en;
  return slots ? s.replace(/\{(\w+)\}/g, (all, k) => slots[k] ?? all) : s;
};
// changed() runs when there are new words to show: at once, and again when Sarvam's have come.
export async function use(lang, changed) {
  now = lang;
  dict = lang === 'en' ? new Map() : written(lang);
  document.documentElement.dataset.words = lang;
  changed();
  if (lang === 'en') return;
  try {
    const r = await fetch(new URL(`./api/words/${lang}`, import.meta.url));
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return;
    const more = Object.entries(await r.json());
    if (now !== lang || !more.length) return;
    for (const [en, to] of more) if (typeof to === 'string' && !dict.has(en)) dict.set(en, to);
    changed();
  } catch {}
}
// Words that are already on the page. Each one remembers its English, so any language can follow any other.
const first = new WeakMap();
const turn = (key, name, get, set) => {
  const mine = first.get(key) || first.set(key, {}).get(key), is = get(), seen = mine[name];
  const en = seen && seen.shown === is ? seen.en : is, bare = en.trim();
  if (!bare) return;
  const shown = en.replace(bare, () => t(bare));
  mine[name] = { en, shown };
  if (shown !== is) set(shown);
};
export function apply(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) turn(n, 'text', () => n.data, (v) => (n.data = v));
  for (const e of root.querySelectorAll('[aria-label],[placeholder]'))
    for (const a of ['aria-label', 'placeholder']) if (e.hasAttribute(a)) turn(e, a, () => e.getAttribute(a), (v) => e.setAttribute(a, v));
}
