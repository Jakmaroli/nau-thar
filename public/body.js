// One adult body made of smooth tubes along bones. Poses with the same colours share a shape, so they can blend.
const T = window.THREE,
  PI = Math.PI;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  UP = V(0, 1, 0),
  hue = (c) => new T.Color(c).convertSRGBToLinear();
class Geo {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.q = []; // cloth: how far round, metres along, which pattern
    this.i = [];
  }
  // color is a hex string, or [hex, pattern]: 1 dots, 2 stripes, 3 pleats, 4 turban folds
  tube(pts, rad, side, color, seg = 12, k = 4) {
    const many = pts.length > 2,
      N = (pts.length - 1) * k,
      cv = many ? new T.CatmullRomCurve3(pts, false, 'centripetal') : null,
      base = this.p.length / 3,
      [hex, pat] = Array.isArray(color) ? color : [color, 0],
      c = hue(hex),
      M = seg + 1,
      long = pts.reduce((l, p, i) => (i ? l + p.distanceTo(pts[i - 1]) : 0), 0),
      at = (u) => (many ? cv.getPoint(Math.min(1, Math.max(0, u))) : pts[0].clone().lerp(pts[1], u));
    for (let j = 0; j <= N; j++) {
      const f = j / k,
        a = Math.min(pts.length - 2, f | 0),
        q = f - a,
        u = (a + q) / (pts.length - 1),
        P = at(u),
        d = at(Math.min(1, u + 0.02))
          .sub(at(Math.max(0, u - 0.02)))
          .normalize(),
        s = side.clone().addScaledVector(d, -side.dot(d)).normalize(),
        g = V().crossVectors(d, s).normalize(),
        m = q * q * (3 - 2 * q),
        A = rad[a],
        B = rad[a + 1],
        rx = A[0] + (B[0] - A[0]) * m,
        rz = A[1] + (B[1] - A[1]) * m;
      for (let i = 0; i <= seg; i++) {
        const w = (i / seg) * PI * 2,
          x = Math.cos(w),
          z = Math.sin(w),
          n = s
            .clone()
            .multiplyScalar(x / rx)
            .addScaledVector(g, z / rz)
            .normalize();
        this.p.push(P.x + s.x * x * rx + g.x * z * rz, P.y + s.y * x * rx + g.y * z * rz, P.z + s.z * x * rx + g.z * z * rz);
        this.n.push(n.x, n.y, n.z);
        this.c.push(c.r, c.g, c.b);
        this.q.push(i / seg, u * long, pat);
      }
    }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < seg; i++) {
        const a = base + j * M + i,
          b = a + 1;
        this.i.push(a, b, a + M, b, b + M, a + M);
      }
    for (const e of [0, N]) {
      const o = this.p.length / 3,
        P = e ? pts[pts.length - 1] : pts[0],
        d = e
          ? P.clone()
              .sub(pts[pts.length - 2])
              .normalize()
          : P.clone().sub(pts[1]).normalize();
      this.p.push(P.x, P.y, P.z);
      this.n.push(d.x, d.y, d.z);
      this.c.push(c.r, c.g, c.b);
      this.q.push(0, 0, 0);
      for (let i = 0; i < seg; i++) {
        const a = base + e * M + i,
          b = a + 1;
        e ? this.i.push(a, b, o) : this.i.push(b, a, o);
      }
    }
  }
}
function ik(a, b, l1, l2, dir) {
  const d = b.clone().sub(a),
    L = Math.min(d.length(), (l1 + l2) * 0.998);
  d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, l1 * l1 - x * x)),
    n = dir.clone().addScaledVector(d, -dir.dot(d)).normalize();
  return [a.clone().addScaledVector(d, x).addScaledVector(n, h), a.clone().addScaledVector(d, L)];
}
// feet, hands: [left, right] points (hands may be a function of shoulder, side, facing). crouch: how far the hips drop, in metres
// axis: which way the back points, for poses on the floor. toe: [left, right] up on the toes. palm: hands flat on the ground.
function draw(G, { feet, hands, f, crouch = 0, lean = 0, look = 0, out = 0.35, back = 0.4, base = null, axis = null, toe = [], palm = false }, c) {
  f = f.clone().normalize();
  const s = V().crossVectors(f, UP).normalize(),
    mid = base ? base.clone() : feet[0].clone().add(feet[1]).multiplyScalar(0.5),
    H = mid.addScaledVector(UP, 0.925 - crouch).addScaledVector(f, -crouch * back),
    ax = axis ? axis.clone().normalize() : UP.clone().addScaledVector(f, lean).normalize(),
    fw = f.clone().multiplyScalar(ax.dot(UP)).addScaledVector(UP, -ax.dot(f)).normalize(),
    C = H.clone().addScaledVector(ax, 0.5),
    a = (p, u, k = 0) => p.clone().addScaledVector(ax, u).addScaledVector(fw, k),
    sk = c.skin,
    fat = c.wide || 1,
    top = c.bare ? sk : [c.top, c.topPat || 0],
    legs = [c.legs, c.legPat ?? (c.dhoti ? 3 : 0)],
    wide = (rows) => rows.map(([x, z]) => [x * fat, z * (fat > 1 ? fat * 1.06 : fat)]);
  G.tube(
    [a(H, 0.035), a(H, 0.13), a(H, 0.25), a(H, 0.39), a(C, -0.005), a(C, 0.06)],
    wide([
      [0.152, 0.112],
      [0.146, 0.106],
      [0.146, 0.106],
      [0.18, 0.128],
      [0.16, 0.094],
      [0.06, 0.058],
    ]),
    s,
    top,
    16,
  );
  G.tube(
    [a(H, 0.075), a(H, 0), a(H, -0.075), a(H, -0.12)],
    wide([
      [0.153, 0.114],
      [0.166, 0.13],
      [0.158, 0.128],
      [0.09, 0.085],
    ]),
    s,
    legs,
    16,
  );
  if (c.sash)
    G.tube(
      [a(H, 0.03), a(H, 0.06), a(H, 0.095)],
      wide([
        [0.172, 0.136],
        [0.176, 0.139],
        [0.165, 0.127],
      ]),
      s,
      [c.sash, 2],
      16,
      2,
    );
  // the loose end of the sash
  if (c.sash && !c.kurta) {
    const e = c.wide > 1 ? -1 : 1, L = axis ? 0.3 + 0.7 * Math.max(0, ax.y) ** 4 : 1 - Math.min(0.72, Math.max(0, crouch - 0.12) * 2.6), k = a(H, 0.05).addScaledVector(s, e * 0.12).addScaledVector(fw, 0.13 * fat);
    G.tube([k, k.clone().addScaledVector(UP, -0.16 * L).addScaledVector(s, e * 0.03).addScaledVector(fw, 0.03), k.clone().addScaledVector(UP, -0.36 * L).addScaledVector(s, e * 0.075)], [[0.03, 0.02], [0.04, 0.012], [0.055, 0.01]], s, [c.sash, 2], 8, 3);
  }
  if (c.belly) G.tube([a(H, 0.07, 0.02), a(H, 0.15, 0.06), a(H, 0.24, 0.06), a(H, 0.33, 0.02)], wide([[0.08, 0.08], [0.138, 0.125], [0.135, 0.12], [0.07, 0.07]]), s, top, 14, 3);
  // a cloth crossed over the chest, or beads on a bare one
  if (c.cross) G.tube([a(C, 0.03, 0.07).addScaledVector(s, -0.1), a(H, 0.36, 0.135).addScaledVector(s, 0.0), a(H, 0.13, 0.1).addScaledVector(s, 0.115)], [[0.012, 0.01], [0.014, 0.008], [0.012, 0.01]], s, c.cross, 6, 4);
  if (c.bare) G.tube([-0.085, -0.06, 0, 0.06, 0.085].map((x, i) => a(C, [0.045, -0.04, -0.1, -0.04, 0.045][i], [0.05, 0.11, 0.128, 0.11, 0.05][i]).addScaledVector(s, x)), Array(5).fill([0.011, 0.011]), UP, [c.sash || '#e9b23a', 2], 6, 4);
  const kn = [],
    an = [];
  for (const k of [0, 1]) {
    const e = k ? 1 : -1,
      hp = a(H, -0.045).addScaledVector(s, e * 0.082),
      [K, A] = ik(hp, feet[k].clone().addScaledVector(UP, 0.07), 0.42, 0.41, f.clone().addScaledVector(s, e * out));
    kn.push(K);
    an.push(A);
    const lp = (u, w) => u.clone().lerp(w[0], w[1]);
    if (c.long)
      G.tube(
        [hp.clone().lerp(K, 0.3), K, K.clone().lerp(A, 0.5), A],
        [
          [0.085, 0.092],
          [0.062, 0.068],
          [0.056, 0.06],
          [0.046, 0.05],
        ],
        s,
        legs,
      );
    else
      G.tube(
        [hp.clone().lerp(K, c.dhoti ? 0.96 : 0.5), c.dhoti ? K.clone().lerp(A, 0.12) : K, K.clone().lerp(A, 0.33), A],
        [c.dhoti ? [0.045, 0.045] : [0.07, 0.075], [0.051, 0.054], [0.054, 0.058], [0.034, 0.036]],
        s,
        sk,
      );
    const kl = c.dhoti ? 1.0 : 0.66;
    G.tube(
      [hp, hp.clone().lerp(K, 0.35), hp.clone().lerp(K, kl)],
      [[0.083, 0.1], [0.089, 0.098], c.dhoti ? [0.08, 0.086] : [0.08, 0.087]],
      s,
      legs,
    );
    if (c.dhoti)
      G.tube(
        [K.clone().lerp(hp, 0.3), K.clone().lerp(hp, 0.1).lerp(K.clone().lerp(A, 0.1), 0.5), K.clone().lerp(A, 0.32)],
        [
          [0.084, 0.092],
          [0.084, 0.094],
          [0.075, 0.082],
        ],
        s,
        legs,
        12,
      );
    const t = f
        .clone()
        .addScaledVector(s, e * 0.22)
        .normalize(),
      tip = toe[k] || 0,
      along = t.clone().multiplyScalar(1 - tip * 0.75).addScaledVector(UP, -tip).normalize(),
      top = UP.clone().multiplyScalar(1 - tip).addScaledVector(f, tip).normalize(),
      q = (u, v) => A.clone().addScaledVector(along, u).addScaledVector(top, v);
    G.tube(
      [A.clone().addScaledVector(UP, 0.03), q(0, -0.03)],
      [
        [0.034, 0.036],
        [0.038, 0.036],
      ],
      s,
      c.shoe || sk,
      10,
      1,
    );
    G.tube(
      [q(-0.055, -0.035), q(0.04, -0.032), q(0.15, -0.052)],
      [
        [0.032, 0.03],
        [0.042, 0.034],
        [0.032, 0.016],
      ],
      s,
      c.shoe || sk,
      10,
    );
  }
  if (c.kurta) {
    const M = kn[0].clone().add(kn[1]).multiplyScalar(0.5),
      b = a(H, -0.05);
    G.tube(
      [a(H, 0.09), b, b.clone().lerp(M, 0.55), b.clone().lerp(M, 0.95)],
      [
        [0.152, 0.118],
        [0.19, 0.165],
        [0.222, 0.2],
        [0.245, 0.215],
      ],
      s,
      top,
      18,
    );
  }
  for (const k of [0, 1]) {
    const e = k ? 1 : -1,
      sh = a(C, -0.035).addScaledVector(s, e * 0.172),
      tg = typeof hands === 'function' ? hands(sh, s.clone().multiplyScalar(e), f, k) : hands[k],
      over = tg.y > sh.y + 0.25,
      [E, R] = ik(
        sh,
        tg,
        0.285,
        0.265,
        UP.clone()
          .multiplyScalar(over ? -0.25 : -1)
          .addScaledVector(s, e * (over ? 1 : 0.55))
          .addScaledVector(f, over ? 0.15 : -0.35),
      ),
      h = palm ? f.clone().addScaledVector(UP, 0.05).normalize() : R.clone().sub(E).normalize(),
      q = (u) => R.clone().addScaledVector(h, u);
    G.tube(
      [sh.clone().lerp(E, 0.4), E, E.clone().lerp(R, 0.35), R],
      [
        [0.046, 0.048],
        [0.037, 0.039],
        [0.04, 0.041],
        [0.025, 0.027],
      ],
      s,
      sk,
    );
    G.tube(
      [a(C, 0.005).addScaledVector(s, e * 0.105), sh, sh.clone().lerp(E, c.kurta ? 0.85 : 0.58)],
      [
        [0.062, 0.074],
        [0.066, 0.07],
        [0.055, 0.057],
      ],
      s,
      top,
    );
    G.tube(
      [q(-0.01), q(0.05), q(0.1), q(0.145)],
      [
        [0.025, 0.025],
        [0.04, 0.024],
        [0.036, 0.02],
        [0.03, 0.014],
      ],
      s,
      c.glove || sk,
      10,
      3,
    );
    for (const x of [-1, 0, 1]) G.tube([q(0.1).addScaledVector(s, x * 0.017), q(0.162 - Math.abs(x) * 0.012).addScaledVector(s, x * 0.024)], [[0.0105, 0.011], [0.007, 0.007]], s, sk, 5, 1);
    G.tube(
      [q(0.02).addScaledVector(s, -e * 0.02), q(0.075).addScaledVector(s, -e * 0.052)],
      [
        [0.014, 0.013],
        [0.01, 0.01],
      ],
      s,
      c.glove || sk,
      6,
      2,
    );
  }
  const hx = ax
      .clone()
      .addScaledVector(fw, -look * 0.55)
      .normalize(),
    hf = (axis ? fw.clone().addScaledVector(f, 0.25) : f.clone().addScaledVector(UP, look)).normalize(),
    h = a(C, 0.05).addScaledVector(hx, 0.2),
    q = (u, k) => h.clone().addScaledVector(hx, u).addScaledVector(hf, k),
    I = (u, k, e) => q(u, k).addScaledVector(s, e);
  G.tube(
    [a(C, 0.02), q(-0.08, 0)],
    [
      [0.052, 0.052],
      [0.048, 0.05],
    ],
    s,
    sk,
    12,
    2,
  );
  G.tube(
    [q(-0.128, 0.034), q(-0.105, 0.028), q(-0.05, 0.014), q(0.01, 0.004), q(0.07, 0), q(0.115, -0.005), q(0.133, -0.01)],
    [
      [0.02, 0.018],
      [0.045, 0.048],
      [0.069, 0.083],
      [0.078, 0.099],
      [0.076, 0.098],
      [0.052, 0.07],
      [0.005, 0.005],
    ],
    s,
    sk,
    16,
  );
  const hair = c.hair || '#1a1110';
  if (c.beard) G.tube([q(-0.035, 0.05), q(-0.09, 0.066), q(-0.15, 0.06), q(-0.2, 0.05)], [[0.07, 0.05], [0.058, 0.044], [0.035, 0.026], [0.006, 0.006]], s, hair, 12, 3);
  if (!c.bald)
  G.tube(
    c.bun || c.braid
      ? [q(-0.085, -0.055), q(-0.02, -0.04), q(0.05, -0.016), q(0.108, -0.012), q(0.147, -0.014)]
      : [q(-0.05, -0.045), q(0, -0.032), q(0.06, -0.015), q(0.11, -0.012), q(0.147, -0.014)],
    [
      [0.06, 0.045],
      [0.083, 0.083],
      [0.087, 0.102],
      [0.064, 0.083],
      [0.004, 0.004],
    ],
    s,
    hair,
    16,
  );
  if (c.bun)
    G.tube(
      [q(0.03, -0.1), q(0.02, -0.13), q(0.0, -0.165)],
      [
        [0.02, 0.02],
        [0.052, 0.052],
        [0.012, 0.012],
      ],
      s,
      hair,
      12,
    );
  if (c.braid)
    G.tube(
      [q(-0.03, -0.1), q(-0.16, -0.13), a(C, -0.12, -0.13), a(H, 0.22, -0.125)],
      [
        [0.04, 0.035],
        [0.034, 0.03],
        [0.028, 0.024],
        [0.01, 0.01],
      ],
      s,
      hair,
      10,
    );
  G.tube(
    [q(0.03, 0.094), q(-0.012, 0.122), q(-0.026, 0.126), q(-0.034, 0.1)],
    [
      [0.007, 0.007],
      [0.011, 0.012],
      [0.015, 0.011],
      [0.011, 0.006],
    ],
    s,
    sk,
    8,
    2,
  );
  for (const e of [-1, 1]) {
    G.tube(
      [I(0.006, 0.095, e * 0.012), I(0.011, 0.092, e * 0.036), I(0.012, 0.076, e * 0.066)],
      [
        [0.004, 0.004],
        [0.0125, 0.006],
        [0.003, 0.004],
      ],
      UP,
      '#fbf3e2',
      8,
      3,
    );
    G.tube([I(0.016, 0.0995, e * 0.036), I(0.002, 0.0995, e * 0.036)], [[0.0085, 0.004], [0.0085, 0.004]], s, '#1b1210', 8, 1);
    // the long painted lid of a miniature
    G.tube([I(0.013, 0.1, e * 0.01), I(0.025, 0.098, e * 0.036), I(0.017, 0.076, e * 0.076)], [[0.003, 0.003], [0.0045, 0.004], [0.002, 0.003]], UP, '#1b1210', 5, 3);
    G.tube(
      [I(0.04, 0.095, e * 0.012), I(0.053, 0.09, e * 0.038), I(0.043, 0.074, e * 0.068)],
      [
        [0.004, 0.004],
        [0.0055, 0.005],
        [0.003, 0.003],
      ],
      UP,
      hair,
      6,
      2,
    );
    G.tube(
      [I(0.015, 0, e * 0.078), I(-0.025, 0.004, e * 0.076)],
      [
        [0.013, 0.022],
        [0.009, 0.014],
      ],
      s,
      sk,
      8,
      2,
    );
  }
  G.tube(
    [I(-0.063, 0.088, -0.022), I(-0.069, 0.092, 0), I(-0.063, 0.088, 0.022)],
    [
      [0.005, 0.005],
      [0.007, 0.005],
      [0.005, 0.005],
    ],
    UP,
    '#7a2f2a',
    6,
    2,
  );
  if (c.tache)
    G.tube(
      [I(-0.05, 0.09, -0.036), I(-0.042, 0.102, 0), I(-0.05, 0.09, 0.036)],
      [
        [0.004, 0.004],
        [0.009, 0.007],
        [0.004, 0.004],
      ],
      UP,
      hair,
      6,
      2,
    );
  if (c.turban) {
    G.tube([q(0.036, -0.004), q(0.066, -0.008), q(0.105, -0.014), q(0.15, -0.02), q(0.168, -0.022)], [[0.092, 0.111], [0.112, 0.132], [0.114, 0.134], [0.07, 0.085], [0.006, 0.006]], s, [c.turban, 4], 18, 4);
    G.tube([I(0.09, -0.12, 0.03), I(0.0, -0.17, 0.045), a(C, -0.02, -0.15).addScaledVector(s, 0.06)], [[0.03, 0.02], [0.034, 0.014], [0.044, 0.01]], s, [c.turban, 4], 8, 3);
  }
  // ear rings
  if (c.ring) for (const e of [-1, 1]) G.tube([I(-0.03, 0.012, e * 0.086), I(-0.058, 0.012, e * 0.086)], [[0.007, 0.014], [0.007, 0.014]], s, '#f0c14a', 8, 1);
  if (c.band)
    G.tube(
      [q(0.034, -0.004), q(0.062, -0.007)],
      [
        [0.0915, 0.1105],
        [0.0895, 0.109],
      ],
      s,
      c.band,
      16,
      1,
    );
}
export function body(poses, c, centre = V()) {
  const g = new T.BufferGeometry(),
    out = poses.map((p) => {
      const G = new Geo();
      draw(G, p, c);
      for (let i = 0; i < G.p.length; i += 3) {
        G.p[i] -= centre.x;
        G.p[i + 1] -= centre.y;
        G.p[i + 2] -= centre.z;
      }
      return G;
    }),
    F = (a) => new T.Float32BufferAttribute(a, 3);
  g.setAttribute('position', F(out[0].p));
  g.setAttribute('normal', F(out[0].n));
  g.setAttribute('color', F(out[0].c));
  g.setAttribute('cloth', F(out[0].q));
  g.setIndex(out[0].i);
  if (out.length > 1) {
    g.morphAttributes.position = out.slice(1).map((o) => F(o.p));
    g.morphAttributes.normal = out.slice(1).map((o) => F(o.n));
  }
  return g;
}
export function repose(g, p, c) {
  const G = new Geo();
  draw(G, p, c);
  g.attributes.position.array.set(G.p);
  g.attributes.normal.array.set(G.n);
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
}

