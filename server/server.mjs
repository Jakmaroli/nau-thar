// Serves the game and keeps the Sarvam key off the browser. No dependencies.
import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
if (existsSync(join(ROOT, '.env')))
  for (const row of readFileSync(join(ROOT, '.env'), 'utf8').split('\n')) {
    const m = row.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }

const { hear, weigh, reply, cheerOn, agreedOn, speak, translate, usable } = await import('./sarvam.mjs');
const { callState, canCall, ring } = await import('./call.mjs');
const { accept } = await import('./socket.mjs');
const { LONG } = await import('./long.mjs');
const { hearOffer } = await import('../public/bargain.js');
const { callsFriend } = await import('../public/friend.js');
const { asksLeft } = await import('../public/left.js');
const { ANSWERERS, CAST, judgeExcuse, isPain, verdictFrom } = await import('../public/lines.js');
const { plain } = await import('../public/progress.js');
const { VERSION } = await import('../public/version.js');
const { CITY, MOODS, SPEAKERS, script } = await import('../public/kuch-nahi/lines.js');
const { TONGUES } = await import('../public/tongues.js');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const hasKey = () => !!process.env.SARVAM_API_KEY;
const setting = (name, usual) => { const n = Number(process.env[name] || usual); return Number.isFinite(n) && n >= 0 ? n : usual; };
// The page may only talk to this server, so nothing on it can send the camera or your words anywhere else.
const POLICY = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const SAFE = {
  'Content-Security-Policy': POLICY,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=()',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
const json = (res, code, body) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
const refuse = (code, text) => Object.assign(new Error(text), { code, safe: true });
// Error texts can quote what a player said, so only the ones written here are logged in full.
const why = (e) => (e.safe ? e.message : e.name === 'TimeoutError' ? 'Sarvam took too long' : e.cause?.code ? `no connection to Sarvam (${e.cause.code})` : e.name || 'Error');
const note = (e) => console.error(why(e));
// Names the character and the language of a voice that failed, never the words.
async function voiceOf(name, text, how) {
  // Asking for a stop's voices all at once can be too quick for Sarvam, so wait a moment and ask once more.
  const again = (e) => { if (e.status !== 429) throw e; return new Promise((r) => setTimeout(r, 1500)).then(() => speak(text, how)); };
  try { return await speak(text, how).catch(again); } catch (e) {
    throw Object.assign(new Error(`Voice failed: ${name}, ${how.lang}, speaker ${how.speaker}. ${why(e)}`), { safe: true });
  }
}

async function read(req, max) {
  if (Number(req.headers['content-length']) > max) throw refuse(413, 'That recording is too long');
  const parts = [];
  let size = 0;
  for await (const p of req) {
    if ((size += p.length) > max) throw refuse(413, 'That recording is too long');
    parts.push(p);
  }
  return Buffer.concat(parts);
}

/* ---------- limits, so nobody can use up the Sarvam credits ---------- */
const CACHE = process.env.CACHE_DIR || join(ROOT, '.cache'), COUNT = join(CACHE, 'today.json'), BUSY = 12;
let day = { date: '', talks: 0, lines: 0, words: 0, calls: 0 }, players = new Map(), now = 0;
try { day = { ...day, ...JSON.parse(readFileSync(COUNT, 'utf8')) }; } catch {}
function today() {
  const date = new Date().toDateString();
  if (day.date !== date) { day = { date, talks: 0, lines: 0, words: 0, calls: 0 }; players = new Map(); }
  return day;
}
// Kept on disk too, so a restart doesn't hand out a fresh allowance.
const remember = () => mkdir(CACHE, { recursive: true }).then(() => writeFile(COUNT, JSON.stringify(day))).catch(() => {});
// Behind a proxy every player seems to come from the same address, unless TRUST_PROXY says which header to believe.
// 1: the last address the proxy added. cloudflare: hosts such as Render, where Cloudflare sits in front and the last address is Render's own.
function addressOf(req) {
  const trust = process.env.TRUST_PROXY, last = String(req.headers['x-forwarded-for'] || '').split(',').at(-1).trim();
  return (trust === 'cloudflare' && String(req.headers['cf-connecting-ip'] || '')) || (trust === '1' && last) || req.socket.remoteAddress || '';
}
function player(req) {
  today();
  const id = addressOf(req), p = players.get(id) || { talks: 0, lines: 0, calls: 0, rings: 0, recent: [] };
  if (players.size < 20_000) players.set(id, p);
  return p;
}
function allow(req) {
  const d = today(), p = player(req), t = Date.now();
  p.recent = p.recent.filter((x) => t - x < 60_000);
  if (d.talks >= setting('DAILY_TALKS', 400) || p.talks >= setting('PLAYER_TALKS', 80)) throw refuse(429, 'Daily limit reached');
  if (p.recent.length >= 10) throw refuse(429, 'Too many at once');
  if (now >= BUSY) throw refuse(503, 'Too busy');
  d.talks++; p.talks++; p.recent.push(t);
  remember();
}
// Other websites must not be able to spend credits through a visitor's browser.
function ownPage(req) {
  const site = req.headers['sec-fetch-site'], from = req.headers.origin;
  if (site && site !== 'same-origin') return false;
  if (!from || site) return true;
  try { return new URL(from).host === req.headers.host; } catch { return false; }
}

// A line from the script of either game, spoken once by Bulbul and then kept on disk.
const making = new Map();
async function clip(req, res, { name, text, lang, speaker, pace, temperature }) {
  if (!hasKey()) return json(res, 503, { error: 'No Sarvam key' });
  if (!ownPage(req)) throw refuse(403, 'Not from this page');
  const file = join(CACHE, createHash('sha1').update([text, lang, speaker, ...(temperature ? [pace.toFixed(2), temperature] : [])].join('|')).digest('hex') + '.mp3');
  if (!existsSync(file)) {
    // many people asking for the same new line still make it only once
    if (!making.has(file)) making.set(file, make().finally(() => making.delete(file)));
    await making.get(file);
  }
  res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'max-age=86400' }).end(await readFile(file));
  async function make() {
    const d = today(), p = player(req);
    if (d.lines >= setting('DAILY_LINES', 600) || p.lines >= setting('PLAYER_LINES', 300)) throw Object.assign(refuse(429, 'Daily limit reached'), { tell: true });
    d.lines++; p.lines++; remember();
    const mp3 = await voiceOf(name, text, { lang, speaker, pace, temperature });
    await mkdir(CACHE, { recursive: true });
    await writeFile(file + '.part', mp3);
    await rename(file + '.part', file);
  }
}
function fixedLine(req, res, name, kind, n) {
  const cast = Object.hasOwn(CAST, name) && CAST[name], line = cast && Object.hasOwn(cast, kind) && Array.isArray(cast[kind]) && cast[kind][n];
  if (!line?.say) return json(res, 404, { error: 'No such line' });
  return clip(req, res, { name: cast.name, text: line.say, lang: line.lang || cast.lang, speaker: cast.speaker, pace: kind === 'hurry' ? 1.2 : 1.05 });
}
// Kuch Nahi: the same words in five moods.
function moodLine(req, res, lang, mood, who) {
  if (!CITY.some((c) => c.code === lang) || !Object.hasOwn(MOODS, mood) || !Object.hasOwn(SPEAKERS, who)) return json(res, 404, { error: 'No such line' });
  return clip(req, res, { name: `Kuch Nahi, ${mood}`, lang, speaker: SPEAKERS[who], ...script(lang, mood) });
}

