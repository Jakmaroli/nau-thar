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

const EN = ['{n} days in a row! The whole pyramid is proud!', '{n} reps already! Come, the pot is waiting!', 'A new start! Come, the pot is waiting!'];
const SAID = {
  hi: 'लगातार {n} दिन! पूरा पिरामिड खुश है!|अब तक {n} बार! चलो, मटकी इंतज़ार कर रही है!|नई शुरुआत! चलो, मटकी इंतज़ार कर रही है!',
  bn: 'টানা {n} দিন! পুরো পিরামিড খুশি!|এর মধ্যেই {n} বার! চলো, হাঁড়ি অপেক্ষা করছে!|নতুন শুরু! চলো, হাঁড়ি অপেক্ষা করছে!',
  mr: 'सलग {n} दिवस! सगळा थर खूश आहे!|आतापर्यंत {n} वेळा! चला, हंडी वाट बघतेय!|नवी सुरुवात! चला, हंडी वाट बघतेय!',
  gu: 'સળંગ {n} દિવસ! આખો પિરામિડ ખુશ છે!|અત્યાર સુધી {n} વાર! ચાલો, મટકી રાહ જુએ છે!|નવી શરૂઆત! ચાલો, મટકી રાહ જુએ છે!',
  pa: 'ਲਗਾਤਾਰ {n} ਦਿਨ! ਸਾਰਾ ਪਿਰਾਮਿਡ ਖ਼ੁਸ਼ ਹੈ!|ਹੁਣ ਤੱਕ {n} ਵਾਰ! ਚਲੋ, ਮਟਕੀ ਉਡੀਕ ਰਹੀ ਹੈ!|ਨਵੀਂ ਸ਼ੁਰੂਆਤ! ਚਲੋ, ਮਟਕੀ ਉਡੀਕ ਰਹੀ ਹੈ!',
  ta: 'தொடர்ந்து {n} நாள்! எல்லாருக்கும் சந்தோஷம்!|இதுவரை {n} தடவை! வாங்க, பானை காத்திருக்கு!|புது ஆரம்பம்! வாங்க, பானை காத்திருக்கு!',
  te: 'వరుసగా {n} రోజులు! అందరూ సంతోషంగా ఉన్నారు!|ఇప్పటికే {n} సార్లు! రండి, కుండ ఎదురుచూస్తోంది!|కొత్త ఆరంభం! రండి, కుండ ఎదురుచూస్తోంది!',
  kn: 'ಸತತ {n} ದಿನ! ಎಲ್ಲರಿಗೂ ಖುಷಿಯಾಗಿದೆ!|ಇಲ್ಲಿವರೆಗೆ {n} ಸಲ! ಬನ್ನಿ, ಮಡಕೆ ಕಾಯ್ತಿದೆ!|ಹೊಸ ಆರಂಭ! ಬನ್ನಿ, ಮಡಕೆ ಕಾಯ್ತಿದೆ!',
  ml: 'തുടർച്ചയായി {n} ദിവസം! എല്ലാവർക്കും സന്തോഷം!|ഇതുവരെ {n} തവണ! വരൂ, കുടം കാത്തിരിക്കുന്നു!|പുതിയ തുടക്കം! വരൂ, കുടം കാത്തിരിക്കുന്നു!',
  od: 'ଲଗାତାର {n} ଦିନ! ସମସ୍ତେ ଖୁସି!|ଏପର୍ଯ୍ୟନ୍ତ {n} ଥର! ଆସ, ହାଣ୍ଡି ଅପେକ୍ଷା କରିଛି!|ନୂଆ ଆରମ୍ଭ! ଆସ, ହାଣ୍ଡି ଅପେକ୍ଷା କରିଛି!',
  en: EN.join('|'),
};
export function written(f, lang) {
  const t = CODES.includes(lang) ? lang : 'hi', k = f.streak > 1 ? 0 : f.reps > 0 ? 1 : 2, n = k ? f.reps : f.streak;
  const say = SAID[t].split('|')[k].replace('{n}', n);
  return { say, rom: t === 'en' ? say : roman(say, t), en: t === 'en' ? '' : EN[k].replace('{n}', n), lang: TONGUES[t].code };
}
