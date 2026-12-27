// Bhima helps with your form. He calls while you are on the way down in a squat, and after the same mistake twice
// he stops everyone, so that they can watch you do one good one.
import { CODES, TONGUES, roman } from './tongues.js';

const KINDS = ['more', 'yes', 'watch', 'proper', 'enough'];
const EN = ['A bit more… a bit more!', "Yes! That's it!", 'Stop, everyone! Watch this one!', "Now that's how it's done!", 'Good try. Come, carry on!'];
const SAID = {
  hi: 'थोड़ा और… थोड़ा और!|हाँ! बस, यही!|सब रुको! अब ये देखो!|ये हुई ना बात!|अच्छी कोशिश। चलो, जारी रखो!',
  bn: 'আর একটু… আর একটু!|হ্যাঁ! এই তো!|সবাই থামো! এবার এটা দেখো!|একদম ঠিক হয়েছে!|ভালো চেষ্টা। চলো, চালিয়ে যাও!',
  mr: 'अजून थोडं… अजून थोडं!|हो! अस्संच!|सगळे थांबा! आता हे बघा!|असं करायचं असतं!|छान प्रयत्न. चला, पुढे चालू ठेवा!',
  gu: 'હજી થોડું… હજી થોડું!|હા! બસ, આમ જ!|બધા રોકાઓ! હવે આ જુઓ!|આમ જ કરાય!|સારો પ્રયત્ન. ચાલો, ચાલુ રાખો!',
  pa: 'ਥੋੜ੍ਹਾ ਹੋਰ… ਥੋੜ੍ਹਾ ਹੋਰ!|ਹਾਂ! ਬੱਸ, ਇਹੀ!|ਸਾਰੇ ਰੁਕੋ! ਹੁਣ ਇਹ ਦੇਖੋ!|ਇਹ ਹੋਈ ਨਾ ਗੱਲ!|ਚੰਗੀ ਕੋਸ਼ਿਸ਼। ਚਲੋ, ਜਾਰੀ ਰੱਖੋ!',
  ta: 'இன்னும் கொஞ்சம்… இன்னும் கொஞ்சம்!|ஆமா! அதேதான்!|எல்லாரும் நில்லுங்க! இப்போ இதைப் பாருங்க!|இப்படித்தான் செய்யணும்!|நல்ல முயற்சி. வாங்க, தொடரலாம்!',
  te: 'ఇంకొంచెం… ఇంకొంచెం!|అవును! అదే!|అందరూ ఆగండి! ఇప్పుడు ఇది చూడండి!|ఇలాగే చేయాలి!|మంచి ప్రయత్నం. రండి, కొనసాగిద్దాం!',
  kn: 'ಇನ್ನೂ ಸ್ವಲ್ಪ… ಇನ್ನೂ ಸ್ವಲ್ಪ!|ಹೌದು! ಅದೇ!|ಎಲ್ಲರೂ ನಿಲ್ಲಿ! ಈಗ ಇದನ್ನು ನೋಡಿ!|ಹೀಗೇ ಮಾಡಬೇಕು!|ಒಳ್ಳೆ ಪ್ರಯತ್ನ. ಬನ್ನಿ, ಮುಂದುವರಿಸೋಣ!',
  ml: 'കുറച്ചുകൂടി… കുറച്ചുകൂടി!|അതെ! അതുതന്നെ!|എല്ലാവരും നിൽക്കൂ! ഇനി ഇത് നോക്കൂ!|ഇങ്ങനെയാണ് ചെയ്യേണ്ടത്!|നല്ല ശ്രമം. വരൂ, തുടരാം!',
  od: 'ଆଉ ଟିକେ… ଆଉ ଟିକେ!|ହଁ! ଏମିତି!|ସମସ୍ତେ ରୁହ! ଏବେ ଏଇଟା ଦେଖ!|ଏମିତି ହିଁ କରିବା କଥା!|ଭଲ ଚେଷ୍ଟା। ଚାଲ, ଜାରି ରଖ!',
  en: EN.join('|'),
};
export const FORM = Object.fromEntries(KINDS.map((kind, k) => [kind, CODES.map((t) => {
  const say = SAID[t].split('|')[k];
  return { say, get rom() { return t === 'en' ? say : roman(say, t); }, en: t === 'en' ? '' : EN[k], lang: TONGUES[t].code };
})]));

// When to call. depth comes from the judge: 0 is standing, 1 is deep enough to count.
// He says "a bit more" only if you stop on the way down, and "yes" only if you then get there. Once each per squat.
const STAND = 0.25, HALF = 0.45, NEARLY = 0.94, DEEP = 1.02, STILL = 0.35;
export class Calls {
  constructor() { this.clear(); }
  clear() { this.said = null; this.low = this.at = this.since = 0; }
  push(depth, t) {
    if (depth < STAND) { this.clear(); return null; }
    this.low = Math.max(this.low, depth);
    if (this.said === 'more' && depth >= DEEP) return (this.said = 'yes');
    // the tracker shakes a little, so "stopped" means staying within a small band
    if (Math.abs(depth - this.at) > 0.08) { this.at = depth; this.since = t; }
    if (this.said || depth < HALF || this.low > NEARLY || t - this.since < STILL) return null;
    return (this.said = 'more');
  }
}
