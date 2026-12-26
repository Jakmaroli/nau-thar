// Judges for lunges, push-ups, planks and burpees. Same shape as judge.js: push(measured, seconds) gives { seen, amount, rep }.
import { angle, clamp, len, mid, sub, Smooth, Either } from './judge.js';

// The numbers were set by running the real tracker on a drawn figure. Check them again with real people.
export const FLOOR = { flat: 55, elbow: 124, back: 45, sag: 0.14, hang: 0.1, pike: -0.33, split: 1.2, tip: 34, lunge: 95 };

// Adds what these moves need to a measured frame.
// whole: the body is in view from shoulder to ankle, so form can be checked. arm: shoulder, elbow and wrist are in view.
// flat: how far you are from upright, 0 standing and 90 lying, by the ankles if they are in view and by your back if not.
// bow: how far the hips hang below the shoulder-to-ankle line, in torso lengths. fold: the angle at the hip.
export function measureFloor(m, img, world) {
  Object.assign(m, { whole: false, arm: false, elbow: 170, flat: 0, bow: 0, straight: 175, split: 0, bend: 175 });
  if (!img || !world || !m.body) return m;
  const sure = (i) => (img[i].visibility ?? 1), seen = (i) => sure(i) > 0.45 && img[i].x > -0.03 && img[i].x < 1.03 && img[i].y > -0.03 && img[i].y < 1.04;
  // Side on, the far arm and leg are guesses, so use the side the camera sees best.
  const sides = [[11, 13, 15, 23, 25, 27], [12, 14, 16, 24, 26, 28]].map((s) => ({ s, sum: s.reduce((n, i) => n + sure(i), 0) })).sort((a, b) => b.sum - a.sum);
  const [sh, , , hp, kn, an] = sides[0].s;
  const w = world, held = [[11, 13, 15], [12, 14, 16]].filter((a) => a.every(seen));
  m.flat = m.lean;
  m.arm = held.length > 0;
  if (m.arm) m.elbow = held.reduce((n, [a, b, c]) => n + angle(w[a], w[b], w[c]), 0) / held.length;
  m.whole = [sh, hp, kn, an].every(seen);
  if (!m.whole) return m;
  const S = w[sh], H = w[hp], A = w[an];
  const torso = len(sub(mid(w[11], w[12]), mid(w[23], w[24]))) || 1, line = sub(S, A), along = Math.hypot(line[0], line[2]);
  m.straight = angle(w[hp], w[kn], w[an]);
  m.flat = (Math.atan2(along, -line[1]) * 180) / Math.PI;
  const h = sub(H, A), u = (h[0] * line[0] + h[1] * line[1] + h[2] * line[2]) / (len(line) ** 2 || 1);
  m.bow = (h[1] - line[1] * u) / torso; // y points down, so plus is hanging
  const kl = angle(w[23], w[25], w[27]), kr = angle(w[24], w[26], w[28]);
  m.bend = Math.min(kl, kr);
  m.split = Math.hypot(w[27].x - w[28].x, w[27].z - w[28].z) / torso;
  return m;
}

// Holds on to a short loss of tracking, because people on the floor are harder to follow.
class Floor extends Smooth {
  constructor() { super(); this.gone = 0; this.t = null; this.v = null; }
  read(m, t, keys) {
    const gap = this.t === null ? 0 : t - this.t, d = Math.min(0.5, gap);
    this.t = t;
    this.step(t);
    if (!m.body) { this.gone += d; return this.gone > 1.2 || !this.v ? null : { ...this.v, d }; }
    this.gone = 0;
    const v = this.v || Object.fromEntries(keys.map((k) => [k, m[k]]));
    for (const k of keys) v[k] += (m[k] - v[k]) * this.e;
    this.v = v;
    return { ...v, d, gap };
  }
}
const NOT_SEEN = { seen: false, amount: 0, rep: null };

// One bend and straighten of a joint. It learns how straight you get, because the camera never reads a full 180 from the side.
class Bend {
  constructor(floor, dip = 18) { this.floor = floor; this.dip = dip; this.last = -9; this.reset(); }
  reset() { this.on = null; this.top = 100; }
  push(x, e, keep, t) {
    if (!this.on) {
      this.top += (x - this.top) * e * (x > this.top ? 0.8 : 0.08);
      if (x < this.top - this.dip) this.on = { min: x, n: 0, sum: {}, at: {} };
    }
    const r = this.on;
    if (!r) return null;
    r.n++;
    for (const k in keep) r.sum[k] = (r.sum[k] || 0) + keep[k];
    if (x <= r.min) { r.min = x; r.at = { ...keep }; }
    if (x < r.min + 0.62 * (this.top - r.min)) return null;
    this.on = null;
    // nobody does two in under half a second, so that is the tracker shaking
    if (t - this.last < 0.6) return null;
    this.last = t;
    return r.min < this.floor ? { min: r.min, deep: this.top - r.min, at: r.at, mean: Object.fromEntries(Object.keys(keep).map((k) => [k, r.sum[k] / r.n])) } : null;
  }
  how(x) { return clamp((this.top - 6 - x) / Math.max(20, this.top - 82)); }
}

