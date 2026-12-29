// Moves the painting: people climb, dip, shake, fall and break the pot. Also draws the coach window.
// One canvas covers the page. The painting and the coach are each drawn into the box their HTML element occupies.
import { MOVES, SIT, points } from './moves.js';
import { V, body, repose, hue, RING, DIP } from './body.js';
import { painting, potGeo } from './scene.js';
import { s, coach, view, tall } from './street.js';

const T = window.THREE, PI = Math.PI;
points();
const cv = document.getElementById('c');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
gl.outputEncoding = T.sRGBEncoding;
gl.autoClear = false;
const ease = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d));

const A = painting();
let t = 0, alive = 0, fell = 0, broke = -1, px = 0, qx = 0, camH = 11.6;
const cam = new T.PerspectiveCamera(13, 1, 0.5, 200);
addEventListener('pointermove', (e) => e.pointerType === 'mouse' && (px = e.clientX / innerWidth - 0.5));

A.people.forEach((p) => {
  p.m.forEach((m) => { m.morphTargetInfluences = [0, 0, 0, 0]; m.frustumCulled = false; });
  p.v = V(); p.w = V();
});
A.crowd.forEach((c) => c.m.forEach((m) => { m.morphTargetInfluences = [0]; m.frustumCulled = false; }));
const chips = Array.from({ length: 80 }, (_, i) => {
  const m = new T.Mesh(
    // drops of curd, and marigold petals shaken off the rope
    i < 34 ? new T.SphereGeometry(0.035 + (i % 4) * 0.018, 10, 8) : new T.CircleGeometry(0.075, 7),
    A.bitMat(A.bits[i < 34 ? 1 : 2 + (i % 2)], i),
  );
  m.visible = false;
  m.userData.v = V();
  A.S.add(m);
  return m;
});

// Marigold petals rain on the whole street when the pot breaks. All of them are drawn in one go, so a phone hardly notices.
const RAIN = 170, SPREAD = 6, petal = new T.Object3D();
const rain = new T.InstancedMesh(new T.CircleGeometry(0.14, 8), new T.MeshBasicMaterial({ side: T.DoubleSide }), RAIN);
rain.frustumCulled = rain.visible = false;
for (let i = 0; i < RAIN; i++) rain.setColorAt(i, new T.Color(['#e8762a', '#f3a63a', '#c9441a', '#f8d06a', '#a3243b'][i % 5]).convertSRGBToLinear());
A.S.add(rain);
// age: seconds since the pot broke. Each petal falls, sways and turns, and comes round again until the rain stops.
function pour(age) {
  rain.visible = age < 13;
  if (!rain.visible) return;
  for (let i = 0; i < RAIN; i++) {
    const a = (i * 0.618034) % 1, b = (i * 0.754878) % 1, speed = 1.5 + b * 0.9, high = 13 + a * 3, gone = high * ((i * 0.569840) % 1) + age * speed;
    const last = Math.floor(gone / high) > Math.floor((high * ((i * 0.569840) % 1) + 6 * speed) / high);
    petal.position.set((a - 0.5) * 2 * SPREAD + Math.sin(age * 1.3 + i) * 0.35, high - (gone % high), 1.2 + b * 2.4);
    petal.rotation.set(age * (1 + a * 2) + i, i, age * (0.6 + b) + i);
    petal.scale.set(...[1, 1.35, 1].map((x) => (last ? 0.0001 : x * Math.min(1, age / 0.5))));
    petal.updateMatrix();
    rain.setMatrixAt(i, petal.matrix);
  }
  rain.instanceMatrix.needsUpdate = true;
}
// The whole tower bounces for joy, all together, so nobody loses their footing.
const bounce = () => (still || broke < 0.9 || broke > 7 ? 0 : 0.34 * Math.sin(((broke - 0.9) / 0.62) * PI) ** 2);

const C = A.coach;
C.S = new T.Scene();
C.m = [[C.bad, C.c], [C.good, C.c2]].map(([m, col], i) => {
  const g = body([MOVES.squat.pose('good', 0)], col), G = new T.Group();
  G.add(new T.Mesh(g, m), new T.Mesh(g, C.ink));
  G.children.forEach((o) => { o.frustumCulled = false; o.morphTargetInfluences = []; });
  C.S.add(G);
  return { g, G, col };
});

