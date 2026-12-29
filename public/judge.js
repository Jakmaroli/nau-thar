// Reads body points and judges each repetition. No drawing and no camera, so it can be tested on its own.
// Points use MediaPipe numbering: 0 nose, 11/12 shoulders, 13/14 elbows, 15/16 wrists, 23/24 hips, 25/26 knees, 27/28 ankles.
export const LIMIT = { down: 150, up: 155, depth: 108, lean: 50, caving: 0.72 };

export const sub = (a, b) => [a.x - b.x, a.y - b.y, a.z - b.z];
export const len = (v) => Math.hypot(...v);
export const angle = (a, b, c) => {
  const u = sub(a, b), v = sub(c, b);
  const d = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (len(u) * len(v) || 1);
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
};
export const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 });
export const clamp = (x) => Math.max(0, Math.min(1, x));

// One camera frame to a few numbers. img: points on the picture (0 to 1). world: points in metres.
// arms: how high each wrist is, where 0 is at the hips, 1 at the shoulders and about 2 straight overhead.
// high: how high the shoulders are, in metres, from the top of the picture down. It works with no legs in view. aspect: picture width over height.
export function measure(img, world, aspect = 4 / 3) {
  if (!img || !world) return { body: false, legs: false, arms: false };
  const seen = (i) => (img[i].visibility ?? 1) > 0.5 && img[i].y < 1.02 && img[i].y > -0.02;
  const left = [23, 25, 27].every(seen), right = [24, 26, 28].every(seen);
  const body = seen(11) && seen(12);
  const out = { body: seen(11) || seen(12), legs: body && (left || right), arms: body, y: 0, scale: 1, knee: 175, lean: 0, caving: 1, left: 0, right: 0, nose: 1.4, feet: null };
  if (!out.body) return out;
  const top = [11, 12, 13, 14, 23, 24], mean = (p, k) => top.reduce((n, i) => n + p[i][k], 0) / 6;
  const ix = mean(img, 'x'), iy = mean(img, 'y'), wx = mean(world, 'x'), wy = mean(world, 'y');
  const spread = (f) => Math.sqrt(top.reduce((n, i) => n + f(i), 0));
  out.scale = spread((i) => ((img[i].x - ix) * aspect) ** 2 + (img[i].y - iy) ** 2) / (spread((i) => (world[i].x - wx) ** 2 + (world[i].y - wy) ** 2) || 1);
  out.y = (img[11].y + img[12].y) / 2;
  const s = mid(world[11], world[12]), h = mid(world[23], world[24]), t = sub(s, h), torso = len(t) || 1;
  const height = (i) => 1 + (s.y - world[i].y) / torso; // y points down
  out.lean = (Math.atan2(Math.hypot(t[0], t[2]), -t[1]) * 180) / Math.PI;
  if (!body) return out;
  out.nose = height(0);
  // A wrist that has left the top of the picture still counts as up, because the elbow shows it.
  const arm = (e, w) => ((img[w].visibility ?? 1) > 0.35 ? height(w) : height(e) > 1.35 ? height(e) + 0.5 : height(e) - 0.4);
  out.left = arm(13, 15);
  out.right = arm(14, 16);
  out.edge = [img[15].y < 0.08, img[16].y < 0.08];
  if (out.legs) {
    const kl = angle(world[23], world[25], world[27]), kr = angle(world[24], world[26], world[28]);
    out.knee = left && right ? (kl + kr) / 2 : left ? kl : kr;
    const tall = Math.hypot(img[11].x - img[23].x, img[11].y - img[23].y) || 1, wide = Math.abs(img[11].x - img[12].x);
    const feet = Math.abs(img[27].x - img[28].x);
    // how far apart the feet are, next to the length of your back
    out.feet = left && right ? Math.abs(world[27].x - world[28].x) / torso : null;
    out.caving = left && right && wide > tall * 0.45 && feet > 0.04 ? Math.abs(img[25].x - img[26].x) / feet : 1;
  }
  return out;
}

// Smoothing that behaves the same on a fast and a slow computer.
export class Smooth {
  constructor() { this.last = null; this.e = 1; }
  step(t) { this.e = this.last === null ? 0.5 : 1 - Math.exp(-Math.min(0.5, Math.max(0.001, t - this.last)) / 0.075); this.last = t; }
}

