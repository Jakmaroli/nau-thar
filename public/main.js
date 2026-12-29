// The game: what you do on camera, what the pyramid does about it, and which page is showing.
import * as W from './street.js';
import { MOVES } from './moves.js';
import { TOP, answer, hearOffer, terms } from './bargain.js';
import { Calls } from './form.js';
import { ANSWERERS, CAST, EXCUSES, REST, isPain, judgeExcuse } from './lines.js';
import { CODES, TONGUES } from './tongues.js';
import * as Words from './words.js';
import { t } from './words.js';
import { measure, Hands, Squat, Raise, Jack, Reach } from './judge.js';
import { measureFloor, Lunge, Pushup, Plank, Burpee } from './judge-floor.js';
import * as Plan from './plan.js';
import * as S from './sound.js';
import * as Talk from './talk.js';
import * as Store from './store.js';
import { openMic } from './mic.js';
import { openEye } from './eye.js';
import { dial } from './phone.js';
import { drawBorder } from './border.js';
import { frame, niche } from './niche.js';
import { openReel } from './reel.js';
import { ROUND, sample } from './watch.js';
import { greeting } from './remember.js';
import { callsFriend } from './friend.js';
import { asksLeft } from './left.js';
import { pack, unpack } from './streak.js';
import { facts, plain, written } from './progress.js';
import { ART, toFile, victoryPicture } from './picture.js';

const $ = (id) => document.getElementById(id);
const pick = (n) => (Math.random() * n) | 0;
const st = W.s;
const JUDGES = { squat: Squat, raise: Raise, jack: Jack, reach: Reach, lunge: Lunge, pushup: Pushup, plank: Plank, burpee: Burpee };
const PLANS = {
  camera: [['squat', 5], ['lunge', 6], ['raise', 6], ['pushup', 4], ['reach', 1]],
  seated: [['raise', 6], ['raise', 6], ['raise', 7], ['raise', 8], ['reach', 1]],
};
const TIER = ['एक', 'दो', 'तीन', 'चार', 'पाँच'];

const tried = new Set();
let after = null;
let first = false, far = false, up = 0, ended = 0, off = 0, grace = 0;
let mode = 'title', drawn = '', won = false, eye = null, mic = null, judge = null, seen = false, lost = 0;
let plan = PLANS.camera, stage = 0, left = 0, steady = 1, rest = 0, asking = false, wobble = 0, faults = 0;
let haggle = null, deal = null, whole = plan; // whole: the round before any deal made it shorter
let round = 0, tries = 0, answered = '', hurt = false;
let phone = null, phoned = null, talkedAt = 0, dialled = 0; // phoned: the round agreed on in a call with Bhima
let suspect = null, coachT = 0, sayT = 0, sayRow = 0, nag = 3, ready = 0, used = { cats: new Set(), today: [] };
const move = () => plan[stage][0];
const opening = () => mode === 'title' || mode === 'help';
const playing = () => mode === 'play' || mode === 'coach' || mode === 'excuse';

/* ---------- pages ---------- */
// A phone must not go dark while you exercise in front of it. The browser drops this when the page is hidden, so ask again on return.
let awake = null, asked = false;
async function stayAwake() {
  const want = mode !== 'title' && !document.hidden;
  if (!want) { awake?.release().catch(() => {}); awake = null; return; }
  if (awake && !awake.released || asked || !navigator.wakeLock) return;
  asked = true;
  // a browser may say no, for example to save battery
  try { awake = await navigator.wakeLock.request('screen'); } catch {}
  asked = false;
  if (mode === 'title') stayAwake();
}
document.addEventListener('visibilitychange', stayAwake);

function show(m) {
  mode = m;
  if (m !== 'coach') st.hold = false;
  stayAwake();
  document.querySelectorAll('[data-mode]').forEach((e) => (e.hidden = e.dataset.mode !== m));
  document.body.dataset.page = m;
  // On camera you stand two or three metres away, so everything you need is drawn to be read from there.
  const was = far;
  far = !!eye && !opening() && m !== 'excuse' && m !== 'card' && m !== 'keep' && m !== 'bring' && m !== 'mine' && m !== 'call';
  document.body.classList.toggle('far', far);
  $('page').scrollTop = 0;
  S.beat.play = m === 'play' || m === 'coach' || m === 'excuse' || m === 'watch';
  if (st.hold) S.beat.play = false;
  st.strip = opening();
  // the first page and How to play are wider than the others
  const wasFirst = first;
  first = document.body.classList.toggle('first', opening());
  far === was && first === wasFirst ? layout() : paint();
}
// Some languages have longer words, so a heading that is too wide for its place gets smaller letters.
function fit(e) {
  e.style.fontSize = '';
  for (let i = 0, size = parseFloat(getComputedStyle(e).fontSize); i < 14 && e.clientWidth && e.scrollWidth > e.clientWidth + 1; i++) e.style.fontSize = (size *= 0.92) + 'px';
}
const narrow = () => innerWidth <= innerHeight * (innerWidth <= 860 ? 1.2 : 1);
function layout() {
  if (Words.now !== 'en') document.querySelectorAll(`[data-mode=${mode}] :is(h2,#talk,.two span,.top button)`).forEach(fit);
  const box = (e) => e.getBoundingClientRect();
  W.view.rect = box($('art'));
  st.headroom = far && mode === 'end' ? 0 : far ? W.view.rect.height < 260 ? 0 : Math.min(110, W.view.rect.height * 0.13) : narrow() && (playing() || mode === 'watch') ? Math.min(76, W.view.rect.height * 0.16) : 0;
  const slot = document.querySelector(`[data-mode=${mode}] .slot`);
  const guide = !!slot && slot.offsetHeight > 90 && (mode === 'end' || mode === 'pause') || !!slot && mode === 'watch' && !film;
  const watched = !!slot && mode === 'watch' && film, video = watched || !!slot && !!eye && (mode === 'setup' || mode === 'play' || mode === 'swap') && slot.offsetHeight > 60;
  $('film').hidden = !watched;
  $('you').hidden = !video;
  // On camera a small figure keeps showing the right form beside your own picture.
  const beside = video && mode === 'play';
  W.coach.on = mode === 'coach' || guide || beside;
  if (guide || beside) { W.coach.kind = null; W.coach.move = mode === 'play' || mode === 'watch' ? move() : mode === 'end' && won ? 'reach' : 'sit'; }
  const frames = [];
  // someone lying down needs a wide window, so those two go one above the other
  const teaching = mode === 'coach' && !W.coach.kind, stacked = mode === 'coach' && !teaching && MOVES[W.coach.move]?.wide;
  $('page').classList.toggle('stacked', !!stacked);
  $('page').classList.toggle('teach', teaching);
  if (teaching) { const r = box($('win')), w = Math.min(r.width, r.height * (MOVES[move()].wide ? 2 : 1.05)); frames.push([r.left + (r.width - w) / 2, r.top, w, r.height, '#1f4a63']); }
  else if (stacked) { const r = box($('win')), h = (r.height - 10) / 2; frames.push([r.left, r.top, r.width, h, '#d9ab6a', 'You'], [r.left, r.top + h + 10, r.width, h, '#1f4a63', 'Do this']); }
  else if (mode === 'coach') { const r = box($('win')), w = (r.width - 12) / 2; frames.push([r.left, r.top, w, r.height, '#d9ab6a'], [r.left + w + 12, r.top, w, r.height, '#1f4a63']); }
  else if (guide || video) { const r = box(slot), a = video && (watched ? 4 / 3 : eye.aspect || 4 / 3), w = video ? Math.min(r.width, (r.height - 14) * a + 14) : Math.min(r.width, r.height * (mode === 'watch' && MOVES[move()].wide ? 2 : 0.92)), h = video ? (w - 14) / a + 14 : r.height; frames.push([r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h, '#1f4a63']); }
  if (beside) { const r = box($('guide')), h = Math.min(r.height, r.width * (MOVES[move()].wide ? 0.95 : 2)); frames.push([r.left, r.top + (r.height - h) / 2, r.width, h, '#1f4a63']); }
  const key = JSON.stringify([frames, video]);
  if (key !== drawn) {
    drawn = key;
    $('niche').innerHTML = frames.map(([x, y, w, h, c, word], i) => `<g transform="translate(${x} ${y})">${video && !i ? frame(w, h) : niche(w, h, c)}${word ? `<text x="${w / 2}" y="${h * 0.32}" text-anchor="middle" font-size="${Math.min(h * 0.19, w * 0.13)}" fill="${c === '#d9ab6a' ? '#3b1710' : '#fdf3da'}">${word}</text>` : ''}</g>`).join('');
    W.coach.rects = frames.slice(video ? 1 : 0).map(([x, y, w, h]) => ({ left: x + 10, top: y + 10, right: x + w - 10, bottom: y + h - 9, width: w - 20, height: h - 19 }));
    if (video) {
      const [x, y, w, h] = frames[0], cv = $('you').firstElementChild;
      Object.assign($('you').style, { left: x + 7 + 'px', top: y + 7 + 'px', width: w - 14 + 'px', height: h - 14 + 'px' });
      const high = Math.round((960 * (h - 14)) / (w - 14));
      if (Math.abs(cv.height - high) > 4) { cv.width = 960; cv.height = high; }
    }
  }
}
// If the first page doesn't fit a short screen, it gives up its least important space, one step at a time, so Start and the safety line stay in view.
function squeeze() {
  const p = $('page');
  p.classList.remove('tight', 'tighter', 'tightest');
  if (mode === 'title') for (const step of ['tight', 'tighter', 'tightest']) { if (p.scrollHeight <= p.clientHeight + 1) break; p.classList.add(step); }
}
function paint() {
  squeeze(); layout(); windows(); signCall();
  if (W.view.rect.height) $('art').style.setProperty('--still', `${(W.STILL / W.tall(W.view.rect, true)) * 100}%`); // the still lies exactly under the living painting
  drawBorder($('border'), W.view.rect, $('page').getBoundingClientRect());
}
const petals = (r, n, c, w) => Array.from({ length: n }, (_, i) => `<ellipse cy="${-r}" rx="${w}" ry="${w * 1.25}" transform="rotate(${(i * 360) / n + (i % 3) * 5})" fill="${c}"/>`).join('');
const MARIGOLD = petals(8.6, 12, '#c9441a', 3.1) + petals(6.2, 10, '#e8762a', 2.9) + petals(3.4, 7, '#f3a63a', 2.4) + '<circle r="2.6" fill="#f8d06a"/>';
const BUD = '<path d="M0-7C5-3 5 4 0 7-5 4-5-3 0-7Z" fill="#4e8a63" stroke="#1f5a45" stroke-width="1.2"/><path d="M0-7C2-4 2-1 0 1-2-1-2-4 0-7Z" fill="#e8762a"/>';
function hud() {
  $('tier').textContent = t('Row {n} of 5', { n: Math.min(5, st.rows) });
  $('move').textContent = t(far ? MOVES[move()].far : MOVES[move()].name);
  $('how').textContent = t(MOVES[move()].how);
  $('count').children[0].textContent = Plan.togo(plan, stage, left);
  $('count').children[1].textContent = Words.now !== 'en' ? '' : move() === 'reach' ? 'big reach left' : move() === 'plank' ? 'more seconds for the next row' : 'more for the next row';
  // a deal takes the place of the day until you have kept it
  if (deal) $('day').textContent = t('Deal: {n}', { n: deal.n });
  else if (turn) $('day').innerHTML = `<span class="turn">${t("Friend's turn")}</span>`;
  else $('day').innerHTML = `${POT(false, true)}${t('Day {n}', { n: Store.dayNumber() })}`;
  $('talk').textContent = asking ? (Words.now === 'en' ? 'They are thinking' : t('Thinking')) : mic && Words.now === 'en' ? 'Just say your excuse' : t('Give an excuse');
  layout();
}
// From far away one word and one number have to say it all.
function sign() {
  const word = t(asking ? 'Thinking' : rest > 0 ? 'Rest' : lost > 1.5 ? 'Step back' : off > 3 ? 'Get down' : MOVES[move()].far), n = rest > 0 ? Math.ceil(rest) : Plan.togo(plan, stage, left);
  if ($('move').textContent !== word) { $('move').textContent = word; if (Words.now !== 'en') fit($('move')); }
  if ($('count').children[0].textContent !== String(n)) $('count').children[0].textContent = n;
  $('count').classList.toggle('rest', rest > 0);
  $('count').classList.toggle('two-digit', n > 9);
}
let lit = -1;
function garland() {
  const n = Math.ceil(steady * 11);
  if (n === lit) return;
  lit = n;
  const at = (i) => [14 + i * 27.2, 13 + 60 * (i / 10) * (1 - i / 10)];
  $('garland').innerHTML = `<svg viewBox="0 0 300 46"><path d="M2 8Q150 48 298 8" fill="none" stroke="#1f5a45" stroke-width="2"/>${Array.from({ length: 11 }, (_, i) => `<g transform="translate(${at(i).join(' ')})">${i < n ? MARIGOLD : BUD}</g>`).join('')}</svg>`;
  $('garland').setAttribute('aria-valuenow', Math.round(steady * 100));
}
// The last seven days as hanging pots. A day you finished is a broken one.
const POT = (broken, today) => {
  const c = today ? '#b8482c' : '#d98f58', line = 'stroke="#3b1710" stroke-width="1.8" stroke-linejoin="round"';
  const rope = '<path d="M20 0L13 13M20 0L27 13" stroke="#7a4a30" stroke-width="1.6"/>';
  return `<svg viewBox="0 0 40 50">${rope}${broken
    ? `<path d="M6 27C2 40 11 48 20 48S38 40 34 27L29 32 25 26 20 33 15 26 11 32Z" fill="${c}" ${line}/><path d="M11 33c0 7 2 10 4 9s0-6 3-6 1 10 4 9 1-10 6-11l-3-2-5 5-5-7-3 5Z" fill="#fdf3da"/><path d="M9 20l-5-5M31 20l5-5M20 22v-5" stroke="#fdf3da" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M14 18C2 22 3 38 9 43 15 49 25 49 31 43 37 38 38 22 26 18Z" fill="${c}" ${line}/><path d="M28 24C33 30 32 38 27 42" fill="none" stroke="#3b1710" stroke-opacity=".25" stroke-width="4"/><path d="M12 12H28C28 15 26 16 26 18H14C14 16 12 15 12 12Z" fill="${c}" ${line}/><path d="M6 32q14 8 28 0" fill="none" stroke="#fdf3da" stroke-width="2.4" stroke-dasharray=".1 4.4" stroke-linecap="round"/>`}</svg>`;
};
function pots(el) {
  const n = Store.streak(), now = new Date();
  const weekday = new Intl.DateTimeFormat(Words.now === 'en' ? 'en-IN' : TONGUES[Words.now].code.replace('od', 'or'), { weekday: 'short' });
  el.classList.toggle('has', Store.played());
  el.innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i, 12);
    return `<span>${POT(Store.done(d), i === 6)}${i === 6 ? t('Today') : weekday.format(d)}</span>`;
  }).join('') + `<p>${Words.now !== 'en' ? `${t('Day {n}', { n: Store.dayNumber() })}. ${Store.done() ? '' : t("Break today's pot to keep going.")}` : n ? `${n} ${n === 1 ? 'day' : 'days'} in a row.${Store.done() ? '' : " Break today's pot to keep going."}` : "Break today's pot to start a streak."}</p>${el.id === 'pots' && Store.played() ? `<button id="mine1" class="plain">${t('Your progress')}</button>` : ''}`;
}