export function setRows(n) {
  s.rows = n; fell = 0; broke = -1; rain.visible = false;
  A.pot.visible = true;
  chips.forEach((c) => (c.visible = false));
  [...A.shards, ...A.dust, A.neck, A.curd].forEach((o) => (o.visible = false));
  A.people.forEach((p) => {
    p.on = p.k < n; p.t = 9;
    p.m.forEach((m) => { m.visible = p.on; m.rotation.set(0, 0, 0); });
  });
}
export function climb() {
  const k = s.rows++;
  A.people.filter((p) => p.k === k).forEach((p, i) => { p.on = true; p.t = -i * 0.22; });
}
export function fall() {
  fell = 0.01;
  const on = A.people.filter((p) => p.on).sort((a, b) => b.k - a.k || a.i - b.i), many = Math.min(10, Math.round(on.length * 0.45));
  // the heap: some lie across each other, one lands on his head, the rest sit round it
  const LIE = [[0, 0.18, 0.5, 1], [-0.75, 0.18, 0.1, -1], [0.8, 0.18, 0.2, 1], [-0.25, 0.48, 0.2, -1], [0.5, 0.48, 0.35, 1], [0.05, 0.78, 0.25, 1], [-1.3, 0.18, 0.7, 1], [1.45, 0.18, 0.6, -1], [-0.7, 0.5, 0.3, 1], [0.95, 0.5, -0.1, -1]];
  on.forEach((p, n) => {
    const top = p.k === 4, r = [1.2, 1.9, 1.5, 1.05, 0.5][p.k], o = top ? V(0.3, 0, 1) : p.o;
    p.t = 9; p.lt = 0; p.fl = 0;
    p.v.set(o.x * r, 0.6 + p.k * 0.3, o.z * r);
    p.w.set(o.z, 0, -o.x);
    const turn = Math.atan2(p.f.x, p.f.z), m = n - (top ? 1 : 0), e = m % 2 ? 1 : -1, far = (m - many) >> 1;
    if (top) p.to = { x: 0.15, y: 0.9 + 0.95, z: 0.35, ry: -turn + 0.2, rz: 0, sit: 1 };
    else if (m < many) { const [x, y, z, d] = LIE[m]; p.to = { x, y, z, ry: 0, rz: d * (PI / 2 + ((m * 7) % 5 - 2) * 0.09), sit: 0 }; }
    else if (m === many) p.to = { x: 1.0, y: 1.02, z: -0.55, ry: 0, rz: PI - 0.35, sit: 0 };
    else p.to = { x: e * (1.55 + (far % 3) * 0.42), y: 0.9, z: 0.95 - ((far * 0.62) % 1.9), ry: -turn - e * 0.55, rz: 0, sit: 1 };
  });
}
export function smash() {
  broke = 0;
  A.pot.visible = false;
  A.neck.visible = A.curd.visible = true;
  const from = (o, i, r, up) => { const a = i * 2.4; o.visible = true; o.position.copy(A.POT); o.userData.v.set(Math.cos(a) * r, up, Math.sin(a) * r + 0.6); };
  A.shards.forEach((o, i) => { from(o, i, 1.5 + (i % 3) * 0.5, 1.5 + (i % 4) * 0.8); o.rotation.set(i, i * 2, i * 3); o.userData.v.x = (i % 2 ? 1 : -1) * (0.9 + (i % 4) * 0.45); });
  chips.forEach((c, i) => { from(c, i, 0.7 + (i % 5) * 0.42, 0.8 + (i % 7) * 0.55); c.rotation.set(i, i * 0.7, 0); });
}

// Where the train stops on the page. Its sign hangs there even before it has rolled in.
export function trainBox() {
  if (!view.rect) return null;
  const r = view.rect, [a, b] = A.train.box().map((v) => v.project(cam)), x = (v) => r.left + ((v.x + 1) / 2) * r.width, y = (v) => r.top + ((1 - v.y) / 2) * r.height;
  return { left: Math.max(r.left, x(a)), top: y(a), right: Math.min(r.right, x(b)), bottom: y(b) };
}

