import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { measure, Squat, Raise, Jack, Reach } from '../public/judge.js';
import { Ear, wav } from '../public/mic.js';
import { ANSWERERS, CAST, judgeExcuse, isPain, verdictFrom } from '../public/lines.js';
import { CODES, TIPS, TONGUES, inHindi } from '../public/tongues.js';
import { streak, dayKey } from '../public/store.js';

const rest = { feet: null, body: true, y: 0.3, scale: 0.4, legs: true, arms: true, knee: 175, lean: 5, caving: 1, left: 0.1, right: 0.1 };
const ramp = (n, f) => Array.from({ length: n }, (_, i) => f(Math.sin((i / (n - 1)) * Math.PI)));
const feed = (judge, frames) => { let t = 0; return frames.map((m) => judge.push({ ...rest, ...m }, (t += 0.06))).filter((r) => r.rep).map((r) => r.rep.fault); };

test('a deep squat counts once and is good', () => assert.deepEqual(feed(new Squat(), ramp(40, (u) => ({ knee: 175 - 85 * u, lean: 30 * u }))), [null]));
test('squats count when the knees stay a little bent in between', () => {
  const bent = (top, n, wait = 0) => Array.from({ length: n }, () => [...ramp(30, (u) => ({ knee: top - (top - 85) * u, lean: 25 * u })), ...Array(wait).fill({ knee: top })]).flat();
  const stand = Array(20).fill({});
  for (const top of [140, 146, 152]) for (const wait of [0, 15]) assert.deepEqual(feed(new Squat(), [...stand, ...bent(top, 5, wait), ...stand]), Array(5).fill(null), `${top} ${wait}`);
  // a small bounce at the bottom, or a stop on the way up, is still one squat
  assert.deepEqual(feed(new Squat(), [...stand, ...ramp(30, (u) => ({ knee: 175 - 90 * u })).slice(0, 15), ...ramp(12, (u) => ({ knee: 85 + 30 * u })), ...ramp(30, (u) => ({ knee: 175 - 90 * u })).slice(15), ...stand]), [null]);
  assert.deepEqual(feed(new Squat(), [...stand, ...ramp(30, (u) => ({ knee: 175 - 90 * u })).slice(0, 24), ...Array(20).fill({ knee: 140 }), ...stand, ...bent(175, 2), ...stand]), [null, null, null]);
});
test('five recorded squats, never quite straight in between, count as five', () => {
  const j = new Squat(), rows = JSON.parse(readFileSync(new URL('./five-squats.json', import.meta.url), 'utf8'));
  assert.deepEqual(rows.map(([t, knee, lean, caving, y, scale]) => j.push({ ...rest, knee, lean, caving, y, scale }, t).rep).filter(Boolean).map((r) => r.fault), Array(5).fill(null));
});
test('a shallow squat is caught', () => assert.deepEqual(feed(new Squat(), ramp(40, (u) => ({ knee: 175 - 52 * u }))), ['shallow']));
test('leaning too far is caught', () => assert.deepEqual(feed(new Squat(), ramp(40, (u) => ({ knee: 175 - 85 * u, lean: 70 * u }))), ['lean']));
test('knees falling in is caught', () => assert.deepEqual(feed(new Squat(), ramp(40, (u) => ({ knee: 175 - 85 * u, caving: 1 - 0.45 * u }))), ['caving']));
test('standing still counts nothing', () => assert.deepEqual(feed(new Squat(), ramp(60, (u) => ({ knee: 175 - 8 * u }))), []));
test('arms fully up and down is one good raise', () => assert.deepEqual(feed(new Raise(), ramp(40, (u) => ({ left: 0.1 + 1.95 * u, right: 0.1 + 1.95 * u }))), [null]));
test('arms half way up is caught', () => assert.deepEqual(feed(new Raise(), ramp(40, (u) => ({ left: 0.1 + 1.1 * u, right: 0.1 + 1.1 * u }))), ['half']));
test('lifting one arm is not an arm raise', () => assert.deepEqual(feed(new Raise(), ramp(40, (u) => ({ left: 0.1 + 1.95 * u }))), []));
test('a held two-hand reach breaks the pot', () => assert.deepEqual(feed(new Reach(), Array(20).fill({ left: 2, right: 2 })), [null]));
test('a one-hand reach is corrected', () => assert.deepEqual(feed(new Reach(), Array(30).fill({ left: 2 })), ['bend']));
test('losing the legs clears a half-done squat', () => assert.deepEqual(feed(new Squat(), [...ramp(20, () => ({ knee: 90 })), { legs: false }, ...ramp(10, () => ({}))]), []));