/* ---------- voices ---------- */
function say(row, name, big, small, secs = 3.4) {
  sayRow = row; sayT = secs;
  const [a, b, c] = $('say').children;
  a.textContent = name; b.textContent = big; c.textContent = small;
  $('say').hidden = false;
}
// Everyone gets a turn, so you hear every voice and not only Bhima's.
const EVERYONE = Object.keys(CAST);
let spoke = 'bhima', later = null, laterT = 0, cheering = false, counted = 0;
const following = (list) => { const i = EVERYONE.indexOf(spoke); return (spoke = [...EVERYONE.slice(i + 1), ...EVERYONE.slice(0, i + 1)].find((w) => list.includes(w))); };
// The language everyone uses.
let lang = CODES.includes(Store.choice().lang) ? Store.choice().lang : 'hi', cheered = false;
const nth = () => CODES.indexOf(lang);
// One of someone's shouts in that language. Every kind has the same number of lines in each language.
const any = (w, kind) => { const each = CAST[w][kind].length / CODES.length; return nth() * each + pick(each); };
// Every number is Bhima's, in your language. After every second one somebody who is standing cheers, with their name and the
// meaning on the page, so nobody takes them for the coach. If you move too fast for that, only the numbers are left.
const cheer = () => { shout('good'); cheering = true; };
const noCheer = () => { if (later === cheer) later = null; };
function count(n) {
  const now = performance.now() / 1000, slow = now - counted > 2.2;
  counted = now;
  S.speak('bhima', 'count', nth() * 20 + n - 1);
  if (later) return;
  cheered = !cheered && slow && n > 1;
  if (cheered) { afterwards(cheer); laterT = 0.8; }
}
// A correction from the coach.
function advise(kind, rom, en, secs) {
  const l = CAST.bhima[kind][nth()];
  cheering = false;
  say(0, 'Bhima', lang === 'hi' ? rom : l.rom, lang === 'hi' ? en : l.en, secs);
  S.speak('bhima', kind, nth());
}
// Whoever is standing can shout.
function shout(kind, w = following(EVERYONE.filter((x) => st.rows > CAST[x].row))) {
  spoke = w; cheering = false;
  const c = CAST[w], n = any(w, kind);
  say(c.row, c.name, c[kind][n].rom, c[kind][n].en);
  S.speak(w, kind, n);
}
// Waits until the one speaking now has finished.
function afterwards(f) { later = f; laterT = 1.8; }

