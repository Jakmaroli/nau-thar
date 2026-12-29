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

