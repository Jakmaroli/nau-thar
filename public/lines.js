// Who is in the pyramid, what they shout, and the scripted replies used when Sarvam is not connected.
// say: spoken text. rom: what the bubble shows. en: the meaning.
import { HAGGLE } from './bargain.js';
import { KEPT } from './remember.js';
import { FORM } from './form.js';
import { SWAP } from './friend.js';
import { LEFT } from './left.js';
import { CHEERS, CODES, KINDS, TIPS, TONGUES, roman } from './tongues.js';
import { HINDI_CAPTIONS, MEANINGS, SHOUTERS, SHOUTS } from './shouts.js';

const L = (say, rom, en) => ({ say, rom, en });
// The coach's lines in Hindi. The other languages are in tongues.js, and moves.js has the captions for these.
const HINDI = {
  lean: 'ज़मीन पे क्या ढूँढ रहे हो? छाती ऊपर!',
  shallow: 'आधा स्क्वाट? आधा पिरामिड! थोड़ा और नीचे!',
  caving: 'घुटने बाहर! बाहर!',
  half: 'पतंग उड़ा रहे हो क्या? हाथ पूरे ऊपर!',
  short: 'झुके भी नहीं और हो गया? घुटना और नीचे!',
  tip: 'चप्पल ढूँढ रहे हो? छाती ऊपर!',
  narrow: 'इतना छोटा कदम? लंबा कदम लो!',
  high: 'ज़मीन काटती नहीं है! और नीचे!',
  sag: 'बीच में झूला क्यों? कमर ऊपर!',
  pike: 'तंबू लगाया है क्या? कमर नीचे!',
  nofloor: 'यह तो सिर्फ उठक-बैठक है! पैर पीछे, प्लैंक तक!',
  side: 'कैमरे को साइड से दिखाओ!',
  bend: 'एक हाथ से मटकी नहीं टूटेगी! दोनों हाथ!',
  feet: 'पैर चिपक गए क्या? और चौड़े!',
};
// an English line needs no meaning under it
// rom is worked out only when a bubble needs it: there are hundreds of lines, and the first page is waiting
const line = (t, say, en, rom) => ({ say, get rom() { return rom ?? roman(say, t); }, en: t === 'en' ? '' : en, lang: TONGUES[t].code });
const BHIMA = ["Hurry! My shoulder's gone!", "I'm a man, not a wall!", 'Superb!', 'Bravo! Just like that!'];
// What the coach says in the language you chose, in the order of CODES. hurry and good hold two for each language. count holds one to twenty for each language in turn:
// how many are left, called out because you are too far away to read.
const HMM = CODES.map((t) => line(t, TONGUES[t].hmm, 'Hmm... is that so?'));
function coach() {
  const shouts = (from) => CODES.flatMap((t) => [0, 1].map((i) => line(t, CHEERS[t][0].split('|')[from + i], BHIMA[from + i], CHEERS[t][1].split('|')[from + i])));
  const all = { hurry: shouts(0), good: shouts(2), hmm: HMM, count: CODES.flatMap((t) => TONGUES[t].numbers.map((say) => line(t, say))) };
  Object.keys(TIPS).forEach((k, i) => { all[k] = CODES.map((t) => (t === 'hi' ? line(t, HINDI[k]) : line(t, TONGUES[t].tips[i], TIPS[k]))); });
  return all;
}

// The others, in the language you chose as well. hurry and good hold two for each language, climb one.
function crew(who) {
  const w = SHOUTERS.indexOf(who), shout = (t, i) => line(t, SHOUTS[t][w][i], MEANINGS[w][i], t === 'hi' ? HINDI_CAPTIONS[w][i] : undefined);
  const all = (list) => CODES.flatMap((t) => list.map((i) => shout(t, i)));
  return { hurry: all([0, 1]), climb: all([2]), good: all([3, 4]), hmm: HMM };
}

