// Dhol, cheers and voices. Voices come from Sarvam Bulbul through the server, or from the browser if it has one.
import { live } from './talk.js';
import { CAST } from './lines.js';
import { VERSION } from './version.js';
import { inHindi } from './tongues.js';

let ac, out, noise, on = true, next = 0, step = 0, until = 0, playing = null, turn = 0, voicing = null;
export const beat = { play: false, speed: 1 };
export const speaking = () => (playing && !playing.ended && !playing.paused) || !!window.speechSynthesis?.speaking || performance.now() < until;

export function wake() {
  if (!ac) {
    window.speechSynthesis?.getVoices(); // the list loads only after it is asked for
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain();
    out.gain.value = on ? 0.5 : 0;
    out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(drum, 60);
  }
  ac.resume();
}
export function toggle() {
  on = !on;
  if (out) out.gain.value = on ? 0.5 : 0;
  if (!on) hush();
  return on;
}
export function hush() { turn++; playing?.pause(); playing = null; window.speechSynthesis?.cancel(); }
// Turn the drum down while you are talking, so the microphone hears you.
export function duck(low) { if (out && on) out.gain.setTargetAtTime(low ? 0.06 : 0.5, ac.currentTime, 0.08); }

function tone(f0, f1, len, vol, at = ac.currentTime, type = 'sine') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, at);
  o.frequency.exponentialRampToValueAtTime(f1, at + len);
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + len);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + len);
}
function hiss(len, vol, f, at = ac.currentTime) {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise;
  b.type = 'bandpass';
  b.frequency.value = f;
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + len);
  s.connect(b).connect(g).connect(out);
  s.start(at, Math.random() * 0.4);
  s.stop(at + len);
}
function drum() {
  if (!beat.play || document.hidden) { next = 0; return; }
  if (!next || next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.15) {
    const k = 'D.tktDt.D.tkDtkt'[step++ % 16];
    if (k === 'D') tone(130, 55, 0.28, 0.8, next);
    if (k === 't') { tone(420, 300, 0.07, 0.22, next, 'triangle'); hiss(0.05, 0.22, 2600, next); }
    if (k === 'k') hiss(0.04, 0.14, 3800, next);
    next += 0.15 / beat.speed;
  }
}
export const fx = {
  good() { if (ac) [523, 659, 784].forEach((f, i) => tone(f, f, 0.22, 0.25, ac.currentTime + i * 0.07, 'triangle')); },
  bad() { if (ac) tone(220, 110, 0.3, 0.3, undefined, 'square'); },
  fall() { if (!ac) return; tone(700, 90, 0.9, 0.3, undefined, 'triangle'); for (let i = 0; i < 6; i++) hiss(0.2, 0.6, 300, ac.currentTime + 0.7 + i * 0.09); },
  // the pot, then the whole street: a dhol roll, a cheering crowd and a few whistles
  smash() {
    if (!ac) return;
    hiss(0.5, 1, 2400); fx.good();
    const t = ac.currentTime + 0.25;
    for (let i = 0; i < 5; i++) for (const [f, v] of [[700, 0.3], [1150, 0.26], [1900, 0.12]]) hiss(1.5 + (i % 2) * 0.5, v, f * (1 + (i % 3) * 0.12), t + i * 0.75);
    for (let i = 0; i < 26; i++) { const at = t + i * 0.17; if (i % 4 === 0 || i % 4 === 3) tone(130, 55, 0.26, 0.55, at); else { tone(420, 300, 0.07, 0.16, at, 'triangle'); hiss(0.05, 0.16, 2600, at); } }
    [0.5, 1.7, 2.9].forEach((w, i) => { tone(1500 + i * 120, 2500, 0.28, 0.05, t + w); tone(2500, 1700 + i * 90, 0.35, 0.05, t + w + 0.28); });
  },
};

export function play(url, failed) {
  if (!on || !ac) return;
  hush();
  const a = (playing = new Audio(url));
  a.play().catch((e) => { if (playing !== a) return; playing = null; if (e.name !== 'NotAllowedError') failed?.(); });
}
// Fetch lines that have to come at the right moment, so they are here when they are needed.
export function ready(who, kinds, n) { if (live && on) for (const kind of kinds) fetch(address(who, kind, n)).catch(() => {}); }
const address = (who, kind, n) => `api/line/${who}/${kind}/${n}?v=${VERSION}`;
// A fixed line from the script.
export function speak(who, kind, n) {
  if (!on || !ac || !CAST[who][kind]?.[n]) return;
  const line = CAST[who][kind][n], local = () => browserVoice(line, line.lang || CAST[who].lang, CAST[who].pitch);
  // if Sarvam doesn't answer, the browser reads the line, so nobody goes silent
  // the version is in the address, so the browser never plays a line it kept from an older copy of the game
  if (live) play(address(who, kind, n), local); else local();
}
// Every way this device could say a line, best first: a voice for the language, then a Hindi one, then an English one reading Latin letters.
export function ways(voices, { say, rom }, lang) {
  const find = (l) => voices.find((v) => v.lang.toLowerCase().startsWith(l)), hi = find('hi'), en = find('en-in') || find('en_in') || find('en');
  if (lang === 'en-IN') return en ? [{ text: say, voice: en }] : voices.length ? [] : [{ text: say, lang }];
  const own = find(lang === 'od-IN' ? 'or' : lang.slice(0, 2));
  // some phones never list their voices, but still speak when asked for a language
  if (!voices.length) return [{ text: say, lang }, { text: inHindi(say), lang: 'hi-IN' }, ...(rom ? [{ text: rom, lang: 'en-IN' }] : [])];
  return [own && { text: say, voice: own }, hi && hi !== own && { text: inHindi(say), voice: hi }, en && rom && { text: rom, voice: en }].filter(Boolean);
}
export function browserVoice(line, lang, pitch = 0.65) {
  const s = window.speechSynthesis;
  if (!on || !s) return;
  const list = ways(s.getVoices(), line, lang);
  if (!list.length) return;
  s.cancel();
  const mine = ++turn;
  const go = (i) => {
    const w = list[i], u = (voicing = new SpeechSynthesisUtterance(w.text));
    if (w.voice) u.voice = w.voice;
    u.lang = w.voice?.lang || w.lang; u.pitch = pitch; u.rate = 1.12;
    // a voice can be listed and still not be on the device
    u.onerror = (e) => { if (on && mine === turn && !['canceled', 'interrupted', 'not-allowed'].includes(e.error) && list[i + 1]) go(i + 1); };
    s.speak(u);
    until = performance.now() + 600;
  };
  go(0);
}