export class Lunge extends Floor {
  constructor() { super(); this.leg = new Bend(126, 14); this.any = new Either(0.14, true); }
  push(m, t) {
    const v = this.read(m, t, ['bend', 'split', 'lean', 'flat']);
    if (v && v.lean > 45) this.any.dip.reset();
    if (!v || v.flat > 62) { this.leg.reset(); this.any.dip.reset(); return v ? { seen: true, amount: 0, rep: null } : NOT_SEEN; }
    if (!m.whole) { this.leg.reset(); return { seen: true, part: true, amount: this.any.dip.how(), rep: this.any.push(null, false, m, this.e, t) }; }
    const r = this.leg.push(v.bend, this.e, { split: v.split, lean: v.lean }, t);
    const rep = r && { fault: r.at.lean > FLOOR.tip ? 'tip' : Math.max(r.at.split, r.mean.split) < FLOOR.split ? 'narrow' : r.min > FLOOR.lunge || r.deep < 34 ? 'short' : null };
    return { seen: true, amount: this.leg.how(v.bend), rep: this.any.push(rep, true, m, this.e, t) };
  }
}

// Needs only your shoulders and arms. Hips and feet are for spotting a sag, when they are in view.
export class Pushup extends Floor {
  constructor() { super(); this.arm = new Bend(150, 11); this.any = new Either(0.12); this.down = 0; }
  push(m, t) {
    const v = this.read(m, t, ['elbow', 'flat', 'bow']);
    if (!v) { this.arm.reset(); this.any.dip.reset(); return NOT_SEEN; }
    if (v.flat < (m.whole ? FLOOR.flat : FLOOR.back)) { this.arm.reset(); this.any.dip.reset(); this.down = 0; return { seen: true, ready: false, amount: 0, rep: null }; }
    // getting down to the floor bends the arms too, so wait until you have settled
    this.down += v.d;
    if (this.down < 0.7) return { seen: true, ready: true, amount: 0, rep: null };
    if (!m.arm) this.arm.reset();
    const r = m.arm ? this.arm.push(v.elbow, this.e, { bow: v.bow, whole: +m.whole }, t) : null, form = r && r.mean.whole > 0.8;
    const rep = r && { fault: !form ? null : r.mean.bow > FLOOR.sag ? 'sag' : r.mean.bow < FLOOR.pike ? 'pike' : r.min > FLOOR.elbow || r.deep < 30 ? 'high' : null };
    return { seen: true, ready: true, part: !m.whole, amount: m.arm ? this.arm.how(v.elbow) : this.any.dip.how(), rep: this.any.push(rep, m.arm, m, this.e, t) };
  }
}

// Every held second counts as one. A sag or a raised seat has to last before it is called out.
export class Plank extends Floor {
  constructor() { super(); this.held = 0; this.bad = 0; }
  push(m, t) {
    const v = this.read(m, t, ['flat', 'bow', 'straight']);
    if (!v) { this.held = this.bad = 0; return NOT_SEEN; }
    if (v.flat < (m.whole ? FLOOR.flat : 58) || (m.whole && v.straight < 125)) { this.held = this.bad = 0; return { seen: true, ready: false, amount: 0, rep: null }; }
    const wrong = !m.whole ? null : v.bow > FLOOR.hang ? 'sag' : v.bow < FLOOR.pike ? 'pike' : null;
    let rep = null;
    if (wrong) { this.bad += v.d; if (this.bad > 1.3) { rep = { fault: wrong }; this.bad = -3; } }
    else { this.bad = Math.min(this.bad, 0); this.held += v.d; if (this.held >= 1) { this.held -= 1; rep = { fault: null }; } }
    return { seen: true, ready: true, part: !m.whole, amount: 0.35, rep };
  }
}

// Down to a plank and all the way back up is one. Crouching without the plank is the mistake.
export class Burpee extends Floor {
  constructor() { super(); this.low = this.stood = false; this.plank = 0; this.cut = 0; }
  push(m, t) {
    const v = this.read(m, t, ['flat', 'straight', 'lean']);
    if (!v) { this.low = false; this.plank = this.cut = 0; return NOT_SEEN; }
    let rep = null;
    if (v.flat < 24) this.stood = true;
    if (!this.stood) return { seen: true, amount: 0, rep: null };
    if ((m.whole && v.straight < 118) || v.flat > FLOOR.flat) this.low = true;
    // legs out of view, or a moment the camera missed on a slow device
    if (this.low && (!m.whole || v.gap > 0.7)) this.cut += Math.min(v.gap, 1);
    if (v.flat > FLOOR.flat && (!m.whole || v.straight > 115)) this.plank += v.d;
    if (this.low && v.flat < 24 && (!m.whole || v.straight > 138) && v.lean < 36) {
      // when I couldn't see enough to tell a crouch from a plank, it counts
      rep = { fault: this.plank > 0.12 || this.cut > 0.5 ? null : 'nofloor' };
      this.low = false;
      this.plank = this.cut = 0;
    }
    return { seen: true, amount: clamp(Math.max(v.flat / 80, (165 - v.straight) / 90)), rep };
  }
}