// Counts a dip of the shoulders, for when the joints that matter are out of the picture. need: how deep it has to go, in metres.
export class Dip {
  constructor(need) { this.need = need; this.rest = 2.5; this.k = 0; this.reset(); }
  reset() { this.top = null; this.low = null; this.h = null; }
  push(m, e, t) {
    this.k = this.k ? this.k + (m.scale - this.k) * e * 0.12 : m.scale;
    const h = -m.y / (this.k || 1);
    this.h = this.h === null ? h : this.h + (h - this.h) * e;
    if (this.top === null) this.top = this.h;
    if (!this.low) {
      this.top += (this.h - this.top) * e * (this.h > this.top ? 0.7 : 0.05);
      if (this.h < this.top - this.need * 0.6) this.low = { min: this.h, t, at: this.h, since: t };
      return false;
    }
    const r = this.low;
    r.min = Math.min(r.min, this.h);
    // staying low and still means this is how you stand now, such as a long step before a lunge
    if (Math.abs(this.h - r.at) > 0.04) { r.at = this.h; r.since = t; }
    if (t - r.since > this.rest) { this.reset(); return false; }
    // sat down or walked off: start again from here
    if (t - r.t > 7) { this.reset(); return false; }
    if (this.h < r.min + 0.62 * (this.top - r.min)) return false;
    this.low = null;
    return this.top - r.min > this.need && t - r.t > 0.25;
  }
  how() { return this.top === null ? 0 : clamp((this.top - this.h - 0.04) / (this.need * 1.6)); }
}

// Counts from two signs of the same movement. The joints come first, because they also show mistakes.
// The dip of the shoulders counts when the joints were not in view. With always, it also counts when they were in view but showed nothing.
export class Either {
  constructor(need, always = false) { this.dip = new Dip(need); this.always = always; this.last = -9; this.blind = -9; this.wait = 0; this.hold = null; }
  push(rep, sure, m, e, t) {
    if (!sure) this.blind = t;
    this.dip.rest = this.always && sure ? 0.9 : 2.5;
    const dipped = this.dip.push(m, e, t);
    if (dipped && this.always) this.wait = t;
    if (!rep && this.wait && t - this.wait > 0.5) { rep = { fault: null }; this.wait = 0; }
    // The joints can shake at the bottom of a deep move. One dip is one repetition, so wait until you are up again.
    if (this.always && rep && this.dip.low) { this.hold = this.hold && !this.hold.fault ? this.hold : rep; rep = null; }
    if (this.hold && !this.dip.low) { rep = rep || this.hold; this.hold = null; }
    if (!rep && dipped && t - this.blind < 1.5) rep = { fault: null };
    if (!rep || t - this.last < 0.8) return null;
    this.last = t;
    this.wait = 0;
    return rep;
  }
}

// Every judge has push(measured, seconds) and gives { seen, amount 0 to 1, rep }.
// rep is null until a repetition ends, then { fault } where fault null means a good one.
export class Squat extends Smooth {
  constructor() { super(); this.k = 175; this.l = 5; this.c = 1; this.low = null; this.tall = 170; this.any = new Either(0.2); this.at = null; this.own = 1; this.from = null; }
  push(m, t) {
    this.step(t);
    const E = this.e;
    if (m.body) this.at = t;
    if (!m.body || m.lean > 68) {
      this.low = null;
      // close to the camera you can sink right out of the picture and come back up
      if (m.body || t - this.at > 2.5) this.any.dip.reset();
      return m.body ? { seen: true, amount: 0, rep: null } : { seen: false, amount: 0, rep: null };
    }
    if (!m.legs) { this.low = null; this.k = this.tall; return { seen: true, part: true, amount: this.any.dip.how(), rep: this.any.push(null, false, m, E, t) }; }
    this.k += (m.knee - this.k) * E;
    this.l += (m.lean - this.l) * E;
    this.c += (m.caving - this.c) * E;
    // knees and feet look close together from some angles even when you stand, so compare with how you stand
    if (!this.low && this.k > this.tall - 12) this.own += (Math.min(1, m.caving) - this.own) * E * 0.15;
    // some people, and some camera angles, never read as fully straight, so learn what standing looks like
    if (!this.low && this.k > 142) this.tall += (this.k - this.tall) * E * 0.15;
    const up = Math.min(LIMIT.up, this.tall - 9);
    let rep = null;
    this.from ??= t;
    if (!this.low && t - this.from > 1 && this.k < Math.min(LIMIT.down, this.tall - 14)) this.low = { knee: this.k, lean: this.l, caving: 0, n: 0, top: this.k, at: t };
    if (this.low) {
      if (this.k < this.low.knee) { this.low.knee = this.low.top = this.k; this.low.at = t; }
      if (this.k > this.low.top + 1) { this.low.top = this.k; this.low.at = t; }
      this.low.lean = Math.max(this.low.lean, this.l);
      this.low.caving += this.c;
      this.low.n++;
      // some people keep their knees a little bent between two squats. Most of the way up, then down again or still, is standing for them
      const r = this.low, bent = r.top > 132 && r.top - r.knee > 35 && r.top - r.knee > 0.6 * (this.tall - r.knee) && (this.k < r.top - 8 || t - r.at > 0.5);
      if (bent) this.tall = r.top;
      if (bent || this.k > up) {
        r.caving /= r.n; // over the whole move, because one shaky picture is not a mistake
        rep = { fault: r.lean > LIMIT.lean ? 'lean' : r.caving < LIMIT.caving && r.caving < this.own * 0.75 ? 'caving' : r.knee > LIMIT.depth ? 'shallow' : null };
        this.low = null;
      }
    }
    // depth: 0 standing, 1 deep enough to count for this person
    return { seen: true, amount: clamp((this.tall - 6 - this.k) / 72), depth: Math.max(0, (this.tall - 6 - this.k) / (this.tall - 6 - LIMIT.depth)), rep: this.any.push(rep, true, m, E, t) };
  }
}