/* ---- rings of people holding shoulders, each ring standing on the one below ---- */
export const TH = 1.4,
  RING = [
    [9, 0.98],
    [6, 0.68],
    [4, 0.45],
    [3, 0.31],
    [1, 0],
  ],
  DIP = 0.3;
export function team(pal) {
  const out = [],
    pos = (k, i) => {
      const [n, r] = RING[k],
        a = (i / n) * PI * 2 + k * 0.35 + 0.2;
      return V(Math.cos(a) * r, 0, Math.sin(a) * r);
    };
  RING.forEach(([n], k) => {
    for (let i = 0; i < n; i++) {
      const y = k * TH,
        top = k === 4,
        p = pos(k, i),
        o = top ? V(0, 0, 1) : p.clone().normalize(),
        f = top ? V(0.12, 0, 1) : o.clone().negate(),
        s = V().crossVectors(f, UP).normalize(),
        ft = top ? V() : o.clone().multiplyScalar(k ? RING[k - 1][1] * 0.86 : 1.06),
        feet = [-1, 1].map((e) =>
          ft
            .clone()
            .addScaledVector(s, e * (top ? 0.16 : k ? 0.13 : 0.17))
            .setY(y),
        );
      const grip = (d) =>
          [-1, 1].map((e) => {
            const q = pos(k, (i + 1) % n),
              z = pos(k, (i - 1 + n) % n),
              w = p.clone().addScaledVector(s, e),
              t = q.distanceTo(w) < z.distanceTo(w) ? q : z;
            return p
              .clone()
              .addScaledVector(t.clone().sub(p), n < 4 ? 0.74 : 0.84)
              .addScaledVector(o, 0.1)
              .setY(y + 1.41 - d);
          }),
        reach = (u) => (sh, e) =>
          sh
            .clone()
            .addScaledVector(e, 0.1)
            .addScaledVector(f, 0.12)
            .setY(y + u);
      const c = pal(k, i),
        low = k ? 0.07 : DIP,
        P = (d) => ({
          feet,
          hands: top ? reach(1.86 - d * 0.5) : grip(d),
          f,
          crouch: d - (k ? 0.01 : -0.035),
          lean: top ? 0 : (k ? 0.08 : 0.17) + d * 0.35,
          look: top ? 0.45 : i % 3 === 1 ? 0.28 : k ? 0 : -0.15,
          back: 0.3,
          out: k ? 0.35 : 0.75,
        }),
        // sprawling, for the fall and the heap
        fl = {
          feet: feet.map((q, j) => q.clone().addScaledVector(s, (j ? 1 : -1) * (0.2 + (i % 3) * 0.06)).addScaledVector(f, j ? 0.3 : -0.16).addScaledVector(UP, j ? 0.14 : 0)),
          hands: (sh, e, g, n) => sh.clone().addScaledVector(e, n ? 0.24 : 0.42).addScaledVector(f, 0.12).addScaledVector(UP, n ? 0.42 : i % 2 ? 0.12 : -0.24),
          f, crouch: 0.02, lean: -0.05, look: 0.2,
          base: feet[0].clone().add(feet[1]).multiplyScalar(0.5),
        },
        // sitting on the ground, holding his head
        sit = {
          feet: feet.map((q, j) => q.clone().addScaledVector(s, (j ? 1 : -1) * 0.1).addScaledVector(f, 0.46 + j * 0.08)),
          hands: (sh, e, g, n) => (n || i % 3 === 0 ? sh.clone().addScaledVector(e, -0.05).addScaledVector(f, 0.06).addScaledVector(UP, 0.27) : sh.clone().addScaledVector(e, 0.2).addScaledVector(f, -0.12).addScaledVector(UP, -0.46)),
          f, crouch: 0.76, back: 0, lean: i % 2 ? 0.2 : -0.12, look: i % 3 ? 0.1 : -0.3, out: 0.3,
          base: feet[0].clone().add(feet[1]).multiplyScalar(0.5),
        };
      const mid = V((ft.x + p.x) / 2, y + 0.9, (ft.z + p.z) / 2);
      out.push({ k, i, geo: body([P(0), P(low / 2), P(low), fl, sit], c, mid), home: mid, o, f });
    }
  });
  return out;
}
/* ---- people watching: five natural things to do, each with a second pose to move between ---- */
// size makes children and shorter or taller people. kind 5 plays a drum.
export function watcher(x, z, f, c, kind, y = 0, size = 1) {
  f = f.clone().normalize();
  const s = V().crossVectors(f, UP).normalize(),
    P = V(x, y, z),
    feet = [-1, 1].map((e) =>
      P.clone()
        .addScaledVector(s, e * 0.11)
        .addScaledVector(f, e * 0.04),
    ),
    K = [
      (b) => (h, e, f) =>
        h
          .clone()
          .addScaledVector(e, 0.16)
          .addScaledVector(f, 0.12)
          .addScaledVector(UP, b ? 0.46 : 0.3),
      (b) => (h, e, f) =>
        P.clone()
          .addScaledVector(e, b ? 0.14 : 0.025)
          .addScaledVector(f, 0.34)
          .setY(y + 1.32),
      (b) => (h, e, f, k) =>
        k
          ? h
              .clone()
              .addScaledVector(e, 0.1)
              .addScaledVector(f, 0.1)
              .addScaledVector(UP, b ? 0.5 : 0.32)
          : P.clone()
              .addScaledVector(e, 0.23)
              .addScaledVector(f, 0.02)
              .setY(y + 0.96),
      (b) => (h, e, f, k) =>
        k
          ? P.clone()
              .addScaledVector(e, 0.06)
              .addScaledVector(f, 0.36)
              .setY(y + 1.58 + b * 0.04)
          : P.clone()
              .addScaledVector(e, 0.19)
              .addScaledVector(f, 0.08)
              .setY(y + 0.86),
      (b) => (h, e, f) =>
        P.clone()
          .addScaledVector(e, 0.1)
          .addScaledVector(f, 0.16 + b * 0.04)
          .setY(y + 1.5),
      (b) => (h, e, f, k) => P.clone().addScaledVector(e, (k ? b : 1 - b) * 0.1 + 0.3).addScaledVector(f, 0.24).setY(y + 1.06),
      // hiding the eyes, but peeping
      (b) => (h, e, f, k) => P.clone().addScaledVector(e, 0.045).addScaledVector(f, 0.15).setY(y + 1.6 + (k ? b * 0.04 : 0)),
      // steadying a water pot on the head
      (b) => (h, e, f, k) => (k ? P.clone().addScaledVector(e, 0.13).setY(y + 1.84) : P.clone().addScaledVector(e, 0.23).addScaledVector(f, 0.05 * b).setY(y + 0.95)),
    ][kind];
  const g = body(
    [0, 1].map((b) => ({ feet, hands: K(b), f, crouch: b * 0.035 - 0.012, look: kind === 7 ? 0.05 : kind === 6 ? 0.1 : 0.34, lean: -0.03 })),
    c,
  );
  if (size !== 1) for (const A of [g.attributes.position, ...g.morphAttributes.position]) for (let i = 0; i < A.count; i++) A.setXYZ(i, x + (A.getX(i) - x) * size, y + (A.getY(i) - y) * size, z + (A.getZ(i) - z) * size);
  return g;
}
