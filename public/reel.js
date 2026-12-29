// The film in the judges' round: people exercising, edited from free Pexels clips (the README has the links).
// The game's own tracker followed them picture by picture, and its judges counted them. The lines on their bodies, the moment
// of every count and the depth of every move come from that run. It loads only when somebody asks to watch.

// One row for each stretch of film. of: the exercise in the round. at to end: seconds in the film. reps: when each one counted.
// idle to end: a quiet moment that repeats until the next rep is wanted. at to lead: the same, before the first rep.
export const PARTS = [
  { of: 0, at: 0, reps: [2, 3.84, 5.68, 7.44], idle: 7.76, end: 9.693 },
  { of: 1, at: 9.693, reps: [11.26, 13.693, 16.093], idle: 24.56, end: 28.56 },
  { of: 1, at: 28.56, reps: [30.96, 33.86], idle: 34.427, end: 36.727 },
  { of: 2, at: 36.727, reps: [37.76, 39.327], idle: 39.727, end: 41.927 },
  { of: 2, at: 41.927, reps: [43.093, 44.56, 46.093, 47.527, 48.96], idle: 49.36, end: 51.56 },
  { of: 3, at: 51.56, reps: [52.46, 53.693], idle: 54.06, end: 56.16 },
  { of: 3, at: 56.16, lead: 58.56, reps: [59.827, 61.16], idle: 61.527, end: 63.627 },
  { of: 4, at: 63.627, reps: [64.293], idle: 65.093, end: 67.693 },
];
// How deep the move is, from 0 to 9, for every 0.16 seconds of the film.
const DEPTH = '0000000389997100016999994000049999950000389999500000000000000257999974100000258999985200000026899985200000000000000000000000000000000000000000000000000000000000000000000000000000000000035788874100000000024678763200000000000000000001445420000244531000000000000000000335420000235530000034542000024642000024532000000000000000005996200279951000000000000000000000000000000001599620003898400000000000000011379987999997888888879999';
export const depth = (t) => {
  const i = Math.max(0, Math.min(DEPTH.length - 1, t / 0.16)), a = Math.floor(i), b = Math.min(DEPTH.length - 1, a + 1);
  return (+DEPTH[a] + (DEPTH[b] - DEPTH[a]) * (i - a)) / 9;
};

let film = null;
// film=2: browsers keep the film for a week, so a new cut needs a new address, or its times would not match.
// Fetched whole, because jumping inside a film needs all of it, and the server sends files in one piece.
const fetched = () => (film ??= fetch('round.mp4?film=2', { signal: AbortSignal.timeout?.(15000) }).then((r) => { if (!r.ok) throw new Error('The film did not load'); return r.blob(); }).then((b) => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch((e) => { film = null; throw e; }));
// box holds the same film twice. While one plays, the other already waits at the next place, so a jump never stops the picture.
export async function openReel(box) {
  const src = await fetched(), both = [...box.children];
  for (const v of both) if (v.src !== src) v.src = src;
  const reel = new Reel(...both);
  reel.v.currentTime = PARTS[0].at;
  await reel.v.play();
  return reel;
}

export class Reel {
  constructor(v, spare) { this.v = v; this.spare = spare; this.part = 0; this.used = 0; this.wanted = null; this.since = 0; this.top(); }
  top() { this.v.classList?.add('on'); this.spare?.classList?.remove('on'); }
  // Where the film is, or where it is about to be.
  get time() { return this.wanted ?? this.v.currentTime; }
  get depth() { return depth(this.time); }
  // Where the film goes back to when it has to wait.
  get rest() { const p = PARTS[this.part]; return !this.used && p.lead ? p.at : p.idle; }
  jump(t) {
    if (!this.spare) { this.v.currentTime = t; return; }
    this.wanted = t; this.since = performance.now();
    this.ready(t);
    this.swap();
  }
  ready(t) { if (this.held !== t) { this.held = t; this.spare.currentTime = t; } }
  swap() {
    if (this.wanted === null) return;
    if (!this.spare.seeking && this.spare.readyState >= 2) {
      [this.v, this.spare] = [this.spare, this.v];
      this.v.play().catch(() => {});
      this.spare.pause();
      this.top();
    } else if (performance.now() - this.since > 900) this.v.currentTime = this.wanted; // the other copy is stuck, so jump in this one
    else return;
    this.wanted = this.held = null;
  }
  go(part) { this.part = part; this.used = 0; this.jump(PARTS[part].at); }
  exercise(i) { const p = PARTS.findIndex((x) => x.of === i); if (p !== this.part) this.go(p); }
  next() { if (this.part < PARTS.length - 1) this.go(this.part + 1); }
  // The moment the next rep counts.
  cue() {
    if (this.used >= PARTS[this.part].reps.length) this.next();
    return PARTS[this.part].reps[this.used++];
  }
  // Call this on every frame. It repeats the quiet moments, and starts the film again if the browser stopped it.
  keep() {
    this.swap();
    if (this.wanted !== null) return;
    const p = PARTS[this.part], t = this.v.currentTime;
    const [a, b] = !this.used && p.lead ? [p.at, p.lead] : this.used >= p.reps.length ? [p.idle, p.end] : [];
    if (t < p.at - 0.1) this.jump(this.used ? p.idle : p.at); // some browsers go back to the start after the last picture
    else if (b && t >= b - 0.06) this.jump(a);
    else if (this.spare) this.ready(this.rest);
    if (this.v.paused) this.v.play().catch(() => {});
  }
  close() { this.v.pause(); this.spare?.pause(); }
}