// Where the speaker's head is on the page, for the speech bubble.
const W3 = V();
export function headAt(row) {
  const p = A.people
    .filter((q) => q.on && q.k === Math.min(row, s.rows - 1))
    .sort((a, b) => b.home.z - b.home.x * 0.4 - a.home.z + a.home.x * 0.4)[0];
  const r = view.rect;
  W3.copy(p.m[0].position).add(V(0, 0.75, 0)).project(cam);
  return { x: r.left + ((W3.x + 1) / 2) * r.width, y: r.top + ((1 - W3.y) / 2) * r.height };
}

function movePerson(p, d, drop, amp, f) {
  const m = p.m[0], q = m.position, I = [0, 0, 0, 0];
  if (fell) {
    p.v.y -= 11 * d;
    if (q.y > 0.95 && !p.lt) {
      q.addScaledVector(p.v, d);
      m.rotation.x = ease(m.rotation.x, p.w.x * 0.3, 3, d);
      m.rotation.z = ease(m.rotation.z, p.w.z * 0.3, 3, d);
      I[2] = p.fl = ease(p.fl, 1, 7, d);
      return I;
    }
    if (!p.lt) p.at = [q.x, 0.9, q.z, m.rotation.x, m.rotation.z];
    p.lt += d;
    const u = Math.min(1, p.lt / 0.55), e = u * u * (3 - 2 * u), g = p.to, mixed = (a, b) => a + (b - a) * e;
    q.set(mixed(p.at[0], g.x), mixed(p.at[1], g.y) + Math.sin(u * PI) * 0.35, mixed(p.at[2], g.z));
    m.rotation.set(mixed(p.at[3], 0), mixed(0, g.ry), mixed(p.at[4], g.rz));
    const wave = still ? 0 : Math.sin(alive * 2.4 + p.i * 1.9 + p.k) * 0.5 + 0.5;
    I[2] = g.sit ? p.fl * (1 - e) : Math.max(p.fl, e) * (0.86 + 0.14 * wave);
    I[3] = g.sit ? e * (0.93 + 0.07 * wave) : 0;
    return I;
  }
  p.fl = 0;
  p.t += d;
  m.rotation.set(0, 0, 0);
  const k = Math.min(1, Math.max(0, p.t / (0.9 + p.k * 0.22)));
  const sx = Math.sin(alive * f - p.k * 0.5) * amp * p.k * p.k, sz = Math.cos(alive * f * 0.8 - p.k * 0.4) * amp * p.k * p.k * 0.5;
  q.copy(p.home);
  q.x += sx; q.z += sz;
  q.y -= p.k ? drop : 0;
  m.rotation.z = -sx * 0.22;
  if (k < 1) {
    // walking in, then climbing up the outside
    const o = p.k === 4 ? V(0.2, 0, 1).normalize() : p.o, y = p.home.y - 0.9;
    const a = Math.min(1, k / 0.25), u = Math.min(1, Math.max(0, (k - 0.2) / 0.6)), e = u * u * (3 - 2 * u), z = Math.max(0, (k - 0.78) / 0.22);
    const lean = RING[Math.max(0, p.k - 1)][1] + 0.5;
    const R = (3.4 * (1 - a) + (1.55 + (lean - 1.55) * e) * a) * (1 - z) + Math.hypot(p.home.x, p.home.z) * z;
    q.set(o.x * R, 0.9 + y * e + 0.1 * Math.sin(u * PI), o.z * R);
    I[1] = 0.8 * Math.abs(Math.sin(k * 14)) * (1 - z);
    I[2] = 0.3 * (1 - z);
    return I;
  }
  // the first two shapes are half bent and fully bent
  const b = broke >= 0 ? bounce() : p.k ? Math.min(1, s.bend * 0.7 + (s.wob * 0.4 * (1 + Math.sin(alive * 9 + p.i * 2))) / 2) : s.bend;
  if (b <= 0.5) I[0] = b * 2;
  else { I[0] = 2 - b * 2; I[1] = b * 2 - 1; }
  return I;
}

