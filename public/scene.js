// The painting: sky, hills, havelis, trees, the crowd and the people of the pyramid.
import { V, hue, team, watcher } from './body.js';
const T = window.THREE,
  PI = Math.PI;
let sd = 5;
const R = (a = 0, b = 1) => {
    sd = (sd * 16807) % 2147483647;
    return a + ((b - a) * sd) / 2147483647;
  };
const put = (S, g, m, x = 0, y = 0, z = 0, sh = false) => {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = sh;
  S.add(o);
  return o;
};
const VS = (extra) =>
  `attribute vec3 color,cloth;varying vec3 n,v,k,q;varying float y;\n#include <morphtarget_pars_vertex>\nvoid main(){k=color;q=cloth;vec3 objectNormal=normal;\n#include <morphnormal_vertex>\nvec3 transformed=position;\n#include <morphtarget_vertex>\n${extra}vec4 m=modelViewMatrix*vec4(transformed,1.);n=normalMatrix*objectNormal;v=-m.xyz;y=(modelMatrix*vec4(transformed,1.)).y;gl_Position=projectionMatrix*m;}`;
const shade = (frag, u = {}, extra = '', o = {}) =>
  new T.ShaderMaterial({
    uniforms: Object.fromEntries(Object.entries(u).map(([a, b]) => [a, { value: b }])),
    vertexShader: VS(extra),
    fragmentShader: 'varying vec3 n,v,k,q;varying float y;' + frag,
    morphTargets: true,
    morphNormals: true,
    ...o,
  });
export const potGeo = () =>
  new T.LatheGeometry(
    [
      [0, -0.3],
      [0.15, -0.29],
      [0.3, -0.13],
      [0.33, 0.03],
      [0.25, 0.18],
      [0.14, 0.24],
      [0.15, 0.28],
      [0.21, 0.33],
      [0.2, 0.36],
    ].map((a) => new T.Vector2(...a)),
    28,
  );
const line = (a, b, sag, n, cb) => {
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        p = a.clone().lerp(b, k);
      p.y -= sag * 4 * k * (1 - k);
      cb(p, i);
    }
  },
  dots = (S, a, b, sag, n, cols, r, mk) => {
    const by = cols.map(() => []);
    line(a, b, sag, n, (p, i) => by[i % cols.length].push(p));
    by.forEach((ps, j) => {
      const m = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), mk(cols[j]), ps.length),
        q = new T.Matrix4();
      ps.forEach((p, i) => m.setMatrixAt(i, q.makeTranslation(p.x, p.y, p.z)));
      S.add(m);
    });
  };
const canvas = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding;
  t.anisotropy = 8;
  return t;
};
const mix = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
const POT = V(0, 8.0, 0.2);