test('squats count from the shoulders when the legs are out of view', () => {
  assert.deepEqual(feed(new Squat(), [...Array(10).fill({ legs: false }), ...ramp(40, (u) => ({ legs: false, y: 0.3 + 0.18 * u }))]), [null]);
  assert.deepEqual(feed(new Squat(), [...Array(10).fill({ legs: false }), ...ramp(40, (u) => ({ legs: false, y: 0.3 + 0.03 * u }))]), []);
});
test('measure reads heights from body points', () => {
  const w = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0 })), set = (a, b, x, y) => { w[a] = { x, y, z: 0 }; w[b] = { x: -x, y, z: 0 }; };
  w[0].y = -0.7; set(11, 12, 0.18, -0.5); set(13, 14, 0.2, -0.75); set(15, 16, 0.15, -1.0); set(23, 24, 0.1, 0); set(25, 26, 0.1, 0.42); set(27, 28, 0.1, 0.83);
  const img = w.map((p) => ({ x: 0.5 + p.x / 3, y: 0.5 + p.y / 3, visibility: 1 })), m = measure(img, w);
  assert.ok(m.legs && m.arms);
  assert.ok(Math.abs(m.left - 2) < 0.01 && Math.abs(m.knee - 180) < 1 && m.lean < 1);
  assert.equal(measure(null, null).arms, false);
});

test('pain always wins, in several languages', () => {
  for (const s of ['my knee hurts', 'I feel dizzy', 'ghutne mein dard hai', 'सीने में दर्द है', 'chakkar aa raha hai']) { assert.ok(isPain(s), s); assert.equal(judgeExcuse(s).verdict, 'pain'); }
  assert.equal(verdictFrom({ belief: 0, hurt: 0.4 }), 'pain');
  assert.ok(!isPain('mujhe paani chahiye'));
});
test('pain and excuses are understood in Kannada and Bhojpuri too', () => {
  for (const t of ['ನನಗೆ ನೋವು', 'ಕಾಲು ನೋಯ್ತಿದೆ', 'kaalu noytide', 'ತಲೆ ಸುತ್ತುತ್ತಿದೆ', 'गोड़ पिरात बा', 'हाथ बथता', 'gor pirat ba', 'kapar bathat ba']) assert.ok(isPain(t), t);
  for (const t of ['mai bulawat bari', 'ಅಮ್ಮ ಫೋನ್ ಮಾಡ್ತಿದ್ದಾರೆ', 'pirate movie dekhna hai']) assert.ok(!isPain(t), t);
  assert.equal(judgeExcuse('ಅಮ್ಮ ಫೋನ್ ಮಾಡ್ತಿದ್ದಾರೆ').cat, 'family');
});
test('the same excuse does not work twice, and is remembered later', () => {
  assert.equal(judgeExcuse('my mother is calling').verdict, 'shaky');
  assert.equal(judgeExcuse('mummy ka phone', new Set(['family'])).verdict, 'bad');
  assert.match(judgeExcuse('my mother is calling', new Set(), null, new Set(['family'])).line.en, /last time/);
});
test('streak counts back from today or yesterday, across months', () => {
  const now = new Date(2027, 0, 2, 9);
  assert.equal(streak(['2026-12-31', '2027-01-01', '2027-01-02'], now), 3);
  assert.equal(streak(['2026-12-31', '2027-01-01'], now), 2);
  assert.equal(streak(['2026-12-30'], now), 0);
  assert.equal(dayKey(now), '2027-01-02');
});
test('the ear cuts out one spoken piece and skips a clap', () => {
  const rate = 48000, block = (v) => Float32Array.from({ length: 2048 }, (_, i) => v * Math.sin(i / 8)), run = (levels) => { const e = new Ear(rate); return levels.map((v) => e.push(block(v))).filter(Boolean); };
  const q = (n) => Array(n).fill(0.002), l = (n) => Array(n).fill(0.12);
  const got = run([...q(20), ...l(30), ...q(8), ...l(10), ...q(30)]);
  assert.equal(got.length, 1);
  assert.equal(run([...q(20), ...l(3), ...q(40)]).length, 0);
  const w = wav(got[0], rate);
  assert.equal(String.fromCharCode(...w.slice(0, 4)), 'RIFF');
  assert.equal(new DataView(w.buffer).getUint32(24, true), 16000);
});

