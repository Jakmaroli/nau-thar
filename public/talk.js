// Sends an excuse to the server and reports each step. Without a server or a key, the scripted judge answers.
import { judgeExcuse } from './lines.js';

export let live = false, calls = false; // calls: this server can phone Bhima
export async function check() {
  try {
    const r = await fetch('api/health');
    const can = r.ok && (r.headers.get('content-type') || '').includes('json') ? await r.json() : {};
    live = can.sarvam === true; calls = can.call === true;
  } catch { live = calls = false; }
  return live;
}
// One sentence about your progress. Only these few numbers are sent. Without a key, or if it fails, the page uses a written line.
export async function progress(numbers, lang) {
  if (!live) return null;
  try {
    const res = await fetch('api/progress', { method: 'POST', body: JSON.stringify({ numbers, lang }), signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    const { line, mp3 } = await res.json();
    return line?.say ? { line, url: mp3 && 'data:audio/mpeg;base64,' + mp3 } : null;
  } catch (e) { console.warn(e.name); return null; }
}
const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };

// who: the one asked to answer. how: what they are bargaining over. on: { heard(text) gives true for an offer, which the page answers itself, verdict(v), line(l, who), audio(url), unspoken(l, who) if its voice failed }
export async function ask({ text, wav, memory, shake, who, lang, how }, on) {
  let heard = text || '', judged = false, spoke = null;
  if (live) {
    try {
      const res = await fetch('api/talk', {
        method: 'POST',
        body: JSON.stringify({ text, wav: wav && b64(wav), today: memory.today, cats: [...memory.cats], before: memory.before, shake, who, lang, how }),
        signal: AbortSignal.timeout(20000),
      });
      // the day's allowance is used up, so typed excuses and written replies take over
      if (res.status === 429 && (await res.json()).error === 'Daily limit reached') { live = false; if (!heard) return { heard: '', limited: true }; }
      if (!res.ok) throw new Error('Server answered ' + res.status);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let rest = ''; ; ) {
        const { value, done } = await reader.read();
        if (done) break;
        rest += value;
        const rows = rest.split('\n');
        rest = rows.pop();
        for (const row of rows) {
          const m = JSON.parse(row);
          if (m.step !== 'audio') console.info('[talk]', m.step, m.ms + ' ms', m.verdict || m.error || '');
          else console.info('[talk] voice ready', m.ms + ' ms');
          if (m.step === 'heard') { heard = m.text; if (on.heard(heard)) return { heard, offer: true }; if (!heard) return { heard }; }
          if (m.step === 'verdict') { judged = true; on.verdict(m.verdict); if (m.verdict === 'chatter') return { heard, chatter: true }; }
          if (m.step === 'line') { spoke = m; on.line(m.line, m.who); }
          if (m.step === 'error' && spoke) on.unspoken(spoke.line, spoke.who);
          if (m.step === 'audio') on.audio('data:audio/mpeg;base64,' + m.mp3);
        }
      }
      if (spoke) return { heard };
    } catch (e) { console.warn(e.name); }
  }
  if (!heard) return { heard: '', failed: true };
  if (!live && on.heard(heard)) return { heard, offer: true };
  await new Promise((r) => setTimeout(r, live ? 0 : 900));
  const j = judgeExcuse(heard, memory.cats, null, memory.earlier, lang);
  if (!judged) on.verdict(j.verdict);
  on.line(j.line, j.verdict === 'pain' ? 'bhima' : who);
  return { heard };
}
