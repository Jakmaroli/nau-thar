// The margin of the folio: a flowering creeper on lac red, ruled lines round the painting, and the yellow text page.
const LAC = '#8c2233', GOLD = '#e9b23a', CLOTH = '#fbf0d8', LEAF = '#6fa06a', INK = '#3b1710', RED = '#d2452f';

export function drawBorder(cv, art, page, { w, h, r } = { w: innerWidth, h: innerHeight, r: Math.min(2, devicePixelRatio || 1) }) {
  const b = art.left, g = cv.getContext('2d');
  cv.width = w * r; cv.height = h * r;
  g.scale(r, r);
  g.fillStyle = LAC; g.fillRect(0, 0, w, h);
  g.lineCap = 'round'; g.lineJoin = 'round';
  let seed = 9;
  const R = (a, c) => a + ((c - a) * (seed = (seed * 16807) % 2147483647)) / 2147483647;
  const leaf = (x, y, a, l, c) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); g.quadraticCurveTo(l * 0.45, l * 0.42, 0, 0); g.fill(); g.restore();
  };
  // open flower, seen from the front
  const rose = (x, y, q, c) => {
    for (const [n, k, col] of [[8, 1, c], [8, 0.62, c === CLOTH ? '#f1a995' : '#f8d98a']])
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (k < 1 ? 0.4 : 0); g.fillStyle = col; g.beginPath(); g.ellipse(x + Math.cos(a) * q * 0.55 * k, y + Math.sin(a) * q * 0.55 * k, q * 0.46 * k, q * 0.27 * k, a, 0, 7); g.fill(); }
    g.fillStyle = RED; g.beginPath(); g.arc(x, y, q * 0.2, 0, 7); g.fill();
  };
  // bud, seen from the side
  const bud = (x, y, a, q) => { leaf(x, y, a - 0.42, q * 1.15, CLOTH); leaf(x, y, a + 0.42, q * 1.15, CLOTH); leaf(x, y, a, q * 1.3, RED); };
  // one side of the margin, drawn along x and then turned into place
  const side = (len) => {
    const n = Math.max(2, Math.round(len / (b * 1.75) / 2) * 2), p = len / n, amp = b * 0.17;
    const Y = (x) => Math.sin((x / p) * Math.PI) * amp;
    g.strokeStyle = LEAF; g.lineWidth = Math.max(1.4, b * 0.05);
    g.beginPath(); g.moveTo(0, 0);
    for (let x = 0; x <= len; x += 3) g.lineTo(x, Y(x));
    g.stroke();
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * p, up = i % 2 ? -1 : 1, y = Y(x);
      leaf(x - p * 0.3, Y(x - p * 0.3), up * 0.9 - 0.2, b * 0.34, LEAF);
      leaf(x + p * 0.3, Y(x + p * 0.3), Math.PI - up * 0.9 + 0.2, b * 0.34, LEAF);
      leaf(x - p * 0.22, Y(x - p * 0.22), -up * 1.2, b * 0.3, '#4e8a63');
      if (i % 2) bud(x, y, up * 1.57 + 3.14, b * 0.33); else rose(x, y - up * b * 0.1, b * 0.36, i % 4 ? GOLD : CLOTH);
    }
  };
  const m = b / 2;
  for (const [x, y, a, len] of [[m, m, 0, w - b], [w - m, m, Math.PI / 2, h - b], [w - m, h - m, Math.PI, w - b], [m, h - m, -Math.PI / 2, h - b]]) { g.save(); g.translate(x, y); g.rotate(a); side(len); g.restore(); }
  for (const x of [m, w - m]) for (const y of [m, h - m]) { g.fillStyle = LAC; g.fillRect(x - m, y - m, b, b); rose(x, y, b * 0.42, GOLD); }

  const rules = (q) => { for (const [d, c, l] of [[5.5, INK, 5], [5.5, GOLD, 3], [1, INK, 2]]) { g.strokeStyle = c; g.lineWidth = l; g.lineJoin = 'miter'; g.strokeRect(q.left - d, q.top - d, q.width + d * 2, q.height + d * 2); } };
  // the page: yellow ground laid on with a wide brush
  g.save(); g.beginPath(); g.rect(page.left, page.top, page.width, page.height); g.clip();
  g.fillStyle = '#efb636'; g.fillRect(page.left, page.top, page.width, page.height);
  // little sprigs, set out like a block print, and flecks of gold
  for (let y = page.top + 20, n = 0; y < page.bottom; y += 34, n++)
    for (let x = page.left + 14 + (n % 2) * 20; x < page.right; x += 40) {
      g.globalAlpha = 0.3;
      for (const a of [-2.3, -1.57, -0.84]) leaf(x, y, a, 7, '#c97f1c');
      g.fillStyle = '#c97f1c'; g.beginPath(); g.arc(x, y + 3, 1.7, 0, 7); g.fill();
    }
  for (let i = 0; i < 260; i++) { g.globalAlpha = R(0.15, 0.5); g.fillStyle = i % 3 ? '#ffe9a6' : '#c9861f'; g.fillRect(R(page.left, page.right), R(page.top, page.bottom), R(1, 2.6), R(1, 2.2)); }
  g.globalAlpha = 1;
  g.restore();
  rules(art); rules(page);
}