/* ---------- a round ---------- */
// Floor moves are judged from the side, so say so once before the first one.
function turnSide(last) {
  off = 0;
  if (!MOVES[move()].floor) return;
  grace = 9;
  if (last && MOVES[last].floor) return;
  const tell = () => advise('side', 'Side se dikhao!', 'Turn side on to the camera!', 5);
  if (last) afterwards(tell); else tell();
}
// Before each new exercise the right form fills the page for a moment. You can start moving at once, it still counts.
function teach(last) {
  if (move() === last) return;
  $('ct').textContent = t(MOVES[move()].far);
  $('cp').textContent = t(MOVES[move()].how);
  W.coach.move = move(); W.coach.kind = null;
  coachT = 6;
  show('coach');
}
// Mistakes are counted for one exercise at a time, and everyone stops to watch once at most in each.
let slips = {}, watched = false, misses = 0, needed = 0, calls = new Calls();
function fresh() { slips = {}; watched = false; st.hold = false; calls = new Calls(); if (move() === 'squat') S.ready('bhima', ['more', 'yes'], nth()); }
// The same mistake twice: everyone freezes and watches until you have done one good one.
function practise() {
  watched = true; misses = 0;
  needed = move() === 'plank' ? 3 : 1; // a plank is counted in seconds, and one second is too short to show anything
  haggle = null; later = null;
  st.hold = true; st.bend = st.lift = 0;
  $('ct').textContent = t('Show them one good one'); // under it stays what to do better
  coachT = 30;
  show('coach');
  tellDeal('bhima', 'watch');
}
// Not there yet, but nobody should be stuck here.
function letGo() { faults = 0; coachT = 0; steady = Math.max(steady, 0.7); show('play'); grace = 3; tellDeal('bhima', 'enough'); }
function begin(p) {
  round++;
  greetings = []; turn = mine = theirs = 0;
  plan = whole = p; stage = 0; left = plan[0][1]; steady = 1; rest = 0; asking = false; wobble = 0; faults = 0; coachT = 0; nag = 3; later = null; cheered = false; haggle = deal = null;
  fresh();
  const m = Store.memory();
  used = { cats: new Set(), today: [], earlier: m.earlier, before: m.before };
  st.bend = st.lift = 0; st.close = true;
  W.setRows(1);
  judge = new JUDGES[move()]();
  $('say').hidden = true; sayT = 0;
  garland();
  show('play');
  hud();
  grace = 0;
  turnSide();
  teach();
}
function rep(fault) {
  if (!playing()) return;
  noCheer();
  // The light tracker shakes more, so on a slow device a mistake has to show twice in a row before the coach steps in.
  if (fault && eye?.slow && fault !== suspect) { suspect = fault; fault = null; }
  else suspect = null;
  if (fault && (++faults < 3 || st.hold)) {
    steady = Math.max(0.3, steady - 0.15);
    S.fx.bad();
    const f = MOVES[move()].faults[fault];
    $('ct').textContent = t(f[0]);
    $('cp').textContent = t(f[1]);
    W.coach.move = move(); W.coach.kind = fault;
    slips[fault] = (slips[fault] || 0) + 1;
    if (st.hold) {
      if (++misses > 1) return letGo();
      return advise(fault, f[2], f[3]);
    }
    if (slips[fault] > 1 && !watched) return practise();
    coachT = 9;
    show('coach');
    advise(fault, f[2], f[3]);
    return;
  }
  if (st.hold && --needed > 0) return;
  const shown = st.hold, fixed = faults > 0;
  faults = 0;
  if (mode === 'coach') show('play');
  coachT = 0;
  // only your own reps go into your diary
  if (move() !== 'reach') { if (turn) theirs++; else { mine++; Store.log(move()); } }
  const last = move();
  steady = Math.min(1, steady + 0.3);
  st.joy = 0.8;
  S.fx.good();
  if (--left <= 0) {
    if (stage === 4) return end(true);
    W.climb();
    left = plan[++stage][1];
    const kept = move() !== last && deal;
    if (move() !== last) { judge = new JUDGES[move()](); haggle = deal = null; fresh(); }
    // the one you made a deal with says you kept it, otherwise the one who has just climbed up says so
    if (kept) { steady = 1; Store.last({ deal: 'kept' }); tellDeal(kept.who, 'kept'); } else shout('climb', EVERYONE.find((w) => CAST[w].row === st.rows - 1));
    turnSide(last);
  }
  else if (shown && !asking && !haggle) tellDeal('bhima', 'proper');
  // a number may cut a cheer short, but nothing else
  else if (!asking && !haggle && (cheering || !S.speaking())) { cheering = false; if (fixed) shout('good'); else count(Plan.togo(plan, stage, left)); }
  hud();
  teach(last);
}
// "16 push-ups and 12 squats", or the same in the player's language.
const sums = (all) => (Words.now === 'en' ? Plan.list(all.map(([m, n]) => Plan.say(m, n))) : all.map(([m, n]) => `${n}${m === 'plank' ? ' s' : ''} ${t(MOVES[m].name)}`).join(', '));
function end(result) {
  won = result; if (deal && !won) Store.last({ deal: 'broken' });
  plan = whole; haggle = deal = null; up = 0; ended = performance.now() / 1000;
  sayT = 0; $('say').hidden = true; S.hush();
  st.bend = st.lift = 0;
  if (won) { W.smash(); st.joy = 6; steady = 1; S.fx.smash(); Store.finishDay(); } else { W.fall(); S.fx.fall(); }
  $('et').textContent = !won ? t('Down they come!') : !player() ? t('You broke the pot!') : Words.now === 'en' ? `${player()} broke the pot!` : `${player()}, ${t('You broke the pot!')}`;
  const met = won && daring && JSON.stringify(plan) === JSON.stringify(dare());
  if (met) Store.last({ dared: Store.dayKey() });
  $('ep').textContent = met ? t("Today's challenge done!") : t(won ? 'Curd on everyone. Come back tomorrow, the pot will be hanging again.' : 'Nobody is hurt, and everybody blames you.');
  const did = Store.didToday(), sum = sums(Object.entries(did));
  $('did').textContent = theirs ? `${player() || t('You')}: ${mine}. ${t('Friend')}: ${theirs}.` : sum ? t('Today: {list}.', { list: sum }) : '';
  // The next round brings other exercises, so finishing one never starts the same one over.
  after = won && !$('seated').checked ? Plan.next(plan, tried, Plan.eachAt(level)) : plan;
  const english = Words.now === 'en', moves = [...new Set(after.map(([m]) => m))].filter((m) => m !== 'reach').map((m) => MOVES[m].name);
  const names = english ? Plan.list(moves.map((m) => m.toLowerCase())) : moves.map((m) => t(m)).join(', ');
  $('up').textContent = after === plan ? t('Lift both hands to play again.') : english ? `Lift both hands for ${names}.` : t('Lift both hands to start.');
  vow();
  shot = file = null; cooled = hailed = false;
  $('picture').hidden = $('rest').hidden = !won;
  $('keep').hidden = !Store.streak(); $('mine').hidden = !Store.played();
  $('again').textContent = !won ? t('Build it again') : after === plan ? t('Play again') : english ? `Next: ${names}` : `${t('Start')}: ${names}`;
  pots($('pots2'));
  show('end');
}

/* ---------- they remember you ---------- */
// Once in a visit, while you stand back from the camera. Your name is only shown, never spoken, because it stays on this device.
let greeted = false, greetings = [];
function greet() {
  if (greeted) return;
  greeted = true;
  greetings = greeting({ last: Store.last(), ...Store.before() });
  const { promise } = Store.last(), kept = promise > Store.dayKey() ? promise : null;
  Store.last({ cat: null, deal: null, sore: false, promise: kept }); // each of these is brought up once
  laterT = 0.6;
}
function greetNext(d) {
  if (!greetings.length || S.speaking() || (laterT -= d) > 0) return;
  const { who, kind, n } = greetings.shift();
  tellDeal(who, kind, n, player());
  laterT = 4.2;
}
const promised = () => Store.last().promise === Store.tomorrow();
const vow = () => { $('promise').textContent = t(promised() ? 'Promised! They will be waiting.' : 'I promise to come tomorrow'); $('promise').disabled = promised(); };
$('promise').onclick = () => { Store.last({ promise: Store.tomorrow() }); S.fx.good(); vow(); };

/* ---------- two friends ---------- */
// The tracker follows one person, so friends swap places: one steps out, the other steps in and lifts both hands. Everyone holds still meanwhile.
let turn = 0, mine = 0, theirs = 0, swapAt = 0, gone = false;
function swap() {
  if (!playing() || !eye && location.hash !== '#test') return;
  haggle = null; rest = 0; coachT = 0; later = null; steady = 1; up = 0;
  st.bend = st.lift = 0;
  swapAt = performance.now() / 1000; gone = false;
  hands.over = [false, false];
  swapSay();
  show('swap');
  tellDeal('bhima', 'call');
}
const swapSay = () => { $('sp').textContent = t(gone ? 'Now lift both hands, and carry on for them.' : 'One of you steps out of the picture, and the other steps in.'); };
// raised: someone is holding both hands up. body: there is someone in the picture.
function swapping(body, raised, now) {
  if (!body && !gone) { gone = true; swapSay(); }
  // if they were so quick that the picture was never empty, a few seconds are enough
  if (!gone && now - swapAt > 6) { gone = true; swapSay(); }
  up = gone && raised ? up || now : 0;
  if (up && now - up > 0.6) swapped();
}
function swapped() {
  turn = 1 - turn; faults = 0; suspect = null; fresh();
  judge = new JUDGES[move()](); // the new one may be taller
  carryOn();
  tellDeal(st.rows > 1 ? 'manju' : 'bhima', 'arrived');
}
$('alone').onclick = () => { S.hush(); carryOn(); };

/* ---------- after the pot breaks ---------- */
// The picture is taken while the curd and petals are still in the air. Then Bhima offers the train game as a cool-down.
let shot = null, file = null, cooled = false, hailed = false;
function afterWin() {
  const since = performance.now() / 1000 - ended;
  if (!shot && since > 0.9) shot = W.snapshot(ART.width, ART.height);
  // Selvi cheers from above before Bhima sits you down. No speech panel, so nothing hides the broken pot.
  if (!hailed && since > 1.6) { hailed = true; if (!cooled) S.speak('selvi', 'good', any('selvi', 'good')); }
  if (!cooled && since > 5 && !S.speaking()) { cooled = true; tellDeal('bhima', 'cool'); sayT = 8; }
}
async function showPicture() {
  const name = player(), sum = sums(Object.entries(Store.didToday()));
  if (!file) {
    const cv = await victoryPicture({ art: shot || W.snapshot(ART.width, ART.height), name, title: t('The pot is broken!'), did: theirs ? `${name || t('You')} ${mine}  ·  ${t('Friend')} ${theirs}` : sum, day: t('Day {n}', { n: Store.dayNumber() }) });
    file = await toFile(cv);
    URL.revokeObjectURL($('pic').src);
    $('pic').src = URL.createObjectURL(file);
    $('pic').alt = [name, t('The pot is broken!'), sum].filter(Boolean).join('. ');
  }
  if (mode !== 'end') return;
  cooled = true; S.hush(); sayT = 0; $('say').hidden = true;
  const can = !!navigator.canShare?.({ files: [file] });
  $('share').hidden = !can;
  $('save').classList.toggle('go', !can);
  $('press').hidden = !matchMedia('(pointer:coarse)').matches;
  show('card');
}
function savePicture() { const a = Object.assign(document.createElement('a'), { href: $('pic').src, download: 'nau-thar.png' }); a.click(); }
$('picture').onclick = () => showPicture().catch((e) => console.warn(e));
// The browser's own share list opens, and the player picks who gets it.
$('share').onclick = () => navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') savePicture(); });
$('save').onclick = savePicture;
const toEnd = () => { ended = performance.now() / 1000 - 10; up = 0; show('end'); };
$('done').onclick = toEnd;
$('rest').onclick = () => { leave(); openKuch(); };

