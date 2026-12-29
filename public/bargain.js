// "Only five more!" "Eight! Not one less!" "Okay, okay... six!"
// Reads the player's offer in any of the languages, and decides what the pyramid asks for in return.
import { CODES, TONGUES, roman } from './tongues.js';

export const TOP = 100; // the biggest number they haggle over
const EN = ['{n}! Not one less!', 'Okay, okay... {n}!', 'Deal! {n}!', 'We already have a deal!', 'You gave your word, remember?', 'You kept your word! Bravo!'];
// In this order: the counter-offer, giving in, agreeing, already agreed, when you slow down, when you have done it.
const SAID = {
  hi: '{n}! एक भी कम नहीं!|अच्छा, अच्छा... {n}!|पक्का! {n}!|सौदा तो हो चुका है!|वादा याद है ना?|वादा निभाया! शाबाश!',
  bn: '{n}! একটাও কম নয়!|আচ্ছা, আচ্ছা... {n}!|পাকা কথা! {n}!|কথা তো হয়েই গেছে!|কথা দিয়েছিলে, মনে আছে?|কথা রেখেছ! সাবাশ!',
  mr: '{n}! एकही कमी नाही!|बरं, बरं... {n}!|ठरलं! {n}!|सौदा आधीच ठरलाय!|शब्द दिला होता, आठवतंय?|शब्द पाळला! शाब्बास!',
  gu: '{n}! એક પણ ઓછું નહીં!|સારું, સારું... {n}!|પાકું! {n}!|સોદો તો થઈ ગયો છે!|વચન યાદ છે ને?|વચન પાળ્યું! શાબાશ!',
  pa: '{n}! ਇੱਕ ਵੀ ਘੱਟ ਨਹੀਂ!|ਚੰਗਾ, ਚੰਗਾ... {n}!|ਪੱਕਾ! {n}!|ਸੌਦਾ ਤਾਂ ਹੋ ਚੁੱਕਾ ਹੈ!|ਵਾਅਦਾ ਯਾਦ ਹੈ ਨਾ?|ਵਾਅਦਾ ਨਿਭਾਇਆ! ਸ਼ਾਬਾਸ਼!',
  ta: '{n}! ஒன்னு கூட குறையாது!|சரி, சரி... {n}!|முடிவாச்சு! {n}!|ஏற்கனவே பேசி முடிச்சாச்சு!|வாக்கு குடுத்தீங்க, ஞாபகம் இருக்கா?|வாக்க காப்பாத்திட்டீங்க! சபாஷ்!',
  te: '{n}! ఒక్కటి కూడా తగ్గదు!|సరే, సరే... {n}!|ఖాయం! {n}!|ఒప్పందం ముందే కుదిరింది!|మాట ఇచ్చారు, గుర్తుందా?|మాట నిలబెట్టుకున్నారు! శభాష్!',
  kn: '{n}! ಒಂದೂ ಕಡಿಮೆ ಇಲ್ಲ!|ಸರಿ, ಸರಿ... {n}!|ಒಪ್ಪಿಗೆ! {n}!|ಒಪ್ಪಂದ ಆಗ್ಲೇ ಆಗಿದೆ!|ಮಾತು ಕೊಟ್ಟಿದ್ರಿ, ನೆನಪಿದೆಯಾ?|ಮಾತು ಉಳಿಸ್ಕೊಂಡ್ರಿ! ಶಭಾಷ್!',
  ml: '{n}! ഒന്നുപോലും കുറയില്ല!|ശരി, ശരി... {n}!|സമ്മതിച്ചു! {n}!|കരാർ നേരത്തേ ഉറപ്പിച്ചതാണ്!|വാക്ക് തന്നതല്ലേ, ഓർമ്മയുണ്ടോ?|വാക്ക് പാലിച്ചു! കൊള്ളാം!',
  od: '{n}! ଗୋଟିଏ ବି କମ୍ ନୁହେଁ!|ଆଚ୍ଛା, ଆଚ୍ଛା... {n}!|ପକ୍କା! {n}!|ସଉଦା ତ ହୋଇସାରିଛି!|କଥା ଦେଇଥିଲ, ମନେ ଅଛି?|କଥା ରଖିଲ! ସାବାସ୍!',
  en: EN.join('|'),
};
const KINDS = ['counter', 'settle', 'deal', 'held', 'promise', 'kept'];
const cap = (s) => s.replace(/(^|! )(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
// The lines for the cast, in the order of CODES. The first three kinds hold one for each number up to TOP.
export const HAGGLE = Object.fromEntries(KINDS.map((kind, k) => [kind, CODES.flatMap((t) => {
  const words = SAID[t].split('|')[k], make = (n) => {
    // past twenty the number is written in digits, which every voice can read
    const say = words.replace('{n}', TONGUES[t].numbers[n - 1] || n), en = cap(EN[k].replace('{n}', TONGUES.en.numbers[n - 1] || n));
    return { say: t === 'en' ? en : say, get rom() { return t === 'en' ? en : roman(say, t); }, en: t === 'en' ? '' : en, lang: TONGUES[t].code };
  };
  return k < 3 ? Array.from({ length: TOP }, (_, i) => make(i + 1)) : [make(1)];
})]));

/* ---------- what the player offers ---------- */
const MORE = { // other ways to say or write the numbers
  hi: 'छः=6 छ=6 छै=6 छे=6 पांच=5 पन्द्रह=15', bn: "ছটা=6 দু=2 দুটো=2 দু'টো=2", pa: 'ਛੇਂ=6 ਇਕ=1', te: 'ఒక=1 ఒక్కటి=1 ఇంకొక్కటి=1 అయిదు=5 ఐదే=5', kn: 'ಐದ್=5 ಇನ್ನೊಂದು=1 ಇನ್ನೆರಡು=2 ಇನ್ನೈದು=5',
  ta: 'ஒண்ணு=1 ஒம்போது=9 ஒன்று=1 ஒரு=1 இரண்டு=2 மூன்று=3 நான்கு=4 ஐந்து=5 ஒன்பது=9 பதினொன்று=11 பன்னிரண்டு=12 பதிமூன்று=13 பதினான்கு=14 பதினைந்து=15', ml: 'ഒരു=1 ഒൻപത്=9', od: 'ଛ=6 ଗୋଟିଏ=1 ଗୋଟେ=1 ଦିଟା=2',
  latin: 'ek=1 panj=5 panchta=5 panchata=5 teen=3 tin=3 char=4 chaar=4 paanch=5 panch=5 paach=5 chhe=6 chhah=6 che=6 saat=7 aath=8 nau=9 das=10 dus=10 gyarah=11 barah=12 pandrah=15 bees=20 anju=5 aaru=6 ezhu=7 ettu=8 pathu=10 aidu=5 aaru=6 enimidi=8 padi=10 anch=5 thirty=30 forty=40 fifty=50',
};
const NUMBER = new Map();
for (const t of CODES) TONGUES[t].numbers.forEach((w, i) => { if (!NUMBER.has(w)) NUMBER.set(w, i + 1); });
for (const all of Object.values(MORE)) for (const pair of all.split(' ')) { const [w, n] = pair.split('='); NUMBER.set(w, +n); }
const STEMS = [...NUMBER.keys()].filter((w) => /[\u0980-\u0D7F]/.test(w) && w.length > 2).sort((a, b) => b.length - a.length);
const set = (s) => new Set(s.trim().split(/\s+/));
// Words that make a number an offer.
const OFFER = set(`only just another more last enough deal done
  bas sirf keval kewal aur ek-aur aakhri aakhiri akhri kaafi kafi mattum innum pothum podhum saaku chaalu inka matra maatra aankhi ajun fakt innu ini hor aar shudhu
  बस सिर्फ सिर्फ़ केवल और ही आखिरी आख़िरी काफी काफ़ी करूँगा करूंगा करूँगी करूंगी फक्त फक्तच अजून आणखी शेवटचे शेवटची पुरे च करतो करते करेन करीन
  আর শুধু মাত্র শেষ যথেষ্ট ব্যস ব্যাস করব করবো করি ফক্ত ફક્ત બસ હજી જ વધુ વધારે છેલ્લા છેલ્લી માત્ર કરીશ ખાલી
  ਬੱਸ ਬਸ ਸਿਰਫ਼ ਸਿਰਫ ਹੋਰ ਹੀ ਆਖਰੀ ਆਖ਼ਰੀ ਕਾਫ਼ੀ ਕਾਫੀ ਕਰਾਂਗਾ ਕਰਾਂਗੀ
  மட்டும் இன்னும் தான் மட்டும்தான் போதும் கடைசி கடைசியா பண்றேன் செய்றேன் செய்கிறேன்
  మాత్రమే ఇంకా చాలు చివరి ఇంకో చేస్తా చేస్తాను
  ಮಾತ್ರ ಇನ್ನೂ ಇನ್ನು ಸಾಕು ಕೊನೆ ಕೊನೆಯ ಮಾಡ್ತೀನಿ ಮಾಡುತ್ತೇನೆ ಅಷ್ಟೇ
  മാത്രം ഇനി കൂടി മതി അവസാന അവസാനത്തെ ചെയ്യാം
  ମାତ୍ର ଆଉ ଖାଲି କେବଳ ଶେଷ ଯଥେଷ୍ଟ କରିବି ବସ୍ ବସ`);
// Words that may stand beside the number without turning it into something else.
const FINE = set(`is are ok okay please then and i i'm i'll ill will can do no that thats that's reps rep times left to go to hi haan han theek thik chalo karunga karungi karenge bhai yaar maximum max minimum tak
  squat squats lunge lunges pushup pushups push-up push-ups push burpee burpees plank arm raise raises jumping jack jacks
  ठीक चलो हाँ भाई यार तक स्क्वाट स्क्वैट लंज पुश-अप पुशअप बर्पी ঠিক আচ্ছা স্কোয়াট ઠીક સારું સ્ક્વોટ ਠੀਕ ਚਲੋ ਸਕੁਐਟ சரி ஸ்குவாட் సరే స్క్వాట్ ಸರಿ ಸ್ಕ್ವಾಟ್ ശരി സ്ക്വാട്ട് ଠିକ୍ ସ୍କ୍ୱାଟ୍`);
const SECOND = /^(s|sec|secs|seconds?|सेकंड|सेकेंड|সেকেন্ড|સેકન્ડ|ਸਕਿੰਟ|விநாடி|செகண்ட்|సెకన్లు|సెకండ్లు|ಸೆಕೆಂಡು|ಸೆಕೆಂಡ್|സെക്കൻഡ്|ସେକେଣ୍ଡ)$/;
// "10 more minutes" is about time, not about how many.
const TIME = /\b(min|mins|minutes?|minat|hours?|ghant[ae]|days?|din|weeks?)\b|मिनट|मिनिट|घंट|तास|दिन|दिवस|মিনিট|ঘণ্টা|ঘন্টা|দিন|મિનિટ|કલાક|દિવસ|ਮਿੰਟ|ਘੰਟ|ਦਿਨ|நிமிஷ|நிமிட|மணி|நாள்|నిమిష|గంట|రోజు|ನಿಮಿಷ|ಗಂಟೆ|(?<!ಹ)ದಿನ|മിനിറ്റ|മണിക്കൂ|ദിവസ|ମିନିଟ|ଘଣ୍ଟା|ଦିନ/i;
const YES = set(`yes yeah yep ok okay deal done fine sure agreed haan haa han ha theek thik chalo pakka sari seri sare hau houdu aam aama ho
  हाँ हां हा ठीक चलो पक्का मंज़ूर मंजूर अच्छा हो बरं चालेल ठरलं हौ হ্যাঁ হ্যা আচ্ছা ঠিক রাজি હા સારું ઠીક ચાલો મંજૂર ਹਾਂ ਠੀਕ ਚਲੋ ਮਨਜ਼ੂਰ ਚੰਗਾ
  சரி ஆமா ஆமாம் ஓகே సరే అవును ఓకే ಸರಿ ಹೌದು ಓಕೆ ആയ്ക്കോട്ടെ ശരി അതെ ഓക്കെ ହଁ ଠିକ୍ ଠିକ ହଉ ओके ওকে ઓકે ਓਕੇ ଓକେ`);
const NO = set(`no nope never nahi nahin naa nako illa illai vaddu beda venda
  नहीं नही ना नाही नको না নয় ના નહીં નહિ ਨਹੀਂ ਨਾ இல்லை இல்ல வேண்டாம் முடியாது లేదు వద్దు కాదు ಇಲ್ಲ ಬೇಡ ಆಗಲ್ಲ ഇല്ല വേണ്ട പറ്റില്ല ନା ନାହିଁ`);
const words = (text) => text.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/(\d)([^\d\s.])/g, '$1 $2').replace(/[^\p{L}\p{M}\p{N}'\u200c\u200d-]+/gu, ' ').trim().split(' ').filter(Boolean);
const digits = (w) => w.replace(/[\u0966-\u0D6F]/g, (c) => (/\p{Nd}/u.test(c) ? String((c.charCodeAt(0) - 0x966) % 0x80) : c));
function number(w, before, after) {
  if (/^\d{1,3}$/.test(digits(w))) return +digits(w);
  // "do" is two in Hindi, but only beside another Hindi word
  if (w === 'do') return /^(bas|sirf|aur|keval)$/.test(before || '') || /^(aur|hi)$/.test(after || '') ? 2 : null;
  // "दो" is two, but also "let me": "पानी पीने दो". It is a number only beside a word that offers.
  if (w === 'दो' && before && !OFFER.has(before) && !FINE.has(before) && !OFFER.has(after)) return null;
  if (w === 'one' && /^(no|this|that|which|every|any)$/.test(before || '')) return null;
  if (NUMBER.has(w)) return NUMBER.get(w);
  const bare = w.replace(/(টা|টি|টে|খানা|ଟା|ଟି|ଟିଏ|च|જ)$/u, '');
  if (NUMBER.has(bare)) return NUMBER.get(bare);
  const stem = /[\u0B80-\u0D7F]/.test(w) && STEMS.find((s) => w.startsWith(s.replace(/[\u0BBE-\u0BCD\u0C3E-\u0C4D\u0CBE-\u0CCD\u0D3E-\u0D4D]$/, '')) && w.length <= s.length + 6);
  return stem ? NUMBER.get(stem) : null;
}
// Every number in the text, whatever it is about.
export const numbers = (text) => { const w = words(text || ''); return w.map((x, i) => number(x, w[i - 1], w[i + 1])).filter((n) => n > 0); };
// How many the player offers to do, or null if this is something else. haggling: they have just been asked for more.
export function readOffer(text, { haggling = false, timed = false } = {}) {
  const w = words(text || '');
  if (TIME.test(text || '') || (!timed && w.some((x) => SECOND.test(x)))) return null;
  let best = null;
  w.forEach((x, i) => {
    const n = number(x, w[i - 1], w[i + 1]), next = w[i + 1];
    if (!(n > 0)) return;
    const known = (y) => OFFER.has(y) || FINE.has(y) || (timed && SECOND.test(y)) || number(y) > 0;
    if (next && !known(next)) return;
    const asked = w.some((y, k) => k !== i && OFFER.has(y)), short = w.every((y, k) => k === i || known(y));
    if (haggling ? asked || w.length <= 4 : asked || short) best = n;
  });
  return best;
}

// What the player means while they bargain: { n } an offer, { yes } or { no } to the last number, or null for anything else.
export function hearOffer(text, how = {}) {
  const n = readOffer(text, how);
  if (n) return { n };
  if (!how.haggling) return null;
  const w = words(text || '');
  if (w.length > 5) return null;
  return w.some((x) => NO.has(x)) ? { no: true } : w.some((x) => YES.has(x)) ? { yes: true } : null;
}

/* ---------- what the pyramid wants ---------- */
// left: how many remain. least: one for every row. They give in at half, and always get at least one more than you offered.
export function terms(left, offer, least = 1) {
  left = Math.min(left, TOP);
  const low = Math.max(Math.ceil(left / 2), least), settle = Math.min(left, Math.max(low, offer + 1)), counter = Math.min(left, Math.max(settle, offer + 2, Math.ceil(left * 0.8)));
  return offer >= left ? { deal: left } : offer >= Math.ceil(left * 0.8) || settle >= left ? { deal: Math.max(offer, low) } : { counter, settle };
}
// Your second offer: good enough, or they name their own last number.
export const answer = ({ counter, settle }, offer) => (offer >= settle ? { deal: Math.min(offer, counter) } : { settle });