// Bulbul's speakers can speak all eleven languages, so everyone keeps one voice.
export const CAST = {
  bhima: {
    name: 'Bhima', row: 0, lang: 'hi-IN', speaker: 'anand', pitch: 0.65,
    ...coach(),
  },
  manju: { name: 'Manju', row: 1, lang: 'hi-IN', speaker: 'gokul', pitch: 0.85, ...crew('manju') },
  selvi: { name: 'Selvi', row: 2, lang: 'hi-IN', speaker: 'kavitha', pitch: 1.15, ...crew('selvi') },
  bhola: { name: 'Bhola', row: 3, lang: 'hi-IN', speaker: 'sunny', pitch: 1, ...crew('bhola') },
  pinky: { name: 'Pinky', row: 4, lang: 'hi-IN', speaker: 'ishita', pitch: 1.4, ...crew('pinky') },
};

export const EXCUSES = ['Mummy is calling', 'Cow in my room', 'My chai is getting cold', "I'm just tired"];

const PAIN = /\bpain(s|ed|ful|ing)?\b|\bhurt|\bcramp|\bdizz|\bfaint|\binjur|\bsprain|\bbreathe\b|breathless|\bchest\b|\bdard|chakkar|\bsaans|\bnovu|\bdukh|दर्द|दुख|चक्कर|चोट|साँस|सांस|வலி|மயக்க|ನೋವ|ನೋಯ|ತಲೆ ?ಸುತ್ತ|\bnoy[ty]|tale ?sutt|\bvalikk?[iu]|\bpira+t\b|\bbathat|\bnoppi|\bvedana|\bby?atha\b|\bdukhe\b|\bpeed\b|ব্যথা|ব্যাথা|মাথা ঘোর|দম বন্ধ|દુખ|દુઃખ|ચક્કર|(?<!વિ)શ્વાસ|ਦਰਦ|ਪੀੜ|ਚੱਕਰ|ਸਾਹ(?![\u0A00-\u0A7F])|నొప్పి|కళ్ళు తిరుగు|ఊపిరి|വേദന|വേദനി|തലകറ|(?<!വി)ശ്വാസ|ଯନ୍ତ୍ରଣା|ବିନ୍ଧ|ମୁଣ୍ଡ ବୁଲ|ନିଶ୍ୱାସ|मळमळ|पिरात|पिराता|बथत|बथता/i;
export const isPain = (text) => PAIN.test(text || '');

