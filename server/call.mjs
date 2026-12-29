// "Call Bhima": a live call with a Sarvam Voice Agent. The page talks only to this server, and this server talks to Sarvam,
// so the key stays here and the call can be cut off on time. Nothing that is said is kept or logged.
// The message shapes follow Sarvam's own web SDK, @sarvam/voice-agents-sdk 0.0.42, read on 29 Dec 2026.
import { TONGUES } from '../public/tongues.js';

// What Bhima says first. The agent's greeting is set to the variable "greeting", so he starts in the player's language.
const GREETING = {
  hi: 'हैलो, मैं नौ थर से भीमा! हम सब तुम्हारा इंतज़ार कर रहे हैं। कसरत करने कब आओगे?',
  bn: 'হ্যালো, নৌ থর থেকে ভীমা বলছি! আমরা সবাই তোমার জন্য অপেক্ষা করছি। ব্যায়াম করতে কখন আসবে?',
  mr: 'हॅलो, नौ थर मधून भीमा बोलतोय! आम्ही सगळे तुमची वाट बघतोय. व्यायामाला कधी येताय?',
  gu: 'હેલો, નૌ થરથી ભીમા બોલું છું! અમે બધા તમારી રાહ જોઈએ છીએ. કસરત કરવા ક્યારે આવશો?',
  pa: 'ਹੈਲੋ, ਮੈਂ ਨੌ ਥਰ ਤੋਂ ਭੀਮਾ ਬੋਲ ਰਿਹਾ ਹਾਂ! ਅਸੀਂ ਸਾਰੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰ ਰਹੇ ਹਾਂ। ਕਸਰਤ ਕਰਨ ਕਦੋਂ ਆਓਗੇ?',
  ta: 'ஹலோ, நௌ தர்ல இருந்து பீமா பேசறேன்! நாங்க எல்லாரும் உங்களுக்காக காத்திருக்கோம். உடற்பயிற்சி பண்ண எப்போ வருவீங்க?',
  te: 'హలో, నౌ థర్ నుంచి భీమా మాట్లాడుతున్నాను! మేమంతా మీ కోసం ఎదురు చూస్తున్నాం. వ్యాయామం చేయడానికి ఎప్పుడు వస్తారు?',
  kn: 'ಹಲೋ, ನೌ ಥರ್‌ನಿಂದ ಭೀಮಾ ಮಾತಾಡ್ತಿದ್ದೀನಿ! ನಾವೆಲ್ಲಾ ನಿಮಗಾಗಿ ಕಾಯ್ತಿದ್ದೀವಿ. ವ್ಯಾಯಾಮ ಮಾಡೋಕೆ ಯಾವಾಗ ಬರ್ತೀರಾ?',
  ml: 'ഹലോ, നൗ ഥറിൽ നിന്ന് ഭീമയാണ്! ഞങ്ങളെല്ലാവരും നിങ്ങളെ കാത്തിരിക്കുകയാണ്. വ്യായാമം ചെയ്യാൻ എപ്പോ വരും?',
  od: 'ହେଲୋ, ନୌ ଥରରୁ ଭୀମା କହୁଛି! ଆମେ ସମସ୍ତେ ତୁମକୁ ଅପେକ୍ଷା କରିଛୁ। ବ୍ୟାୟାମ କରିବାକୁ କେବେ ଆସିବ?',
  en: 'Hello, Bhima here from Nau Thar! We are all waiting for you. When are you coming to exercise?',
};
const from = () => process.env.VOICE_AGENTS_BASE || 'https://apps.sarvam.ai/api/app-runtime/';
const safe = (url, plain, secure) => { const u = new URL(url); return u.protocol === secure || (u.protocol === plain && /^(localhost|127\.0\.0\.1)$/.test(u.hostname)); };
const LONGEST = 125;
// VOICE_AGENT holds org_id/workspace_id/app_id, and a version after that if you want a fixed one.
const agent = () => { const p = String(process.env.VOICE_AGENT || '').trim().split('/'); return p.length >= 3 && p.length <= 4 && p.every((x) => /^[\w.-]{1,80}$/.test(x)) ? p : null; };
export const canCall = () => !!process.env.VOICE_AGENTS_KEY && !!agent() && typeof WebSocket === 'function' && safe(from(), 'http:', 'https:');

// One line for the log when the server starts, so a missing or mistyped setting is easy to spot. It never holds a value.
export const callState = () => (canCall() ? 'Call Bhima: on.'
  : !process.env.VOICE_AGENTS_KEY && !process.env.VOICE_AGENT ? 'Call Bhima: off, VOICE_AGENTS_KEY and VOICE_AGENT are not set.'
  : !process.env.VOICE_AGENTS_KEY ? 'Call Bhima: off, VOICE_AGENTS_KEY is not set.'
  : !process.env.VOICE_AGENT ? 'Call Bhima: off, VOICE_AGENT is not set.'
  : !agent() ? 'Call Bhima: off, VOICE_AGENT must be org_id/workspace_id/app_id, with a slash between them.'
  : typeof WebSocket !== 'function' ? 'Call Bhima: off, it needs Node 22 or newer.' : 'Call Bhima: off, VOICE_AGENTS_BASE must start with https.');