const INK = '#4a2418';
function P(g) {
  const q = {
    path(f, fill, lw = 3) {
      g.beginPath();
      f(g);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (lw) {
        g.lineWidth = lw;
        g.strokeStyle = INK;
        g.stroke();
      }
    },
    rect(x, y, w, h, c, lw = 3) {
      q.path(() => g.rect(x, y, w, h), c, lw);
    },
    flower(x, y, r, c, d = '#c9302c') {
      g.fillStyle = c;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.ellipse(
          x + Math.cos((i * PI) / 3) * r * 0.62,
          y + Math.sin((i * PI) / 3) * r * 0.62,
          r * 0.42,
          r * 0.3,
          (i * PI) / 3,
          0,
          7,
        );
        g.fill();
      }
      g.fillStyle = d;
      g.beginPath();
      g.arc(x, y, r * 0.26, 0, 7);
      g.fill();
    },
    arch(x, y, w, h, c) {
      const f = () => {
        g.moveTo(x - w / 2, y);
        g.lineTo(x - w / 2, y - h * 0.58);
        const n = 5;
        for (let i = 0; i < n; i++) {
          const a = i / n,
            b = (i + 1) / n,
            px = x - (w / 2) * (1 - b),
            py = y - h * 0.58 - h * 0.42 * Math.sin((b * PI) / 2);
          g.quadraticCurveTo(x - (w / 2) * (1 - a) + w * 0.004, py - 1, px, py);
        }
        for (let i = 0; i < n; i++) {
          const b = 1 - (i + 1) / n,
            px = x + (w / 2) * (1 - b),
            py = y - h * 0.58 - h * 0.42 * Math.sin((b * PI) / 2),
            oy = y - h * 0.58 - h * 0.42 * Math.sin(((b + 1 / n) * PI) / 2);
          g.quadraticCurveTo(px, oy - 1, px, py);
        }
        g.lineTo(x + w / 2, y);
        g.closePath();
      };
      q.path(f, c, 4);
    },
    band(x, y, w, h, c, d) {
      q.rect(x, y, w, h, c, 2.5);
      const n = Math.max(5, Math.round(w / (h * 1.5)));
      for (let i = 0; i < n; i++) q.flower(x + ((i + 0.5) * w) / n, y + h / 2, h * 0.36, d, '#f0c14a');
    },
    chhatri(x, y, w, dome) {
      for (const e of [-0.4, -0.14, 0.14, 0.4]) q.rect(x + e * w - w * 0.035, y - w * 0.62, w * 0.07, w * 0.62, '#f7ead0', 2.5);
      q.rect(x - w * 0.58, y - w * 0.72, w * 1.16, w * 0.11, '#c65a3a', 2.5);
      q.path(
        () => {
          g.moveTo(x - w * 0.46, y - w * 0.72);
          g.bezierCurveTo(x - w * 0.5, y - w * 1.12, x - w * 0.2, y - w * 1.24, x, y - w * 1.27);
          g.bezierCurveTo(x + w * 0.2, y - w * 1.24, x + w * 0.5, y - w * 1.12, x + w * 0.46, y - w * 0.72);
          g.closePath();
        },
        dome,
        3,
      );
      g.strokeStyle = INK + '55';
      g.lineWidth = 2;
      for (const e of [-0.22, 0, 0.22]) {
        g.beginPath();
        g.moveTo(x + e * w * 1.2, y - w * 0.72);
        g.quadraticCurveTo(x + e * w * 1.3, y - w * 1.05, x, y - w * 1.26);
        g.stroke();
      }
      q.rect(x - 2.5, y - w * 1.46, 5, w * 0.2, '#e2a72e', 1.5);
      q.path(() => g.arc(x, y - w * 1.36, w * 0.05, 0, 7), '#e2a72e', 2);
    },
  };
  return q;
}
// What is going on in a window: someone looking out, a parrot, a lamp, shutters or curtains.
function windowLife(g, q, x, y, b, k) {
  const h = b - 44 - y;
  if (k === 0) { // a face in profile
    const e = R() < 0.5 ? 1 : -1, skin = ['#b0734a', '#c98d5f', '#8a5534'][(R() * 3) | 0], cloth = ['#e9b23a', '#d2452f', '#e8a08a', '#4f9a5c'][(R() * 4) | 0], cy = b - 44 - h * 0.36, r = 17;
    q.path(() => { g.moveTo(x - 30, b - 40); g.quadraticCurveTo(x - 26, cy + r + 4, x, cy + r); g.quadraticCurveTo(x + 26, cy + r + 4, x + 30, b - 40); g.closePath(); }, cloth, 2.5);
    q.path(() => { g.moveTo(x - e * 14, cy - 12); g.quadraticCurveTo(x + e * 8, cy - 22, x + e * 13, cy - 6); g.lineTo(x + e * 21, cy + 4); g.lineTo(x + e * 14, cy + 6); g.quadraticCurveTo(x + e * 14, cy + 17, x + e * 4, cy + 18); g.lineTo(x - e * 8, cy + 22); g.closePath(); }, skin, 2.5);
    q.path(() => { g.moveTo(x + e * 11, cy - 11); g.quadraticCurveTo(x - e * 2, cy - 32, x - e * 19, cy - 10); g.quadraticCurveTo(x - e * 24, cy + 16, x - e * 12, cy + 24); g.quadraticCurveTo(x - e * 8, cy, x + e * 11, cy - 11); }, R() < 0.5 ? cloth : '#1a1110', 2.5);
    g.fillStyle = '#fbf3e2'; g.beginPath(); g.ellipse(x + e * 6, cy - 2, 6.5, 3.4, 0, 0, 7); g.fill(); g.fillStyle = '#1a1110'; g.beginPath(); g.arc(x + e * 7, cy - 2, 2.6, 0, 7); g.fill();
  } else if (k === 1) { // parrot on a ring
    const cy = y + h * 0.56; g.strokeStyle = '#e9b23a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x, cy - 30); g.stroke(); g.beginPath(); g.arc(x, cy, 30, 0, 7); g.stroke();
    q.path(() => { g.moveTo(x - 6, cy - 22); g.quadraticCurveTo(x + 16, cy - 26, x + 13, cy + 2); g.quadraticCurveTo(x + 8, cy + 26, x + 14, cy + 52); g.quadraticCurveTo(x - 6, cy + 30, x - 10, cy - 2); g.closePath(); }, '#63ad5a', 2.5); g.fillStyle = '#d2452f'; g.beginPath(); g.arc(x - 9, cy - 13, 6, 0, 7); g.fill();
  } else if (k === 2) { // hanging lamp
    const cy = y + h * 0.5; g.strokeStyle = '#e9b23a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x, cy); g.stroke(); g.fillStyle = 'rgba(255,214,110,.3)'; g.beginPath(); g.arc(x, cy + 10, 34, 0, 7); g.fill(); q.path(() => { g.moveTo(x - 17, cy + 8); g.quadraticCurveTo(x, cy + 36, x + 17, cy + 8); g.closePath(); }, '#e9b23a', 2.5); g.fillStyle = '#fff1c0'; g.beginPath(); g.ellipse(x, cy, 5, 10, 0, 0, 7); g.fill();
  } else if (k === 3) { // shutters
    q.rect(x - 43, y + h * 0.36, 42, h * 0.64, '#b5632f', 2.5); q.rect(x + 1, y + h * 0.36, 42, h * 0.64, '#b5632f', 2.5); g.strokeStyle = INK; g.lineWidth = 2; for (let v = y + h * 0.42; v < b - 48; v += 11) { g.beginPath(); g.moveTo(x - 37, v); g.lineTo(x - 7, v); g.moveTo(x + 7, v); g.lineTo(x + 37, v); g.stroke(); }
  } else if (k === 4) for (const e of [-1, 1]) q.path(() => { g.moveTo(x + e * 43, y + h * 0.3); g.quadraticCurveTo(x + e * 4, y + h * 0.5, x + e * 30, b - 46); g.lineTo(x + e * 43, b - 44); g.closePath(); }, '#e8a08a', 2);
}
// The other side of the lane: an old wooden chawl with long balconies, a tiled roof and a shop below.
const chawl = (rails) => canvas(1000, 1180, (g) => {
  sd = 23;
  const q = P(g), floors = [[270, 530], [530, 800]];
  const rail = (y) => { q.rect(24, y - 92, 952, 13, '#8a4a2b', 3); q.rect(24, y - 14, 952, 18, '#8a4a2b', 3); for (let x = 34; x < 970; x += 24) q.rect(x, y - 80, 9, 66, '#c98a55', 2); };
  if (rails) { floors.forEach(([, y]) => rail(y)); for (const [x, c, w] of [[150, '#d2452f', 78], [236, '#fbf0d8', 60], [700, '#2b7260', 92]]) q.path(() => { g.moveTo(x, 446); g.lineTo(x + w, 446); g.lineTo(x + w - 5, 520); g.quadraticCurveTo(x + w / 2, 508, x + 3, 522); g.closePath(); }, c, 3); return; }
  q.rect(50, 260, 900, 920, '#e7b796', 4);
  floors.forEach(([y, b], f) => {
    q.rect(50, y, 900, b - y, f ? '#e9c9a0' : '#dca98a', 3);
    for (let i = 0; i < 5; i++) { const x = 140 + i * 180, k = (i * 2 + f * 3) % 5; if (k === 0 || k === 3) { q.rect(x - 40, y + 52, 80, b - y - 52, k ? '#2b6b58' : '#1f5673', 4); q.rect(x - 32, y + 62, 30, b - y - 78, k ? '#3c8570' : '#2f7396', 2); q.rect(x + 3, y + 62, 30, b - y - 78, k ? '#3c8570' : '#2f7396', 2); } else { q.rect(x - 44, y + 60, 88, 118, '#4a2418', 4); windowLife(g, q, x, y + 40, y + 222, k === 1 ? 0 : k === 2 ? 3 : 4); q.rect(x - 52, y + 176, 104, 12, '#8a4a2b', 3); } }
    for (const x of [50, 230, 410, 590, 770, 936]) q.rect(x, y, 16, b - y, '#8a4a2b', 3);
    for (let x = 66; x < 936; x += 60) q.path(() => { g.moveTo(x, y); g.quadraticCurveTo(x + 30, y + 46, x + 60, y); }, '#a85a34', 2.5);
  });
  // tiled roof
  q.path(() => { g.moveTo(150, 70); g.lineTo(850, 70); g.lineTo(995, 272); g.lineTo(5, 272); g.closePath(); }, '#b8482c', 4);
  for (let r = 0; r < 6; r++) { const y = 96 + r * 32, k = (y - 70) / 202, a = 150 - 145 * k, w = 700 + 290 * k; for (let x = a; x < a + w - 12; x += 30) q.path(() => { g.moveTo(x, y - 16); g.quadraticCurveTo(x + 15, y + 26, x + 30, y - 16); }, R() < 0.2 ? '#d9764a' : R() < 0.3 ? '#9c3a24' : '#c65a3a', 2); }
  q.rect(140, 58, 720, 16, '#8a4a2b', 3);
  // shop: striped awning, sacks and pots
  q.rect(80, 830, 540, 300, '#5c2a1c', 4); q.rect(700, 850, 170, 280, '#2b6b58', 4); q.rect(716, 868, 64, 250, '#3c8570', 2); q.rect(792, 868, 64, 250, '#3c8570', 2);
  for (let i = 0; i < 4; i++) { q.rect(110, 900 + i * 62, 480, 8, '#8a4a2b', 2); for (let x = 130; x < 570; x += 44) q.path(() => g.ellipse(x, 884 + i * 62, 14, 16, 0, 0, 7), ['#e9b23a', '#b8482c', '#fbf0d8', '#4f9a5c'][(R() * 4) | 0], 2); }
  for (let i = 0; i < 10; i++) q.path(() => { const x = 60 + i * 58; g.moveTo(x + 8, 806); g.lineTo(x + 58, 806); g.lineTo(x + 58, 890); g.quadraticCurveTo(x + 29, 922, x, 890); g.closePath(); }, i % 2 ? '#fbf0d8' : '#d2452f', 3);
  q.rect(20, 1120, 960, 60, '#c98a55', 4);
});
const banana = canvas.bind(null, 700, 900, (g) => {
  sd = 12;
  const q = P(g);
  for (const [x, lean, h] of [[300, -30, 430], [420, 40, 520], [360, 0, 640]]) {
    q.path(() => { g.moveTo(x - 26, 900); g.quadraticCurveTo(x - 20 + lean * 0.3, 900 - h * 0.5, x + lean - 12, 900 - h); g.lineTo(x + lean + 12, 900 - h); g.quadraticCurveTo(x + 24 + lean * 0.3, 900 - h * 0.5, x + 30, 900); g.closePath(); }, '#a9b765', 3.5);
    for (const [a, l] of [[-2.75, 250], [-0.4, 250], [-2.3, 280], [-0.85, 270], [-1.95, 260], [-1.2, 260]]) {
      const tx = x + lean, ty = 900 - h, A = a + R(-0.1, 0.1), ex = tx + Math.cos(A) * l, ey = ty + Math.sin(A) * l * 0.75 + l * 0.32, mx = tx + Math.cos(A) * l * 0.55, my = ty + Math.sin(A) * l * 0.95, nx = -Math.sin(A) * 46, ny = Math.cos(A) * 46;
      q.path(() => { g.moveTo(tx, ty); g.quadraticCurveTo(mx + nx, my + ny, ex, ey); g.quadraticCurveTo(mx - nx, my - ny, tx, ty); }, ['#3f8a58', '#5fa85c', '#2f7a54'][(R() * 3) | 0], 3.5);
      g.strokeStyle = '#cfe08f'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      g.strokeStyle = 'rgba(20,60,40,.45)'; g.lineWidth = 2; for (let k = 0.15; k < 0.92; k += 0.075) { const c = (p0, p1, p2) => (1 - k) ** 2 * p0 + 2 * k * (1 - k) * p1 + k * k * p2, px = c(tx, mx, ex), py = c(ty, my, ey), w = Math.sin(k * PI) * 0.5; g.beginPath(); g.moveTo(px + nx * w, py + ny * w); g.lineTo(px, py); g.lineTo(px - nx * w, py - ny * w); g.stroke(); }
    }
  }
  for (let i = 0; i < 12; i++) q.path(() => g.ellipse(424 + (i % 4) * 15, 330 + (i >> 2) * 26, 7, 20, 0.35, 0, 7), '#f0c14a', 2.5);
});
// A white cow with a garland and a painted cloth, as in temple hangings.
const cow = canvas.bind(null, 660, 480, (g) => {
  const q = P(g), W = '#fdf6e6';
  const leg = (x, c, l = 0) => { q.path(() => { g.moveTo(x - 20, 290); g.quadraticCurveTo(x - 12, 370, x - 13 + l, 440); g.lineTo(x + 13 + l, 440); g.quadraticCurveTo(x + 14, 370, x + 24, 290); g.closePath(); }, c, 4); q.path(() => { g.moveTo(x - 15 + l, 438); g.lineTo(x + 14 + l, 438); g.lineTo(x + 17 + l, 460); g.lineTo(x - 20 + l, 460); g.closePath(); }, '#5a4038', 3); };
  leg(300, '#e6dac4', 8); leg(478, '#e6dac4', -10);
  g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.moveTo(560, 190); g.bezierCurveTo(606, 220, 592, 300, 600, 340); g.stroke(); g.strokeStyle = W; g.lineWidth = 7; g.stroke(); q.path(() => { g.moveTo(592, 332); g.quadraticCurveTo(576, 380, 602, 404); g.quadraticCurveTo(622, 376, 608, 332); g.closePath(); }, '#3a2a24', 3);
  leg(248, W); leg(530, W, 4);
  q.path(() => { g.moveTo(212, 156); g.bezierCurveTo(232, 92, 292, 88, 306, 146); g.bezierCurveTo(390, 158, 470, 140, 534, 166); g.bezierCurveTo(574, 184, 572, 250, 558, 318); g.bezierCurveTo(520, 342, 470, 330, 436, 322); g.bezierCurveTo(380, 342, 300, 342, 258, 318); g.bezierCurveTo(222, 306, 206, 280, 200, 252); g.bezierCurveTo(184, 262, 168, 232, 172, 200); g.closePath(); }, W, 4.5);
  q.path(() => { g.moveTo(322, 148); g.quadraticCurveTo(400, 158, 476, 148); g.lineTo(486, 286); g.quadraticCurveTo(400, 304, 316, 286); g.closePath(); }, '#d2452f', 4);
  q.path(() => { g.moveTo(317, 262); g.quadraticCurveTo(400, 280, 485, 262); g.lineTo(486, 286); g.quadraticCurveTo(400, 304, 316, 286); g.closePath(); }, '#e9b23a', 3);
  for (let i = 0; i < 12; i++) q.flower(346 + (i % 4) * 36, 178 + ((i / 4) | 0) * 30, 9, '#f6d77a', '#8c2233');
  q.path(() => { g.moveTo(186, 116); g.bezierCurveTo(168, 84, 176, 56, 204, 40); g.bezierCurveTo(194, 66, 200, 92, 206, 116); g.closePath(); }, '#e9b23a', 3.5);
  q.path(() => { g.moveTo(216, 158); g.bezierCurveTo(206, 116, 166, 106, 146, 120); g.bezierCurveTo(118, 136, 98, 176, 74, 204); g.bezierCurveTo(62, 222, 76, 238, 98, 232); g.bezierCurveTo(132, 226, 160, 220, 180, 206); g.bezierCurveTo(204, 194, 218, 180, 216, 158); g.closePath(); }, W, 4.5);
  q.path(() => { g.moveTo(160, 114); g.bezierCurveTo(138, 88, 140, 58, 162, 38); g.bezierCurveTo(158, 66, 168, 88, 180, 110); g.closePath(); }, '#e9b23a', 3.5);
  q.path(() => { g.moveTo(200, 136); g.bezierCurveTo(226, 126, 248, 140, 252, 164); g.bezierCurveTo(230, 170, 208, 162, 200, 136); g.closePath(); }, '#f1c4b0', 3.5);
  q.path(() => { g.moveTo(74, 204); g.quadraticCurveTo(62, 222, 78, 234); g.quadraticCurveTo(100, 236, 108, 222); g.quadraticCurveTo(100, 204, 86, 192); g.closePath(); }, '#e8a08a', 3);
  g.fillStyle = INK; g.beginPath(); g.ellipse(82, 214, 4, 3, 0, 0, 7); g.fill();
  q.path(() => { g.moveTo(122, 172); g.quadraticCurveTo(140, 152, 166, 162); g.quadraticCurveTo(146, 180, 122, 172); }, '#fffaf0', 3.5); g.fillStyle = '#1a1110'; g.beginPath(); g.arc(144, 165, 7.5, 0, 7); g.fill();
  q.flower(158, 136, 12, '#d2452f', '#f0c14a');
  for (let i = 0; i <= 11; i++) { const k = i / 11; q.flower(222 - 34 * Math.sin(k * PI) + k * 34, 168 + k * 116, 15, i % 2 ? '#e8862e' : '#f0c14a', '#b8482c'); }
});
function haveli(w, h, floors, wall, wall2, bay, seed) {
  return canvas(w, h, (g) => {
    sd = seed;
    const q = P(g),
      top = 330,
      fh = (h - top - 60) / floors,
      x0 = 46,
      W = w - 92;
    q.rect(x0, top, W, h - top, wall, 4);
    const n = Math.round(W / 158),
      C = ['#8c2233', '#1f5673', '#2b6b58', '#a8442a'];
    for (let f = 0; f < floors; f++) {
      const y = top + f * fh;
      q.band(x0, y + 6, W, 30, wall2, '#b8412f');
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i + 0.5) * W) / n,
          b = y + fh - 14;
        q.rect(x - 62, y + 48, 124, fh - 62, mix(wall, '#ffffff', 0.35), 2.5);
        if (f === floors - 1 && i === n >> 1) {
          q.arch(x, h - 60, 104, fh - 66, '#5c2a1c');
          q.arch(x, h - 60, 78, fh - 92, '#3a1710');
          continue;
        }
        q.arch(x, b, 92, fh - 78, C[(i * 2 + f) % 4]);
        q.path(
          () => {
            g.moveTo(x - 43, y + 74 + fh * 0.2);
            g.quadraticCurveTo(x - 10, y + fh * 0.5, x - 34, b - 46);
            g.lineTo(x - 43, b - 44);
            g.closePath();
          },
          '#e9b23a',
          2,
        );
        windowLife(g, q, x, y + 74, b, (R() * 8) | 0);
        q.rect(x - 50, b - 44, 100, 44, '#f7ead0', 2.5);
        g.strokeStyle = '#b8412f';
        g.lineWidth = 2;
        for (let a = -44; a < 44; a += 14) {
          g.beginPath();
          g.moveTo(x + a, b - 40);
          g.lineTo(x + a + 14, b - 4);
          g.moveTo(x + a + 14, b - 40);
          g.lineTo(x + a, b - 4);
          g.stroke();
        }
      }
      q.rect(x0 - 20, y + fh - 14, W + 40, 16, '#c65a3a', 3);
    }
    if (bay) {
      const x = x0 + W * bay,
        y = top + fh * 0.2;
      q.rect(x - 88, y + 40, 176, fh * 0.9, '#f2c9a4', 3.5);
      q.arch(x, y + fh * 0.9 + 24, 112, fh * 0.72, '#1f5673');
      q.rect(x - 98, y + fh * 0.9, 196, 26, '#c65a3a', 3);
      q.path(
        () => {
          g.moveTo(x - 80, y + fh * 0.9 + 26);
          g.quadraticCurveTo(x, y + fh * 0.9 + 86, x + 80, y + fh * 0.9 + 26);
        },
        '#e2a72e',
        3,
      );
      q.path(
        () => {
          g.moveTo(x - 106, y + 42);
          g.quadraticCurveTo(x, y - 64, x + 106, y + 42);
          g.closePath();
        },
        '#2b6b58',
        3.5,
      );
    }
    q.rect(x0 - 22, top - 18, W + 44, 24, '#c65a3a', 3);
    for (let x = x0 - 12; x < x0 + W; x += 40)
      q.path(
        () => {
          g.moveTo(x, top - 18);
          g.lineTo(x, top - 46);
          g.quadraticCurveTo(x + 15, top - 72, x + 30, top - 46);
          g.lineTo(x + 30, top - 18);
        },
        wall2,
        2.5,
      );
    q.chhatri(x0 + W * 0.2, top - 40, 150, '#e2a72e');
    q.chhatri(x0 + W * 0.8, top - 40, 150, '#e2a72e');
    q.rect(x0 - 24, h - 62, W + 48, 62, '#d9a77c', 3.5);
  });
}
const mango = (s, k) =>
  canvas(700, 900, (g) => {
    sd = s;
    const q = P(g);
    q.path(
      () => {
        g.moveTo(318, 900);
        g.bezierCurveTo(336, 760, 300, 700, 322, 560);
        g.lineTo(382, 560);
        g.bezierCurveTo(392, 700, 362, 770, 392, 900);
        g.closePath();
      },
      '#7a4a30',
      4,
    );
    for (const [a, b] of [
      [-120, -110],
      [130, -130],
      [10, -170],
    ]) {
      g.lineWidth = 22;
      g.strokeStyle = INK;
      g.beginPath();
      g.moveTo(350, 640);
      g.quadraticCurveTo(350 + a * 0.3, 560, 350 + a, 600 + b);
      g.stroke();
      g.lineWidth = 15;
      g.strokeStyle = '#7a4a30';
      g.stroke();
    }
    const spots = [
      [350, 170, 125],
      [215, 250, 118],
      [490, 245, 120],
      [130, 385, 108],
      [575, 385, 108],
      [350, 330, 135],
      [240, 450, 112],
      [465, 455, 114],
    ];
    for (const [x, y, r] of spots) {
      q.path(
        () => {
          for (let i = 0; i <= 22; i++) {
            const a = (i / 22) * PI * 2,
              d = r * (i % 2 ? 1 : 0.93);
            g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
          }
        },
        ['#1f5a45', '#23614a', '#1c5240'][k],
        3,
      );
      for (let ring = 3; ring > 0; ring--) {
        const n = ring * 6;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * PI * 2 + ring * 0.4,
            d = r * ring * 0.27;
          g.save();
          g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d);
          g.rotate(a);
          g.beginPath();
          g.moveTo(-r * 0.12, 0);
          g.quadraticCurveTo(r * 0.06, -r * 0.1, r * 0.24, 0);
          g.quadraticCurveTo(r * 0.06, r * 0.1, -r * 0.12, 0);
          g.fillStyle = ['#2f7a54', '#4f9a5c', '#7fb768'][(i + ring) % 3];
          g.fill();
          g.restore();
        }
      }
      q.flower(x, y, r * 0.13, '#f6d77a', '#d9742a');
    }
  });
