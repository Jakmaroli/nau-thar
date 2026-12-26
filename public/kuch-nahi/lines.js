// The ten stops. Each has one everyday line that can be said in any mood. The server reads them from here too.
export const CITY = [
  { city: 'Mysuru', s: 'ಮೈಸೂರು', lang: 'Kannada', code: 'kn-IN', line: 'ಊಟ ಆಯ್ತಾ?', en: 'Have you eaten?', ha: 'ಹಾ ಹಾ ಹಾ!' },
  { city: 'Hyderabad', s: 'హైదరాబాద్', lang: 'Telugu', code: 'te-IN', line: 'ఎక్కడ ఉన్నావ్?', en: 'Where are you?', ha: 'హా హా హా!' },
  { city: 'Mumbai', s: 'मुंबई', lang: 'Marathi', code: 'mr-IN', line: 'पाच मिनिटं.', en: 'Five minutes.', ha: 'हा हा हा!' },
  { city: 'Chennai', s: 'சென்னை', lang: 'Tamil', code: 'ta-IN', line: 'சரி, போ.', en: 'Fine, go.', ha: 'ஹா ஹா ஹா!' },
  { city: 'Delhi', s: 'दिल्ली', lang: 'Hindi', code: 'hi-IN', line: 'कुछ नहीं।', en: 'Nothing.', ha: 'हा हा हा!' },
  { city: 'Kolkata', s: 'কলকাতা', lang: 'Bengali', code: 'bn-IN', line: 'ভালো আছি।', en: "I'm fine.", ha: 'হা হা হা!' },
  { city: 'Ahmedabad', s: 'અમદાવાદ', lang: 'Gujarati', code: 'gu-IN', line: 'ચાલશે.', en: "It'll do.", ha: 'હા હા હા!' },
  { city: 'Amritsar', s: 'ਅੰਮ੍ਰਿਤਸਰ', lang: 'Punjabi', code: 'pa-IN', line: 'ਘਰ ਆ ਜਾ।', en: 'Come home.', ha: 'ਹਾ ਹਾ ਹਾ!' },
  { city: 'Kochi', s: 'കൊച്ചി', lang: 'Malayalam', code: 'ml-IN', line: 'ശരി, ശരി.', en: 'Okay, okay.', ha: 'ഹാ ഹാ ഹാ!' },
  { city: 'Bhubaneswar', s: 'ଭୁବନେଶ୍ୱର', lang: 'Odia', code: 'od-IN', line: 'କାଲି ଆସ।', en: 'Come tomorrow.', ha: 'ହା ହା ହା!' },
];
// Bulbul has no setting for a mood, so each one is a way of speaking. tempo: how fast. rate: how high, done in the browser.
// warm: how freely Bulbul may perform the line. end: the mark that closes it.
export const MOODS = {
  angry: { tempo: 1.25, rate: 0.95, warm: 0.9, end: '!' },
  sad: { tempo: 0.72, rate: 0.88, warm: 0.8, end: '...' },
  loving: { tempo: 0.82, rate: 1.05, warm: 0.7, end: '.' },
  worried: { tempo: 1.35, rate: 1.2, warm: 0.9, end: '...?' },
  laughing: { tempo: 1.1, rate: 1.12, warm: 1, end: '!' },
};
// Papa and the men, and the women and children.
export const SPEAKERS = { m: 'ashutosh', f: 'priya' };
export function script(code, mood) {
  const c = CITY.find((x) => x.code === code), m = MOODS[mood];
  // a question stays a question in every mood
  const end = c.line.endsWith('?') ? { '!': '?!', '...': '...?', '.': '?' }[m.end] || m.end : m.end;
  return { text: `${mood === 'laughing' ? c.ha + ' ' : ''}${c.line.replace(/[.?।]+$/, '')}${end}`, pace: m.tempo / m.rate, temperature: m.warm };
}
