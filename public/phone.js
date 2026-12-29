// The page's end of a phone call with Bhima: your microphone goes to this game's server, his voice comes back. The key stays there.
import { pcm } from './mic.js';

const RATE = 16000;
// on: { up(), voice(loudness from 0 to 1), line({ who, said }), over({ deal, hurt, limit, failed }) }. Must start from a tap, or the browser keeps it silent.
export async function dial(lang, on) {
  const ac = new AudioContext();
  // everything he says passes through ear, so the page can show how loud he is
  const ear = ac.createAnalyser(), wave = new Float32Array(ear.fftSize = 1024);
  ear.connect(ac.destination);
  const meter = setInterval(() => { ear.getFloatTimeDomainData(wave); on.voice(Math.min(1, Math.max(...wave.map(Math.abs)) * 1.6)); }, 80);
  let stream, ws, deaf = false, over = false, at = 0;
  const parts = new Set(), hush = () => { for (const p of parts) p.stop(); parts.clear(); at = 0; };
  const quiet = () => { clearInterval(meter); on.voice(0); ac.close(); };
  const mute = () => stream?.getTracks().forEach((x) => x.stop());
  try {
    await ac.resume();
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    await ac.audioWorklet.addModule('mic-worklet.js');
  } catch (e) { mute(); quiet(); throw e; }
  const tap = new AudioWorkletNode(ac, 'tap');
  ac.createMediaStreamSource(stream).connect(tap);
  tap.port.onmessage = (e) => { if (!deaf && !over && ws.readyState === 1) ws.send(pcm(e.data, ac.sampleRate)); };
  const address = new URL(`api/call?lang=${lang}`, location.href);
  address.protocol = address.protocol.replace('http', 'ws');
  ws = new WebSocket(address);
  ws.binaryType = 'arraybuffer';
  const end = (what) => {
    if (over) return;
    over = true;
    mute();
    // his last words may still be playing
    const rest = Math.max(0, at - ac.currentTime);
    setTimeout(quiet, rest * 1000 + 200);
    ws.close();
    on.over(what);
  };
  ws.onclose = () => end({ failed: true });
  ws.onmessage = ({ data }) => {
    if (over) return;
    if (typeof data !== 'string') {
      const n = data.byteLength >> 1;
      if (!n) return;
      const from = new Int16Array(data, 0, n), b = ac.createBuffer(1, n, RATE), to = b.getChannelData(0), s = ac.createBufferSource();
      for (let i = 0; i < n; i++) to[i] = from[i] / 32768;
      s.buffer = b;
      s.connect(ear);
      // a short wait at the start of a sentence keeps it smooth on a shaky connection
      at = Math.max(at, ac.currentTime + (at > ac.currentTime ? 0 : 0.3));
      s.start(at);
      at += b.duration;
      parts.add(s);
      s.onended = () => parts.delete(s);
      return;
    }
    const m = JSON.parse(data);
    if (m.on) on.up();
    else if (m.hush) hush();
    else if (m.said) on.line(m);
    else if (m.over) end(m.over);
  };
  return {
    // stop talking and wait for what was agreed
    hangUp() { hush(); mute(); deaf = true; if (ws.readyState === 1) ws.send('bye'); else end({ failed: true }); },
    // leave without waiting
    drop() { if (over) return; over = true; hush(); mute(); quiet(); ws.close(); },
  };
}