/* ---------- your progress ---------- */
// Your numbers come from the diary on this device. Bhima says one sentence about them: a fresh one from Sarvam when there is a key.
let mineFrom = 'title', told = {};
function minePage() {
  S.wake();
  mineFrom = mode;
  if (mode === 'end') { cooled = true; sayT = 0; $('say').hidden = true; }
  S.hush();
  const f = facts(Store.diary());
  $('f1').textContent = f.streak; $('f2').textContent = f.days; $('f3').textContent = f.best;
  $('sums').innerHTML = KINDS.filter((m) => f.sums[m] > 0).map((m) => `<div role="listitem"><img src="figures/${m}.png" alt=""><b>${f.sums[m]}${m === 'plank' ? ' s' : ''}</b><span>${t(MOVES[m].name)}</span></div>`).join('');
  pots($('pots3'));
  $('keep2').hidden = !f.streak;
  $('mfrom').hidden = !Talk.live;
  show('mine');
  tellMine(f);
}
async function tellMine(f) {
  const key = JSON.stringify([plain(f), lang]);
  if (told.key !== key) {
    const mine = (told = { key, line: null });
    $('ml').textContent = Talk.live ? '…' : ''; $('mg').textContent = ''; $('hear2').disabled = true;
    const got = await Talk.progress(plain(f), lang);
    mine.line = got?.line || written(f, lang); mine.url = got?.url;
    if (told !== mine) return;
  }
  if (!told.line) return;
  $('ml').textContent = told.line.say; $('mg').textContent = told.line.en; $('hear2').disabled = false;
  if (mode === 'mine') sayMine();
}
function sayMine() {
  const { line, url } = told, local = () => S.browserVoice(line, line.lang, CAST.bhima.pitch);
  S.hush();
  if (url) S.play(url, local); else local();
}
$('hear2').onclick = sayMine;
$('mine').onclick = minePage;
$('mback').onclick = () => { S.hush(); mineFrom === 'end' ? toEnd() : home(); };

