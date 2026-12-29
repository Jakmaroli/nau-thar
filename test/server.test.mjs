// Runs the real server against a stand-in for Sarvam, to check the order of steps and the safety rules.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let fake, server, base, said = 'A cow is in my room', scores = { belief: 1.7, hurt: 0.02, excuse: 0.95 }, broken = '', gemma = '', calls = [], answers = null, deal = null;
before(async () => {
  fake = createServer(async (req, res) => {
    const parts = []; for await (const p of req) parts.push(p);
    const body = Buffer.concat(parts).toString('latin1');
    calls.push({ url: req.url, key: req.headers['api-subscription-key'], body });
    if (broken && req.url.includes(broken)) return res.writeHead(500).end(JSON.stringify({ error: { code: 'internal', message: `could not read ${body.slice(0, 400)} for ${req.headers['api-subscription-key']}` } }));
    if (body.includes('"name":"deal"')) return res.writeHead(200).end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(deal) } }] }));
    const out = {
      '/speech-to-text': { transcript: heard(body), language_code: 'en-IN' },
      '/v2/systemone': { answers: { belief: { score: scores.belief }, hurt: { noul: scores.hurt }, excuse: { noul: scores.excuse } } },
      '/v1/chat/completions': { choices: [{ message: { content: JSON.stringify({ say: answers || COW[(body.match(/ONE spoken (\w+)/) || [])[1]] || 'गाय?', roman: 'Gaay?', english: 'A cow?' }) } }] },
      '/v2/chat/completions': { choices: [{ message: { content: JSON.stringify({ say: gemma || answers || 'शाबाश!', roman: 'Shabash!', english: 'Bravo!' }) } }] },
      '/translate': { translated_text: req.url === '/translate' && translated(body) },
      '/text-to-speech': { audios: [Buffer.from('mp3').toString('base64')] },
    }[req.url];
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(out));
  });
  await new Promise((r) => fake.listen(0, r));
  process.env.SARVAM_BASE = `http://localhost:${fake.address().port}`;
  process.env.SARVAM_API_KEY = 'test-key';
  process.env.TRUST_PROXY = '1';
  process.env.CACHE_DIR = mkdtempSync(join(tmpdir(), 'nau-thar-'));
  ({ server } = await import('../server/server.mjs'));
  await new Promise((r) => server.listen(0, r));
  base = `http://localhost:${server.address().port}`;
});
after(() => { fake.close(); server.close(); });
const COW = { Kannada: 'ಹಸುನಾ?', Tamil: 'மாடா?', Bengali: 'গরু?' };
const translated = (body) => { const { input } = JSON.parse(Buffer.from(body, 'latin1').toString()); 
  // like the real one, it loses the line breaks
  return input.split('\n').map((l) => { const [, n = '', s] = l.match(/^(\[\d+\] )?(.*)$/); return n + (s === 'Go lower' ? 'Go lower' : 'ಪದ ' + s.length); }).join(' '); };
let urdu = '';
const heard = (body) => (urdu && /unknown/.test(body) ? urdu : said);
let person = 0; // each test talks as a different player
const post = (body, headers = {}) => fetch(base + '/api/talk', { method: 'POST', body, headers: { 'x-forwarded-for': `10.0.0.${++person}`, ...headers } });
const talk = async (body) => { calls = []; return (await (await post(JSON.stringify(body))).text()).trim().split('\n').map((l) => JSON.parse(l)); };
const wav = Buffer.from('RIFFxxxx').toString('base64');