const SCRIPT = { hi: 'Devanagari', mr: 'Devanagari', bn: 'Bengali', gu: 'Gujarati', pa: 'Gurmukhi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', od: 'Oriya', en: 'Latin' };
test('the coach has every line in all eleven languages, each in its own script', () => {
  assert.equal(CODES.length, 11);
  assert.equal(CAST.bhima.count.length, 220);
  CODES.forEach((t, i) => {
    const own = new RegExp(`^[\\p{Script=${SCRIPT[t]}}\\u0964\\u200c\\u200d\\s\\p{P}]+$`, 'u');
    const said = [...[...Object.keys(TIPS), 'hmm'].map((k) => CAST.bhima[k][i]), ...CAST.bhima.count.slice(i * 20, i * 20 + 20)];
    assert.equal(said.length, 34);
    for (const l of said) { assert.match(l.say, own); assert.equal(l.lang, TONGUES[t].code); assert.match(l.rom, /^[A-Z][A-Za-z\s\p{P}]*$/u, l.rom); if (t !== 'en') assert.match(inHindi(l.say), /^[\u0900-\u097F\s\p{P}]+$/u); }
    assert.equal(new Set(said.slice(14).map((l) => l.say)).size, 20, t);
    for (const k of ['hurry', 'good']) for (const l of CAST.bhima[k].slice(i * 2, i * 2 + 2)) { assert.match(l.say, own); assert.equal(l.lang, TONGUES[t].code); assert.match(l.rom, /^[A-Z][A-Za-z\s\p{P}]*$/u); assert.equal(!!l.en, t !== 'en'); }
    for (const [who, c] of Object.entries(CAST)) for (const k of ['hurry', 'climb', 'good', 'hmm']) {
      if (!c[k]) continue;
      const each = c[k].length / CODES.length;
      assert.equal(each, ['hurry', 'good'].includes(k) ? 2 : 1, `${who} ${k}`);
      for (const l of c[k].slice(i * each, (i + 1) * each)) { assert.match(l.say, own); assert.equal(l.lang, TONGUES[t].code); assert.match(l.rom, /^[A-Z][A-Za-z\s\p{P}]*$/u, l.rom); assert.equal(!!l.en, t !== 'en'); }
    }
    const answer = (text, used) => judgeExcuse(text, new Set(used), null, undefined, t).line, kinds = ['mom is calling', 'I need water', 'monkey in the kitchen', 'cow in my room', 'exam tomorrow', 'I am hungry now', 'my chai is cold', 'a ghost stole my socks', 'tired', 'hello', 'I am in pain'].map((x) => answer(x));
    kinds.push(answer('mom is calling', ['family']));
    assert.equal(new Set(kinds.map((l) => l.say)).size, 12, t);
    for (const l of kinds) { assert.match(l.say, own); assert.ok(l.rom); assert.equal(!!l.en, t !== 'en'); }
  });
  for (const [who, c] of Object.entries(CAST)) if (who !== 'bhima') assert.equal(new Set([...c.hurry, ...c.climb, ...c.good].map((l) => l.say)).size >= 45, true, who);
});
test('pain is understood in every language', () => {
  for (const t of ['ব্যথা করছে', 'મને દુખે છે', 'ਬਹੁਤ ਦਰਦ ਹੈ', 'నొప్పిగా ఉంది', 'എനിക്ക് വേദനയുണ്ട്', 'ବହୁତ ଯନ୍ତ୍ରଣା', 'खूप दुखतंय', 'ನೋವಾಗ್ತಿದೆ', 'வலிக்குது']) assert.ok(isPain(t), t);
});

test('a device without a voice for the language still says the line', async () => {
  const { ways } = await import('../public/sound.js');
  const said = (list, l, code) => ways(list.map((lang) => ({ lang })), l, code).map((w) => [w.voice?.lang || w.lang, w.text]), climb = CAST.manju.climb[CODES.indexOf('kn')], three = CAST.bhima.count[CODES.indexOf('kn') * 20 + 2];
  assert.equal(inHindi('ಮೂರು'), 'मूरु');
  assert.deepEqual(said(['en-US', 'kn_IN', 'hi-IN'], climb, 'kn-IN').map((x) => x[0]), ['kn_IN', 'hi-IN', 'en-US']);
  assert.deepEqual(said(['en-US', 'hi-IN'], three, 'kn-IN')[0], ['hi-IN', 'मूरु']);
  assert.deepEqual(said(['en-GB'], three, 'kn-IN'), [['en-GB', 'Mooru']]);
  assert.equal(said([], climb, 'kn-IN')[0][0], 'kn-IN');
  assert.equal(said(['or-IN'], climb, 'od-IN')[0][0], 'or-IN');
});

