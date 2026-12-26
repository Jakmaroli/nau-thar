import test from 'node:test';
import assert from 'node:assert/strict';
import { HAGGLE, TOP, answer, hearOffer, numbers, readOffer, terms } from '../public/bargain.js';
import { CODES, TONGUES } from '../public/tongues.js';
globalThis.window = globalThis;
await import('../public/three.min.js');
const { shorten, togo } = await import('../public/plan.js');

const FIVE = {
  hi: ['बस पाँच और', 'सिर्फ़ पांच और करूँगा', 'bas paanch aur', 'सिर्फ 5'], bn: ['আর পাঁচটা', 'শুধু পাঁচটা করব'], mr: ['फक्त पाच', 'अजून पाचच करतो'],
  gu: ['બસ પાંચ', 'ફક્ત પાંચ વધુ'], pa: ['ਬੱਸ ਪੰਜ ਹੋਰ', 'ਸਿਰਫ਼ ਪੰਜ'], ta: ['இன்னும் அஞ்சு மட்டும்', 'ஐந்து போதும்', 'அஞ்சு தான்'], te: ['ఇంకా ఐదు మాత్రమే', 'ఐదు చాలు', 'ఐదే చేస్తాను'],
  kn: ['ಇನ್ನೂ ಐದು ಮಾತ್ರ', 'ಐದು ಸಾಕು', 'ಇನ್ನು ಐದೇ'], ml: ['ഇനി അഞ്ച് മാത്രം', 'അഞ്ചെണ്ണം മതി'], od: ['ଆଉ ପାଞ୍ଚଟି', 'ମାତ୍ର ପାଞ୍ଚ'], en: ['only 5 more!', 'just five more please', "okay, I'll do five more", '5 more', 'five', 'last five', 'can I do just 5 squats'],
};
test('an offer is understood in every language', () => {
  assert.deepEqual(Object.keys(FIVE).sort(), [...CODES].sort());
  for (const t in FIVE) for (const s of FIVE[t]) assert.equal(readOffer(s), 5, `${t} ${s}`);
  for (const t of CODES) TONGUES[t].numbers.forEach((w, i) => assert.equal(readOffer(w, { haggling: true }), i + 1, `${t} ${w}`));
});
test('an excuse with a number in it is still an excuse', () => {
  for (const s of ['my exam is in 5 minutes', 'two cows are in my room', 'I have only 10 minutes', 'mummy is calling', 'no one told me', 'I do not want to', 'my sister has just had 2 babies', 'एक गाय कमरे में है', 'पाँच मिनट में परीक्षा है', 'அம்மா கூப்பிடறாங்க', 'ఒక ఆవు గదిలో ఉంది', 'only one cow', '10 more minutes', 'बस एक और दिन', 'just 5 more minutes']) assert.equal(readOffer(s), null, s);
  assert.equal(readOffer('10 seconds more', { timed: true }), 10);
  assert.equal(readOffer('10 seconds more'), null);
  assert.equal(readOffer('10 more seconds'), null);
  assert.deepEqual(numbers('give me six of those'), [6]);
});
test('yes and no only count while they haggle', () => {
  const how = { haggling: true };
  for (const s of ['okay', 'haan theek hai', 'हाँ, ठीक है', 'চলবে, ঠিক আছে', 'बरं', 'હા', 'ਹਾਂ', 'சரி', 'సరే', 'ಸರಿ', 'ശരി', 'ହଁ']) { assert.deepEqual(hearOffer(s, how), { yes: true }, s); assert.equal(hearOffer(s), null); }
  for (const s of ['no', 'नहीं', 'না', 'नाही', 'ના', 'ਨਹੀਂ', 'இல்லை', 'వద్దు', 'ಬೇಡ', 'വേണ്ട', 'ନା', 'no okay']) assert.deepEqual(hearOffer(s, how), { no: true }, s);
  assert.deepEqual(hearOffer('okay, six', how), { n: 6 });
  assert.equal(hearOffer('my mummy is calling me to eat right now', how), null);
});
test('"दो" is two only when it is offered', () => {
  for (const s of ['बस पानी पीने दो', 'और नहीं होगा, जाने दो', 'मुझे बैठने दो']) assert.equal(readOffer(s), null, s);
  assert.equal(readOffer('बस पाँच और करने दो'), 5);
  assert.equal(readOffer('बस दो और'), 2);
  assert.equal(readOffer('सिर्फ़ दो'), 2);
  assert.equal(readOffer('પાંચ જ'), 5);
});
test('they haggle: eight, then six', () => {
  assert.deepEqual(terms(300, 20), { counter: 80, settle: 50 });
  assert.deepEqual(terms(4, 1, 3), { counter: 4, settle: 3 });
  assert.deepEqual(terms(10, 5), { counter: 8, settle: 6 });
  assert.deepEqual(answer({ counter: 8, settle: 6 }, 7), { deal: 7 });
  assert.deepEqual(answer({ counter: 8, settle: 6 }, 5), { settle: 6 });
  assert.deepEqual(terms(10, 9), { deal: 9 });
  assert.deepEqual(terms(10, 12), { deal: 10 });
  for (let left = 1; left <= 60; left++) for (let n = 1; n <= 60; n++) {
    const t = terms(left, n);
    if (t.deal) assert.ok(t.deal <= left && t.deal >= left / 2, `${left} ${n}`);
    if (t.counter) assert.ok(t.settle > n && t.counter >= t.settle && t.counter <= left && t.settle < left && t.settle >= left / 2, `${left} ${n}`);
  }
});
test('a deal is shared over the rows that are left', () => {
  const plan = [['squat', 5], ['squat', 5], ['pushup', 4], ['pushup', 4], ['reach', 1]];
  const a = shorten(plan, 0, 5, 6);
  assert.equal(togo(a.plan, 0, a.left), 6);
  assert.equal(plan[1][1], 5);
  const b = shorten(plan, 2, 1, 2);
  assert.deepEqual([b.left, b.plan[3][1], b.plan[4][1]], [1, 1, 1]);
});
test('every haggling line exists in every language, with its meaning', () => {
  for (const k in HAGGLE) {
    const each = HAGGLE[k].length / CODES.length;
    assert.equal(each, ['counter', 'settle', 'deal'].includes(k) ? TOP : 1);
    HAGGLE[k].forEach((l, i) => { const t = CODES[Math.floor(i / each)]; assert.equal(l.lang, TONGUES[t].code); assert.ok(l.say && l.rom && !l.say.includes('{')); assert.equal(!!l.en, t !== 'en'); });
  }
  assert.equal(HAGGLE.counter[CODES.indexOf('en') * TOP + 7].say, 'Eight! Not one less!');
});