test('a spoken excuse goes through all four steps in order', async () => {
  const r = await talk({ wav, today: [], cats: [] });
  assert.deepEqual(r.map((x) => x.step), ['heard', 'verdict', 'line', 'audio', 'end']);
  assert.equal(r[1].verdict, 'great');
  assert.equal(calls[0].key, 'test-key');
  assert.match(calls[0].body, /saaras:v4/);
});
test('pain in the words stops the game without asking Prism', async () => {
  said = 'my knee hurts';
  const r = await talk({ wav });
  assert.equal(r[1].verdict, 'pain');
  assert.ok(!calls.some((c) => c.url.includes('systemone') || c.url.includes('chat')));
  said = 'A cow is in my room';
});
test('Prism can also call it pain', async () => { scores.hurt = 0.6; assert.equal((await talk({ wav }))[1].verdict, 'pain'); scores.hurt = 0.02; });
test('chatter that is not an excuse is ignored', async () => { scores.excuse = 0.1; assert.deepEqual((await talk({ wav })).map((x) => x.step), ['heard', 'verdict', 'end']); scores.excuse = 0.95; });
test('if the writer fails, a scripted line is used', async () => { broken = 'chat'; const r = await talk({ wav }); assert.ok(r.find((x) => x.step === 'line').line.rom); broken = ''; });
test('if the voice fails, the caption still arrives', async () => { broken = 'text-to-speech'; const r = await talk({ wav }); assert.ok(r.some((x) => x.step === 'line') && r.some((x) => x.step === 'error')); broken = ''; });
test('files outside public are not served', async () => {
  for (const p of ['/..%2f.env', '/%2e%2e/package.json', '/../server/server.mjs']) assert.equal((await fetch(base + p)).status, 404);
  assert.equal((await fetch(base + '/')).status, 200);
  assert.equal((await fetch(base + '/api/line/bhima/hurry/99')).status, 404);
});

test('whoever answers speaks the language you chose, in their own voice', async () => {
  for (const [who, lang, language, code, speaker] of [['manju', 'ta', 'Tamil', 'ta-IN', 'gokul'], ['selvi', 'hi', 'Hindi', 'hi-IN', 'kavitha'], ['selvi', 'kn', 'Kannada', 'kn-IN', 'kavitha'], ['bhima', 'bn', 'Bengali', 'bn-IN', 'anand'], ['constructor', undefined, 'Hindi', 'hi-IN', 'anand'], [{ a: 1 }, 'constructor', 'Hindi', 'hi-IN', 'anand']]) {
    const r = await talk({ wav, who, lang }), voice = JSON.parse(calls.find((c) => c.url === '/text-to-speech').body), known = ['bhima', 'manju', 'selvi'].includes(who);
    assert.ok(calls.find((c) => c.url.includes('chat')).body.includes(`ONE spoken ${language} sentence`));
    assert.deepEqual([voice.language_code, voice.speaker], [code, speaker]);
    assert.equal(r.find((x) => x.step === 'line').who, known ? who : 'bhima');
  }
});
test('a reply written in the wrong language is not used', async () => {
  try {
    for (const [who, lang, wrong, right] of [['bhima', 'kn', 'गाय? अंदर?', /\p{Script=Kannada}/u], ['selvi', 'ta', 'गाय? अंदर?', /\p{Script=Tamil}/u], ['bhima', 'hi', 'A cow? Really?', /\p{Script=Devanagari}/u]]) {
      answers = wrong;
      const said = (await talk({ wav, who, lang })).find((x) => x.step === 'line').line.say;
      assert.notEqual(said, wrong);
      assert.match(said, right);
    }
    answers = 'गाय? room में?';
    assert.equal((await talk({ wav, lang: 'hi' })).find((x) => x.step === 'line').line.say, answers);
  } finally { answers = null; }
});
test('if someone is hurt, Bhima answers, whoever was asked', async () => {
  const r = await talk({ text: 'my knee hurts', who: 'selvi' });
  assert.equal(r.find((x) => x.step === 'line').who, 'bhima');
  assert.equal(JSON.parse(calls.find((c) => c.url === '/text-to-speech').body).language_code, 'hi-IN');
});