const HINT = { 401: 'VOICE_AGENTS_KEY was refused', 403: 'VOICE_AGENTS_KEY was refused, or it belongs to another workspace', 404: 'no such agent, so check VOICE_AGENT', 422: 'VOICE_AGENT looks wrong, or the agent has no saved version', 402: 'the credits may be used up', 429: 'too many calls at once' };
// A signed address for one call. It works once and needs no key.
async function address(who) {
  const [org, workspace, app, version] = agent(), q = { interaction_type: 'call', ...(version && { version }) };
  const res = await fetch(`${from()}orgs/${org}/workspaces/${workspace}/apps/${app}/url?${new URLSearchParams(q)}`, { headers: { 'X-API-Key': process.env.VOICE_AGENTS_KEY }, signal: AbortSignal.timeout(8000), redirect: 'error' });
  if (!res.ok) throw Object.assign(new Error(`Call Bhima: Sarvam answered ${res.status}${HINT[res.status] ? `, ${HINT[res.status]}` : ''}.`), { safe: true });
  const given = (await res.json()).url;
  if (!given) throw Object.assign(new Error('Call Bhima: Sarvam gave no address for the call. Save (commit) a version of the agent first.'), { safe: true });
  const url = new URL(given);
  if (!safe(url, 'ws:', 'wss:')) throw Object.assign(new Error('Sarvam gave a call address that is not secure'), { safe: true });
  let href = given;
  // added at the end, so the signed part stays letter for letter as it came
  for (const [k, v] of Object.entries({ user_identifier: who, user_identifier_type: 'custom', input_sample_rate: 16000, output_sample_rate: 16000, interaction_type: 'call' })) href += `${href.includes('?') ? '&' : '?'}${k}=${encodeURIComponent(v)}`;
  return href;
}
// Sound comes as plain 16-bit samples, now and then with a WAV header in front.
const samples = (b) => { if (b.toString('latin1', 0, 4) !== 'RIFF') return b; const at = b.indexOf('data', 12, 'latin1'); return at < 0 ? b.subarray(44) : b.subarray(at + 8); };
const hasSound = (b) => { for (let i = 0; i + 1 < b.length; i += 2) if (Math.abs(b.readInt16LE(i)) > 200) return true; return false; };
// Cuts one side of the call into spoken pieces: starts when it gets loud, ends after a short silence. Gives the piece, or null.
const LOUD = 3000;
export class Turn {
  constructor() { this.clear(); }
  clear() { this.parts = []; this.size = this.talk = this.still = 0; this.from = 0; }
  push(b, now = Date.now()) {
    let peak = 0;
    for (let i = 0; i + 1 < b.length; i += 2) peak = Math.max(peak, Math.abs(b.readInt16LE(i)));
    const secs = b.length / 32000, loud = peak > LOUD;
    if (!this.talk && !loud) { this.parts = this.parts.slice(-3); this.parts.push(b); return null; }
    if (!this.talk) this.from = now;
    this.parts.push(b); this.size += secs;
    if (loud) { this.talk += secs; this.still = 0; } else this.still += secs;
    return this.still > 0.8 || this.size > 25 ? this.take() : null;
  }
  take() {
    const piece = this.talk > 0.3 ? { from: this.from, sound: Buffer.concat(this.parts) } : null;
    this.clear();
    return piece;
  }
}
export function wav(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(16000, 24); h.writeUInt32LE(32000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
// Are these mostly the same words?
const same = (a, b) => { const w = (x) => x.toLowerCase().split(/[\s,.!?।]+/).filter(Boolean), of = new Set(w(b)), all = w(a); return all.filter((x) => of.has(x)).length > all.length * 0.4; };
// write(wav): turns sound into words, used only if the words don't come with the call.
// page: { text(object), sound(bytes), over(why, lines, connected) }. Gives { hear(bytes), close() }. lines: what was said, kept only until the call ends.
export function ring({ lang, who, write }, page) {
  const greeting = GREETING[lang], lines = [], got = {}, began = Date.now();
  let ws = null, over = false, on = false, tries = 0, slow = 0, loud = 0, heard = 0;
  const tell = (type, more) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ type, origin: 'client', timestamp: Date.now() / 1000, ...more })); };
  // What came from Sarvam, by kind and number only, never the words. Enough to see why a call failed.
  const log = (why) => console.log(`Call Bhima: ${why} after ${Math.round((Date.now() - began) / 1000)} s, ${on ? 'he picked up' : 'he never picked up'}, try ${tries}. From Sarvam: ${Object.entries(got).map(([k, n]) => `${k} ${n}`).join(', ') || 'nothing'}, blocks with sound ${loud}.`);
  const stop = (why) => {
    if (over) return;
    over = true;
    clearTimeout(timer); clearTimeout(slow); clearInterval(hiss);
    log(why);
    tell('client.action.interaction_end');
    try { ws?.close(); } catch {}
    for (const from in turns) words(from, turns[from].take(), 0);
    // the last sentence is often the deal, so wait for its words, but not for long
    Promise.race([Promise.all(writing), new Promise((r) => setTimeout(r, 7000))]).then(() => page.over(why, lines.sort((a, b) => a.at - b.at).map(({ who: w, said }) => ({ who: w, said })), on));
  };
  // The microphone has to go out from the first moment: Bhima picks up only once he gets sound. Silence fills any gap in it.
  const listen = (pcm) => tell('client.media.audio_chunk', { audio_base64: pcm.toString('base64'), format: 'audio/wav', sample_rate: 16000 });
  const hiss = setInterval(() => { if (Date.now() - heard > 300) listen(Buffer.alloc(3200)); }, 100);
  const timer = setTimeout(() => stop('time was up'), LONGEST * 1000);
  const pickUp = () => { if (on) return; on = true; clearTimeout(slow); page.text({ on }); spoken('bhima', greeting); }; // his greeting comes as sound only
  const spoken = (from, text, at = Date.now()) => {
    pickUp();
    const line = { who: from, said: text.slice(0, 600) };
    lines.push({ ...line, at });
    if (lines.length > 60) lines.shift();
    if (!over) page.text(line);
  };
  const turns = { you: new Turn(), bhima: new Turn() }, writing = [];
  let greeted = false, said = 0, told = false; // the words of the call come from Sarvam by themselves, as they normally do
  function words(from, piece, wait = 1500) {
    if (!piece || !write || told || writing.length > 80) return;
    // his first words are the greeting, and the page already shows it
    if (from === 'bhima' && !said++) return;
    writing.push(new Promise((r) => setTimeout(r, wait)).then(async () => {
      if (told) return;
      const text = await write(wav(piece.sound));
      if (text && !(from === 'bhima' && same(text, greeting))) spoken(from, text, piece.from);
    }).catch((e) => console.error(`Call Bhima: no words for one sentence. ${e.safe ? e.message : e.name}`)));
  }
  async function call() {
    const plain = ++tries > 1, url = await address(who);
    if (over) return;
    const line = (ws = new WebSocket(url));
    // the agent's own greeting is the variable. The first try also names it as the first message, the second one keeps to the least.
    line.onopen = () => (over ? line.close() : tell('client.action.interaction_start', { agent_variables: { greeting }, initial_language_name: TONGUES[lang].name, ...(!plain && { initial_bot_message: greeting }) }));
    line.onerror = () => { if (line === ws) stop('the connection failed'); };
    line.onclose = (e) => { if (line === ws) stop(`Sarvam closed the line (${e.code})`); };
    line.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (over || line !== ws || !m) return;
      const kind = String(m.type).replace(/^server\./, '').replace(/[^\w.]/g, '').slice(0, 40);
      if (got[kind] || Object.keys(got).length < 20) got[kind] = (got[kind] || 0) + 1;
      if (m.type === 'server.system.ping') tell('client.system.pong', { event_id: m.event_id });
      else if (m.type === 'server.action.interaction_connected') pickUp();
      else if (m.type === 'server.media.audio_chunk') {
        if (typeof m.audio_base64 !== 'string' || !m.audio_base64) return;
        const sound = samples(Buffer.from(m.audio_base64, 'base64'));
        // before he picks up the line can carry silence
        if (hasSound(sound)) { loud++; pickUp(); }
        page.sound(sound);
        if (on) words('bhima', turns.bhima.push(sound));
      } else if (m.type === 'server.event.user_interrupt') page.text({ hush: true });
      else if (m.type === 'server.event.transcription' && typeof m.content === 'string') {
        told = true;
        if (m.role === 'user') return spoken('you', m.content);
        // Sarvam writes his greeting down too, but late and misheard ("North Har"). The page already shows the right words.
        const first = !greeted;
        greeted = true;
        if (first && (!lines.some((l) => l.who === 'you') || same(m.content, greeting))) return;
        spoken('bhima', m.content);
      }
      // his words may come as plain text instead
      else if (m.type === 'server.media.text' && typeof m.text === 'string' && !got['event.transcription']) { told = true; spoken('bhima', m.text); }
      else if (m.type === 'server.action.interaction_end') stop('Bhima hung up');
    };
    slow = setTimeout(() => {
      if (tries > 1) return stop('no answer');
      log('trying once more');
      const old = ws;
      ws = null;
      old.close();
      call().catch(failed);
    }, 10_000);
  }
  const failed = (e) => { console.error(e.safe ? e.message : `Call Bhima: no answer from Sarvam (${e.cause?.code || e.name}).`); stop('no connection'); };
  call().catch(failed);
  return {
    hear(pcm) { heard = Date.now(); listen(pcm); if (on) words('you', turns.you.push(pcm)); },
    close: (why = 'the player hung up') => stop(why),
  };
}