let lw = 0, lh = 0;
// A slow computer gets a slightly softer painting instead of a jerky one. pace: how long pictures take lately, in seconds.
const SHARP = [1.6, 1, 0.8];
let sharp = 0, pace = 1 / 60, slow = 0;
function keepUp(d) {
  pace = ease(pace, d, 1, d);
  slow = pace > 1 / 40 ? slow + d : 0;
  if (slow > 2 && sharp < SHARP.length - 1) { sharp = SHARP.findIndex((x, i) => i > sharp && x < (devicePixelRatio || 1)); if (sharp < 0) sharp = SHARP.length - 1; slow = 0; pace = 1 / 60; lw = 0; }
}
export function tick(d) {
  t += d;
  keepUp(d);
  if (!s.hold) alive += d;
  s.joy = Math.max(0, s.joy - d);
  const w = innerWidth, h = innerHeight;
  if (w !== lw || h !== lh) {
    lw = w; lh = h;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, SHARP[sharp]));
    gl.setSize(w, h, false);
  }
  if (fell) fell += d;
  const amp = still ? 0 : 0.003 + s.wob * s.wob * 0.02, f = 1.7 + s.wob * 2.6;
  for (const p of A.people) {
    if (!p.on) { p.m.forEach((q) => (q.visible = false)); continue; }
    const I = movePerson(p, d, DIP * (broke >= 0 ? bounce() : s.bend), amp, f), m = p.m[0];
    p.m.forEach((o) => {
      o.visible = p.t >= 0;
      if (o !== m) { o.position.copy(m.position); o.rotation.copy(m.rotation); }
      o.morphTargetInfluences.splice(0, 4, ...I);
    });
  }
  const joy = s.joy > 0 || broke >= 0;
  A.crowd.forEach((c) => {
    const v = Math.max(s.lift, still || fell ? 0 : (1 + Math.sin(alive * (joy ? 8 : 2.6) + c.p)) / 2);
    c.m.forEach((m) => {
      m.morphTargetInfluences[0] = v;
      m.position.y = joy && !still ? Math.max(0, Math.sin(alive * 8 + c.p)) * 0.09 : 0;
    });
  });
  A.pot.rotation.z = still ? 0 : Math.sin(alive * 1.3) * 0.05;
  if (broke >= 0) {
    broke += d;
    if (!still) pour(broke);
    const drop = (o, i, g, spin) => { const v = o.userData.v; v.y -= g * d; o.position.addScaledVector(v, d); if (o.position.y < 0.06) { o.position.y = 0.06; v.set(0, 0, 0); } else { o.rotation.x += spin * d; o.rotation.z += spin * 0.6 * d; } };
    A.shards.forEach((o, i) => drop(o, i, 6, 2 + (i % 3)));
    chips.forEach((o, i) => drop(o, i, i < 34 ? 8 : 1.5, i < 34 ? 0 : 3));
    const k = Math.min(1, broke / 0.7), e = 1 - (1 - k) ** 3;
    A.curd.scale.set(0.55 + 0.45 * e, Math.max(0.01, e), 1);
    A.curd.position.y = A.POT.y + 0.26 - 0.62 * e;
  }
  if (fell) A.dust.forEach((o, i) => { const k = (fell - 0.45 - i * 0.07) / 2.2; o.visible = k > 0 && k < 1; o.scale.setScalar(Math.max(0.01, 1.15 * Math.sin(Math.sqrt(Math.max(0, k)) * PI))); o.position.y = 0.16 + k * 0.3; });
  A.anim(t, s, d, still);
  if (!s.skip) { gl.setScissorTest(false); gl.setViewport(0, 0, w, h); gl.setClearColor(0x000000, 0); gl.clear(); }
  if (view.rect) drawPainting(view.rect, h, d);
  if (coach.on && !s.skip) drawCoach(h);
}

