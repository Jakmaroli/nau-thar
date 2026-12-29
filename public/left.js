// "How many left?" in any of the languages. Bhima answers with the number the camera still has to count.
import { TOP } from './bargain.js';
import { CODES, TONGUES, roman } from './tongues.js';

const SAID = {
  hi: 'बस {n} और! हो जाएगा!', bn: 'আর {n}! হয়ে যাবে!', mr: 'अजून {n}! जमेल!', gu: 'હજી {n}! થઈ જશે!', pa: 'ਬੱਸ {n} ਹੋਰ! ਹੋ ਜਾਊ!', ta: 'இன்னும் {n}! முடியும்!',
  te: 'ఇంకా {n}! అయిపోతుంది!', kn: 'ಇನ್ನು {n}! ಆಗುತ್ತೆ!', ml: 'ഇനി {n}! പറ്റും!', od: 'ଆଉ {n}! ହୋଇଯିବ!', en: '{n} more! You can do it!',
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// One line for each number up to TOP, in the order of CODES.
export const LEFT = CODES.flatMap((t) => Array.from({ length: TOP }, (_, i) => {
  const put = (lang) => SAID[lang].replace('{n}', TONGUES[lang].numbers[i] || i + 1), en = cap(put('en')), say = t === 'en' ? en : put(t);
  return { say, get rom() { return t === 'en' ? say : roman(say, t); }, en: t === 'en' ? '' : en, lang: TONGUES[t].code };
}));

// In these scripts \b sees no letters, so the start of a word is spelled out. An open end lets the word take endings.
const start = (list) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${list.trim().split(/\s*\|\s*/).join('|')})`, 'iu');
const HOW = start(`how (?:many|much|long|far)|kitn[aeiy]|kiti|koto|kot[aio]\\b|koyta|ketl[aeiou]|kinn[aeiy]|ettana+i|eththanai|evvalavu|enni|entha|eshtu|ethra|kete
  |कितन|किती|हाउ (?:मेनी|मैनी|मच)|কত|কয়টা|কয়টা|কটা|ক'টা|কতো|કેટલ|ਕਿੰਨ|ਕਿੰਨ|எத்தன|எவ்வளவு|எவ்ளோ|ఎన్ని|ఎంత|ಎಷ್ಟು|ಎಷ್ಟ|എത്ര|କେତେ|କେତୋଟି`);
const REST = start(`left|more|longer|remain|to go|still|ba+ki|ba+qi|aur\\b|bach|rahe|rah ga|ajun|ajoon|rahil|url|a+r\\b|roilo|haji|haju|ho+r|innum|innu|inka|ini|undu|a+u\\b
  |बाकी|बाक़ी|और|बच|रह|अजून|आणखी|राहिल|उरल|शिल्लक|लेफ्ट|मोर|বাকি|আর|রইল|রয়ে|লেফট|બાકી|હજી|હજુ|બચ|રહ્ય|વધુ|ਬਾਕੀ|ਹੋਰ|ਬਚ|ਰਹਿ|ਰਹ
  |இன்னும்|பாக்கி|மீதி|மீதம்|மிச்சம்|இருக்கு|ఇంకా|ఇంక|మిగిల|బాకీ|ಇನ್ನೂ|ಇನ್ನು|ಬಾಕಿ|ಉಳಿದ|ഇനി|ബാക്കി|കൂടി|ବାକି|ଆଉ|ରହିଲ`);
// What follows is about the clock, work or money, so it is an excuse and not a question about the count.
const OTHER = start(`o'?clock|baj|work\\b|job|homework|exam|money|rupee|paise|people|excuse|kaam|days?\\b|hours?\\b
  |बज|वाज|काम|होमवर्क|एग्ज़ाम|परीक्षा|पैस|लोग|दिन|घंट|বাজে|কাজ|টাকা|দিন|લોક|વાગ|કામ|પૈસ|દિવસ|ਵਜ|ਕੰਮ|ਪੈਸ|ਦਿਨ|மணி|வேலை|பணம்|நாள்|గంట|పని|డబ్బు|రోజు|ಗಂಟೆ|ಕೆಲಸ|ದುಡ್ಡು|ದಿನ|മണി|ജോലി|പണം|ദിവസ|ବାଜ|କାମ|ପଇସା|ଦିନ`);
export const asksLeft = (text) => {
  const w = (text || '').normalize('NFC').replace(/[’‘]/g, "'").replace(/[^\p{L}\p{M}\p{N}'\u200c\u200d]+/gu, ' ').trim(), n = w ? w.split(' ').length : 0;
  if (!n || n > 9 || OTHER.test(w)) return false;
  return HOW.test(w) && (n <= 2 || REST.test(w));
};