const WORDS = {
  family: /mother|\bmom(my|s)?\b|\bmum(my|s)?\b|\bmaa\b|\bamma|\bpapa\b|father|\bappa\b|\bmaai\b|\bmai\b|ಅಮ್ಮ|ಅಪ್ಪ|ಫೋನ್|அம்மா|அப்பா|போன்|माई|phone|calling|मम्मी|माँ|मां|पापा|फोन|फ़ोन/i,
  water: /\bwater\b|\bneeru|\bthanni|\bneellu|\bvellam\b|\bjol\b|ನೀರು|தண்ணி|தண்ணீர்|paani|\bpani\b|thirst|pyaas|पानी|प्यास/i,
  animal: /\bcows?\b|\bdogs?\b|monkey|\bcats?\b|\bgaay|\bhasu\b|\bmaadu\b|ಹಸು|ನಾಯಿ|மாடு|நாய்|பூனை|\bkutta|\bbandar\b|गाय|कुत्त|बंदर/i,
  exam: /\bexams?\b|examination|pariksh|ಪರೀಕ್ಷೆ|பரீட்சை|தேர்வு|எக்ஸாம்|\bviva\b|assignment|college|teacher|homework|परीक्षा|एग्जाम|कॉलेज/i,
  food: /\bchai\b|\btea\b|\bfood\b|samosa|hungry|bhook|\bbhu+kh?\b|\baakali|\bkhide\b|\bkhana\b|\boota\b|ಊಟ|ಹಸಿವು|ಚಹಾ|டீ|சாப்பாடு|பசி|चाय|भूख|खाना|समोसा/i,
  lazy: /\btired|\blazy|\bbored|\bthak|\bsustu|ಸುಸ್ತು|களைப்பு|\bbreak\b|\brest\b|थक|आलस/i,
};
// The same six kinds in the other scripts, matched from the start of a word. A $ means the whole word.
const STEMS = {
  family: 'মা$ মায়ের আম্ম বাবা ফোন बोलाव बुला आईने आईचा बाबा મા$ મમ્મી પપ્પા ફોન બોલાવ ਮਾਂ$ ਮੰਮੀ ਪਾਪਾ ਡੈਡੀ ਬੇਬੇ ਫੋਨ ਫ਼ੋਨ ਬੁਲਾ கூப்பிட அழைக்க అమ్మ నాన్న ఫోన్ పిలుస్తు పిలుస్తో ಕರೀತಿ ಕರೆಯು അമ്മ അച്ഛ ഫോൺ വിളിക്കുന്ന ମା$ ମାଆ ମାଁ ବାପା ଫୋନ ଡାକୁଛ',
  water: 'জল$ পানি তেষ্টা পিপাসা पाणी तहान પાણી તરસ ਪਾਣੀ ਪਿਆਸ தாகம தாகமா నీళ్ళ నీళ్ల నీరు$ దాహ మంచినీ ಬಾಯಾರಿ വെള്ളം ദാഹ ପାଣି ଶୋଷ',
  animal: 'গরু কুকুর বিড়াল বেড়াল বাঁদর বানর बिल्ली कुत्र मांजर माकड ગાય$ કૂતર બિલાડ વાંદર ਗਾਂ$ ਗਊ ਕੁੱਤ ਬਿੱਲੀ ਬਾਂਦਰ குரங்கு ఆవు కుక్క పిల్లి కోతి ಬೆಕ್ಕು ಕೋತಿ പശു നായ പൂച്ച കുരങ്ങ ଗାଈ କୁକୁର ବିଲେଇ ମାଙ୍କଡ଼',
  exam: 'পরীক্ষা पेपर इम्तिहान પરીક્ષા ਪੇਪਰ ਪ੍ਰੀਖਿਆ ਇਮਤਿਹਾਨ పరీక్ష പരീക്ഷ ପରୀକ୍ଷା',
  food: 'খিদে ক্ষুধা খাবার ভাত চা$ भूक जेवण चहा ભૂખ જમવા ખાવાનું ચા$ ਭੁੱਖ ਰੋਟੀ ਖਾਣਾ ਚਾਹ$ ఆకలి భోజనం అన్నం టీ$ ಹಸಿವ ಟೀ$ വിശക്ക വിശപ്പ ഭക്ഷണ ചായ ചോറ ଭୋକ ଖାଇବା ଭାତ ଚା$',
  lazy: 'ক্লান্ত আলস বিশ্রাম दमलो दमले कंटाळ થાક ਥੱਕ களைப்ப சோர்வ అలసి అలసట ಸುಸ್ತ ക്ഷീണ ଥକ',
};
const starts = (list) => new RegExp(`(?<![\\u0900-\\u0D7F])(?:${list.normalize('NFC').split(' ').map((w) => w.replace('$', '(?![\\u0900-\\u0D7F])')).join('|')})`);
const STEM = Object.fromEntries(Object.entries(STEMS).map(([k, list]) => [k, starts(list)]));
// A cow and a cup of chai get their own answer.
const COW = /\bcows?\b|\bgaay|\bhasu\b|\bmaadu\b|ಹಸು|மாடு|गाय/i, CHAI = /\bchai\b|\btea\b|ಚಹಾ|டீ|चाय/i;
const COWS = starts('গরু ગાય$ ਗਾਂ$ ਗਊ ఆవు പശു ଗାଈ'), CHAIS = starts('চা$ चहा ચા$ ਚਾਹ$ టీ$ ಟೀ$ ചായ ଚା$');
const HURT = Object.fromEntries(CODES.map((t) => [t, line(t, TONGUES[t].hurt, 'Stop! Rest, the game can wait.')]));
// Answers with captions written by hand. The other languages are in tongues.js.
const REPLY = {
  hi: {
    family: L('घर वाले बुला रहे हैं? पहले उनकी सुनो!', 'Ghar wale bula rahe hain? Pehle unki suno!', 'Family is calling? Listen to them first!'),
    water: L('पानी पी लो, हम खड़े हैं।', 'Paani pee lo, hum khade hain.', "Drink, we're standing right here."),
    animal: L('जानवर? घर में? अच्छा, देखो!', 'Jaanvar? Ghar mein? Achha, dekho!', 'An animal? In the house? Fine, go look!'),
    cow: L('गाय? अंदर? अच्छा, देखो!', 'Gaay? Andar? Achha, dekho!', 'A cow? Inside? Fine, go look!'),
    exam: L('एग्जाम है और तुम यहाँ हो?', 'Exam hai aur tum yahan ho?', "You have an exam, and you're here?"),
    food: L('पेट पूजा पहले! जल्दी आना।', 'Pet pooja pehle! Jaldi aana.', 'Food comes first! Come back soon.'),
    chai: L('चाय ठंडी नहीं होनी चाहिए।', 'Chai thandi nahi honi chahiye.', 'Chai must never go cold.'),
    other: L('यह तो पहली बार सुना!', 'Yeh toh pehli baar suna!', 'Never heard that one before!'),
    lazy: L('थक गए? मेरे ऊपर सब खड़े हैं!', 'Thak gaye? Mere upar sab khade hain!', 'Tired? Everyone is standing on me!'),
    again: L('यह बहाना पुराना हो गया!', 'Yeh bahana purana ho gaya!', 'We already heard that excuse!'),
    before: L('पिछली बार भी यही बोला था!', 'Pichhli baar bhi yahi bola tha!', 'You said the same thing last time!'),
    none: L('बहाना भी नहीं आता?', 'Bahana bhi nahi aata?', "You can't even make an excuse?"),
    shaky: L('ठीक है, थोड़ी देर बस!', 'Theek hai, thodi der bas!', 'Fine, but only a moment!'),
  },
  kn: {
    family: L('ಮನೆಯವ್ರು ಕರೀತಿದ್ದಾರಾ? ಮೊದ್ಲು ಹೋಗಿ!', 'Maneyavru kareetiddaara? Modlu hogi!', 'Family is calling? Go to them first!'),
    water: L('ನೀರು ಕುಡೀರಿ, ನಾವು ನಿಂತಿರ್ತೀವಿ.', 'Neeru kudiri, naavu nintirteevi.', "Drink, we'll keep standing."),
    animal: L('ಪ್ರಾಣಿನಾ? ಮನೆ ಒಳಗಾ? ಹೋಗಿ ನೋಡಿ!', 'Praani-na? Mane olaga? Hogi nodi!', 'An animal? In the house? Go and look!'),
    cow: L('ಹಸುನಾ? ರೂಮಲ್ಲಾ? ಹೋಗಿ ನೋಡಿ!', 'Hasu-na? Room-alla? Hogi nodi!', 'A cow? In your room? Go and look!'),
    exam: L('ಪರೀಕ್ಷೆ ಇದ್ಯಾ? ಇಲ್ಲೇನ್ ಮಾಡ್ತಿದ್ದೀರಾ?', 'Pareekshe idya? Illen maadtiddira?', 'You have an exam? What are you doing here?'),
    food: L('ಮೊದ್ಲು ಊಟ! ಬೇಗ ಬನ್ನಿ.', 'Modlu oota! Bega banni.', 'Food first! Come back soon.'),
    chai: L('ಚಹಾ ತಣ್ಣಗಾಗಬಾರ್ದು!', 'Chaha tannagaagabaardu!', 'Chai must never go cold!'),
    other: L('ಇದನ್ನ ಮೊದಲ ಸಲ ಕೇಳ್ತಿದ್ದೀನಿ!', 'Idanna modala sala keltiddini!', "I'm hearing this one for the first time!"),
    lazy: L('ಸುಸ್ತಾ? ನನ್ನ ಭುಜದ ಮೇಲೆ ಜನ ನಿಂತಿದ್ದಾರೆ!', 'Sustaa? Nanna bhujada mele jana nintiddaare!', 'Tired? People are standing on my shoulders!'),
    again: L('ಈ ನೆಪ ಆಗ್ಲೇ ಕೇಳಿದ್ವಿ!', 'Ee nepa aagle kelidvi!', 'We already heard this excuse!'),
    before: L('ಹೋದ ಸಲಾನೂ ಇದೇ ಹೇಳಿದ್ರಿ!', 'Hoda salanoo ide helidri!', 'You said the same thing last time!'),
    none: L('ನೆಪ ಹೇಳೋಕೂ ಬರಲ್ವಾ?', 'Nepa helokoo baralva?', "Can't you even make an excuse?"),
    shaky: L('ಸರಿ, ಸ್ವಲ್ಪ ಹೊತ್ತು ಮಾತ್ರ!', 'Sari, swalpa hottu maatra!', 'Fine, but only for a little while!'),
  },
  ta: {
    family: L('வீட்ல கூப்பிடறாங்களா? முதல்ல போங்க!', 'Veetla koopidaraangala? Mudhalla ponga!', 'Family is calling? Go to them first!'),
    water: L('தண்ணி குடிங்க, நாங்க நிக்கிறோம்.', 'Thanni kudinga, naanga nikkirom.', "Drink some water, we're standing here."),
    animal: L('வீட்டுக்குள்ள மிருகமா? போய் பாருங்க!', 'Veettukkulla mirugama? Poi paarunga!', 'An animal in the house? Go and look!'),
    cow: L('மாடா? ரூம்லயா? போய் பாருங்க!', 'Maada? Room-layaa? Poi paarunga!', 'A cow? In your room? Go and look!'),
    exam: L('எக்ஸாமா? இங்க என்ன பண்றீங்க?', 'Exam-aa? Inga enna panreenga?', 'An exam? What are you doing here?'),
    food: L('முதல்ல சாப்பாடு! சீக்கிரம் வாங்க.', 'Mudhalla saapaadu! Seekiram vaanga.', 'Food first! Come back soon.'),
    chai: L('டீ ஆறக் கூடாது!', 'Tea aara koodaathu!', 'Tea must never go cold!'),
    other: L('இத முதல் தடவை கேக்கறேன்!', 'Itha mudhal thadavai kekkaren!', "I'm hearing this one for the first time!"),
    lazy: L('களைப்பா? என் மேல ஆளுங்க நிக்கறாங்க!', 'Kalaippa? En mela aalunga nikkaraanga!', 'Tired? People are standing on me!'),
    again: L('இந்த சாக்கு ஏற்கனவே கேட்டாச்சு!', 'Indha saakku erkanave kettaachu!', 'We already heard this excuse!'),
    before: L('போன தடவையும் இதே தான் சொன்னீங்க!', 'Pona thadavaiyum ithe thaan sonneenga!', 'You said the same thing last time!'),
    none: L('சாக்கு சொல்லக் கூட தெரியலையா?', 'Saakku solla kooda theriyalaiya?', "Don't you even know how to make an excuse?"),
    shaky: L('சரி, கொஞ்ச நேரம் மட்டும்!', 'Seri, konja neram mattum!', 'Fine, but only for a little while!'),
  },
};
const answers = Object.fromEntries(CODES.map((t) => [t, TONGUES[t].replies ? Object.fromEntries(Object.keys(KINDS).map((k, i) => [k, line(t, TONGUES[t].replies[i], KINDS[k])])) : REPLY[t]]));
// Who can answer an excuse. Everyone speaks the language you chose.
// The three who answer you also bargain with you. chai is Manju's answer in the sample round.
for (const w of ['bhima', 'manju', 'selvi']) Object.assign(CAST[w], HAGGLE);
// after the pot breaks: rest a little, with the train game
const COOL = {
  hi: 'शाबाश! अब बैठो, “कुछ नहीं” खेलो।',
  bn: 'সাবাশ! এবার বসে “কুছ নহি” খেলো।',
  mr: 'शाब्बास! आता बसा, “कुछ नहीं” खेळा.',
  gu: 'શાબાશ! હવે બેસો, “કુછ નહીં” રમો.',
  pa: 'ਸ਼ਾਬਾਸ਼! ਹੁਣ ਬੈਠੋ, “ਕੁਛ ਨਹੀਂ” ਖੇਡੋ।',
  ta: 'சபாஷ்! உக்காந்து “குச் நஹி” விளையாடுங்க.',
  te: 'శభాష్! ఇప్పుడు కూర్చుని “కుఛ్ నహీ” ఆడండి.',
  kn: 'ಶಭಾಷ್! ಈಗ ಕೂತು “ಕುಛ್ ನಹೀ” ಆಡಿ.',
  ml: 'കൊള്ളാം! ഇനി ഇരുന്ന് “കുഛ് നഹീ” കളിക്കൂ.',
  od: 'ସାବାସ୍! ଏବେ ବସି “କୁଛ୍ ନହିଁ” ଖେଳ।',
  en: 'Bravo! Now sit down and play Kuch Nahi.',
};
CAST.bhima.cool = CODES.map((t) => line(t, COOL[t], COOL.en));
for (const w in KEPT) Object.assign(CAST[w], KEPT[w]); // what they remember when you come back
CAST.bhima.left = LEFT; // "How many left?"
CAST.bhima.call = SWAP.call; // two friends, one pyramid
Object.assign(CAST.bhima, FORM); // help with your form
CAST.bhima.arrived = CAST.manju.arrived = SWAP.arrived;
CAST.manju.chai = CODES.map((t) => ({ ...judgeExcuse('my chai is getting cold', undefined, null, undefined, t).line, lang: TONGUES[t].code }));
export const ANSWERERS = ['bhima', 'manju', 'selvi'];