// Close to the camera your hands leave the top of the picture, and the tracker then guesses them back down by your ears.
// So a hand that went out at the top counts as up until it is seen coming down.
export class Hands {
  constructor() { this.over = [false, false]; }
  read(m) {
    return [m.left, m.right].map((h, i) => {
      if (m.edge?.[i] && h > 1.1) this.over[i] = true;
      if (h < 0.75) this.over[i] = false;
      return this.over[i] ? Math.max(h, 1.8) : h;
    });
  }
}

export class Raise extends Smooth {
  constructor() { super(); this.h = 0.2; this.peak = 0; this.hands = new Hands(); this.at = -9; }
  push(m, t) {
    this.step(t);
    const E = this.e;
    if (!m.arms) { if (t - this.at > 1.2) this.peak = 0; return { seen: false, amount: clamp((this.h - 0.2) / 1.4), rep: null }; }
    this.at = t;
    this.h += (Math.min(...this.hands.read(m)) - this.h) * E;
    let rep = null;
    if (this.h > 0.95) this.peak = Math.max(this.peak, this.h);
    if (this.peak && this.h < 0.6) {
      rep = { fault: this.peak < 1.45 ? 'half' : null };
      this.peak = 0;
    }
    return { seen: true, amount: clamp((this.h - 0.2) / 1.4), rep };
  }
}

// A jumping jack: both hands overhead while the feet are apart, then back together. Stepping out one foot at a time counts too.
// Without the feet in view only the hands are judged. gap: how far apart your feet are when you stand, which is different for everyone.
export class Jack extends Smooth {
  constructor() { super(); this.h = null; this.peak = 0; this.f = null; this.gap = 0.5; this.wide = 0; this.saw = 0; this.n = 0; this.hands = new Hands(); this.at = this.done = -9; }
  push(m, t) {
    this.step(t);
    const E = this.e;
    if (!m.arms || m.lean > 60) { if (t - this.at > 1.2) this.peak = 0; return { seen: !!m.body, amount: clamp(((this.h ?? 0.2) - 0.2) / 1.4), rep: null }; }
    this.at = t;
    const now = Math.min(...this.hands.read(m));
    this.h = this.h === null ? now : this.h + (now - this.h) * E;
    // you start a round with both hands up, and bringing those down is not a jack
    if (this.h < 0.75) this.down = true;
    if (m.feet !== null) this.f = this.f === null ? m.feet : this.f + (m.feet - this.f) * E;
    if (!this.peak && this.h < 0.7 && m.feet !== null) this.gap += (Math.min(0.9, m.feet) - this.gap) * E * 0.2;
    let rep = null;
    if (this.h > 0.95 && this.down) {
      if (!this.peak) { this.wide = 0; this.saw = this.n = 0; }
      this.peak = Math.max(this.peak, this.h);
      this.n++;
      if (m.feet !== null) { this.saw++; this.wide = Math.max(this.wide, this.f); }
    }
    if (this.peak && this.h < 0.75) {
      const feet = this.saw > this.n * 0.6;
      if (t - this.done > 0.65) { rep = { fault: this.peak < 1.4 ? 'half' : feet && this.wide < Math.max(0.75, this.gap + 0.25) ? 'feet' : null }; this.done = t; }
      this.peak = 0;
    }
    return { seen: true, part: m.feet === null, amount: clamp((this.h - 0.2) / 1.4), rep };
  }
}

// One big reach with both hands, held for a moment. One hand on its own is the mistake.
export class Reach extends Smooth {
  constructor() { super(); this.a = 0.2; this.b = 0.2; this.both = 0; this.one = 0; this.hands = new Hands(); this.at = -9; }
  push(m, t) {
    const d = this.last === null ? 0 : Math.min(0.5, t - this.last);
    this.step(t);
    const E = this.e;
    if (!m.arms) { if (t - this.at > 1.2) this.both = this.one = 0; return { seen: false, amount: 0, rep: null }; }
    this.at = t;
    const up = this.hands.read(m);
    this.a += (Math.min(...up) - this.a) * E;
    this.b += (Math.max(...up) - this.b) * E;
    this.both = this.a > 1.5 ? this.both + d : 0;
    this.one = this.b > 1.5 && this.a < 1.1 ? this.one + d : 0;
    let rep = null;
    if (this.both > 0.5) { rep = { fault: null }; this.both = -9; }
    if (this.one > 1.2) { rep = { fault: 'bend' }; this.one = -3; }
    return { seen: true, amount: clamp((this.a - 0.2) / 1.4), rep };
  }
}