test('ordinary words are not mistaken for pain or for another excuse', () => {
  for (const t of ['I am painting my house', 'my yoghurt is spilling', 'a treasure chestnut fell on my desk']) assert.ok(!isPain(t), t);
  for (const t of ['I am in pain', 'it is painful', 'my chest feels tight', 'கால் வலிக்குது']) assert.ok(isPain(t), t);
  const kind = (t) => judgeExcuse(t).cat.split(' ')[0];
  assert.equal(kind('please wait a moment for me'), 'other');
  assert.equal(kind('I live in Mumbai you know'), 'other');
  assert.equal(kind('my chair broke just now'), 'other');
  assert.equal(kind('my coworker needs me right now'), 'other');
  assert.equal(kind('mom is here'), 'family');
  assert.equal(kind('அம்மா கூப்பிடறாங்க'), 'family');
});
test('two different stories are two excuses, the same story twice is not', () => {
  const a = judgeExcuse('aliens took both my shoes'), used = new Set([a.cat]);
  assert.equal(judgeExcuse('my roof is flying away', used).verdict, 'shaky');
  assert.equal(judgeExcuse('Aliens took both my shoes!', used).verdict, 'bad');
});
test('the lines with captions written by hand cover every kind of excuse', () => {
  const script = { hi: /^[\p{Script=Devanagari}\s\p{P}]+$/u, kn: /^[\p{Script=Kannada}\s\p{P}]+$/u, ta: /^[\p{Script=Tamil}\s\p{P}]+$/u };
  for (const t in script) {
    const say = (x, used, earlier) => judgeExcuse(x, new Set(used), null, new Set(earlier), t).line;
    const lines = [say('mom is calling'), say('I need water'), say('monkey in the kitchen'), say('cow in my room'), say('exam tomorrow'), say('I am hungry now'), say('my chai is cold'), say('a ghost stole my socks'), say('tired'), say('hello'), say('mom is calling', ['family']), say('mom is calling', [], ['family']), judgeExcuse('', new Set(), 'shaky', undefined, t).line];
    assert.equal(new Set(lines.map((l) => l.say)).size, 13, t);
    for (const l of lines) { assert.match(l.say, script[t]); assert.ok(l.rom); assert.equal(!!l.en, t !== 'en'); }
  }
  assert.match(judgeExcuse('my knee hurts', new Set(), null, new Set(), 'ta').line.en, /Rest/);
});

