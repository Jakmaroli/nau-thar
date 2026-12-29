import test from 'node:test';
import assert from 'node:assert/strict';
import { LEFT, asksLeft } from '../public/left.js';
import { TOP, hearOffer } from '../public/bargain.js';
import { callsFriend } from '../public/friend.js';
import { isPain } from '../public/lines.js';
import { CODES, TONGUES } from '../public/tongues.js';

const ASK = {
  en: ['How many left?', 'how many more do I have to do', 'How much longer?', 'How many to go?', 'how many are left now'],
  hi: ['कितने बाकी हैं?', 'और कितने?', 'कितने बचे', 'अभी कितने और करने हैं', 'kitne baaki hain', 'aur kitna', 'कितने और बचे हैं भाई', 'कितने लेफ्ट'],
  bn: ['আর কতগুলো বাকি?', 'আর কত?', 'কয়টা বাকি আছে', 'aar koto baki'], mr: ['अजून किती राहिले?', 'किती बाकी आहेत', 'ajun kiti'], gu: ['હજી કેટલા બાકી છે?', 'કેટલા બાકી'], pa: ['ਕਿੰਨੇ ਬਾਕੀ ਨੇ?', 'ਹੋਰ ਕਿੰਨੇ'],
  ta: ['இன்னும் எத்தனை?', 'எத்தனை பாக்கி இருக்கு'], te: ['ఇంకా ఎన్ని ఉన్నాయి?', 'ఇంకా ఎన్ని'], kn: ['ಇನ್ನೂ ಎಷ್ಟು ಬಾಕಿ?', 'ಇನ್ನು ಎಷ್ಟಿದೆ'], ml: ['ഇനി എത്ര ബാക്കിയുണ്ട്?', 'ഇനി എത്രയെണ്ണം'], od: ['ଆଉ କେତେ ବାକି?', 'କେତୋଟି ବାକି ଅଛି'],
};
test('the question is understood in every language, and nothing else claims it', () => {
  assert.deepEqual(Object.keys(ASK).sort(), [...CODES].sort());
  for (const s of Object.values(ASK).flat()) { assert.ok(asksLeft(s), s); assert.ok(!isPain(s) && !callsFriend(s), s); assert.equal(hearOffer(s), null, s); }
});
test('excuses, offers and other questions are left alone', () => {
  for (const s of ['', 'My chai is getting cold', 'Mummy is calling', 'only 5 more', 'I have so much work left today', 'how much homework is left', 'कितने बजे हैं', 'कितना काम बाकी है', 'बस पाँच और', 'மணி எத்தனை?', 'কটা বাজে', 'friend, save me', 'cow in my room', 'मम्मी बुला रही है', 'मुझे और नहीं करना', 'I left my phone in the kitchen', 'how are you']) assert.ok(!asksLeft(s), s);
});
test('there is an answer for every number in every language', () => {
  assert.equal(LEFT.length, CODES.length * TOP);
  LEFT.forEach((l, i) => { const t = CODES[Math.floor(i / TOP)]; assert.equal(l.lang, TONGUES[t].code); assert.ok(l.say && l.rom && !l.say.includes('{')); assert.equal(!!l.en, t !== 'en'); });
  assert.equal(LEFT[CODES.indexOf('en') * TOP + 3].say, 'Four more! You can do it!');
  assert.equal(LEFT[CODES.indexOf('hi') * TOP + 1].say, 'बस दो और! हो जाएगा!');
});
