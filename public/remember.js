// What the people in the pyramid remember when you come back: your last excuse, your last deal, how much you did, and a promise.
// All of it stays in this browser. Each joke is told once. If something hurt last time, nobody jokes.
import { CODES, TONGUES, roman } from './tongues.js';

export const DAYS = 30, REPS = 100;
// In this order: calls from home, an animal, an exam, food, anything else. Then: it hurt. Then {n} days away, {n} last time.
// Then the deal: kept, not kept. Then the promise: came, came late.
const EN = ['Has your family stopped calling?', 'Is that animal still in your room?', 'How was the exam?', 'Have you eaten? Then no excuses today!', 'A new excuse today, or the old one?', 'Does it still hurt? Go slowly today.', 'We have been standing here for {n} days!', 'Last time {n}. One more today?', 'You kept your deal last time. I told everyone!', 'We had a deal last time. Shall we finish it today?', 'You promised, and you came!', 'You promised to come sooner. We waited!'];
const SAID = {
  hi: 'घर से फ़ोन आना बंद हुआ?|वो जानवर अभी भी कमरे में है?|एग्जाम कैसा रहा?|खाना खा लिया? तो आज बहाना नहीं!|आज नया बहाना, या वही पुराना?|अभी भी दर्द है? आज आराम से करना।|हम {n} दिन से यहीं खड़े हैं!|पिछली बार {n}। आज एक और?|पिछली बार सौदा निभाया। मैंने सबको बताया!|पिछली बार सौदा हुआ था। आज पूरा करें?|वादा किया था, और आ गए!|वादा जल्दी आने का था। हम रुके रहे!',
  bn: 'বাড়ি থেকে ডাকাডাকি থামলো?|জন্তুটা এখনও ঘরে?|পরীক্ষা কেমন হলো?|খেয়ে নিয়েছ? তাহলে আজ অজুহাত নয়!|আজ নতুন অজুহাত, না পুরনোটাই?|এখনও ব্যথা আছে? আজ আস্তে কোরো।|আমরা {n} দিন ধরে দাঁড়িয়ে আছি!|গতবার {n}। আজ আরেকটা?|গতবার কথা রেখেছিলে। সবাইকে বলেছি!|গতবার কথা হয়েছিল। আজ শেষ করবে?|কথা দিয়েছিলে, এসেও গেছ!|আগে আসার কথা ছিল। আমরা দাঁড়িয়ে ছিলাম!',
  mr: 'घरून बोलावणं थांबलं?|तो प्राणी अजून खोलीत आहे?|परीक्षा कशी झाली?|जेवण झालं? मग आज बहाणा नाही!|आज नवीन बहाणा, की तोच जुना?|अजून दुखतंय? आज सावकाश करा.|आम्ही {n} दिवस इथेच उभे आहोत!|मागच्या वेळी {n}. आज आणखी एक?|मागच्या वेळी शब्द पाळला. मी सगळ्यांना सांगितलं!|मागच्या वेळी सौदा झाला होता. आज पूर्ण करायचा?|शब्द दिला होता, आणि आलात!|लवकर यायचं ठरलं होतं. आम्ही वाट पाहिली!',
  gu: 'ઘરેથી બોલાવવાનું બંધ થયું?|પેલું પ્રાણી હજી રૂમમાં છે?|પરીક્ષા કેવી ગઈ?|જમી લીધું? તો આજે બહાનું નહીં!|આજે નવું બહાનું, કે એ જ જૂનું?|હજી દુખે છે? આજે ધીમે કરજો.|અમે {n} દિવસથી અહીં જ ઊભા છીએ!|ગયા વખતે {n}. આજે એક વધારે?|ગયા વખતે વચન પાળ્યું. મેં બધાને કહ્યું!|ગયા વખતે સોદો થયો હતો. આજે પૂરો કરીએ?|વચન આપ્યું હતું, અને આવી ગયા!|વહેલા આવવાનું વચન હતું. અમે રાહ જોઈ!',
  pa: 'ਘਰੋਂ ਫ਼ੋਨ ਆਉਣੇ ਬੰਦ ਹੋਏ?|ਉਹ ਜਾਨਵਰ ਹਾਲੇ ਵੀ ਕਮਰੇ ਵਿੱਚ ਹੈ?|ਇਮਤਿਹਾਨ ਕਿਵੇਂ ਰਿਹਾ?|ਖਾ ਲਿਆ? ਤਾਂ ਅੱਜ ਬਹਾਨਾ ਨਹੀਂ!|ਅੱਜ ਨਵਾਂ ਬਹਾਨਾ, ਜਾਂ ਉਹੀ ਪੁਰਾਣਾ?|ਹਾਲੇ ਵੀ ਦਰਦ ਹੈ? ਅੱਜ ਆਰਾਮ ਨਾਲ ਕਰਨਾ।|ਅਸੀਂ {n} ਦਿਨਾਂ ਤੋਂ ਇੱਥੇ ਹੀ ਖੜ੍ਹੇ ਹਾਂ!|ਪਿਛਲੀ ਵਾਰ {n}। ਅੱਜ ਇੱਕ ਹੋਰ?|ਪਿਛਲੀ ਵਾਰ ਸੌਦਾ ਨਿਭਾਇਆ। ਮੈਂ ਸਭ ਨੂੰ ਦੱਸਿਆ!|ਪਿਛਲੀ ਵਾਰ ਸੌਦਾ ਹੋਇਆ ਸੀ। ਅੱਜ ਪੂਰਾ ਕਰੀਏ?|ਵਾਅਦਾ ਕੀਤਾ ਸੀ, ਤੇ ਆ ਗਏ!|ਛੇਤੀ ਆਉਣ ਦਾ ਵਾਅਦਾ ਸੀ। ਅਸੀਂ ਉਡੀਕਦੇ ਰਹੇ!',
  ta: 'வீட்ல கூப்பிடறது நின்னுச்சா?|அந்த மிருகம் இன்னும் ரூம்ல இருக்கா?|பரீட்சை எப்படி இருந்துச்சு?|சாப்பிட்டாச்சா? அப்போ இன்னைக்கு சாக்கு கிடையாது!|இன்னைக்கு புது சாக்கா, பழையதா?|இன்னும் வலிக்குதா? இன்னைக்கு மெதுவா பண்ணுங்க.|நாங்க {n} நாளா இங்கயே நிக்கிறோம்!|போன தடவை {n}. இன்னைக்கு இன்னும் ஒன்னு?|போன தடவை வாக்கு காப்பாத்துனீங்க. எல்லார்கிட்டயும் சொன்னேன்!|போன தடவை பேரம் பேசினோம். இன்னைக்கு முடிப்போமா?|வர்றேன்னு சொன்னீங்க, வந்துட்டீங்க!|சீக்கிரம் வர்றேன்னு சொன்னீங்க. காத்திருந்தோம்!',
  te: 'ఇంటి నుంచి పిలవడం ఆగిందా?|ఆ జంతువు ఇంకా గదిలోనే ఉందా?|పరీక్ష ఎలా రాశారు?|తిన్నారా? అయితే ఈరోజు సాకులు వద్దు!|ఈరోజు కొత్త సాకా, పాతదేనా?|ఇంకా నొప్పిగా ఉందా? ఈరోజు నెమ్మదిగా చేయండి.|మేము {n} రోజులుగా ఇక్కడే నిలబడ్డాం!|పోయినసారి {n}. ఈరోజు ఇంకొకటి?|పోయినసారి మాట నిలబెట్టుకున్నారు. అందరికీ చెప్పాను!|పోయినసారి ఒప్పందం కుదిరింది. ఈరోజు పూర్తి చేద్దామా?|వస్తానన్నారు, వచ్చేశారు!|త్వరగా వస్తానన్నారు. మేము ఎదురుచూశాం!',
  kn: 'ಮನೆಯಿಂದ ಕರೆಯೋದು ನಿಂತಿತಾ?|ಆ ಪ್ರಾಣಿ ಇನ್ನೂ ರೂಮಲ್ಲೇ ಇದೆಯಾ?|ಪರೀಕ್ಷೆ ಹೇಗಿತ್ತು?|ಊಟ ಆಯ್ತಾ? ಹಾಗಾದ್ರೆ ಇವತ್ತು ನೆಪ ಇಲ್ಲ!|ಇವತ್ತು ಹೊಸ ನೆಪನಾ, ಹಳೇದೇನಾ?|ಇನ್ನೂ ನೋವಿದೆಯಾ? ಇವತ್ತು ನಿಧಾನವಾಗಿ ಮಾಡಿ.|ನಾವು {n} ದಿನದಿಂದ ಇಲ್ಲೇ ನಿಂತಿದ್ದೀವಿ!|ಹೋದ ಸಲ {n}. ಇವತ್ತು ಇನ್ನೊಂದು?|ಹೋದ ಸಲ ಮಾತು ಉಳಿಸ್ಕೊಂಡ್ರಿ. ಎಲ್ಲರಿಗೂ ಹೇಳ್ದೆ!|ಹೋದ ಸಲ ಒಪ್ಪಂದ ಆಗಿತ್ತು. ಇವತ್ತು ಮುಗಿಸೋಣ್ವಾ?|ಬರ್ತೀನಿ ಅಂದಿದ್ರಿ, ಬಂದೇ ಬಿಟ್ರಿ!|ಬೇಗ ಬರ್ತೀನಿ ಅಂದಿದ್ರಿ. ನಾವು ಕಾಯ್ತಿದ್ವಿ!',
  ml: 'വീട്ടിൽ നിന്ന് വിളി നിന്നോ?|ആ മൃഗം ഇപ്പോഴും മുറിയിലുണ്ടോ?|പരീക്ഷ എങ്ങനെയുണ്ടായിരുന്നു?|ഭക്ഷണം കഴിച്ചോ? എങ്കിൽ ഇന്ന് ഒഴികഴിവില്ല!|ഇന്ന് പുതിയ ഒഴികഴിവോ, പഴയതോ?|ഇപ്പോഴും വേദനയുണ്ടോ? ഇന്ന് പതുക്കെ ചെയ്യൂ.|ഞങ്ങൾ {n} ദിവസമായി ഇവിടെത്തന്നെ നിൽക്കുന്നു!|കഴിഞ്ഞ തവണ {n}. ഇന്ന് ഒന്നുകൂടി?|കഴിഞ്ഞ തവണ വാക്ക് പാലിച്ചു. ഞാൻ എല്ലാവരോടും പറഞ്ഞു!|കഴിഞ്ഞ തവണ കരാറുണ്ടായിരുന്നു. ഇന്ന് തീർക്കാമോ?|വരാമെന്ന് പറഞ്ഞു, വന്നല്ലോ!|നേരത്തേ വരാമെന്ന് പറഞ്ഞു. ഞങ്ങൾ കാത്തുനിന്നു!',
  od: 'ଘରୁ ଡାକିବା ବନ୍ଦ ହେଲା?|ସେ ପଶୁ ଏବେ ବି ଘରେ ଅଛି?|ପରୀକ୍ଷା କେମିତି ହେଲା?|ଖାଇସାରିଲ? ତେବେ ଆଜି ବାହାନା ଚଳିବନି!|ଆଜି ନୂଆ ବାହାନା, ନା ସେଇ ପୁରୁଣା?|ଏବେ ବି କଷ୍ଟ ହେଉଛି? ଆଜି ଧୀରେ କର।|ଆମେ {n} ଦିନ ହେଲା ଏଠି ଠିଆ ହୋଇଛୁ!|ଗତଥର {n}। ଆଜି ଆଉ ଗୋଟିଏ?|ଗତଥର କଥା ରଖିଥିଲ। ମୁଁ ସମସ୍ତଙ୍କୁ କହିଲି!|ଗତଥର ସଉଦା ହୋଇଥିଲା। ଆଜି ସାରିବା?|କଥା ଦେଇଥିଲ, ଆସିଗଲ!|ଶୀଘ୍ର ଆସିବାର କଥା ଥିଲା। ଆମେ ଅପେକ୍ଷା କଲୁ!',
  en: EN.join('|'),
};
const line = (t, k, n) => {
  const put = (words, code) => words.replace('{n}', TONGUES[code].numbers[n - 1] || n), en = put(EN[k], 'en'), say = t === 'en' ? en : put(SAID[t].split('|')[k], t);
  return { say, get rom() { return t === 'en' ? en : roman(say, t); }, en: t === 'en' ? '' : en, lang: TONGUES[t].code };
};
const each = (ks, count = 1) => CODES.flatMap((t) => (count > 1 ? Array.from({ length: count }, (_, i) => line(t, ks[0], i + 1)) : ks.map((k) => line(t, k, 1))));
export const KEPT = {
  bhima: { back: each([0, 1, 2, 3, 4]), sore: each([5]), waiting: each([6], DAYS) },
  manju: { dealkept: each([8]), dealbroken: each([9]), promised: each([10]), late: each([11]) },
  selvi: { before: each([7], REPS) },
};
export const EXCUSED = ['family', 'animal', 'exam', 'food'];

const apart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// last: { cat, deal, sore, promise }. day: the last day you exercised, reps: how many that day, today: this day. All days are like 2026-12-26.
// Gives at most two things to say, most important first: { who, kind, n }.
export function greeting({ last = {}, day, reps, today }) {
  if (last.sore) return [{ who: 'bhima', kind: 'sore', n: 1 }];
  const first = [], then = [], gone = day ? apart(day, today) : 0;
  if (last.promise && last.promise <= today) first.push({ who: 'manju', kind: last.promise === today ? 'promised' : 'late', n: 1 });
  else if (gone >= 2) first.push({ who: 'bhima', kind: 'waiting', n: Math.min(gone, DAYS) });
  if (last.deal) then.push({ who: 'manju', kind: last.deal === 'kept' ? 'dealkept' : 'dealbroken', n: 1 });
  if (last.cat) then.push({ who: 'bhima', kind: 'back', n: EXCUSED.indexOf(last.cat) + 1 || 5 });
  if (gone >= 1 && reps > 0) then.push({ who: 'selvi', kind: 'before', n: Math.min(reps, REPS) });
  // not the same person twice
  return [...first, ...then].filter((x, i, all) => all.findIndex((y) => y.who === x.who) === i).slice(0, 2);
}