// The longer words of both games, translated by Mayura once and then kept on disk. Only this fixed list is ever sent.
async function words(req, res, lang) {
  if (lang === 'en' || !Object.hasOwn(TONGUES, lang)) return json(res, 404, { error: 'No such language' });
  if (!hasKey()) return json(res, 503, { error: 'No Sarvam key' });
  if (!ownPage(req)) throw refuse(403, 'Not from this page');
  const file = join(CACHE, `words-${lang}.json`);
  if (!making.has(file)) making.set(file, make().finally(() => making.delete(file)));
  const all = await making.get(file);
  return json(res, 200, Object.fromEntries(LONG.filter((s) => all[s]).map((s) => [s, all[s]])));
  async function make() {
    let kept = {};
    try { kept = JSON.parse(await readFile(file, 'utf8')); } catch {}
    const left = LONG.filter((s) => !Object.hasOwn(kept, s));
    if (!left.length) return kept;
    const groups = [[]];
    for (const s of left) { if (groups.at(-1).join('\n').length + groups.at(-1).length * 5 + s.length > 900) groups.push([]); groups.at(-1).push(s); }
    const ask = (text) => {
      const d = today();
      if (d.words >= setting('DAILY_WORDS', 1000)) throw refuse(429, 'Daily limit reached');
      d.words++; remember();
      return translate(text, lang);
    };
    // One that comes back unusable is kept as empty: it stays in English and isn't asked for again.
    const keep = (s, to) => { kept[s] = usable(s, to, lang) ? to : ''; };
    try {
      for (const group of groups) {
        // Mayura may drop the line breaks, so every line carries its number: [1] ... [2] ...
        const back = (await ask(group.map((s, i) => `[${i + 1}] ${s}`).join('\n'))).split(/\[\s*(\d+)\s*\]/), found = new Map();
        for (let i = 1; i < back.length; i += 2) found.set(+back[i], back[i + 1].trim());
        for (const [i, s] of group.entries()) keep(s, found.get(i + 1) || await ask(s));
      }
    } catch (e) { console.error(`Words failed: ${TONGUES[lang].name}. ${why(e)}`); }
    await mkdir(CACHE, { recursive: true });
    await writeFile(file + '.part', JSON.stringify(kept));
    await rename(file + '.part', file);
    return kept;
  }
}

