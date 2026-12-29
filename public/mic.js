// Listens hands-free. Notices when you start and stop speaking, and hands over that piece as a 16 kHz WAV.
const RATE = 16000, START = 3, STOP = 0.75, LONGEST = 9, SHORTEST = 0.45;

// 16-bit samples at 16 kHz.
export function pcm(samples, rate) {
  const out = new Int16Array(Math.floor((samples.length * RATE) / rate));
  for (let i = 0; i < out.length; i++) {
    // average the samples that fall into this one, which also removes most of what 16 kHz cannot hold
    const a = Math.floor((i * rate) / RATE), b = Math.max(a + 1, Math.floor(((i + 1) * rate) / RATE));
    let v = 0;
    for (let j = a; j < b; j++) v += samples[j] || 0;
    out[i] = Math.max(-1, Math.min(1, v / (b - a))) * 32767;
  }
  return out;
}
export function wav(samples, rate) {
  const data = pcm(samples, rate), n = data.length, out = new DataView(new ArrayBuffer(44 + n * 2));
  const text = (at, s) => [...s].forEach((c, i) => out.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); out.setUint32(4, 36 + n * 2, true); text(8, 'WAVEfmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, RATE, true); out.setUint32(28, RATE * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true);
  text(36, 'data'); out.setUint32(40, n * 2, true);
  data.forEach((v, i) => out.setInt16(44 + i * 2, v, true));
  return new Uint8Array(out.buffer);
}

// The start and stop decision, kept apart from the audio so it can be tested.
export class Ear {
  constructor(rate) { this.rate = rate; this.floor = 0.004; this.pre = []; this.clear(); }
  clear() { this.parts = null; this.loud = 0; this.quiet = 0; this.size = 0; }
  // Returns samples when a spoken piece has ended, otherwise null.
  push(block, open = false) {
    const secs = block.length / this.rate;
    let e = 0;
    for (const x of block) e += x * x;
    e = Math.sqrt(e / block.length);
    const speech = e > Math.max(0.012, this.floor * START);
    if (!speech) this.floor += (e - this.floor) * 0.02;
    if (!this.parts) {
      this.pre.push(block);
      while (this.pre.length * secs > 0.35) this.pre.shift();
      this.loud = speech ? this.loud + secs : 0;
      if (this.loud > (open ? 0.05 : 0.12)) { this.parts = [...this.pre]; this.pre = []; this.size = this.parts.length * secs; this.said = this.loud; this.quiet = 0; }
      return null;
    }
    this.parts.push(block);
    this.size += secs;
    if (speech) this.said += secs;
    this.quiet = speech ? 0 : this.quiet + secs;
    if (this.quiet < STOP && this.size < LONGEST) return null;
    const parts = this.parts, enough = this.said > SHORTEST;
    this.clear();
    if (!enough) return null;
    const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of parts) { all.set(p, at); at += p.length; }
    return all;
  }
}

export async function openMic({ blocked, onStart, onPiece }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const ac = new AudioContext();
  try { await ac.audioWorklet.addModule('mic-worklet.js'); } catch (e) { stream.getTracks().forEach((t) => t.stop()); ac.close(); throw e; }
  const node = new AudioWorkletNode(ac, 'tap'), ear = new Ear(ac.sampleRate);
  ac.createMediaStreamSource(stream).connect(node);
  let talking = false;
  node.port.onmessage = (e) => {
    if (blocked()) { ear.clear(); talking = false; return; }
    const got = ear.push(e.data);
    if (!!ear.parts !== talking) { talking = !!ear.parts; if (talking) onStart(); }
    if (got) onPiece(wav(got, ac.sampleRate));
  };
  return { close() { stream.getTracks().forEach((t) => t.stop()); ac.close(); } };
}