/* ---------- save my streak ---------- */
// The link holds the days themselves (streak.js). Nothing goes to the server, and nothing is added from a link until the player says so.
let keepFrom = 'title', brought = null;
function keepPage() {
  keepFrom = mode;
  if (mode === 'end') { cooled = true; S.hush(); sayT = 0; $('say').hidden = true; }
  $('link').value = `${location.origin}${location.pathname}#streak=${pack(Store.days(), lang)}`;
  $('send').hidden = !navigator.share;
  $('copy').classList.toggle('go', !navigator.share);
  $('copy').textContent = t('Copy');
  show('keep');
}
async function copyLink() {
  $('link').select();
  try { await navigator.clipboard.writeText($('link').value); } catch { if (!document.execCommand('copy')) return; }
  $('copy').textContent = t('Copied!');
}
$('keep').onclick = keepPage;
$('keep2').onclick = () => { S.hush(); keepPage(); };
$('pots').onclick = (e) => { if (e.target.id === 'mine1') minePage(); };
$('link').onclick = () => $('link').select();
$('copy').onclick = copyLink;
$('send').onclick = () => navigator.share({ url: $('link').value }).catch((e) => { if (e.name !== 'AbortError') copyLink(); });
$('kept').onclick = () => (keepFrom === 'mine' ? show('mine') : keepFrom === 'end' ? toEnd() : home());
// Someone opened such a link. The address is cleaned at once, so a reload doesn't ask again.
function fromLink() {
  const code = location.hash.match(/^#streak=(.*)$/)?.[1];
  if (code === undefined) return;
  history.replaceState(null, '', location.pathname);
  brought = { it: unpack(code, Store.dayKey()) };
  if (brought.it && !Store.choice().lang) { $('tongue').value = brought.it.lang; $('tongue').onchange({ target: $('tongue') }); }
  if (mode === 'title') bringPage();
}
function bringPage() {
  const { it } = brought, n = it ? Store.streak(Store.withDays(it.days)) : 0;
  $('bh').textContent = t(it ? 'Is this your streak?' : 'This link is not complete. Copy it again.');
  $('bt').textContent = !it ? '' : n ? t('Days in a row: {n}', { n }) : t('This streak has ended. Start a new one today!');
  $('bring').hidden = !n;
  $('nobring').textContent = t(n ? 'No thanks' : 'Back');
  show('bring');
}
$('bring').onclick = () => { Store.addDays(brought.it.days); brought = null; S.fx.good(); home(); };
$('nobring').onclick = () => { brought = null; home(); };
addEventListener('hashchange', fromLink);

/* ---------- bargaining ---------- */
// "Only five more!" "Eight! Not one less!" Then you say yes, no or another number, and the camera counts what you agreed.
const togo = () => Plan.togo(plan, stage, left), least = () => plan.slice(stage).findIndex(([m]) => m !== move());
const how = () => ({ haggling: !!haggle, timed: move() === 'plank' });
function tellDeal(who, kind, n = 0, name = '') {
  const i = n ? (nth() * CAST[who][kind].length) / CODES.length + n - 1 : nth(), l = CAST[who][kind][i];
  cheering = false;
  say(CAST[who].row, CAST[who].name, name ? `${name}! ${l.rom}` : l.rom, l.en, 5);
  S.speak(who, kind, i);
}
// atHand: the offer was typed or tapped, so the answer can be tapped as well.
function bargain(offer, atHand) {
  if (move() === 'reach') return;
  noCheer();
  if (deal) { tellDeal(deal.who, 'held'); return; }
  if (haggle) {
    if (offer.yes) return strike(haggle.counter);
    const a = offer.no ? { settle: haggle.settle } : answer(haggle, offer.n);
    return a.deal ? strike(a.deal) : strike(a.settle, 'settle');
  }
  const who = answerer(), a = terms(togo(), offer.n, least());
  if (a.deal) return strike(a.deal, 'deal', who);
  haggle = { ...a, who, wait: 8 };
  tellDeal(who, 'counter', a.counter);
  if (atHand) excusePage();
}
// "How many left?" costs nothing: the drum waits a moment and Bhima says what the camera still has to count.
function howMany() {
  noCheer();
  if (mode !== 'play') { coachT = 0; show('play'); }
  grace = Math.max(grace, 2);
  if (haggle) haggle.wait = 8;
  tellDeal('bhima', 'left', Math.min(TOP, Math.max(1, togo())));
  hud();
}
function strike(n, kind = 'deal', who = haggle.who) {
  const before = togo(), now = Plan.shorten(plan, stage, left, n);
  haggle = null;
  plan = now.plan; left = now.left;
  n = togo();
  if (n < before) deal = { n, who };
  steady = Math.min(1, steady + 0.2); grace = Math.max(grace, 3);
  S.fx.good();
  tellDeal(who, kind, n);
  if (mode === 'excuse') show('play');
  hud();
}
function excusePage() {
  const n = togo(), can = move() !== 'reach' && !deal && n > 1, low = haggle ? haggle.settle : Math.max(1, Math.floor(n / 2));
  $('el').textContent = haggle ? `${CAST[haggle.who].name}: ${CAST[haggle.who].counter[(nth() * CAST.bhima.counter.length) / CODES.length + haggle.counter - 1].rom}` : t('A good reason buys ten seconds. A bad one makes them wobble.');
  $('picks').hidden = !!haggle;
  $('offers').hidden = !haggle;
  $('five').hidden = !can;
  $('yes').hidden = !haggle || haggle.counter === low;
  if (haggle) $('yes').textContent = t('Okay, {n}!', { n: haggle.counter });
  $('less').textContent = $('five').lastChild.textContent = t('Only {n} more!', { n: low });
  $('less').dataset.n = low;
  show('excuse');
}

/* ---------- excuses ---------- */
// Bhima, Manju and Selvi take turns once they are standing.
function answerer() {
  const up = ANSWERERS.filter((w) => st.rows > CAST[w].row), others = up.filter((w) => w !== answered);
  return (answered = others.length ? others[pick(others.length)] : up[0]);
}
async function excuse({ text, wav }) {
  if (asking || !playing()) return;
  if (text && isPain(text)) { pause(); return; }
  if (text && callsFriend(text)) return swap();
  if (text && asksLeft(text)) return howMany();
  const typed = text && move() !== 'reach' && hearOffer(text, how());
  if (typed) { bargain(typed, true); return; }
  if (mode !== 'play') { coachT = 0; show('play'); }
  asking = true; cheering = false;
  noCheer();
  hud();
  // an answer that comes back after you have left this round belongs to nobody
  const mine = round, here = () => mine === round && mode !== 'title', who = answerer();
  if (text) say(0, player() || t('You'), `"${text}"`, 'They are thinking about it', 12);
  let verdict = null, offer = null, friend = false, count = false;
  const r = await Talk.ask({ text, wav, memory: used, shake: 1 - steady, who, lang, how: how() }, {
    heard(words) { friend = !!words && !isPain(words) && callsFriend(words); if (friend) return true; count = !!words && !isPain(words) && asksLeft(words); if (count) return true; offer = words && !isPain(words) && move() !== 'reach' ? hearOffer(words, how()) : null; if (words && here() && playing()) { say(0, player() || t('You'), `"${words}"`, 'They are thinking about it', 12); if (Talk.live && !offer) S.speak(who, 'hmm', nth()); if (isPain(words)) pause(); } return !!offer; },
    verdict(v) {
      if (!here()) return;
      verdict = v;
      if (v === 'pain') return pause();
      if (!playing() || v === 'chatter') return;
      rest = REST[v];
      if (v === 'bad') { wobble = 1; steady = Math.max(0.15, steady - 0.15); S.fx.bad(); } else steady = Math.min(1, steady + 0.2);
    },
    line(l, from = 'bhima') {
      if (!here() || !(playing() || mode === 'pause')) return;
      say(CAST[from].row, CAST[from].name, l.rom, l.en, 5);
      if (!Talk.live) S.browserVoice(l, TONGUES[lang].code, CAST[from].pitch);
    },
    unspoken: (l, from) => { if (here() && (playing() || mode === 'pause')) S.browserVoice(l, TONGUES[lang].code, CAST[from].pitch); },
    audio: (url) => { if (here() && (playing() || mode === 'pause')) S.play(url); },
  });
  if (!here()) return;
  asking = false;
  if (friend) { hud(); return swap(); }
  if (count) { if (playing()) howMany(); else hud(); return; }
  if (r.offer) { if (playing()) bargain(offer); hud(); return; }
  // any other excuse ends the bargaining, noise does not
  if (verdict && verdict !== 'chatter') haggle = null;
  if (r.limited) { mic?.close(); mic = null; }
  if (playing()) {
    if (r.chatter || !r.heard) sayT = Math.min(sayT, 0.1);
    if (r.failed) say(0, 'Bhima', lang === 'hi' ? 'Kya? Sunai nahi diya!' : "What? I couldn't hear you!", lang === 'hi' ? "What? I couldn't hear you!" : '');
  }
  if (r.heard && verdict && verdict !== 'pain' && verdict !== 'chatter') {
    const { cat } = judgeExcuse(r.heard);
    used.cats.add(cat); used.today.push(r.heard);
    Store.keepExcuse(r.heard, cat);
    Store.last({ cat });
  }
  hud();
}
// If anything hurts, the game stops. Nobody argues with that.
function pause() {
  rest = 0; st.bend = st.lift = 0; steady = 1; haggle = null;
  deal = null;
  Store.last({ sore: true, deal: null });
  if (mode !== 'pause' || !hurt) hold(true);
}
// The Pause button uses the same page, without the health advice.
function hold(pain = false) {
  hurt = pain; up = 0; ended = performance.now() / 1000; coachT = 0;
  st.bend = st.lift = 0;
  if (!pain) { S.hush(); sayT = 0; $('say').hidden = true; }
  const told = pain ? "You said something hurts, so everyone is standing down. Sit, breathe and drink some water. If it's bad or doesn't pass, get medical help." : 'Everyone is holding still. Lift both hands to carry on.';
  // health advice always stays readable in English too, in case the translation is off
  $('pp').textContent = pain && t(told) !== told ? `${t(told)} ${told}` : t(told);
  $('pp').classList.toggle('both', pain && t(told) !== told);
  $('fine').textContent = t(pain ? "I'm fine, carry on" : 'Carry on');
  $('fine').classList.toggle('go', !pain);
  $('stop').classList.toggle('go', pain);
  $('stop').style.order = pain ? 0 : 1;
  show('pause');
}

/* ---------- camera and microphone ---------- */
async function camera() {
  const mine = ++tries; // Back and Start again must not leave two cameras running
  S.wake();
  $('st').textContent = t('Say yes to the camera');
  $('see').textContent = t('Choose Allow if your browser asks.');
  show('setup');
  try {
    const cv = $('you').firstElementChild, got = await openEye(cv, onPoints, lostCamera);
    if (mine !== tries) return got.close();
    eye = got;
    show('setup');
    greet();
    ready = 0;
    note(privacy);
  } catch (e) {
    console.warn(e);
    if (mine !== tries) return;
    eye = phoned = null;
    show('title');
    note([e.name === 'NotAllowedError' ? 'The camera is blocked. Allow it in your browser, then try again.' : e.name === 'NotFoundError' ? 'No camera was found. Connect one, then try again.' : 'The camera did not start. Close other apps that use it, then try again.'], true);
    return;
  }
  if (Talk.live)
    try {
      const got = await openMic({
        blocked: () => asking || S.speaking() || !(mode === 'play' || mode === 'coach'),
        onStart: () => S.duck(true),
        onPiece: (wav) => { S.duck(false); excuse({ wav }); },
      });
      if (mine !== tries) return got.close(); // you left while the browser was asking
      mic = got;
      hud();
    } catch (e) { console.warn(e); }
}
function closeDevices() { tries++; eye?.close(); mic?.close(); eye = mic = null; }
function lostCamera() {
  leave();
  note(['The camera stopped. Check that nothing else is using it, then start again.'], true);
}
const swing = (a) => { const arms = ['raise', 'jack', 'reach'].includes(move()); st.bend = arms ? 0 : a; st.lift = arms ? a : 0; };
const hands = new Hands();
function onPoints(img, world, aspect) {
  const m = measureFloor(measure(img, world, aspect), img, world), now = performance.now() / 1000, raised = m.arms && Math.min(...hands.read(m)) > 1.5;
  if (mode === 'setup') {
    $('st').textContent = t(m.arms ? 'Hands up!' : 'Step back');
    $('see').textContent = t(!m.arms ? 'I need to see both your shoulders.' : m.legs || $('seated').checked ? 'I can see you. Lift both hands to start.' : 'Lift both hands to start. If you want your legs checked too, step back until they show.');
    ready = raised ? ready || now : 0;
    if (ready && now - ready > 0.4) begin(chosen());
    return;
  }
  if (mode === 'end') {
    // Nobody wants to walk back to the laptop to press a button.
    up = now - ended > 4 && raised ? up || now : 0;
    if (up && now - up > 0.8) begin(after);
    return;
  }
  if (mode === 'swap') return swapping(m.body, raised, now);
  if (mode === 'pause' && !hurt) {
    up = now - ended > 1.5 && raised ? up || now : 0;
    if (up && now - up > 0.8) carryOn();
    return;
  }
  if (mode !== 'play' && mode !== 'coach') return;
  const r = judge.push(m, now);
  seen = r.seen;
  off = r.ready === false ? off + Math.min(0.5, now - (onPoints.at || now)) : 0;
  onPoints.at = now;
  const a = r.amount;
  swing(st.hold ? 0 : a);
  if (r.depth !== undefined && !rest && !asking && !haggle) {
    const call = calls.push(r.depth, now);
    // "yes" follows his own "a bit more", so it may cut that short. Nothing else is cut.
    const free = call === 'yes' ? calls.heard : !S.speaking();
    if (call) calls.heard = free;
    if (call && free) { tellDeal('bhima', call); cheering = true; } // the number may come right after
  }
  if (r.rep) rep(r.rep.fault);
}

/* ---------- each frame ---------- */
function run(d) {
  if (playing()) {
    if (rest > 0) {
      rest = Math.max(0, rest - d);
      $('how').textContent = !rest ? t(MOVES[move()].how) : Words.now === 'en' ? `They are holding on. ${Math.ceil(rest)} seconds.` : `${t('Rest')}: ${Math.ceil(rest)}`;
    } else if (mode === 'play' && !asking) {
      if (haggle) { if (!S.speaking() && (haggle.wait -= d) <= 0) strike(haggle.counter); } // saying nothing means yes
      else if (grace > 0) grace -= d; else steady -= d * 0.032;
      lost = seen ? 0 : lost + d; $('how').textContent = t(lost > 1.5 ? "I can't see you. Step back a little." : MOVES[move()].how);
    }
    if (coachT && (coachT -= d) <= 0) { coachT = 0; if (st.hold) letGo(); else if (mode === 'coach') show('play'); }
    if (later && (laterT -= d) <= 0 && !asking && !S.speaking()) { const f = later; later = null; f(); }
    if (steady <= 0) end(false);
    else if (steady < 0.6 && mode === 'play' && !asking && !rest && !S.speaking() && !haggle && (nag -= d) <= 0) { if (deal) tellDeal(deal.who, 'promise'); else shout('hurry'); nag = 4.5; }
  }
  if (mode === 'watch') watching(d);
  wobble = Math.max(0, wobble - d * 0.7);
  const target = mode === 'watch' ? shaky : playing() ? Math.max(wobble, 1 - steady * 1.1, 0) : 0;
  st.wob += (target - st.wob) * Math.min(1, d * 3);
  garland();
  if (far && mode === 'play') sign();
  if (sayT && (sayT -= d) <= 0) { sayT = 0; $('say').hidden = true; }
  st.train = opening();
  if (mode === 'setup') greetNext(d);
  if (won && mode === 'end') afterWin();
  W.tick(d);
  signTrain();
  if (sayT) place();
  else $('tail').toggleAttribute('hidden', true);
  S.beat.speed = 0.85 + st.rows * 0.06;
}
// The speech panel hangs in the sky beside the tower, with a short tail towards whoever is talking.
function place() {
  const e = $('say'), a = W.view.rect, base = e.parentElement.getBoundingClientRect(), p = W.headAt(sayRow), slim = far || narrow();
  e.style.width = slim ? a.width - 16 + 'px' : 'max-content';
  const w = e.offsetWidth, h = e.offsetHeight;
  const x = slim ? a.left + 8 : Math.max(a.left + 14, p.x - w - 70), y = slim ? a.top + 8 : Math.max(a.top + 14, Math.min(p.y - h - 46, a.bottom - h - 260));
  e.style.transform = `translate(${x - base.left}px,${y - base.top}px)`;
  const from = { x: Math.max(x + 34, Math.min(x + w - 34, p.x - (slim ? 44 : 0))), y: y + h - 3 }, dx = p.x - 14 - from.x, dy = p.y - from.y, l = Math.hypot(dx, dy) || 1, k = slim ? Math.max(0, 1 - 12 / l) : Math.min(1, 74 / l);
  $('tail').toggleAttribute('hidden', dy < 20);
  $('tail').firstElementChild.setAttribute('d', `M${from.x - 11} ${from.y}L${from.x + dx * k} ${from.y + dy * k}L${from.x + 11} ${from.y}`);
}

/* ---------- the first page ---------- */
const KINDS = ['squat', 'lunge', 'pushup', 'plank', 'raise', 'jack', 'burpee'], MOST = 4, saved = Store.choice(), list = (x) => (Array.isArray(x) ? x : []);
let picked = list(saved.picked).filter((m) => KINDS.includes(m)).slice(0, MOST), level = Object.hasOwn(Plan.LEVELS, saved.level) ? saved.level : 'Easy', typing = saved.typing === true, hint = 0, daring = false;
if (!saved.picked) picked = ['squat', 'pushup'];
const player = () => $('name').value.trim();
const CHECK = '<svg class="check" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="#1f5a45" stroke="#fdf3da" stroke-width="2.6"/><path d="M8.5 15.5l4.6 4.6 8.6-9.4" fill="none" stroke="#fdf3da" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
$('tiles').innerHTML = KINDS.map((m) => `<button data-move="${m}"><span class="window"><svg class="arch" aria-hidden="true"></svg><img src="figures/${m}.png" alt="" class="${m}">${CHECK}</span><span class="word">${MOVES[m].name}</span></button>`).join('')
  + `<button data-move="dare"><span class="window"><svg class="arch" aria-hidden="true"></svg><span class="pot"></span>${CHECK}</span><span class="word">Challenge</span></button>`;
// Today's challenge hangs in the last window. Its pot is broken once you have done it.
const dare = () => { const now = new Date(); return Plan.build(Plan.dare(now).map(({ move, count }) => ({ move, count: Math.round(count * Plan.LEVELS[level]) }))); };
const dared = () => Store.last().dared === Store.dayKey();
// The languages, and under them a way to switch only the words on the screen to English and back.
const tongues = () => {
  $('tongue').innerHTML = CODES.map((c) => `<option value="${c}">${TONGUES[c].name}</option>`).join('') + (lang === 'en' ? '' : `<optgroup label="Words on the screen"><option value="words">${Words.now === 'en' ? `Show them in ${TONGUES[lang].name}` : 'Show them in English'}</option></optgroup>`);
  $('tongue').value = lang;
};
// Puts every word on the first page in the language of the moment.
function speakPage() {
  Words.apply(document.body);
  tongues(); argue(); wishSay(); note(...noted); pots($('pots'));
  $('page').scrollTop = 0;
  paint();
}
const argue = () => { $('argue').textContent = Words.now === 'en' ? `Everyone speaks ${TONGUES[lang].name}. Tired? Give an excuse, and they wait.` : t('Tired? Argue, and they wait'); };
$('tongue').onchange = (e) => {
  // a player who asked for English words keeps them when the voices change
  if (e.target.value === 'words') Store.choice({ lang, words: Words.now === 'en' ? 'own' : 'en' });
  else { lang = e.target.value; Store.choice({ lang }); }
  Words.use(Words.wanted(Store.choice()), speakPage);
};
$('levels').innerHTML = Object.keys(Plan.LEVELS).map((n) => `<button data-level="${n}">${n}</button>`).join('');
// The round asked for by the first page: typed words win while the typing box is open.
function chosen() {
  if (phoned) return phoned;
  const each = Plan.eachAt(level);
  if ($('seated').checked) return PLANS.seated.map(([m, n]) => [m, m === 'reach' ? n : Math.round(n * Plan.LEVELS[level])]);
  const { asks } = typing ? Plan.read($('wish').value) : { asks: [] };
  if (daring && !typing) return dare();
  return asks.length ? Plan.build(asks, each) : picked.length ? Plan.build(picked.map((move) => ({ move, count: null })), each) : PLANS.camera;
}
// Draws each window to fit the space it has.
function windows() {
  if (mode !== 'title' || typing) return;
  // names that would get too small go on two lines
  const names = [...$('tiles').querySelectorAll('.word')];
  $('tiles').classList.remove('two-lines');
  names.forEach(fit);
  if (names.some((e) => parseFloat(getComputedStyle(e).fontSize) < 11.4)) { names.forEach((e) => (e.style.fontSize = '')); $('tiles').classList.add('two-lines'); }
  // all the sizes first, because drawing one makes the browser measure the next one again
  const sizes = [...$('tiles').children].map((b) => [b, Math.round(b.firstElementChild.clientWidth), Math.round(b.firstElementChild.clientHeight)]);
  for (const [b, w, h] of sizes) {
    const box = b.firstElementChild, on = b.getAttribute('aria-pressed') === 'true', key = [w, h, on].join();
    if (w < 20 || h < 20 || b.drawn === key) continue;
    b.drawn = key;
    const svg = box.firstElementChild;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = niche(w, h, on ? '#1f5a45' : '#1f4a63');
  }
}
function wishSay() {
  const sitting = $('seated').checked, { asks, cannot } = Plan.read($('wish').value), typed = $('wish').value.trim();
  $('tiles').hidden = typing && !sitting;
  $('ask').hidden = !typing || sitting;
  $('typing').hidden = sitting;
  $('typing').textContent = t(typing ? 'or tap pictures' : 'or type it');
  $('typing').setAttribute('aria-pressed', typing);
  for (const b of $('tiles').children) {
    b.setAttribute('aria-pressed', sitting ? b.dataset.move === 'raise' : daring ? b.dataset.move === 'dare' : picked.includes(b.dataset.move));
    b.classList.toggle('dim', sitting && b.dataset.move !== 'raise');
  }
  for (const b of $('levels').children) b.setAttribute('aria-pressed', b.dataset.level === level);
  if (!hint) $('ph').textContent = sitting ? (Words.now === 'en' ? 'Arm raises, sitting down' : t('Arm raises')) : typing ? 'Type what you want to do' : t('Tap what you want to do');
  $('tiles').querySelector('.pot').innerHTML = POT(dared(), true);
  const today = t(daring && !sitting && !typing ? "Today's challenge: {list}." : 'Today: {list}.', { list: Plan.total(chosen(), sums) }), can = 'squats, lunges, push-ups, plank, burpees, jumping jacks or arm raises';
  $('wishsay').textContent = !typing || sitting ? (sitting || daring || picked.length ? today : '')
    : asks.length ? `${cannot.length ? `I can't check ${Plan.list(cannot)} yet. ` : ''}${today}`
    : cannot.length ? `I can't check ${Plan.list(cannot)} yet. Try ${can}.`
    : typed ? `Try ${can}.` : 'Write a number too if you like, such as 20 push-ups.';
  windows();
}
// Says what is wrong in the heading itself, where the eye already is.
function tell(text) {
  clearTimeout(hint);
  $('ph').textContent = t(text);
  $('ph').classList.add('tell');
  hint = setTimeout(() => { hint = 0; $('ph').classList.remove('tell'); wishSay(); }, 2600);
}
function start() {
  if (!phoned && !$('seated').checked) {
    if (typing && !Plan.read($('wish').value).asks.length) { tell('Type an exercise first'); return $('wish').focus(); }
    if (!typing && !daring && !picked.length) return tell('Tap at least one exercise');
  }
  document.activeElement?.blur(); // closes the phone's keyboard
  Store.choice().knows ? camera() : help(true); // a new player reads the steps once
}
$('tiles').onclick = (e) => {
  const m = e.target.closest('button')?.dataset.move;
  if (!m) return;
  // Tapping a picture also ends "I'm sitting down": arm raises lets go, any other one gets picked.
  const sat = $('seated').checked;
  $('seated').checked = false;
  if (m === 'dare') { daring = sat || !daring; return wishSay(); }
  // from the challenge, a tap on a picture brings back your own choice
  if (daring) { daring = false; if (picked.includes(m)) return wishSay(); }
  if (sat && m !== 'raise' && picked.includes(m)) return wishSay();
  if (sat && m === 'raise' && !picked.includes(m)) return wishSay();
  if (picked.includes(m)) picked = picked.filter((x) => x !== m);
  else if (picked.length === MOST) { wishSay(); return tell('Four at most in one round'); }
  else picked.push(m);
  Store.choice({ picked });
  wishSay();
};
$('levels').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; level = b.dataset.level === level ? 'Easy' : b.dataset.level; Store.choice({ level }); wishSay(); };
$('typing').onclick = () => { typing = !typing; Store.choice({ typing }); wishSay(); layout(); if (typing) $('wish').focus(); };
$('name').value = typeof saved.name === 'string' ? saved.name.slice(0, 14) : '';
$('name').oninput = () => Store.choice({ name: player() });
$('name').onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); };
$('wish').value = Store.wish();
$('wish').oninput = () => { Store.wish($('wish').value); wishSay(); };
$('wish').onkeydown = (e) => { if (e.key === 'Enter') start(); };
$('seated').onchange = wishSay;
wishSay();
const CAMERA = 'Your camera video never leaves this device.', CARE = ['\n', 'New to this? Start on Easy, and stop if anything hurts.'];
let noted = [[CAMERA, ...CARE]], privacy = noted[0];
function note(parts, bad = false) { noted = [parts, bad]; $('note').textContent = parts.map((x) => t(x)).join(' '); $('note').classList.toggle('tell', bad); if (mode === 'title') squeeze(); }
Words.use(Words.wanted(saved), speakPage);