// One excuse. Sends a line of JSON as each step finishes, so the game can react before the voice is ready.
// Nothing the player says is kept or logged here.
async function talk(req, res) {
  if (!hasKey()) return json(res, 503, { error: 'No Sarvam key' });
  if (!ownPage(req)) throw refuse(403, 'Not from this page');
  let body;
  try { body = JSON.parse(await read(req, 700_000)); } catch (e) { throw e.safe ? e : refuse(400, 'Not a proper request'); }
  if (!body || typeof body !== 'object') throw refuse(400, 'Not a proper request');
  const typed = typeof body.text === 'string' ? body.text.trim().slice(0, 300) : '';
  const wav = !typed && typeof body.wav === 'string' ? Buffer.from(body.wav, 'base64') : null;
  if (!typed && wav?.toString('latin1', 0, 4) !== 'RIFF') throw refuse(400, 'Not a proper request');
  allow(req);
  now++;
  const list = (x) => (Array.isArray(x) ? x.slice(-6).map((s) => String(s).slice(0, 200)) : []);
  const used = list(body.today), before = typeof body.before === 'string' ? body.before.slice(0, 200) : '';
  const who = ANSWERERS.includes(body.who) ? body.who : 'bhima', lang = typeof body.lang === 'string' && Object.hasOwn(TONGUES, body.lang) ? body.lang : 'hi';
  const t0 = Date.now(), send = (o) => res.write(JSON.stringify({ ...o, ms: Date.now() - t0 }) + '\n');
  res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' });
  try {
    const text = typed || await hear(wav, lang);
    send({ step: 'heard', text });
    if (!text) return;
    const local = judgeExcuse(text, new Set(list(body.cats)), null, undefined, lang);
    if (isPain(text)) return send({ step: 'verdict', verdict: 'pain' }), await voice(local.line, 'bhima');
    if (callsFriend(text)) return; // the page swaps the players
    if (asksLeft(text)) return; // the page knows the count
    // "only five more" is an offer, not an excuse, and the page does the bargaining
    if (hearOffer(text, { haggling: body.how?.haggling === true, timed: body.how?.timed === true })) return;
    let verdict = local.verdict;
    try {
      const w = await weigh(text, used);
      if (w.excuse < 0.3 && w.hurt < 0.35) return send({ step: 'verdict', verdict: 'chatter' });
      verdict = verdictFrom(w);
    } catch (e) {
      note(e);
    }
    send({ step: 'verdict', verdict });
    if (verdict === 'pain') return await voice(judgeExcuse('pain', undefined, null, undefined, lang).line, 'bhima');
    let line = local.verdict === verdict ? local.line : judgeExcuse('', new Set(), verdict, undefined, lang).line;
    if (res.destroyed) return; // the player has left, so don't pay for the rest
    try {
      line = await reply({ text, verdict, today: used, before, who, lang });
    } catch (e) {
      note(e);
    }
    await voice(line);
  } catch (e) {
    note(e);
    send({ step: 'error', error: 'Sarvam did not answer' });
  } finally {
    now--;
    send({ step: 'end' });
    res.end();
  }
  async function voice(line, name = who) {
    send({ step: 'line', line, who: name });
    if (res.destroyed) return;
    const shake = Math.min(1, Math.max(0, Number(body.shake) || 0));
    const mp3 = await voiceOf(CAST[name].name, line.say, { lang: TONGUES[lang].code, speaker: CAST[name].speaker, pace: 1.05 + shake * 0.35 });
    send({ step: 'audio', mp3: mp3.toString('base64') });
  }
}

