// The cusped arch used for windows on the page: round the coach, the guide figure and your camera picture.
export function archPath(x, y, w, h, n = 4) {
  const rise = Math.min(h * 0.4, w * 0.42), spring = y + rise;
  const pts = Array.from({ length: n + 1 }, (_, i) => [(w / 2) * Math.cos(((i / n) * Math.PI) / 2), spring - rise * Math.sin(((i / n) * Math.PI) / 2)]);
  const cx = x + w / 2, f = (v) => v.toFixed(1);
  let d = `M${f(x)} ${f(y + h)}V${f(spring)}`;
  const arc = (a, b) => `A${f(Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.56)} ${f(Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.56)} 0 0 1 `;
  for (let i = 1; i <= n; i++) d += arc(pts[i - 1], pts[i]) + `${f(cx - pts[i][0])} ${f(pts[i][1])}`;
  for (let i = n - 1; i >= 0; i--) d += arc(pts[i + 1], pts[i]) + `${f(cx + pts[i][0])} ${f(pts[i][1])}`;
  return d + `V${f(y + h)}Z`;
}
const rosette = (x, y, r) => Array.from({ length: 8 }, (_, i) => `<ellipse cx="${x}" cy="${y - r * 0.6}" rx="${r * 0.26}" ry="${r * 0.42}" transform="rotate(${i * 45} ${x} ${y})" fill="${i % 2 ? '#f6d77a' : '#fbf0d8'}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * 0.24}" fill="#d2452f"/>`;
const leaf = (x, y, a, l) => `<path d="M0 0Q${l * 0.5} ${-l * 0.4} ${l} 0Q${l * 0.5} ${l * 0.4} 0 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="#6fa06a"/>`;

// A straight frame for your own camera picture, so no corner of it is hidden.
export const frame = (w, h) => `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" fill="#8c2233" stroke="#3b1710" stroke-width="3"/><rect x="5.5" y="5.5" width="${w - 11}" height="${h - 11}" fill="#1f4a63" stroke="#f0c14a" stroke-width="2.6"/>`;

// One framed window. Returns SVG markup, drawn from 0,0.
export function niche(w, h, inside = '#1f4a63', carpet = true) {
  const m = 9 + Math.max(0, w - 160) * 0.03, p = archPath(m, m + 3, w - m * 2, h - m * 2 - 1), r = Math.min(13, w * 0.07), c = m + r * 1.25, floor = h * 0.115;
  const corner = [1, -1].map((e) => { const x = e > 0 ? c : w - c; return leaf(x, c, e > 0 ? 62 : 118, r * 2.5) + leaf(x, c, e > 0 ? 8 : 172, r * 2.7) + rosette(x, c, r); }).join('');
  let rug = '';
  if (carpet) {
    const y = h - m + 2 - floor, a = w * 0.17, n = Math.max(5, Math.round((w * 0.66) / 15));
    rug = `<path d="M${m} ${y - 3}H${w - m}V${h - m + 2}H${m}Z" fill="#c98a55"/><path d="M${m} ${y - 3}H${w - m}" stroke="#3b1710" stroke-width="2"/><path d="M${a} ${y + 3}H${w - a}L${w - a * 0.6} ${h - m - 1}H${a * 0.6}Z" fill="#a32a3d" stroke="#3b1710" stroke-width="1.6"/>` + Array.from({ length: n }, (_, i) => { const x = a + ((i + 0.5) * (w - 2 * a)) / n, v = (y + h - m + 2) / 2; return `<path d="M${x - 4} ${v}L${x} ${v - 4}L${x + 4} ${v}L${x} ${v + 4}Z" fill="#f0c14a"/>`; }).join('');
  }
  return `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" fill="#8c2233" stroke="#3b1710" stroke-width="3"/><rect x="5" y="5" width="${w - 10}" height="${h - 10}" fill="none" stroke="#f0b93a" stroke-width="1.5"/>${corner}<g><path d="${p}" fill="${inside}"/>${rug}<path d="${p}" fill="none" stroke="#3b1710" stroke-width="6"/><path d="${p}" fill="none" stroke="#f0c14a" stroke-width="2.6"/></g>`;
}