/* ---------- nobody else's key, credits or words ---------- */
const one = { 'x-forwarded-for': '10.9.9.9' };
test('one player cannot send more than ten a minute', async () => {
  const codes = [];
  for (let i = 0; i < 14; i++) { const r = await post(JSON.stringify({ text: 'a cow is in my room' }), one); codes.push(r.status); await r.text(); }
  assert.deepEqual([codes.filter((c) => c === 200).length, codes.filter((c) => c === 429).length], [10, 4]);
});
test('behind Cloudflare players are told apart by its own header, not by the last proxy', async () => {
  process.env.TRUST_PROXY = 'cloudflare';
  const from = (ip) => post(JSON.stringify({ text: 'a cow' }), { 'x-forwarded-for': `${ip}, 10.1.1.1`, 'cf-connecting-ip': ip });
  try {
    const all = [];
    for (let i = 0; i < 11; i++) all.push((await from('1.2.3.4')).status);
    assert.deepEqual([all[9], all[10], (await from('1.2.3.5')).status], [200, 429, 200]);
  } finally { process.env.TRUST_PROXY = '1'; }
});
test('the first page does not wait for the painting', async () => {
  const seen = new Set(), PUB = new URL('../public/', import.meta.url), look = (f) => {
    if (seen.has(f)) return;
    seen.add(f);
    for (const m of readFileSync(new URL(f, PUB), 'utf8').matchAll(/^import [^\n]*from '\.\/([\w-]+\.js)'/gm)) look(m[1]);
  };
  look('main.js');
  assert.ok(!seen.has('stage.js') && !seen.has('scene.js') && !seen.has('body.js'));
  const html = readFileSync(new URL('index.html', PUB), 'utf8');
  for (const f of seen) if (f !== 'main.js') assert.ok(html.includes(`modulepreload" href="${f}"`), f);
});
test('large files travel packed and arrive whole', async () => {
  const raw = await (await fetch(base + '/three.min.js', { headers: { 'accept-encoding': 'identity' } })).text(), r = await fetch(base + '/three.min.js');
  assert.equal(r.headers.get('content-encoding'), 'gzip');
  assert.equal(await r.text(), raw);
  assert.equal((await fetch(base + '/three.min.js', { headers: { 'if-none-match': 'W/' + r.headers.get('etag') } })).status, 304);
});
// A stand-in for Sarvam Voice Agents: it says hello, hears one sentence, and waits.
async function voiceAgent(says) {
  const { accept } = await import('../server/socket.mjs'), got = [], s = createServer((req, res) => { got.push({ url: req.url, key: req.headers['x-api-key'] }); res.end(JSON.stringify({ url: `ws://localhost:${s.address().port}/live?token=once` })); });
  s.on('upgrade', (req, socket) => {
    const line = accept(req, socket, {
      close() {},
      message(data) {
        const m = JSON.parse(data), send = (o) => line.send(JSON.stringify(o));
        got.push(m);
        // like the real one: only silence until it hears the microphone
        if (m.type === 'client.action.interaction_start') send({ type: 'server.media.audio_chunk', audio_base64: Buffer.alloc(8).toString('base64') });
        if (m.type !== 'client.media.audio_chunk' || line.up) return;
        line.up = true;
        send({ type: 'server.action.interaction_connected' });
        send({ type: 'server.system.ping', event_id: 'p1' });
        send({ type: 'server.media.audio_chunk', audio_base64: Buffer.from([1, 0, 2, 0]).toString('base64') });
        send({ type: 'server.event.transcription', role: 'bot', content: 'Hello, North Har Bhima' }); // it mishears its own greeting
        send({ type: 'server.event.transcription', role: 'user', content: says });
      },
    });
  });
  await new Promise((r) => s.listen(0, r));
  return { got, s };
}
const phoneCall = (query, headers = {}) => new Promise((done) => {
  // Node's own WebSocket can name the page it comes from only here
  const ws = new WebSocket(`${base.replace('http', 'ws')}/api/call?lang=${query}`, { headers: { origin: base, ...headers } }), all = [];
  ws.binaryType = 'arraybuffer';
  let mic;
  ws.onopen = () => { mic = setTimeout(() => ws.send(new Uint8Array([5, 0, 6, 0])), 150); };
  ws.onmessage = ({ data }) => {
    if (typeof data !== 'string') return all.push(new Uint8Array(data).length);
    const m = JSON.parse(data);
    all.push(m);
    if (m.who === 'you') { ws.send(new Uint8Array([5, 0, 6, 0])); setTimeout(() => ws.send('bye'), 80); }
  };
  ws.onclose = () => done(all);
  ws.onerror = () => done(all);
});
test('a phone call with Bhima: the key stays here, the deal comes back, and there is a limit', { skip: typeof WebSocket !== 'function' }, async () => {
  assert.equal((await (await fetch(base + '/api/health')).json()).call, false);
  assert.deepEqual(await phoneCall('ta'), [], 'no agent, no call');
  const agent = await voiceAgent('எட்டு ஸ்குவாட்'), old = answers;
  process.env.VOICE_AGENTS_BASE = `http://localhost:${agent.s.address().port}/`;
  process.env.VOICE_AGENTS_KEY = 'voice-key';
  process.env.VOICE_AGENT = 'org/space/app';
  process.env.PLAYER_CALLS = '2';
  try {
    const { callState } = await import('../server/call.mjs');
    assert.equal(callState(), 'Call Bhima: on.');
    process.env.VOICE_AGENT = 'app';
    assert.match(callState(), /org_id\/workspace_id\/app_id/);
    process.env.VOICE_AGENT = 'org/space/app';
    assert.equal((await (await fetch(base + '/api/health')).json()).call, true);
    deal = { exercise: 'squat', count: 80 };
    const all = await phoneCall('ta'), [first, start] = agent.got;
    assert.deepEqual(all, [8, { on: true }, { who: 'bhima', said: start.agent_variables.greeting }, 4, { who: 'you', said: 'எட்டு ஸ்குவாட்' }, { over: { deal: { move: 'squat', count: 15 } } }]);
    assert.ok(!JSON.stringify(all).includes('voice-key'));
    assert.equal(first.url, '/orgs/org/workspaces/space/apps/app/url?interaction_type=call');
    assert.equal(first.key, 'voice-key');
    assert.equal(start.initial_language_name, 'Tamil');
    assert.match(start.agent_variables.greeting, /பீமா/);
    assert.ok(agent.got.some((m) => m.type === 'client.system.pong' && m.event_id === 'p1'));
    assert.ok(agent.got.some((m) => m.audio_base64 === Buffer.from([5, 0, 6, 0]).toString('base64')));
    assert.deepEqual(await phoneCall('ta', { origin: 'https://elsewhere.example' }), [], 'not from another website');
    assert.deepEqual(await phoneCall('xx'), []);
    deal = { exercise: 'none', count: 0 };
    assert.deepEqual((await phoneCall('en')).at(-1), { over: { deal: null } });
    assert.deepEqual(await phoneCall('en'), [{ over: { limit: true } }]);
  } finally { agent.s.closeAllConnections(); agent.s.close(); delete process.env.VOICE_AGENTS_KEY; delete process.env.PLAYER_CALLS; answers = old; }
});
test('a wrong limit in .env falls back instead of switching the limit off', async () => {
  process.env.DAILY_TALKS = '1';
  assert.equal((await post(JSON.stringify({ text: 'hello there my friend' }))).status, 429);
  process.env.DAILY_TALKS = 'lots';
  const r = await post(JSON.stringify({ text: 'hello there my friend' })); await r.text();
  assert.equal(r.status, 200);
  delete process.env.DAILY_TALKS;
});
test('other websites cannot spend credits', async () => {
  calls = [];
  for (const h of [{ 'sec-fetch-site': 'cross-site' }, { origin: 'https://evil.example' }, { origin: 'null' }]) assert.equal((await post('{"text":"hi"}', h)).status, 403);
  assert.equal(calls.length, 0);
});
test('broken requests are refused before Sarvam is called', async () => {
  calls = [];
  for (const b of ['', 'null', '[]', '5', '{"wav":5}', '{"wav":"aGVsbG8="}', '{"text":{"a":1}}', '{bad my knee', '{"text":"  "}']) assert.equal((await post(b)).status, 400, b);
  // The server refuses a huge body by its stated size, before reading it. Only the size is sent: really uploading it
  // can reset the connection while it is still going out, which failed this test now and then.
  const huge = await new Promise((ok, no) => {
    const r = request({ port: server.address().port, path: '/api/talk', method: 'POST', agent: false, headers: { 'content-length': 800_011 } }, (res) => { res.resume(); ok(res.statusCode); r.destroy(); });
    r.on('error', no).flushHeaders();
  });
  assert.equal(huge, 413);
  assert.equal((await fetch(base + '/api/talk')).status, 405);
  assert.equal((await fetch(base + '/', { method: 'DELETE' })).status, 405);
  assert.equal(calls.length, 0);
});
test('odd addresses never crash it or reach hidden files', async () => {
  const get = (path) => new Promise((ok) => request({ port: server.address().port, path }, (r) => { r.resume(); ok(r.statusCode); }).on('error', () => ok('refused')).end());
  for (const p of ['/%', '/%00', '//', '/..%5c.env', '/....//.env', '/.env', '/kuch-nahi/', '/%2e%2e%2f.env', '/api/line/constructor/name/0', '/api/line/bhima/toString/0', '/server/server.mjs', '/../.gitignore', 'http://x/../.env'])
    assert.ok([400, 404].includes(await get(p)), p);
  assert.equal((await fetch(base + '/api/health')).status, 200);
});
test('a new line is made once, however many ask for it', async () => {
  calls = [];
  const all = await Promise.all(Array.from({ length: 30 }, () => fetch(base + '/api/line/bhima/hurry/0')));
  assert.ok(all.every((r) => r.status === 200));
  assert.equal(calls.length, 1);
});
test('the key and the player\'s words stay out of answers, logs and the disk', async () => {
  const logs = [], old = console.error;
  console.error = (...a) => logs.push(a.join(' '));
  let seen = '';
  try {
    for (const b of ['speech-to-text', 'systemone', 'chat', 'text-to-speech']) { broken = b; seen += JSON.stringify(await talk({ wav })) + JSON.stringify(await talk({ text: 'my secret diary is lost today' })).replaceAll('my secret diary', ''); }
    await (await post('{"text": my secret diary')).text();
  } finally { broken = ''; console.error = old; }
  const disk = readdirSync(process.env.CACHE_DIR).map((f) => readFileSync(join(process.env.CACHE_DIR, f), 'latin1')).join('');
  const all = seen + logs.join('\n') + disk;
  assert.ok(logs.length > 0);
  assert.ok(!all.includes('test-key') && !logs.join('').includes('secret') && !disk.includes('secret'));
});
test('a failed voice names the character, the language and the reason', async () => {
  const logs = [], old = console.error;
  console.error = (...x) => logs.push(x.join(' '));
  broken = 'text-to-speech';
  try { assert.equal((await fetch(base + '/api/line/manju/climb/0')).status, 500); } finally { broken = ''; console.error = old; }
  assert.deepEqual(logs, ['Voice failed: Manju, hi-IN, speaker gokul. Sarvam /text-to-speech answered 500 internal']);
});
test('Kuch Nahi gets every line in five moods and ten languages, each made once', async () => {
  const { CITY, MOODS, script } = await import('../public/kuch-nahi/lines.js');
  assert.equal(new Set(CITY.map((c) => c.code)).size, 10);
  for (const c of CITY) {
    const all = Object.keys(MOODS).map((m) => script(c.code, m));
    assert.equal(new Set(all.map((l) => l.text + l.pace)).size, 5);
    for (const l of all) assert.ok(l.pace >= 0.6 && l.pace <= 1.6);
  }
  calls = [];
  for (let i = 0; i < 2; i++) for (const m of Object.keys(MOODS)) assert.equal((await fetch(`${base}/api/mood/od-IN/${m}/f`)).status, 200);
  assert.equal(calls.length, 5);
  for (const p of ['en-IN/sad/m', 'od-IN/constructor/m', 'od-IN/sad/x']) assert.equal((await fetch(`${base}/api/mood/${p}`)).status, 404, p);
  assert.equal((await fetch(`${base}/api/mood/od-IN/sad/m`, { headers: { 'Sec-Fetch-Site': 'cross-site' } })).status, 403);
});
test('one player cannot use up all the new lines', async () => {
  process.env.PLAYER_LINES = '1';
  calls = [];
  const old = console.error; console.error = () => {};
  try { assert.equal((await fetch(base + '/api/mood/bn-IN/sad/m')).status, 429); assert.equal((await fetch(base + '/api/mood/od-IN/sad/f')).status, 200); } finally { delete process.env.PLAYER_LINES; console.error = old; }
  assert.equal(calls.length, 0);
});
test('the last line of every kind can be asked for, English bargaining included', async () => {
  const { CAST } = await import('../public/lines.js');
  for (const who of ['bhima', 'manju', 'selvi']) for (const kind in CAST[who]) if (Array.isArray(CAST[who][kind]) && CAST[who][kind].at(-1)?.say) {
    const url = `${base}/api/line/${who}/${kind}/${CAST[who][kind].length - 1}`;
    assert.notEqual((await fetch(url)).status, 404, url);
  }
});
test('the page may only talk to its own server', async () => {
  const r = await fetch(base + '/');
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
});