// "Your progress": Bhima says one sentence about a few numbers. Only whole numbers get through, so no name or text can.
async function progress(req, res) {
  if (!hasKey()) return json(res, 503, { error: 'No Sarvam key' });
  if (!ownPage(req)) throw refuse(403, 'Not from this page');
  let body;
  try { body = JSON.parse(await read(req, 2000)); } catch (e) { throw e.safe ? e : refuse(400, 'Not a proper request'); }
  if (!body?.numbers || typeof body.numbers !== 'object') throw refuse(400, 'Not a proper request');
  const lang = typeof body.lang === 'string' && Object.hasOwn(TONGUES, body.lang) ? body.lang : 'hi';
  allow(req);
  now++;
  try {
    const line = await cheerOn(plain(body.numbers), lang, note);
    let mp3;
    // the line is still worth showing if its voice fails, and the browser can read it
    if (!res.destroyed) try { mp3 = await voiceOf(CAST.bhima.name, line.say, { lang: TONGUES[lang].code, speaker: CAST.bhima.speaker, pace: 1.05 }); } catch (e) { note(e); }
    json(res, 200, { line: { ...line, lang: TONGUES[lang].code }, mp3: mp3?.toString('base64') });
  } finally { now--; }
}

// Packed copies of the larger files, so a phone has less to download. Each is packed once and kept in memory.
const PACK = new Set(['.html', '.js', '.css', '.wasm', '.data']), packed = new Map(), zip = promisify(gzip);
const tagOf = (s) => `"${s.size.toString(36)}-${Math.floor(s.mtimeMs).toString(36)}"`;
function pack(file, tag) {
  if (packed.get(file)?.tag !== tag) packed.set(file, { tag, body: readFile(file).then((b) => zip(b)).catch((e) => { packed.delete(file); throw e; }) });
  return packed.get(file).body;
}

// The big files that never change between versions stay in the browser for a week, so a second visit asks for much less.
const KEEP = /\.(woff2|png|webp|mp4|wasm|data|tflite|binarypb)$|three\.min\.js$/;
// Pack the first page before anyone asks for it, because a small server is slow at it.
export async function warm() {
  for (const name of await readdir(PUBLIC)) {
    const file = join(PUBLIC, name), s = await stat(file);
    if (s.isFile() && s.size > 1000 && PACK.has(extname(name))) await pack(file, tagOf(s)).catch(note);
  }
}