export const REST = { great: 10, shaky: 5, bad: 0 };

// Prism's scores to a decision. A possible injury wins over everything else.
export function verdictFrom({ belief, hurt }) {
  return hurt >= 0.35 ? 'pain' : belief >= 1.25 ? 'great' : belief >= 0.6 ? 'shaky' : 'bad';
}

// The scripted judge. used: kinds of excuse already given today. earlier: kinds given on another day.
export function judgeExcuse(text, used = new Set(), force = null, earlier = new Set(), lang = 'hi') {
  const t = (text || '').normalize('NFC').trim(), R = answers[lang];
  if (force) return { verdict: force, cat: null, line: { great: R.other, shaky: R.shaky, bad: R.none, pain: HURT[lang] }[force] };
  if (isPain(t)) return { verdict: 'pain', cat: 'pain', line: HURT[lang] };
  // Tamil, Telugu, Kannada and Malayalam say the same in fewer words
  const said = t.split(/\s+/).filter(Boolean).length, words = /[\u0B80-\u0D7F]/.test(t) ? Math.ceil(said * 4 / 3) : said;
  const kind = Object.keys(WORDS).find((k) => WORDS[k].test(t) || STEM[k].test(t)) || (words >= 4 ? 'other' : 'none');
  // Two different stories are not the same excuse, so a story is remembered by its words.
  const cat = kind === 'other' ? `other ${t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().slice(0, 80)}` : kind;
  if (kind === 'lazy' || kind === 'none') return { verdict: 'bad', cat, line: R[kind] };
  if (used.has(cat)) return { verdict: 'bad', cat, line: R.again };
  if (earlier.has(cat)) return { verdict: 'shaky', cat, line: R.before };
  return { verdict: kind === 'animal' || words >= 7 ? 'great' : 'shaky', cat, line: kind === 'animal' && (COW.test(t) || COWS.test(t)) ? R.cow : kind === 'food' && (CHAI.test(t) || CHAIS.test(t)) ? R.chai : R[kind] };
}
