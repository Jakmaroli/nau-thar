// The painting takes a moment to build, so the page opens with a still of it, and this swaps the living one in.
// Everything the page tells the painting goes through here, whether it has arrived or not.

// strip: a low, wide painting may cut off the top of the tower instead of showing bare sides.
// headroom: pixels of sky kept free at the top. skip: move without drawing, for tests.
// rows: tiers standing. bend: squat depth. lift: arms raised. wob: how much it shakes. joy: seconds of cheering left. hold: everyone stands frozen and watches you.
export const s = { rows: 1, bend: 0, lift: 0, wob: 0, joy: 0, close: true, headroom: 0, train: false, skip: false, strip: false, hold: false };
export const coach = { on: false, kind: 'lean', move: 'squat', rects: [], at: null, friend: false }; // kind null shows only the right form, at sets how far into the move it is, friend shows the second player
export const view = { rect: null };

// How much of the street fits in a box, in metres from bottom to top. full: the whole tower and the pot.
// A small painting on a phone shows less sky, so the people in it are bigger, until the pot has to be in view.
export const tall = (r, full) => {
  const asp = r.width / r.height, H = Math.max((full ? STILL : (r.height < 270 && s.rows < 5 ? 4.2 : 6) + s.rows * 1.22) / (1 - s.headroom / r.height), 4.9 / asp);
  return s.strip ? Math.min(H, 24 / asp) : H;
};
// street.webp is taken at the height most screens use, and stands on the same ground, so it lies exactly under the living one.
export const STILL = 11.7;

let real = null;
const waiting = [];
const later = (k) => (...a) => { if (real) real[k](...a); else waiting.push([k, a]); };
export const setRows = (n) => { s.rows = n; real?.setRows(n); };
export const climb = later('climb'), fall = later('fall'), smash = later('smash');
export const snapshot = (w, h) => real?.snapshot(w, h);
export const trainBox = () => real && real.trainBox();
export const headAt = (row) => (real ? real.headAt(row) : { x: view.rect.left + view.rect.width / 2, y: view.rect.top + view.rect.height * 0.55 });
export function tick(d) {
  if (!real) return;
  real.tick(d);
  if (view.rect) document.body.classList.add('painted');
}

let opening = null;
export const open = () => (opening ??= (async () => {
  if (!window.THREE)
    await new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: 'three.min.js', onload: ok, onerror: () => no(new Error('The painting did not load')) })));
  const made = await import('./stage.js');
  made.setRows(s.rows);
  real = made;
  for (const [k, a] of waiting.splice(0)) real[k](...a);
})().catch((e) => { opening = null; throw e; }));