// Only what is inside public/ is ever served, and never a hidden file.
async function page(req, res, path) {
  let file;
  try { file = normalize(join(PUBLIC, decodeURIComponent(path === '/' ? '/index.html' : path))); } catch { throw refuse(400, 'Not a proper address'); }
  const inside = file.startsWith(PUBLIC + sep) && !file.includes('\0') && !file.slice(PUBLIC.length).includes(sep + '.');
  const s = inside && (await stat(file).catch(() => null));
  if (!s || !s.isFile()) return json(res, 404, { error: 'Not found' });
  const tag = tagOf(s), squeeze = PACK.has(extname(file)) && s.size > 1000, head = { 'Cache-Control': KEEP.test(file) ? 'max-age=604800' : 'no-cache', ETag: tag, ...(squeeze && { Vary: 'Accept-Encoding' }) };
  // a proxy that packs a file itself marks the tag with W/
  if (req.headers['if-none-match']?.replace(/^W\//, '') === tag) return res.writeHead(304, head).end();
  head['Content-Type'] = TYPES[extname(file)] || 'application/octet-stream';
  if (squeeze && /\bgzip\b/.test(req.headers['accept-encoding'])) {
    const body = await pack(file, tag);
    return res.writeHead(200, { ...head, 'Content-Encoding': 'gzip', 'Content-Length': body.length }).end(req.method === 'HEAD' ? undefined : body);
  }
  res.writeHead(200, { ...head, 'Content-Length': s.size });
  if (req.method === 'HEAD') return res.end();
  const data = createReadStream(file).on('error', () => res.destroy());
  res.on('close', () => data.destroy());
  data.pipe(res);
}

export const server = createServer({ headersTimeout: 10_000, requestTimeout: 20_000, connectionsCheckingInterval: 5_000, maxHeaderSize: 16_384 }, async (req, res) => {
  for (const k in SAFE) res.setHeader(k, SAFE[k]);
  res.on('error', () => {});
  try {
    let path;
    try { path = new URL(req.url, 'http://x').pathname; } catch { throw refuse(400, 'Not a proper address'); }
    if (path === '/api/talk') return req.method === 'POST' ? await talk(req, res) : json(res, 405, { error: 'Not allowed' });
    if (path === '/api/progress') return req.method === 'POST' ? await progress(req, res) : json(res, 405, { error: 'Not allowed' });
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Not allowed' });
    if (path === '/api/health') return json(res, 200, { sarvam: hasKey(), call: canCall() });
    const m = path.match(/^\/api\/line\/(\w{1,20})\/(\w{1,20})\/(\d{1,4})$/);
    if (m) return await fixedLine(req, res, m[1], m[2], +m[3]);
    const w = path.match(/^\/api\/words\/(\w\w)$/);
    if (w) return await words(req, res, w[1]);
    const k = path.match(/^\/api\/mood\/(\w\w-IN)\/(\w{1,20})\/([mf])$/);
    if (k) return await moodLine(req, res, k[1], k[2], k[3]);
    await page(req, res, path);
  } catch (e) {
    if (e.tell || !(e.code >= 400 && e.code < 500)) note(e);
    if (res.headersSent) return res.end();
    if (!req.complete) res.setHeader('Connection', 'close');
    json(res, e.safe && e.code ? e.code : 500, { error: e.safe && e.code ? e.message : 'Something went wrong' });
  }
});
server.maxConnections = 2000;

// A phone call with Bhima, over a WebSocket. Up: the microphone. Down: his voice, and the words of the call.
let phones = 0;
const talks = new Set(); // the calls going on now
server.on('upgrade', (req, socket) => {
  socket.on('error', () => {});
  const no = (code) => socket.end(`HTTP/1.1 ${code}\r\nConnection: close\r\n\r\n`);
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { return no('400 Bad Request'); }
  // a browser always says which page a call comes from
  if (url.pathname !== '/api/call' || !canCall()) return no('404 Not Found');
  if (!req.headers.origin || !ownPage(req)) return no('403 Forbidden');
  const lang = url.searchParams.get('lang');
  if (!Object.hasOwn(TONGUES, lang)) return no('400 Bad Request');
  let phone = null, heard = 0;
  const page = accept(req, socket, {
    // about two minutes of sound and no more, so nobody can pour data through
    message(data, isText) { if (isText) return phone?.close(); // the player hung up, and waits to hear what was agreed
      if (data.length <= 8192 && (heard += data.length) < 5_000_000) phone?.hear(data); },
    close() { phone?.close(); },
  });
  if (!page) return;
  const end = (what) => { talks.delete(phone); page.send(JSON.stringify({ over: what })); page.close(); };
  const d = today(), p = player(req);
  if (d.calls >= setting('DAILY_CALLS', 15) || p.calls >= setting('PLAYER_CALLS', 3)) return end({ limit: true });
  if (phones >= 4 || p.calling || ++p.rings > 12) return end({ failed: true });
  d.calls++; p.calls++; p.calling = true; phones++;
  remember();
  phone = ring({ lang, who: randomUUID(), write: hasKey() && ((sound) => hear(sound, lang)) }, {
    text: (m) => page.send(JSON.stringify(m)),
    sound: (b) => page.send(b),
    async over(why, lines, connected) {
      phones--; p.calling = false;
      // a call that never got through costs nothing
      if (!connected) { d.calls--; p.calls--; remember(); return end({ failed: true }); }
      if (!page.open) return talks.delete(phone);
      const said = lines.filter((l) => l.who === 'you');
      if (said.some((l) => isPain(l.said))) return end({ hurt: true });
      let deal = null;
      try { if (said.length && hasKey()) deal = await agreedOn(lines, note); } catch (e) { note(e); }
      end({ deal });
    },
  });
  talks.add(phone);
});
// Render stops the old server a minute after every push. A call that is still going gets time to finish, and then a proper end
// with what was agreed, instead of a dead line. Render waits 30 seconds, so this is done before that.
export async function finish(patience = 18_000, last = 28_000) {
  const start = Date.now(), quiet = async (until) => { while (talks.size && Date.now() - start < until) await new Promise((r) => setTimeout(r, 100)); };
  server.close();
  await quiet(patience);
  for (const phone of talks) phone.close('the game is restarting');
  await quiet(last);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Only this computer can reach it, unless HOST=0.0.0.0 opens it to the network
  const port = Number(process.env.PORT || 5173), host = process.env.HOST || '127.0.0.1';
  server.listen(port, host, () => { warm().catch(note); console.log(`Nau Thar, version ${VERSION}, is at http://localhost:${port}  (${hasKey() ? 'Sarvam key found' : 'no Sarvam key: replies are scripted'})`); console.log(callState()); });
  process.once('SIGTERM', () => finish().finally(() => setTimeout(() => process.exit(0), 300)));
}
