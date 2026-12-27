// Two friends, one pyramid. "Friend, save me!" in any of the languages, and what the pyramid says about it.
import { CODES, TONGUES, roman } from './tongues.js';

const EN = ['Friend, come quickly! I am holding everyone!', 'Fresh arms! Everybody, hold on!'];
const SAID = {
  hi: 'दोस्त, जल्दी आओ! मैंने सबको पकड़ रखा है!|नए हाथ आ गए! सब पकड़े रहो!',
  bn: 'বন্ধু, তাড়াতাড়ি এসো! আমি সবাইকে ধরে আছি!|নতুন হাত এসে গেছে! সবাই ধরে থাকো!',
  mr: 'मित्रा, लवकर ये! मी सगळ्यांना धरून ठेवलंय!|नवे हात आले! सगळे धरून राहा!',
  gu: 'દોસ્ત, જલ્દી આવ! મેં બધાને પકડી રાખ્યા છે!|નવા હાથ આવી ગયા! બધા પકડી રાખો!',
  pa: 'ਦੋਸਤ, ਛੇਤੀ ਆ! ਮੈਂ ਸਭ ਨੂੰ ਫੜੀ ਖੜ੍ਹਾ ਹਾਂ!|ਨਵੇਂ ਹੱਥ ਆ ਗਏ! ਸਾਰੇ ਫੜੀ ਰੱਖੋ!',
  ta: 'நண்பா, சீக்கிரம் வா! எல்லாரையும் நான் தாங்கிட்டு இருக்கேன்!|புது கை வந்தாச்சு! எல்லாரும் பிடிச்சுக்கோங்க!',
  te: 'మిత్రమా, త్వరగా రా! అందరినీ నేనే మోస్తున్నా!|కొత్త చేతులు వచ్చాయి! అందరూ పట్టుకోండి!',
  kn: 'ಗೆಳೆಯಾ, ಬೇಗ ಬಾ! ಎಲ್ಲರನ್ನೂ ನಾನೇ ಹಿಡಿದಿದ್ದೀನಿ!|ಹೊಸ ಕೈ ಬಂತು! ಎಲ್ಲರೂ ಹಿಡ್ಕೊಳ್ಳಿ!',
  ml: 'കൂട്ടുകാരാ, വേഗം വാ! എല്ലാവരെയും ഞാൻ താങ്ങുകയാണ്!|പുതിയ കൈകൾ എത്തി! എല്ലാവരും പിടിച്ചോ!',
  od: 'ସାଙ୍ଗ, ଶୀଘ୍ର ଆସ! ମୁଁ ସମସ୍ତଙ୍କୁ ଧରିଛି!|ନୂଆ ହାତ ଆସିଗଲା! ସମସ୍ତେ ଧରି ରୁହ!',
  en: EN.join('|'),
};
const lines = (k) => CODES.map((t) => { const say = SAID[t].split('|')[k]; return { say, get rom() { return t === 'en' ? say : roman(say, t); }, en: t === 'en' ? '' : EN[k], lang: TONGUES[t].code }; });
export const SWAP = { call: lines(0), arrived: lines(1) };