// One everyday sentence for each kind of excuse, in the order family, water, animal, exam, food, lazy, pain.
const EVERYDAY = {
  hi:['मम्मी बुला रही है','मुझे पानी चाहिए','कमरे में गाय है','कल परीक्षा है','मुझे भूख लगी है','मैं थक गया','घुटने में दर्द है'],
  bn:['মা ডাকছে','আমার জল লাগবে','ঘরে গরু ঢুকেছে','কাল পরীক্ষা আছে','খুব খিদে পেয়েছে','আমি ক্লান্ত','হাঁটুতে ব্যথা'],
  mr:['आई बोलावतेय','मला पाणी हवं','घरात गाय आली','उद्या परीक्षा आहे','मला भूक लागली','मी थकलो','गुडघा दुखतोय'],
  gu:['મમ્મી બોલાવે છે','મારે પાણી જોઈએ','રૂમમાં ગાય છે','કાલે પરીક્ષા છે','મને ભૂખ લાગી છે','હું થાકી ગયો','ઘૂંટણમાં દુખાવો છે'],
  pa:['ਮੰਮੀ ਬੁਲਾ ਰਹੀ ਹੈ','ਮੈਨੂੰ ਪਾਣੀ ਚਾਹੀਦਾ','ਕਮਰੇ ਵਿੱਚ ਗਾਂ ਹੈ','ਕੱਲ੍ਹ ਪੇਪਰ ਹੈ','ਮੈਨੂੰ ਭੁੱਖ ਲੱਗੀ ਹੈ','ਮੈਂ ਥੱਕ ਗਿਆ','ਗੋਡੇ ਵਿੱਚ ਦਰਦ ਹੈ'],
  ta:['அம்மா கூப்பிடறாங்க','எனக்கு தண்ணி வேணும்','ரூம்ல மாடு இருக்கு','நாளைக்கு பரீட்சை','எனக்கு பசிக்குது','எனக்கு களைப்பா இருக்கு','முட்டி வலிக்குது'],
  te:['అమ్మ పిలుస్తోంది','నాకు నీళ్ళు కావాలి','గదిలో ఆవు ఉంది','రేపు పరీక్ష ఉంది','నాకు ఆకలి వేస్తోంది','నేను అలసిపోయాను','మోకాలు నొప్పిగా ఉంది'],
  kn:['ಅಮ್ಮ ಕರೀತಿದ್ದಾರೆ','ನನಗೆ ನೀರು ಬೇಕು','ರೂಮಲ್ಲಿ ಹಸು ಇದೆ','ನಾಳೆ ಪರೀಕ್ಷೆ ಇದೆ','ನನಗೆ ಹಸಿವಾಗಿದೆ','ನನಗೆ ಸುಸ್ತಾಗಿದೆ','ಮಂಡಿ ನೋಯ್ತಿದೆ'],
  ml:['അമ്മ വിളിക്കുന്നു','എനിക്ക് വെള്ളം വേണം','മുറിയിൽ പശു ഉണ്ട്','നാളെ പരീക്ഷയാണ്','എനിക്ക് വിശക്കുന്നു','ഞാൻ ക്ഷീണിച്ചു','മുട്ടിന് വേദനയുണ്ട്'],
  od:['ମାଆ ଡାକୁଛି','ମୋତେ ପାଣି ଦରକାର','ଘରେ ଗାଈ ପଶିଛି','କାଲି ପରୀକ୍ଷା ଅଛି','ମୋତେ ଭୋକ ଲାଗୁଛି','ମୁଁ ଥକି ଗଲି','ଆଣ୍ଠୁ ବିନ୍ଧୁଛି'],
};
test('everyday excuses are understood in all ten languages', () => {
  const kinds = ['family', 'water', 'animal', 'exam', 'food', 'lazy', 'pain'];
  assert.deepEqual(Object.keys(EVERYDAY).sort(), CODES.filter((t) => t !== 'en').sort());
  for (const t in EVERYDAY) EVERYDAY[t].forEach((s, i) => assert.equal(judgeExcuse(s, new Set(), null, undefined, t).cat, kinds[i], `${t} ${s}`));
});
test('"believe me" and "in front of me" are not about breathing', () => {
  for (const s of ['વિશ્વાસ કરો મારા પર', 'എന്നെ വിശ്വാസമില്ലേ', 'ਮੇਰੇ ਸਾਹਮਣੇ ਬੈਠਾ ਹੈ']) assert.ok(!isPain(s), s);
  for (const s of ['ਸਾਹ ਚੜ੍ਹ ਗਿਆ', 'શ્વાસ ચડી ગયો', 'ശ്വാസം മുട്ടുന്നു']) assert.ok(isPain(s), s);
});
test('a question in Kuch Nahi stays a question in every mood', async () => {
  const { CITY, MOODS, script } = await import('../public/kuch-nahi/lines.js');
  for (const c of CITY) for (const m in MOODS) assert.equal(script(c.code, m).text.includes('?'), c.line.endsWith('?') || m === 'worried', `${c.city} ${m}`);
});
const jack = (arms, feet, n = 18) => ramp(n, (u) => ({ left: 0.1 + arms * u, right: 0.1 + arms * u, feet: feet === null ? null : 0.4 + feet * u }));
test('five quick jumping jacks are five', () => {
  const still = Array(10).fill({ feet: 0.4 });
  assert.deepEqual(feed(new Jack(), [...still, ...Array(5).fill(jack(1.95, 1.2)).flat(), ...still]), Array(5).fill(null));
  // with the feet out of the picture, the hands decide
  assert.deepEqual(feed(new Jack(), Array(5).fill(jack(1.95, null)).flat()), Array(5).fill(null));
});
test('a jumping jack with the feet together, or the arms half way, is corrected', () => {
  // the hands that started the round come down first, which is no jack yet
  assert.deepEqual(feed(new Jack(), jack(1.95, 0.1).slice(Math.ceil(jack(1.95, 0.1).length / 2))), []);
  assert.deepEqual(feed(new Jack(), jack(1.95, 0.1)), ['feet']);
  assert.deepEqual(feed(new Jack(), jack(1.1, 1.2)), ['half']);
  assert.deepEqual(feed(new Jack(), Array(40).fill({ feet: 1.5 })), []);
});