export function painting() {
  const S = new T.Scene(),
    people = [],
    crowd = [],
    cards = [];
  const BRIDGE = 1.98;
  const card = (t, w, h, x, y, z) => {
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.04, depthWrite: false }),
      o = put(S, new T.PlaneGeometry(w, h), m, x, y + h / 2, z);
    o.renderOrder = -100 + z;
    cards.push(o);
    return o;
  };
  put(S, new T.PlaneGeometry(60, 30), new T.MeshBasicMaterial({ color: hue('#17385c') }), 0, 28, -16.5);
  // One curl of a painted cloud: a filled round with a spiral line inside it.
  const curl = (g, x, y, r, dir, fill, ink) => {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill();
    g.lineWidth = Math.max(2, r * 0.07); g.strokeStyle = ink; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r, dir > 0 ? PI * 0.86 : PI * 1.1, dir > 0 ? PI * 1.9 : PI * 2.14); g.stroke();
    g.beginPath();
    for (let i = 0; i <= 34; i++) { const k = i / 34, a = -PI / 2 + dir * (k * PI * 3.1 + 0.4), q = r * (0.74 - k * 0.6); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.stroke();
  };
  card(
    canvas(3072, 1536, (g, w, h) => {
      sd = 41;
      // three washes, worked into each other with thousands of short strokes
      const stops = [[0, '#1d4a72'], [470, '#256084'], [640, '#8fb9ae'], [800, '#e6dfb2'], [980, '#f3d08a'], [1130, '#e8925a'], [h, '#dd7d4c']].map(([y, c]) => [y, new T.Color(c)]);
      const at = (y) => { let i = 0; while (i < stops.length - 2 && y > stops[i + 1][0]) i++; const [a, b] = [stops[i], stops[i + 1]]; return a[1].clone().lerp(b[1], Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])))).getStyle(); };
      for (let y = 0; y < h; y += 4) { g.fillStyle = at(y); g.fillRect(0, y, w, 5); }
      g.lineCap = 'round';
      for (let i = 0; i < 9000; i++) { const y = R(330, h), x = R(-60, w), l = R(24, 120); g.globalAlpha = R(0.1, 0.42); g.strokeStyle = at(y + R(-95, 95)); g.lineWidth = R(1.2, 4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + R(-4, 4), x + l, y + R(-2, 2)); g.stroke(); }
      g.globalAlpha = 1;
      // the roll of monsoon cloud: one ribbon of scrolls, big and small, with a white contour
      const scroll = (x, y, r, e, fill, edge) => {
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill();
        g.strokeStyle = edge; g.lineCap = 'round';
        g.lineWidth = Math.max(3, r * 0.075);
        g.beginPath();
        for (let i = 0; i <= 70; i++) { const k = i / 70, a = (e > 0 ? PI : 0) + e * -k * PI * 4.4, d = r * (1 - k * 0.86); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y - Math.sin(a) * d * -1); }
        g.stroke();
      };
      const ribbon = (y0, rs, fill, edge, k) => {
        const S = []; let x = -90, i = k;
        while (x < w + 160) { const r = rs[i++ % rs.length]; S.push([x + r, y0 + Math.sin(x * 0.0021 + k) * 34 - r * 0.25, r, i % 2 ? 1 : -1]); x += r * 1.72; }
        g.beginPath(); g.moveTo(-20, -20); S.forEach(([a, b]) => g.lineTo(a, b)); g.lineTo(w + 200, -20); g.closePath(); g.fillStyle = fill; g.fill();
        S.forEach((c) => scroll(...c, fill, edge));
      };
      ribbon(300, [96, 52, 118, 70, 44, 104, 60], '#17395c', '#8fb3bd', 0);
      ribbon(170, [84, 120, 58, 98, 66], '#224f78', '#c9d9cf', 2);
      ribbon(40, [110, 70, 92], '#2c6289', '#e9e6cf', 1);
      // white birds crossing
      g.strokeStyle = '#fdf3da'; g.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = 1700 + i * 40 - Math.abs(i - 3) * 6, y = 500 + Math.abs(i - 3) * 24, r = 15; g.lineWidth = 5; g.beginPath(); g.moveTo(x - r, y - 9); g.quadraticCurveTo(x - 5, y - 9, x, y); g.quadraticCurveTo(x + 5, y - 11, x + r, y - 7); g.stroke(); }
    }),
    36, 18, 0, -3, -16,
  );
  const cloud = (s, n) => canvas(900, 330, (g) => {
    sd = s;
    const c = Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return [120 + k * 660, 236 - Math.sin(k * PI) * 78, 46 + Math.sin(k * PI) * 40 + R(-8, 8), k < 0.5 ? 1 : -1]; });
    c.push([360, 222, 62, 1], [560, 226, 56, -1]);
    for (const [grow, col] of [[7, '#33586b'], [0, '#fbeccb']]) { g.fillStyle = col; for (const [x, y, r] of c) { g.beginPath(); g.arc(x, y, r + grow, 0, 7); g.fill(); } g.fillRect(112 - grow, 232, 676 + grow * 2, 50 + grow); g.fillRect(230, 180, 440, 90); }
    for (const [x, y, r, e] of c) curl(g, x, y, r * 0.86, e, '#fbeccb', '#8aa3a0');
    g.clearRect(0, 290, 900, 60);
  });
  // one long thin cloud, drawn as a single curling line of brushwork
  card(canvas(1200, 200, (g) => {
    const tail = (y, x0, x1, k) => { g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + 200, y - 34 * k, x1 - 260, y + 30 * k, x1, y); g.bezierCurveTo(x1 - 260, y + 30 * k + 24, x0 + 200, y - 34 * k + 26, x0, y); g.fillStyle = '#fbeccb'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#5f7f86'; g.stroke(); };
    tail(120, 20, 1180, 1); tail(90, 210, 900, -0.7); tail(146, 380, 1090, 0.6);
    for (const [x, y, r, e] of [[330, 96, 40, 1], [410, 82, 54, 1], [505, 92, 42, -1], [820, 112, 32, -1]]) curl(g, x, y, r, e, '#fbeccb', '#5f7f86');
  }), 4.6, 0.77, 4.0, 6.55, -14.9);
  const clouds = [[-3.7, 6.0, 3.4, 5, 6]].map(([x, y, w, s, n], i) => {
    const o = card(cloud(s, n), w, w * 0.367, x, y, -15 + i * 0.1);
    o.userData.x = x;
    return o;
  });
  const hill = (c, d, s, amp) =>
    canvas(2048, 512, (g, w, h) => {
      sd = s;
      const q = P(g),
        y = (x) => h * 0.42 - Math.sin((x / w) * PI * 3 + s) * amp - Math.sin((x / w) * PI * 7) * amp * 0.3;
      q.path(
        () => {
          g.moveTo(-9, h + 9);
          for (let x = -9; x <= w + 9; x += 16) g.lineTo(x, y(x));
          g.lineTo(w + 9, h + 9);
          g.closePath();
        },
        c,
        4,
      );
      for (let i = 0; i < 210; i++) {
        const x = R(0, w),
          t = y(x),
          v = t + 22 + R() * (h - t - 30);
        g.strokeStyle = d;
        g.lineWidth = 3;
        g.lineCap = 'round';
        for (const e of [-1, 0, 1]) {
          g.beginPath();
          g.moveTo(x, v);
          g.quadraticCurveTo(x + e * 4, v - 10, x + e * 9, v - 15 + Math.abs(e) * 4);
          g.stroke();
        }
        if (i % 4 === 0) q.flower(x + 16, v - 8, 8, ['#f6e3b4', '#e88a6a', '#f0c14a'][i % 3]);
      }
    });
  // far country: pale ridges with tufted trees, a white temple, and two kites up
  const ridge = (c, k, amp, tufts) => canvas(2048, 512, (g, w, h) => {
    sd = 60 + k;
    const q = P(g), y = (x) => 190 - Math.sin(x * 0.0052 + k) * amp - Math.sin(x * 0.0131 + k * 2) * amp * 0.4;
    q.path(() => { g.moveTo(-9, h + 9); for (let x = -9; x <= w + 9; x += 10) g.lineTo(x, y(x)); g.lineTo(w + 9, h + 9); g.closePath(); }, c, 2.5);
    for (let i = 0; i < tufts; i++) { const x = R(0, w), v = y(x) + R(-4, 150), r = R(8, 17); g.strokeStyle = '#7a5a3c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, v); g.lineTo(x, v - r * 1.1); g.stroke(); g.fillStyle = ['#5d8f68', '#7ba873', '#4b7d62'][i % 3]; g.beginPath(); g.ellipse(x, v - r * 1.7, r * 0.9, r, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(50,60,40,.5)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(230,240,180,.55)'; for (let d = 0; d < 6; d++) g.fillRect(x + R(-r, r) * 0.6, v - r * 1.7 + R(-r, r) * 0.6, 2.5, 2.5); }
  });
  card(ridge('#b5bf9c', 1, 40, 60), 40, 8, 0, -1.6, -14.6);
  card(canvas(420, 620, (g) => {
    const q = P(g), W = '#fdf6e6';
    const spire = (x, y, w, h) => { q.path(() => { g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * 0.52, y - h * 0.5, x - w * 0.2, y - h * 0.86, x, y - h); g.bezierCurveTo(x + w * 0.2, y - h * 0.86, x + w * 0.52, y - h * 0.5, x + w / 2, y); g.closePath(); }, W, 4); g.strokeStyle = 'rgba(74,36,24,.45)'; g.lineWidth = 2; for (const e of [-0.26, 0, 0.26]) { g.beginPath(); g.moveTo(x + e * w, y); g.quadraticCurveTo(x + e * w * 0.9, y - h * 0.6, x, y - h); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x - w * 0.46 * (1 - i * 0.12), y - h * i * 0.14); g.lineTo(x + w * 0.46 * (1 - i * 0.12), y - h * i * 0.14); g.stroke(); } q.path(() => g.arc(x, y - h - 8, 9, 0, 7), '#e9b23a', 3); };
    spire(210, 420, 170, 340); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(210, 62); g.lineTo(210, 12); g.stroke(); q.path(() => { g.moveTo(210, 12); g.lineTo(150, 28); g.lineTo(210, 44); g.closePath(); }, '#e8762a', 3);
    spire(100, 450, 110, 170); spire(320, 450, 110, 170);
    q.rect(40, 440, 340, 130, W, 4); for (const x of [95, 210, 325]) q.arch(x, 570, 64, 100, x === 210 ? '#8c2233' : '#c98a55'); q.rect(20, 565, 380, 40, '#ecd9b4', 4);
  }), 1.35, 2.0, -1.55, 1.75, -14.3);
  card(ridge('#a3b98c', 4, 34, 80), 40, 8, 0, -2.75, -14.0);
  const kite = (a, b) => canvas(300, 420, (g) => { const q = P(g); g.strokeStyle = 'rgba(74,36,24,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(150, 120); g.quadraticCurveTo(190, 300, 60, 420); g.stroke(); q.path(() => { g.moveTo(150, 20); g.lineTo(220, 110); g.lineTo(150, 205); g.lineTo(80, 110); g.closePath(); }, a, 4); q.path(() => { g.moveTo(150, 20); g.lineTo(220, 110); g.lineTo(80, 110); g.closePath(); }, b, 3); q.path(() => { g.moveTo(150, 200); g.lineTo(172, 236); g.lineTo(128, 236); g.closePath(); }, a, 3); });
  card(kite('#d2452f', '#f0c14a'), 0.62, 0.87, 2.0, 4.7, -13.9);
  card(kite('#2b7260', '#fbf0d8'), 0.44, 0.62, 2.95, 5.7, -13.9);
  card(hill('#8fb58c', '#6d9a72', 2, 46), 46, 8, 0, -3.1, -13);
  card(hill('#74a26c', '#557f55', 5, 40), 46, 7, 0, -3.2, -10.5);
  // the train from the other game, on a low stone bridge across the fields
  card(canvas(2048, 414, (g, w, h) => {
    const q = P(g), S1 = '#e3cba0';
    q.rect(-9, 26, w + 18, h, S1, 3);
    for (let x = 34; x < w; x += 124) q.arch(x + 30, h + 4, 82, 334, '#86a97e');
    g.strokeStyle = 'rgba(74,36,24,.28)'; g.lineWidth = 2; for (let x = 0; x < w; x += 62) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, 60); g.stroke(); }
    q.rect(-9, 14, w + 18, 16, '#c98a55', 3); q.rect(-9, 6, w + 18, 6, '#6b4a3c', 0);
  }), 26, 2.1, 0, BRIDGE - 2.07, -8.95);
  const train = card(canvas(1900, 340, (g) => {
    const q = P(g), B = '#2a6a8e', D = '#1f4a63', W = '#fdf3da', R1 = '#c0392b', Y = '#f0b93a', base = 300;
    const wheel = (x, r) => { q.path(() => g.arc(x, base - r + 30, r, 0, 7), D, 4); q.path(() => g.arc(x, base - r + 30, r * 0.4, 0, 7), Y, 3); };
    const face = (x, y, i) => { g.save(); g.beginPath(); g.rect(x - 30, y - 60, 60, 74); g.clip(); q.path(() => g.ellipse(x, y + 22, 26, 22, 0, 0, 7), ['#c23b63', '#2f7d5d', '#e8862e', '#fdf3da'][i % 4], 3); q.path(() => g.ellipse(x, y - 14, 15, 18, 0, 0, 7), ['#a9693f', '#8a5230', '#c08355'][i % 3], 3); q.path(() => { g.arc(x, y - 20, 17, Math.PI, 0); g.closePath(); }, ['#1a1110', '#d8453a', '#1a1110', '#f0b93a'][i % 4], 3); g.fillStyle = INK; g.fillRect(x + 4, y - 14, 5, 4); g.restore(); };
    // three coaches
    for (let c = 0; c < 3; c++) {
      const x = 16 + c * 440, w = 416;
      q.rect(x + w - 6, 258, 40, 10, D, 3);
      for (const e of [70, 130, 286, 346]) wheel(x + e, 27);
      q.path(() => { g.moveTo(x, 268); g.lineTo(x, 92); g.quadraticCurveTo(x + 4, 62, x + 40, 58); g.lineTo(x + w - 40, 58); g.quadraticCurveTo(x + w - 4, 62, x + w, 92); g.lineTo(x + w, 268); g.closePath(); }, B, 5);
      q.path(() => { g.moveTo(x + 6, 84); g.quadraticCurveTo(x + 12, 52, x + 46, 48); g.lineTo(x + w - 46, 48); g.quadraticCurveTo(x + w - 12, 52, x + w - 6, 84); g.closePath(); }, W, 4);
      q.rect(x + 3, 214, w - 6, 20, Y, 3);
      for (let i = 0; i < 9; i++) { g.fillStyle = R1; g.beginPath(); g.moveTo(x + 24 + i * 46, 224); g.lineTo(x + 32 + i * 46, 217); g.lineTo(x + 40 + i * 46, 224); g.lineTo(x + 32 + i * 46, 231); g.fill(); }
      for (let i = 0; i < 4; i++) { const u = x + 58 + i * 100; q.arch(u, 200, 70, 96, '#f6d79a'); face(u, 182, i + c * 2); }
    }
    // the engine, with a garland
    const x = 1336;
    for (const [e, r] of [[64, 40], [160, 40], [256, 40], [356, 26], [420, 26]]) wheel(x + e, r);
    q.path(() => g.roundRect(x + 150, 112, 320, 132, 40), R1, 5); q.rect(x + 176, 112, 14, 132, Y, 3); q.rect(x + 300, 112, 14, 132, Y, 3);
    q.path(() => { g.moveTo(x + 352, 116); g.lineTo(x + 344, 44); g.lineTo(x + 330, 28); g.lineTo(x + 412, 28); g.lineTo(x + 398, 44); g.lineTo(x + 390, 116); g.closePath(); }, D, 5); q.rect(x + 326, 20, 90, 16, Y, 4);
    q.path(() => g.arc(x + 246, 112, 26, Math.PI, 0), Y, 4);
    q.rect(x + 4, 66, 158, 190, B, 5); q.rect(x - 8, 48, 184, 22, W, 5); q.arch(x + 84, 178, 88, 88, '#f6d79a'); face(x + 84, 160, 3); q.rect(x + 7, 206, 152, 18, Y, 3);
    q.rect(x + 2, 240, 470, 20, D, 4);
    q.path(() => { g.moveTo(x + 470, 236); g.lineTo(x + 536, 296); g.lineTo(x + 462, 296); g.closePath(); }, Y, 4);
    q.path(() => g.arc(x + 474, 150, 17, 0, 7), '#fffaf0', 4);
    for (let i = 0; i <= 13; i++) { const u = i / 13; q.path(() => g.arc(x + 196 + u * 262, 132 + Math.sin(u * Math.PI) * 44, 11, 0, 7), i % 2 ? '#e8762a' : Y, 2); }
  }), 5.3, 5.3 * 340 / 1900, 0, BRIDGE, -8.9);
  const puffs = [0, 1, 2].map((i) => { const o = card(cloud(3 + i, 3), 0.8, 0.29, 0, BRIDGE + 1, -8.88); o.userData.p = i / 3; return o; });
  train.visible = false; puffs.forEach((o) => (o.visible = false));
  const trainY = train.position.y;
  let trainAt = -14;
  card(haveli(1000, 1500, 4, '#f6e3bd', '#ecc68e', 0.72, 3), 6.1, 9.15, -7.9, -0.35, -7);
  card(chawl(false), 6.3, 7.43, 7.9, -0.35, -7);
  card(chawl(true), 6.3, 7.43, 7.9, -0.35, -6.4);
  card(haveli(760, 1120, 3, '#ddeadb', '#f0d9a8', 0, 14), 4, 5.9, -13.3, -0.3, -8.4);
  card(haveli(760, 1120, 3, '#f6e3bd', '#e9b8a0', 0, 17), 4, 5.9, 13.4, -0.3, -8.4);
  const cypress = (s) => canvas(260, 1000, (g) => { sd = s; const q = P(g); q.rect(116, 880, 28, 120, '#7a4a30', 4); q.path(() => { g.moveTo(130, 20); g.bezierCurveTo(250, 380, 250, 800, 130, 910); g.bezierCurveTo(10, 800, 10, 380, 130, 20); }, '#1f5241', 4); g.save(); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 260; i++) { const y = R(120, 880), m = 100 * Math.sin(((y - 20) / 890) * PI) ** 0.8, x = 130 + R(-m, m); g.strokeStyle = ['#3f8358', '#5fa366', '#16402f'][i % 3]; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (130 - x) * 0.15, y - 16, x + (130 - x) * 0.2, y - 34); g.stroke(); } for (let y = 820, e = 1; y > 200; y -= 74, e = -e) q.flower(130 + e * 52 * Math.sin(((y - 20) / 890) * PI), y, 17, '#f3b7b0', '#c9302c'); g.restore(); });
  for (const [x, h, z] of [[-3.05, 3.3, -9], [-2.35, 2.5, -9.4], [2.7, 3.7, -9]]) card(cypress(7 + x * 3 | 0 || 5), h * 0.27, h, x, 0, z);
  card(mango(4, 0), 3.5, 4.5, -4.5, -0.25, -4.6);
  card(banana(), 3.3, 4.24, 4.35, -0.25, -4.6);
  card(cow(), 2.15, 1.56, 3.05, -0.1, 0.4);
  card(mango(6, 2), 3.8, 4.9, -11.4, -0.3, -4.8);
  card(mango(9, 0), 3.8, 4.9, 11.6, -0.3, -4.8);
  // the paved court they stand on
  card(
    canvas(4096, 300, (g, w, h) => {
      sd = 31;
      const q = P(g);
      q.rect(-9, 8, w + 18, h, '#d99f5c', 5);
      q.rect(-9, 8, w + 18, 26, '#b8512f', 4);
      for (let x = 0; x < w; x += 34) { g.fillStyle = '#f0c987'; g.beginPath(); g.moveTo(x + 17, 13); g.lineTo(x + 25, 21); g.lineTo(x + 17, 29); g.lineTo(x + 9, 21); g.fill(); }
      g.strokeStyle = '#b87a40'; g.lineWidth = 3;
      for (let i = 0, y = 40; y < h; i++, y += 38 + i * 6) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        const step = 150 + i * 34;
        for (let x = (i % 2) * step * 0.5; x < w; x += step) { g.beginPath(); g.moveTo(x + R(-3, 3), y); g.lineTo(x + R(-3, 3), y + 38 + i * 6); g.stroke(); if (R() < 0.3) { g.fillStyle = R() < 0.5 ? '#cf9150' : '#e4b172'; g.fillRect(x + 3, y + 3, step - 6, 32 + i * 6); } }
      }
    }),
    34, 2.5, 0, -2.05, -3,
  );
  // a lotus tank along the front, with stone steps down to it
  card(
    canvas(4096, 260, (g, w, h) => {
      sd = 77;
      const q = P(g);
      q.rect(-9, 6, w + 18, 26, '#e8c48c', 5);
      q.rect(-9, 32, w + 18, 34, '#c98a55', 4);
      g.fillStyle = '#1d4a5e'; g.fillRect(0, 66, w, h);
      g.lineWidth = 3; g.lineCap = 'round';
      for (let r = 0; r < 9; r++) for (let x = (r % 2) * 32 - 40; x < w; x += 64) { g.strokeStyle = r % 3 ? '#3d7d8c' : '#6fa9a6'; g.beginPath(); g.moveTo(x, 86 + r * 21); g.quadraticCurveTo(x + 16, 74 + r * 21, x + 32, 86 + r * 21); g.quadraticCurveTo(x + 48, 98 + r * 21, x + 64, 86 + r * 21); g.stroke(); }
      const pad = (x, y, r) => { q.path(() => { g.ellipse(x, y, r, r * 0.42, 0, 0.25, 6.0); g.lineTo(x, y); g.closePath(); }, R() < 0.5 ? '#2f7a54' : '#4f9a5c', 3); };
      const lotus = (x, y, r) => { for (const [a, l] of [[-1.15, 0.86], [1.15, 0.86], [-0.7, 1], [0.7, 1], [-0.3, 1.08], [0.3, 1.08], [0, 1.1]]) { g.save(); g.translate(x, y); g.rotate(a); q.path(() => { g.moveTo(0, 0); g.quadraticCurveTo(-r * 0.36, -r * l * 0.55, 0, -r * l); g.quadraticCurveTo(r * 0.36, -r * l * 0.55, 0, 0); }, Math.abs(a) > 0.6 ? '#d9607a' : '#f0a3a8', 3); g.restore(); } };
      for (let x = 40; x < w; x += R(150, 330)) { const y = R(120, 205); pad(x - 46, y + 10, R(38, 56)); pad(x + 44, y + 16, R(32, 50)); if (R() < 0.8) lotus(x, y + 10, R(48, 66)); }
    }),
    30, 1.9, 0, -2.12, 2.4,
  );
  const mat = shade(
      'void main(){vec3 N=normalize(n);float f=max(dot(N,normalize(v)),0.);vec3 c=pow(k,vec3(1./2.2));float id=floor(q.z+.5);vec3 gold=vec3(.96,.80,.38);if(id==1.){vec2 p=vec2(q.x*9.,q.y*15.);p.x+=.5*mod(floor(p.y),2.);c=mix(vec3(1.,.95,.83),c,smoothstep(.17,.27,length(fract(p)-.5)));}if(id==2.)c=mix(c,gold,.75*smoothstep(.62,.7,abs(fract(q.y*13.)-.5)*2.));if(id==3.)c*=1.-.24*smoothstep(.7,.95,abs(fract(q.x*6.+q.y*1.1+sin(q.y*7.)*.1)-.5)*2.);if(id==4.){float w=fract(q.x*2.+q.y*16.);c*=1.-.3*smoothstep(.8,.95,abs(w-.5)*2.);c=mix(c,gold,step(abs(w-.5),.07));}c*=mix(.74,1.,smoothstep(.12,.62,f+N.y*.16));vec2 z=floor(gl_FragCoord.xy*.7);c*=.95+.07*fract(sin(dot(z,vec2(12.9,78.2)))*43758.5);gl_FragColor=vec4(c,1.);}',
    ),
    ink = shade('void main(){gl_FragColor=vec4(.27,.13,.085,1.);}', {}, 'transformed+=objectNormal*.0135;\n', {
      side: T.BackSide,
    }),
    both = (g) => [put(S, g, mat), put(S, g, ink)];
  const C = [
      ['#c93a2c', '#e9b23a', '#2b6b58'],
      ['#e39a26', '#8c2233', '#1f5673'],
      ['#2b7260', '#e9b23a', '#c93a2c'],
      ['#28557f', '#e8862e', '#e9b23a'],
      ['#b52a4c', '#f0c14a', '#2b6b58'],
    ],
    sk = ['#b0734a', '#8a5534', '#c98d5f', '#70432b'],
    paint = (g, c) => { const k = hue(c); g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => k.toArray()).flat(), 3)); return g; };
  team((k, i) => {
    const a = C[(k * 2 + i) % 5], n = (i * 2 + k) % 5;
    return {
      skin: sk[(i * 3 + k) % 4],
      wide: k === 0 ? [1.14, 1.02, 1.2, 1.06, 1.1][i % 5] : [1, 0.94, 1.05, 0.98][(i + k) % 4],
      bare: k < 4 && n === 1,
      top: n === 3 ? '#fbf0d8' : a[0],
      topPat: n === 2 ? 1 : n === 4 ? 2 : 0,
      cross: n === 3 ? a[0] : n === 0 ? a[1] : '',
      sash: a[1] === '#8c2233' ? '#8c2233' : a[1],
      band: a[2] === a[0] ? '#e9b23a' : a[1],
      legs: k === 4 ? '#f0c14a' : n === 1 ? '#f0c987' : '#fbf0d8',
      dhoti: true,
      ring: true,
      tache: i % 2 === 0 && k < 4,
      belly: k === 0 && i % 4 === 1,
      bald: k < 3 && i === 3,
      beard: k < 2 && (i === 0 || i === 5),
      hair: k < 2 && i % 5 === 0 ? '#d8d2c6' : '',
    };
  }).forEach((q) => people.push({ ...q, m: both(q.geo) }));
  // The crowd stands in knots of two to four, at two depths. what: man, woman, child or drummer.
  const add = (x, z, kind, what, i, y = 0, size = 1) => {
    const a = C[(i * 2 + (x > 0 ? 1 : 0)) % 5], woman = what === 'woman', young = what === 'child', drum = what === 'drum';
    const look = woman
      ? { top: a[0], topPat: (i % 3) + 0 === 1 ? 2 : 1, legs: a[2], kurta: true, long: true, bun: i % 2 === 0, braid: i % 2 === 1, ring: true }
      : { top: i % 3 === 1 ? '#fbf0d8' : a[0], topPat: i % 3 === 2 ? 2 : 0, cross: i % 3 === 1 ? a[1] : '', legs: i % 4 === 3 ? '#f0c987' : '#fbf0d8', sash: a[1], dhoti: true, turban: young ? '' : ['#d2452f', '#e9b23a', '', '#e8862e'][i % 4], band: young ? a[1] : '', tache: !young && i % 2 === 0, ring: true, bare: young, belly: i % 5 === 2, beard: !young && i % 5 === 3, hair: i % 5 === 3 ? '#d8d2c6' : '', bald: !young && i % 5 === 1 };
    const face = V(-x * 0.9, 0, 1.6 + (i % 3) * 0.5), h = size * (young ? 0.66 : 1 + ((i * 7) % 5 - 2) * 0.03);
    const m = both(watcher(x, z, face, { skin: sk[(i * 3) % 4], wide: woman ? 0.92 : young ? 0.95 : 1 + ((i * 5) % 4) * 0.07, ...look }, drum ? 5 : kind, y, h));
    if (kind === 7) { const f = face.clone().normalize(), g = paint(potGeo(), '#c98a3a'); g.scale(0.62, 0.62, 0.62); g.translate(x + f.x * 0.01, y + 1.99 * h, z); m.push(...both(g)); }
    if (drum) {
      const f = face.clone().normalize(), g = new T.CylinderGeometry(0.17, 0.17, 0.56, 18, 6);
      const A = g.attributes.position; for (let j = 0; j < A.count; j++) { const b = 1 + 0.28 * (1 - (A.getY(j) / 0.28) ** 2); A.setX(j, A.getX(j) * b); A.setZ(j, A.getZ(j) * b); }
      g.rotateZ(PI / 2); g.rotateY(Math.atan2(f.x, f.z)); g.translate(x + f.x * 0.3, y + 0.98, z + f.z * 0.3); g.computeVertexNormals();
      const hide = [-1, 1].map((e) => { const c = new T.CylinderGeometry(0.15, 0.18, 0.04, 18); c.rotateZ(PI / 2 * -e); c.translate(e * 0.29, 0, 0); c.rotateY(Math.atan2(f.x, f.z)); c.translate(x + f.x * 0.3, y + 0.98, z + f.z * 0.3); return c; });
      m.push(...both(paint(g, '#c0392b')), ...hide.flatMap((c) => both(paint(c, '#fbf0d8'))));
    }
    // the shapes that never change still need a second pose, because every crowd mesh is blended
    m.forEach((o) => { const g = o.geometry; if (!g.morphAttributes.position) { g.morphAttributes.position = [g.attributes.position.clone()]; g.morphAttributes.normal = [g.attributes.normal.clone()]; o.updateMorphTargets(); } });
    crowd.push({ m, p: R(0, 6) });
  };
  [[-2.35, 0.75, 0, 'drum'], [-3.15, -0.5, 3, 'man'], [-3.5, 0.1, 1, 'woman'], [-3.95, -0.4, 6, 'man'], [-4.25, 0.45, 0, 'child'], [-5.6, -0.7, 6, 'woman'], [-5.95, 0.0, 3, 'woman'], [-7.0, -0.4, 7, 'woman'], [-7.4, 0.2, 0, 'man'],
   [4.35, -0.8, 2, 'man'], [4.75, 0.0, 0, 'child'], [5.15, -0.45, 7, 'woman'], [5.55, 0.15, 3, 'man'], [6.95, -0.6, 0, 'woman'], [7.35, 0.1, 3, 'man']].forEach(([x, z, kind, what], i) => add(x, z, kind, what, i));
  // neighbours on the roof and the wooden balconies
  [[-7.55, 6.1, -7.4, 1, 'woman', 1], [-7.0, 6.1, -7.4, 0, 'man', 1], [-8.7, 6.1, -7.4, 3, 'woman', 1], [6.35, 3.75, -6.6, 3, 'woman', 0.84], [6.9, 3.75, -6.6, 1, 'woman', 0.84], [8.5, 3.75, -6.6, 0, 'man', 0.84], [7.75, 2.05, -6.6, 0, 'man', 0.86], [5.75, 2.05, -6.6, 1, 'child', 0.95]].forEach(([x, y, z, kind, what, size], i) => add(x, z, kind, what, i + 3, y, size));
  const flat = (c) => new T.MeshBasicMaterial({ color: hue(c) });
  // bamboo poles on both roofs hold the rope; mango leaves hang between the marigolds
  const leafShape = new T.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.1, -0.13, 0, -0.34); leafShape.quadraticCurveTo(-0.1, -0.13, 0, 0);
  const leaves = [];
  for (const e of [-1, 1]) {
    const from = V(e * 6.55, 10.05, -6.8), to = V(0, 8.62, 0.2), foot = e < 0 ? 6.9 : 6.7;
    put(S, new T.PlaneGeometry(0.17, 10.35 - foot), flat(INK), e * 6.55, (10.35 + foot) / 2, -7.6);
    put(S, new T.PlaneGeometry(0.1, 10.3 - foot), flat('#c9a24a'), e * 6.55, (10.3 + foot) / 2, -7.55);
    const flag = new T.Shape(); flag.moveTo(0, 0); flag.quadraticCurveTo(-0.45, 0.06, -0.95, -0.24); flag.quadraticCurveTo(-0.45, -0.3, 0, -0.55);
    put(S, new T.ShapeGeometry(flag), new T.MeshBasicMaterial({ color: hue('#e8762a'), side: T.DoubleSide }), e * 6.55, 10.3, -7.5);
    dots(S, from, to, 0.3, 46, ['#e8862e', '#f0c14a', '#e8862e'], 0.088, flat);
    line(from, to, 0.3, 23, (p, i) => i && i < 23 && leaves.push(p.clone()));
  }
  const lm = new T.InstancedMesh(new T.ShapeGeometry(leafShape), new T.MeshBasicMaterial({ color: hue('#3f8a58'), side: T.DoubleSide }), leaves.length), lq = new T.Matrix4();
  leaves.forEach((p, i) => lm.setMatrixAt(i, lq.makeTranslation(p.x, p.y - 0.05, p.z)));
  S.add(lm);
  const pg = potGeo();
  pg.setAttribute(
    'color',
    new T.Float32BufferAttribute(Array.from({ length: pg.attributes.position.count }, () => hue('#b8482c').toArray()).flat(), 3),
  );
  const pot = new T.Group();
  pot.position.set(0, POT.y + 0.25, 0.2);
  S.add(pot);
  put(pot, pg, mat);
  put(pot, pg, ink);
  for (let i = 0; i < 14; i++)
    put(
      pot,
      new T.SphereGeometry(0.055, 8, 6),
      flat(i % 2 ? '#f0c14a' : '#fbf0d8'),
      Math.cos(i * 0.449) * 0.27,
      0.17,
      Math.sin(i * 0.449) * 0.27,
    );
  // what is left of the pot, and what was in it
  const profile = [[0.15, -0.29], [0.3, -0.13], [0.33, 0.03], [0.25, 0.18], [0.14, 0.24]].map((a) => new T.Vector2(...a));
  const clay = shade('void main(){vec3 N=normalize(n);float f=abs(dot(N,normalize(v)));vec3 c=pow(k,vec3(1./2.2));c*=mix(.7,1.,smoothstep(.1,.6,f));if(q.x>.5)c=mix(c,vec3(.98,.94,.85),step(.55,fract(q.y*9.)));gl_FragColor=vec4(c,1.);}', {}, '', { side: T.DoubleSide });
  const shards = [[0, 3, 0.9], [1, 5, 1.1], [2, 5, 0.8], [0, 2, 1.3], [1, 4, 0.9], [2, 5, 1.2], [1, 3, 1.4], [0, 4, 0.6]].map(([a, b, l], i) => {
    const g = paint(new T.LatheGeometry(profile.slice(a, b), 7, 0, l), i % 3 ? '#b8482c' : '#9c3a24'); g.center(); g.computeVertexNormals();
    const o = new T.Group(); o.add(new T.Mesh(g, clay), new T.Mesh(g, ink)); o.children.forEach((m) => { m.morphTargetInfluences = []; m.frustumCulled = false; });
    o.scale.setScalar(1.25); o.visible = false; o.userData.v = V(); S.add(o); return o;
  });
  const neck = new T.Group(); { const g = paint(new T.LatheGeometry([[0.25, 0.17], [0.14, 0.24], [0.15, 0.28], [0.21, 0.33], [0.2, 0.36]].map((a) => new T.Vector2(...a)), 9, 0.6, 5.2), '#b8482c'); neck.add(new T.Mesh(g, clay), new T.Mesh(g, ink)); neck.children.forEach((m) => (m.morphTargetInfluences = [])); neck.position.set(0, POT.y + 0.25, 0.2); neck.visible = false; S.add(neck); }
  const curd = put(S, new T.PlaneGeometry(1.15, 1.24), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvas(460, 496, (g) => {
    const q = P(g);
    // a pour that lands on his head and runs off in fat scallops
    q.path(() => {
      g.moveTo(206, 6); g.bezierCurveTo(212, 90, 190, 150, 200, 214); g.bezierCurveTo(150, 216, 112, 250, 96, 300); g.bezierCurveTo(70, 296, 40, 318, 50, 352); g.bezierCurveTo(58, 380, 92, 378, 104, 356);
      let x = 104; for (const [w, d] of [[44, 74], [40, 30], [46, 92], [44, 44], [44, 66], [38, 20]]) { g.bezierCurveTo(x - 2, 356 + d, x + w + 2, 356 + d, x + w, 352); x += w; }
      g.bezierCurveTo(380, 380, 416, 372, 412, 338); g.bezierCurveTo(408, 306, 384, 298, 362, 304); g.bezierCurveTo(346, 250, 306, 216, 258, 214); g.bezierCurveTo(268, 150, 246, 90, 256, 6); g.closePath();
    }, '#fffaf0', 6);
    g.strokeStyle = '#e2d3b2'; g.lineWidth = 7; g.lineCap = 'round';
    for (const [a, b, c, d] of [[222, 40, 218, 190], [150, 280, 126, 340], [228, 250, 216, 370], [300, 268, 318, 346]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 8, (b + d) / 2, c, d); g.stroke(); }
  }) }), 0, POT.y - 0.4, 1.5);
  curd.visible = false; curd.renderOrder = 5;
  const dust = Array.from({ length: 5 }, (_, i) => { const o = put(S, new T.PlaneGeometry(1.7, 0.62), new T.MeshBasicMaterial({ map: cloud(5 + i, 5), transparent: true, depthWrite: false }), (i - 2) * 1.05, 0.2, 2); o.visible = false; o.renderOrder = 6; return o; });
  return {
    S,
    shards,
    neck,
    curd,
    dust,
    people,
    crowd,
    pot,
    POT: V(0, POT.y + 0.25, 0.2),
    bits: ['#b8482c', '#fbf0d8', '#e8862e', '#f0c14a'],
    bitMat: (c, i) => new T.MeshBasicMaterial({ color: hue(c), side: i < 34 ? T.FrontSide : T.DoubleSide }),
        coach: {
      ink,
      bad: mat,
      good: mat,
      c: { skin: '#b0734a', ring: true, cross: '#8c2233', top: '#d2452f', legs: '#fbf0d8', sash: '#e9b23a', dhoti: true, tache: true },
      c2: { skin: '#b0734a', ring: true, cross: '#e9b23a', top: '#e8862e', legs: '#fbf0d8', sash: '#e9b23a', dhoti: true, tache: true, band: '#e9b23a' },
    },
    // where the train stops, as two corners in the world. It rolls in while the first page shows, waits there, and leaves when you start.
    train: { box: () => [V(0.35 - 2.65, BRIDGE + 0.95, -8.9), V(0.35 + 2.65, BRIDGE, -8.9)] },
    anim(t, s, d = 0, still) {
      const want = s.train ? 0.35 : trainAt > -13 && trainAt < 14 ? 15 : -14;
      if (still) trainAt = s.train ? 0.35 : -14;
      else if (want > trainAt) trainAt += Math.min(want - trainAt, Math.max(0.25, Math.min(3.4, s.train ? (want - trainAt) * 0.9 : 1 + (trainAt - 0.35) * 0.8)) * d);
      else if (want < trainAt) trainAt = -14;
      if (trainAt >= 14 || trainAt <= -13.9) trainAt = -14;
      const moving = !still && Math.abs(want - trainAt) > 0.05;
      train.visible = trainAt > -13.5;
      train.position.x = trainAt;
      train.position.y = trainY + (moving ? Math.abs(Math.sin(t * 9)) * 0.015 : 0);
      puffs.forEach((o) => {
        const k = still ? o.userData.p : (t * (moving ? 0.6 : 0.28) + o.userData.p) % 1;
        o.visible = train.visible;
        o.position.set(trainAt + 2.08 - k * (moving ? 1.6 : 0.7), BRIDGE + 1.0 + k * 0.75, -8.88);
        o.scale.setScalar(0.55 + k * 0.8);
        o.material.opacity = Math.min(1, (1 - k) * 2.2);
      });
      clouds.forEach((c, i) => (c.position.x = c.userData.x + Math.sin(t * 0.08 + i * 2) * 0.5));
    },
  };
}