// Whole words only. In these scripts \b sees no letters, so the ends are spelled out.
const whole = (list) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${list.trim().split(/\s*\|\s*/).join('|')})(?![\\p{L}\\p{M}])`, 'iu');
// The word for a friend, in the form you call out.
const CALL = whole(`friend|buddy|dost|mitra+|saathi|bondhu|nanba+|mitrama+|geleya+|koottukara+|sanga
  |दोस्त|मित्र|मित्रा|साथी|सहेली|फ्रेंड|मैत्रिणी|বন্ধু|দোস্ত|বান্ধবী|ফ্রেন্ড|દોસ્ત|મિત્ર|મિત્રા|ફ્રેન્ડ|ફ્રેંડ|ਦੋਸਤ|ਦੋਸਤਾ|ਮਿੱਤਰਾ|ਮਿੱਤਰ|ਸਹੇਲੀਏ|ਫ੍ਰੈਂਡ
  |நண்பா|நண்பி|தோழி|தோழா|ஃப்ரெண்ட்|பிரெண்ட்|మిత్రమా|నేస్తమా|నేస్తం|స్నేహితుడా|స్నేహితురాలా|ఫ్రెండ్|ಗೆಳೆಯ|ಗೆಳೆಯಾ|ಗೆಳೆಯನೇ|ಗೆಳತಿ|ಸ್ನೇಹಿತಾ|ಸ್ನೇಹಿತನೇ|ಫ್ರೆಂಡ್
  |സുഹൃത്തേ|കൂട്ടുകാരാ|കൂട്ടുകാരീ|കൂട്ടുകാരി|ഫ്രണ്ടേ|ഫ്രണ്ട്|ବନ୍ଧୁ|ସାଙ୍ଗ|ଫ୍ରେଣ୍ଡ`);
// "Bhai" and "yaar" are said in every second sentence, so they count only beside "save me".
const MATE = whole('bro|bhai|bhaiya|yaar|yar|भाई|भैया|यार|ভাই|ભાઈ|યાર|ਯਾਰ|ਯਾਰਾ|ਵੀਰੇ|மச்சி|மச்சான்|అన్నా|ಅಣ್ಣಾ|ചേട്ടാ|ଭାଇ');
const SAVE = whole(`save me|help me|bacha+o|bacha+ (?:lo|le|lai)|bachalo|vacha+v|bacha+v|bancha+o|ka+pp?a+tt?h?u|ka+pa+du|rakshi(?:kk|c)h?u
  |बचाओ|बचाइए|बचा (?:ले|लो|लीजिए)|सेव मी|हेल्प मी|वाचव|वाचवा|বাঁচা|বাঁচাও|বাঁচান|বাচাও|બચાવ|બચાવો|બચાવી (?:લે|લો)|ਬਚਾ|ਬਚਾਓ|ਬਚਾ (?:ਲੈ|ਲਓ|ਲੋ)
  |காப்பாத்து|காப்பாத்துங்க|காப்பாற்று|காப்பாற்றுங்கள்|కాపాడు|కాపాడండి|రక్షించు|ಕಾಪಾಡು|ಕಾಪಾಡಿ|ಉಳಿಸು|രക്ഷിക്കൂ|രക്ഷിക്ക്|രക്ഷിക്കണേ|ବଞ୍ଚାଅ|ବଞ୍ଚା|ରକ୍ଷା କର`);
const COME = whole(`friend help|come(?! (?:on|to|from|over))|swap|take over|take my (?:place|turn)|your turn|madad kar[o]?|a+ ?ja+o?|aao
  |मदद|मदद कर|मदद करो|मदद कीजिए|हेल्प|आओ|आजा|आजाओ|आ जा|आ जाओ|मेरी जगह|तेरी बारी|तुम्हारी बारी|आपकी बारी|मदत कर|मदत करा|ये|तुझी पाळी
  |সাহায্য কর|সাহায্য করো|হেল্প|এসো|আয়|তোর পালা|তোমার পালা|મદદ કર|મદદ કરો|આવ|આવો|તારો વારો|ਮਦਦ ਕਰ|ਮਦਦ ਕਰੋ|ਆ(?! (?:ਰਿਹਾ|ਰਹੀ|ਰਹੇ|ਗਿਆ|ਗਈ|ਗਏ))|ਆਓ|ਤੇਰੀ ਵਾਰੀ
  |உதவி பண்ணு|உதவி செய்|உதவு|ஹெல்ப் பண்ணு|வா|வாங்க|உன் முறை|సాయం చేయి|సాయం చెయ్యి|సహాయం చేయి|సహాయం చెయ్యి|రా|రండి|నీ వంతు
  |ಸಹಾಯ ಮಾಡು|ಸಹಾಯ ಮಾಡಿ|ಬಾ|ಬನ್ನಿ|ನಿನ್ನ ಸರದಿ|സഹായിക്കൂ|സഹായിക്ക്|വാ|വരൂ|നിന്റെ ഊഴം|ସାହାଯ୍ୟ କର|ଆସ|ତୁମ ପାଳି`);
// "Friend's turn": here the friend is spoken about, so the word for turn has to follow at once.
const TURN = whole(`friend'?s'? turn|friend (?:(?:will|can) )?takes? over|dost ki ba+ri|(?:दोस्त|साथी|मित्र|फ्रेंड) की बारी|(?:मित्राची|मैत्रिणीची) पाळी|(?:বন্ধুর|দোস্তের) পালা|(?:દોસ્તનો|મિત્રનો) વારો|(?:ਦੋਸਤ|ਮਿੱਤਰ) ਦੀ ਵਾਰੀ
  |(?:நண்பர்|நண்பன்|தோழி) முறை|(?:మిత్రుడి|స్నేహితుడి|ఫ్రెండ్) వంతు|(?:ಗೆಳೆಯನ|ಗೆಳೆಯರ|ಸ್ನೇಹಿತನ|ಗೆಳತಿಯ) ಸರದಿ|(?:കൂട്ടുകാരന്റെ|കൂട്ടുകാരിയുടെ|സുഹൃത്തിന്റെ) ഊഴം|(?:ସାଙ୍ଗର|ବନ୍ଧୁର) ପାଳି`);
// "My friend is", "dost ka", "दोस्त की": what follows is a story about the friend.
const STORY = whole(`friend'?s|friend (?:is|was|has|had|needs?|wants?|asked|said|says|will|called|calls|got|gave|of|and|from)|dost (?:ka|ke|ki|ko|ne|se)|दोस्त (?:का|के|की|को|ने|से)|मित्र (?:का|के|की|को|ने|से)|साथी (?:का|के|की|को|ने|से)|भाई (?:का|के|की|को|ने|से)|bhai (?:ka|ke|ki|ko|ne|se)|ਦੋਸਤ (?:ਦਾ|ਦੇ|ਦੀ|ਨੂੰ|ਨੇ|ਤੋਂ)`);
// A friend on their own is not enough: "my friend's wedding" is an excuse.
export const callsFriend = (text) => {
  const w = (text || '').normalize('NFC').replace(/[’‘]/g, "'").replace(/[^\p{L}\p{M}\p{N}'\u200c\u200d]+/gu, ' ').trim(), n = w.split(' ').length;
  if (!w || n > 9) return false;
  if (TURN.test(w)) return true;
  if (STORY.test(w)) return false;
  return (CALL.test(w) && (n === 1 || SAVE.test(w) || COME.test(w))) || (MATE.test(w) && SAVE.test(w));
};