/* ---------- how to play ---------- */
let starting = false;
function help(thenStart = false) {
  starting = thenStart;
  $('got').textContent = t(starting ? 'Start' : 'Got it');
  show('help');
  $('got').focus({ preventScroll: true });
}
$('tips').onclick = () => help();
$('got').onclick = () => {
  Store.choice({ knows: true });
  if (starting) return camera();
  show('title');
  $('tips').focus();
};

/* ---------- a phone call with Bhima ---------- */
// Up to two minutes, in the player's language. What you agree on becomes the round, and the camera counts it.
const buttons = (go, no) => { $('lgo').hidden = !go; $('lgo').textContent = go; $('lno').textContent = no; };
function callPage() {
  phoned = null;
  $('ls').textContent = t('Sarvam hears this call and records it. Please say nothing private.');
  $('lc').textContent = $('ly').textContent = $('lt').textContent = '';
  buttons(t('Call now'), t('Back'));
  $('lgo').onclick = ring; $('lno').onclick = hangUpHome;
  show('call');
}
function hangUpHome() { dialled++; phone?.drop(); phone = null; home(); }
async function ring() {
  const mine = ++dialled, here = () => mine === dialled;
  S.hush();
  $('ls').textContent = t('Ringing…');
  $('lc').textContent = $('ly').textContent = '';
  buttons('', t('Hang up'));
  try {
    const got = await dial(lang, {
      up() { if (!here()) return; talkedAt = performance.now(); $('ls').textContent = t('Bhima is on the line. Speak, he can hear you.'); clock(); },
      // the bars move with his voice, so you can see that he is talking even when your sound is off
      voice(v) { if (here()) $('lv').style.setProperty('--v', v.toFixed(2)); },
      line({ who, said }) { if (!here()) return; if (who === 'you') $('ly').textContent = `${t('You')}: ${said}`; else { $('lc').textContent = said; $('ly').textContent = ''; } $('page').scrollTop = 0; },
      over(how) { if (here()) hungUp(how); },
    });
    if (!here()) return got.drop();
    if (mode === 'call' && !$('lgo').hidden) return; // it was over before it began
    phone = got;
    $('lno').onclick = () => { talkedAt = 0; $('lt').textContent = ''; $('ls').textContent = `${t('Thinking')}…`; $('lno').textContent = t('Back'); $('lno').onclick = hangUpHome; phone.hangUp(); };
  } catch (e) {
    console.warn(e);
    if (here()) hungUp({ blocked: e.name === 'NotAllowedError' });
  }
}
function clock() {
  if (!talkedAt || mode !== 'call') return;
  $('lt').textContent = t('{n} seconds left', { n: Math.max(0, Math.ceil(120 - (performance.now() - talkedAt) / 1000)) });
  setTimeout(clock, 500);
}
function hungUp({ deal, hurt: sore, limit, blocked, failed }) {
  phone = null; talkedAt = 0;
  $('lt').textContent = '';
  const plan = deal && Plan.only(deal.move, deal.count, Plan.eachAt(level)), told = "You said something hurts, so everyone is standing down. Sit, breathe and drink some water. If it's bad or doesn't pass, get medical help.";
  if (sore) { $('lc').textContent = $('ly').textContent = ''; Store.last({ sore: true, deal: null }); }
  // health advice stays readable in English too
  $('ls').textContent = plan ? t('You agreed on {list}.', { list: Plan.total(plan, sums) }) : sore ? (t(told) === told ? told : `${t(told)} ${told}`) : t(limit ? 'Bhima has had enough calls for today. Come back tomorrow.' : blocked ? 'The microphone is blocked. Allow it in your browser, then try again.' : failed ? "The call didn't work. Try again later." : 'Bhima is waiting for you.');
  // no deal, or the line went dead: call again from here
  buttons(plan ? t('Start') : sore || limit ? '' : t('Call now'), t('First page'));
  $('lno').onclick = hangUpHome;
  $('lgo').onclick = !plan ? ring : () => { $('seated').checked = false; phoned = plan; start(); };
}
$('dial').onclick = callPage;