function into(r, h) {
  gl.setScissorTest(true);
  gl.setScissor(r.left, h - r.bottom, r.width, r.height);
  gl.setViewport(r.left, h - r.bottom, r.width, r.height);
}
// The view starts close on the people and pulls back as the tower grows.
function drawPainting(r, h, d) {
  const asp = r.width / r.height;
  const near = tall(r, !s.close || fell || broke >= 0);
  camH = d ? ease(camH, near, 1.8, d) : near;
  const y = camH / 2 - 1.4;
  qx = ease(qx, still ? 0 : px, 3, d);
  const D = camH / 2 / Math.tan((13 * PI) / 360);
  cam.aspect = asp;
  cam.position.set(qx * 5 + (still ? 0 : Math.sin(t * 0.2) * 0.35), y, D);
  cam.lookAt(0, y, 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  if (s.skip) return;
  into(r, h);
  gl.render(A.S, cam);
}

// The painting alone, as a picture of this size. Call it just before tick, which puts the page back.
export function snapshot(w, h) {
  const H = Math.max(11.7, (4.9 * h) / w), y = H / 2 - 1.4;
  gl.setPixelRatio(1); gl.setSize(w, h, false);
  gl.setScissorTest(false); gl.setViewport(0, 0, w, h); gl.setClearColor(0x000000, 0); gl.clear();
  cam.aspect = w / h;
  cam.position.set(0, y, H / 2 / Math.tan((13 * PI) / 360));
  cam.lookAt(0, y, 0);
  cam.updateProjectionMatrix();
  gl.render(A.S, cam);
  const out = Object.assign(document.createElement('canvas'), { width: w, height: h });
  out.getContext('2d').drawImage(cv, 0, 0);
  lw = lh = 0;
  return out;
}

// The page's own figures. With a fault there are two windows, the mistake and the right way; otherwise one.
const cc = new T.PerspectiveCamera(22, 1, 0.1, 50);
const stool = new T.Group();
{
  const seat = new T.CylinderGeometry(0.21, 0.15, 0.46, 20, 1), k = hue('#b8482c');
  seat.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: seat.attributes.position.count }, () => k.toArray()).flat(), 3));
  stool.add(new T.Mesh(seat, C.good), new T.Mesh(seat, C.ink));
  stool.children.forEach((o) => { o.morphTargetInfluences = []; o.position.y = 0.23; });
  // a clay water pot on the floor beside him
  const jar = potGeo(), jk = hue('#d98f58');
  jar.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: jar.attributes.position.count }, () => jk.toArray()).flat(), 3));
  for (const m of [C.good, C.ink]) { const o = new T.Mesh(jar, m); o.morphTargetInfluences = []; o.scale.setScalar(0.62); o.position.set(-0.46, 0.19, 0.2); stool.add(o); }
  C.S.add(stool);
}
function drawCoach(h) {
  const u = still ? 0.45 : (t * 0.33) % 1, e = u < 0.38 ? u / 0.38 : u < 0.58 ? 1 : u < 0.92 ? 1 - (u - 0.58) / 0.34 : 0, w = coach.at ?? e * e * (3 - 2 * e);
  const move = coach.move === 'sit' ? SIT : MOVES[coach.move], front = coach.kind === 'caving' || ['raise', 'jack', 'reach'].includes(coach.move), low = move.wide, big = coach.move === 'burpee' || coach.move === 'lunge';
  coach.rects.forEach((r, n) => {
    const wrong = coach.kind && n === 0, i = wrong || coach.friend ? 0 : 1;
    C.m.forEach((m, j) => (m.G.visible = j === i));
    stool.visible = coach.move === 'sit';
    repose(C.m[i].g, move.pose(wrong ? coach.kind : 'good', w), C.m[i].col);
    C.m[i].G.rotation.y = stool.rotation.y = front ? 0 : coach.move === 'sit' ? 0.7 : PI / 2 - 0.42;
    const asp = r.width / r.height, tall = low ? 1.05 : big ? 2.05 : coach.move === 'squat' ? 2.15 : coach.move === 'sit' ? 1.75 : 2.6, H = Math.max(tall, (low ? 2.1 : big ? 1.8 : 1.62) / asp), y = H * 0.41;
    cc.aspect = asp;
    cc.position.set(0, y + 0.25, H / 2 / Math.tan((11 * PI) / 180));
    cc.lookAt(0, y, 0);
    cc.updateProjectionMatrix();
    into(r, h);
    gl.render(C.S, cc);
  });
}
// Everything is made ready now, so that breaking the pot or opening a new page doesn't stop the picture for a moment.
gl.compile(A.S, cam);
gl.compile(C.S, cc);