test('the longer words are translated once, and an unusable one stays in English', async () => {
  const get = (lang) => fetch(`${base}/api/words/${lang}`, { headers: { 'x-forwarded-for': '10.9.0.1' } });
  calls = [];
  const all = await (await get('kn')).json();
  assert.match(all['Lift your hips'], /^ಪದ/);
  assert.ok(!('Go lower' in all));
  const sent = calls.filter((c) => c.url === '/translate').map((c) => JSON.parse(Buffer.from(c.body, 'latin1').toString()));
  assert.ok(sent.length > 1 && sent.length < 10 && sent.every((b) => b.input.length <= 1000 && b.model === 'mayura:v1' && b.target_language_code === 'kn-IN'));
  calls = [];
  assert.deepEqual(await (await get('kn')).json(), all);
  assert.equal(calls.length, 0);
  assert.equal((await get('en')).status, 404);
  assert.equal((await get('xx')).status, 404);
  // Kannada sent back for Tamil is not shown
  assert.deepEqual(await (await get('ta')).json(), {});
});
test('Hindi that comes back in Urdu letters is asked for again in the language picked', async () => {
  const before = said;
  urdu = 'نہیں نہیں۔'; said = 'नहीं, नहीं!';
  const r = await talk({ wav, lang: 'hi', how: { haggling: true } });
  assert.equal(r[0].text, said);
  assert.deepEqual(r.map((x) => x.step), ['heard', 'end']);
  assert.match(calls[1].body, /hi-IN/);
  urdu = 'سر میں درد'; said = 'सर में दर्द';
  assert.equal((await talk({ wav, lang: 'en' }))[1].verdict, 'pain');
  urdu = ''; said = 'phone number দাও';
  await talk({ wav, lang: 'bn' });
  assert.equal(calls.filter((c) => c.url === '/speech-to-text').length, 1);
  said = before;
});
test('an answer in English has no second caption', async () => {
  answers = 'A cow? In your room?';
  const r = await talk({ text: 'cow in my room', lang: 'en' });
  answers = null;
  assert.deepEqual(r.find((x) => x.step === 'line').line, { say: 'A cow? In your room?', rom: 'A cow? In your room?', en: '' });
});
const progress = (body, headers) => fetch(base + '/api/progress', { method: 'POST', body: JSON.stringify(body), headers: { 'x-forwarded-for': `10.1.0.${++person}`, ...headers } });
test('the progress line is written from the numbers alone and spoken by Bhima', async () => {
  calls = []; answers = 'లగాతార్ 5 రోజులు!';
  const r = await (await progress({ lang: 'te', numbers: { streak: 5, days: 9, reps: 'Asha', name: 'Asha' }, name: 'Asha' })).json();
  answers = null;
  assert.equal(r.line.say, 'లగాతార్ 5 రోజులు!'); assert.equal(r.line.lang, 'te-IN'); assert.ok(r.mp3);
  assert.deepEqual(calls.map((c) => c.url), ['/v2/chat/completions', '/text-to-speech']);
  assert.match(calls[0].body, /"gemma4"/);
  assert.ok(!calls.some((c) => c.body.includes('Asha')));
});
test('a progress line with a made-up number is not used, and other sites cannot ask', async () => {
  answers = 'लगातार 7 दिन!';
  assert.equal((await progress({ lang: 'hi', numbers: { streak: 5 } })).status, 500);
  answers = null;
  assert.equal((await progress({ numbers: { streak: 5 } }, { 'sec-fetch-site': 'cross-site' })).status, 403);
  assert.equal((await progress({})).status, 400);
  assert.equal((await fetch(base + '/api/progress')).status, 405);
});
test('if Token Factory fails or gets a number wrong, Sarvam 105B writes the line', async () => {
  for (const how of ['down', 'wrong']) {
    calls = []; answers = 'शाबाश! 5 दिन!';
    if (how === 'down') broken = '/v2/chat'; else gemma = 'शाबाश! 8 दिन!';
    const r = await (await progress({ lang: 'hi', numbers: { streak: 5 } })).json();
    broken = gemma = ''; answers = null;
    assert.equal(r.line.say, 'शाबाश! 5 दिन!', how);
    assert.deepEqual(calls.map((c) => c.url), ['/v2/chat/completions', '/v1/chat/completions', '/text-to-speech']);
  }
});
test('if the voice fails, the progress line still comes', async () => {
  broken = 'text-to-speech'; answers = 'शाबाश!';
  const r = await (await progress({ lang: 'hi', numbers: { streak: 5 } })).json();
  broken = ''; answers = null;
  assert.equal(r.line.say, 'शाबाश!'); assert.equal(r.mp3, undefined);
});
test('a call without words is cut into sentences, so Saaras can write them down', async () => {
  const { Turn, wav } = await import('../server/call.mjs'), block = (v) => { const b = Buffer.alloc(3200); for (let i = 0; i < b.length; i += 2) b.writeInt16LE(i % 4 ? v : -v, i); return b; };
  const t = new Turn(), got = [];
  const say = (v, n) => { for (let i = 0; i < n; i++) { const p = t.push(block(v), 1000 + i); if (p) got.push(p); } };
  say(500, 20); say(9000, 12); say(500, 4); say(9000, 6); say(500, 12); say(9000, 2); say(500, 15);
  assert.equal(got.length, 1, 'a short pause does not cut a sentence, and a click is no sentence');
  assert.ok(got[0].sound.length > 22 * 3200 && got[0].sound.length < 38 * 3200);
  say(9000, 8);
  assert.ok(t.take(), 'hanging up ends a sentence too');
  assert.equal(t.take(), null);
  assert.equal(wav(Buffer.alloc(4)).toString('latin1', 0, 4), 'RIFF');
});