/* ---------- watch a round ---------- */
// For someone who wants to see the game without standing up. No camera, no microphone, and it never counts as a day.
let script = null, wait = 0, listen = 0, shaky = 0, number = 0, agreed = 0, caption = '';
let film = false, reel = null; // film: the round shows people on film. reel: it has loaded
const board = () => { $('wm').textContent = `${t(MOVES[move()].far)}${number ? ` ${number}` : ''}`; $('wt').textContent = agreed ? `${t('Deal: {n}', { n: agreed })}. ${t(caption)}` : t(caption); };
const pose = (a) => { W.coach.at = a; swing(a); };
const act = {
  exercise(i) { stage = i; reel?.exercise(i); number = i < 4 ? plan[i][1] : 0; pose(0); board(); layout(); },
  tell(words) { caption = words; board(); layout(); },
  // one slow rep: down and up, or up and down
  *rep(n) {
    if (reel) yield* act.until(reel.cue());
    else for (let u = 0; u < 1; u += (yield 0) / 1.45) pose(Math.sin(Math.PI * Math.min(1, u)) ** 1.3);
    pose(0); number = n; st.joy = 0.8; S.fx.good(); board();
    if (n && !S.speaking()) S.speak('bhima', 'count', nth() * 20 + n - 1);
  },
  // the film sets the pace. If it gets stuck, the round goes on without it
  *until(cue) { for (let stuck = 0, last = -1; reel.time < cue && stuck < 4;) { pose(reel.depth); const d = yield 0, now = reel.time; stuck = now === last ? stuck + d : 0; last = now; } },
  *reach() { if (reel) yield* act.until(reel.cue()); else for (let u = 0; u < 1; u += (yield 0) / 1.4) pose(u * (2 - u)); pose(1); },
  *rest(n) { for (; n > 0; n--) { $('wm').textContent = `${t('Rest')} ${n}`; yield 1; } board(); },
  // someone else steps up to the carpet
  friend() { W.coach.friend = true; reel?.next(); st.joy = 1.5; S.fx.good(); tellDeal('manju', 'arrived'); },
  climb(quiet) { W.climb(); if (!quiet) shout('climb', EVERYONE.find((w) => CAST[w].row === st.rows - 1)); },
  shout: (kind) => shout(kind),
  wobble: (a) => { shaky = a; },
  player: (words, slots) => { S.hush(); say(0, t('Player'), `"${t(words, slots)}"`, '', 5); },
  haggle: (who, kind, n) => tellDeal(who, kind, n),
  chai(who) { const l = CAST[who].chai[nth()]; say(CAST[who].row, CAST[who].name, l.rom, l.en, 5); S.speak(who, 'chai', nth()); },
  deal(n) { agreed = n; if (n) number = n; board(); },
  smash() { sayT = 0; $('say').hidden = true; S.hush(); W.smash(); st.joy = 6; S.fx.smash(); },
  done() { script = null; reel?.close(); caption = "That was a sample. Now it's your turn!"; $('wm').textContent = t('Break the pot'); $('wt').textContent = t(caption); $('rerun').hidden = false; $('enough').textContent = t('First page'); layout(); $('rerun').focus({ preventScroll: true }); },
};
function watch() {
  S.wake(); S.hush();
  round++; plan = ROUND; haggle = deal = later = null; agreed = shaky = wait = listen = 0; spoke = 'bhima';
  sayT = 0; $('say').hidden = true;
  st.bend = st.lift = 0; st.close = true;
  W.setRows(1);
  stage = 0; W.coach.friend = false;
  $('rerun').hidden = true;
  film = true; reel = script = null;
  act.exercise(0); caption = ''; board();
  const mine = round, start = (r) => { if (mine !== round || mode !== 'watch') return r?.close(); reel = r; film = !!r; script = sample(act); layout(); };
  openReel($('film')).then(start, (e) => { console.warn(e); start(null); });
  $('enough').textContent = t('Stop watching');
  show('watch');
  $('enough').focus({ preventScroll: true });
}
function watching(d) {
  if (script) reel?.keep();
  if (!script || (wait -= d) > 0) return;
  // a slow voice may finish its line, but never holds up the round for long
  if (listen > 0 && S.speaking()) { listen -= d; return; }
  const next = script.next(d).value ?? 0;
  wait = next.secs ?? next; listen = next.heard ? 3 : 0;
}
function unwatch() { script = null; reel?.close(); reel = null; film = false; $('film').hidden = true; shaky = 0; W.coach.at = null; W.coach.friend = false; leave(); signTrain(); $('judges').focus({ preventScroll: true }); }
$('judges').onclick = $('rerun').onclick = () => W.open().then(watch).catch((e) => console.error(e)); // the round needs the living painting
$('enough').onclick = unwatch;
addEventListener('keydown', (e) => { if (e.key === 'Escape' && mode === 'watch') unwatch(); });

/* ---------- the other game ---------- */
// Kuch Nahi opens over this page and is thrown away when you come back.
function openKuch() {
  const f = document.createElement('iframe');
  f.src = 'kuch-nahi/index.html';
  f.title = 'Kuch Nahi, the train game';
  f.allow = 'autoplay; clipboard-write';
  $('side').replaceChildren(f);
  $('side').hidden = false;
  f.onload = () => f.contentWindow?.focus();
}
// Where the painting is small and the words are long, the sign to call Bhima is only a telephone.
function signCall() {
  const e = $('dial');
  e.classList.remove('small');
  e.setAttribute('aria-label', t('Call Bhima'));
  if (!e.hidden) e.classList.toggle('small', W.view.rect.height < 200 && e.offsetWidth > W.view.rect.width * 0.4);
}
// The train itself is the button, with a small sign under it.
function signTrain() {
  const tips = $('tips'), judges = $('judges'), first = mode === 'title', p = W.view.rect, m = tips.parentElement.getBoundingClientRect();
  if (tips.hidden === first) tips.hidden = judges.hidden = !first;
  const call = $('dial');
  if (call.hidden === (first && Talk.calls)) { call.hidden = !(first && Talk.calls); signCall(); }
  if (first) {
    tips.style.transform = `translate(${p.left - m.left + 10}px,${p.top - m.top + 10}px)`;
    // a long sign takes two lines on a small phone, or hangs under the other one when even that is too tight
    const beside = p.width - tips.offsetWidth - 28, under = beside < 100 && p.height > 180;
    judges.style.maxWidth = `${under ? p.width - 20 : beside}px`;
    judges.style.transform = `translate(${under ? p.left - m.left + 10 : p.right - m.left - 10 - judges.offsetWidth}px,${p.top - m.top + (under ? 16 + tips.offsetHeight : 10)}px)`;
  }
  // Bhima stands at the bottom, and so does the sign to call him
  if (!$('dial').hidden) $('dial').style.transform = `translate(${p.left - m.left + 10}px,${p.bottom - m.top - 10 - $('dial').offsetHeight}px)`;
  const b = first && W.trainBox(), e = $('kuch');
  if (e.hidden !== !b) e.hidden = !b;
  if (!b) { e.at = null; return; }
  // the picture sways a little, but a button should stay put
  // unless its words changed with the language
  if (e.at && e.wide === e.firstElementChild.offsetWidth && Math.abs(e.at.left - b.left) < 14 && Math.abs(e.at.right - b.right) < 14 && Math.abs(e.at.top - b.top) < 6) return;
  e.at = b;
  e.wide = e.firstElementChild.offsetWidth;
  const o = e.parentElement.getBoundingClientRect(), w = b.right - b.left;
  const h = Math.max(44, b.bottom - b.top); // a finger needs 44 pixels, even when the train is drawn small
  Object.assign(e.style, { width: w + 'px', height: h + 'px', transform: `translate(${b.left - o.left}px,${(b.top + b.bottom - h) / 2 - o.top}px)` });
  // the sign hangs above the train, but never outside the painting
  const a = W.view.rect, sign = e.firstElementChild, top = (b.top + b.bottom - h) / 2;
  const x = Math.min(b.left + w * 0.62, a.right - sign.offsetWidth - 6), hung = judges.getBoundingClientRect();
  // and never behind the sign for judges
  const y = Math.max(b.top - sign.offsetHeight - 7, x + sign.offsetWidth > hung.left - 4 ? hung.bottom + 5 : a.top + 6);
  sign.style.transform = `translate(${x - b.left}px,${y - top}px)`;
}
$('kuch').onclick = (e) => { e.preventDefault(); openKuch(); };
addEventListener('message', (e) => { if (e.data === 'back-to-nau-thar' && e.source === $('side').firstElementChild?.contentWindow) { $('side').hidden = true; $('side').replaceChildren(); $('kuch').focus(); Store.reload(); if (Words.wanted(Store.choice()) !== Words.now) Words.use(Words.wanted(Store.choice()), speakPage); } });

/* ---------- controls ---------- */
$('cam').onclick = start;
const leave = () => { if (deal) Store.last({ deal: 'broken' }); deal = null; greetings = []; round++; asking = false; closeDevices(); S.hush(); home(); };
const carryOn = () => { grace = 3; lost = 0; show('play'); hud(); };
$('leave').onclick = leave;
$('hold').onclick = () => hold();
$('other').onclick = leave;
$('ok').onclick = () => { coachT = 0; show('play'); };
$('talk').onclick = () => { if (asking) return; excusePage(); };
$('less').onclick = () => bargain({ n: +$('less').dataset.n }, true);
$('yes').onclick = () => bargain({ yes: true });
$('back').onclick = () => { haggle = null; show('play'); };
$('many').onclick = howMany;
// Small painted pictures for the paper slips, in the same order as EXCUSES.
const MATE = '<circle cx="10" cy="8" r="5" fill="#b0734a"/><circle cx="22" cy="8" r="5" fill="#8a5636"/><path d="M2 28V20Q3 14 10 14 14 14 16 17 18 14 22 14 29 14 30 20V28Z" fill="#a3243b"/><path d="M16 17V28" fill="none"/>';
const COIN = '<circle cx="16" cy="15" r="13" fill="#e9b23a"/><circle cx="16" cy="15" r="9" fill="#fffaf0"/><path d="M16 9.5l1.7 3.6 3.9.5-2.9 2.7.8 3.9-3.5-1.9-3.5 1.9.8-3.9-2.9-2.7 3.9-.5Z" fill="#a3243b"/>';
const ICONS = [
  '<rect x="9" y="3" width="14" height="26" rx="2.5" fill="#1f4a63"/><rect x="11.5" y="7" width="9" height="16" fill="#fbf0d8"/><path d="M25 8q4 4 0 9M4 8q-3 4 0 9" fill="none"/>',
  '<path d="M9 11Q6 4 10 2 10 7 14 9M23 11Q26 4 22 2 22 7 18 9" fill="#e9b23a"/><path d="M8 12Q2 11 3 16 7 18 9 15V21Q10 29 16 29T23 21V15Q25 18 29 16 30 11 24 12 16 7 8 12Z" fill="#fffaf0"/><ellipse cx="16" cy="25" rx="5" ry="3" fill="#e8a08a"/><path d="M12 16v2M20 16v2"/><circle cx="16" cy="13" r="2" fill="#d2452f"/>',
  '<path d="M9 11H23L21 29H11Z" fill="#c77f3a"/><path d="M8.6 7H23.4L23 12H9Z" fill="#fffaf0"/><path d="M13 4q-2-2 0-4M18 4q-2-2 0-4" fill="none"/>',
  '<path d="M4 10Q16 6 28 10 30 18 28 25 16 29 4 25 2 18 4 10Z" fill="#8fb9ae"/><path d="M4 10l-2-3M28 10l2-3M4 25l-2 3M28 25l2 3M10 17q3 3 6 0M18 17q3 3 6 0" fill="none"/>',
];
// the first slip is an offer, the second calls a friend, the rest are excuses
const slip = (id, icon, words) => `<button type="button" ${id}><svg viewBox="0 -2 32 34" stroke="#3b1710" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${icon}</svg><span>${words}</span></button>`;
$('picks').innerHTML = slip('id="five"', COIN, ' ') + slip('id="mate"', MATE, 'Friend, save me!') + EXCUSES.map((e, i) => slip(`data-n="${i}"`, ICONS[i], e)).join('');
$('picks').onclick = (e) => { const b = e.target.closest('button'); if (b === $('mate')) { show('play'); swap(); } else if (b === $('five')) $('less').click(); else if (b) { show('play'); excuse({ text: EXCUSES[b.dataset.n] }); } };
$('own').onsubmit = (e) => { e.preventDefault(); const t = $('ex').value.trim(); if (!t) return $('ex').focus(); $('ex').value = ''; show('play'); excuse({ text: t }); };
$('fine').onclick = carryOn;
$('stop').onclick = leave;
$('again').onclick = () => begin(after);
$('snd').onclick = $('hear').onclick = () => ($('snd').textContent = $('hear').textContent = t(S.toggle() ? 'Sound off' : 'Sound on'));
addEventListener('resize', paint);
// on a phone the page grows with what is on it, and the painting takes the rest
new ResizeObserver(paint).observe($('page'));
addEventListener('pagehide', closeDevices);
addEventListener('pageshow', (e) => { if (e.persisted) leave(); }); // back to a page the browser had put to sleep
function home() { phoned = null; pots($('pots')); $('steps').hidden = Store.played(); st.close = false; W.setRows(5); steady = 1; $('say').hidden = true; sayT = 0; show('title'); if (brought) bringPage(); }

Talk.check().then((on) => { signTrain(); if (on) note((privacy = [CAMERA, 'Sarvam hears your mic while you play.', ...CARE])); });
home();
fromLink();
paint();
document.fonts.ready.then(paint);
// Let the page show itself first. Building the painting keeps a slow phone busy for a moment.
const shown = new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
const painted = shown.then(W.open).then(paint).catch((e) => console.error(e));
if (location.hash === '#test') { await painted; window.NT = { chosen, run, onPoints, fakeEye: (aspect) => { eye = { aspect, close() {} }; seen = true; }, begin, rep, end, excuse, pause, hold, show, home, leave, W, PLANS, Store, paint, set: (v) => (steady = v), watch, get number() { return number; }, swap, swapping, get turn() { return turn; }, get tally() { return [mine, theirs]; }, get asking() { return asking; }, get haggle() { return haggle; }, get deal() { return deal; }, get togo() { return togo(); }, get devices() { return [!!eye, !!mic]; }, get mode() { return mode; }, get rest() { return rest; }, get left() { return left; }, get stage() { return stage; }, get steady() { return steady; } }; }
else {
  let last = performance.now();
  const loop = (n) => { const d = Math.min(0.05, Math.max(0, (n - last) / 1000)); last = n; if ($('side').hidden) run(d); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
