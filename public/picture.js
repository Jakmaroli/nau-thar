// The victory picture: the painted street with your pot breaking, your name, what you did and your days in a row.
// It is drawn on this device. Nothing here sends it anywhere.
import { drawBorder } from './border.js';

export const WIDTH = 1080, HEIGHT = 1350;
export const ART = { left: 60, top: 60, width: 960, height: 890, right: 1020, bottom: 950 };
const PAGE = { left: 60, top: 978, width: 960, height: 312, right: 1020, bottom: 1290 };
const LAC = '#8c2233', INK = '#3b1710', GOLD = '#f0c14a', CLOTH = '#fdf3da';
const BIG = 'Yatra,Words,serif', PLAIN = 'Laila,Words,"Nirmala UI",Georgia,serif';

// art: the painting. day: "Day 3". The name may be empty.
export async function victoryPicture({ art, name, title, did, day }) {
  await Promise.all([document.fonts.load(`40px ${BIG}`, name + title + day + 'नौ थर'), document.fonts.load(`40px ${PLAIN}`, did)]).catch(() => {});
  const cv = document.createElement('canvas');
  drawBorder(cv, ART, PAGE, { w: WIDTH, h: HEIGHT, r: 1 });
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(art, ART.left, ART.top, ART.width, ART.height);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  // one line of words, made smaller until it fits
  const words = (text, x, y, size, font, color, room) => {
    g.fillStyle = color;
    do g.font = `${size}px ${font}`; while (g.measureText(text).width > room && (size -= 2) > 14);
    g.fillText(text, x, y);
  };
  const mid = WIDTH / 2, lines = [name && [name, 78, BIG, LAC], [title, name ? 48 : 70, BIG, INK], did && [did, 32, PLAIN, INK]].filter(Boolean);
  let y = PAGE.top + 18 + (name ? 0 : 22);
  for (const [text, size, font, color] of lines) { words(text, mid, y + size * 0.62, size, font, color, size > 40 ? 560 : 900); y += size * 1.24; }
  words('नौ थर  Nau Thar', mid, PAGE.bottom - 30, 32, BIG, LAC, 400);
  // the day is a seal between the painting and the page
  const x = ART.right - 104, s = ART.bottom + 14;
  for (const [r, c] of [[88, INK], [85, GOLD], [79, LAC]]) { g.fillStyle = c; g.beginPath(); g.arc(x, s, r, 0, 7); g.fill(); }
  g.strokeStyle = GOLD; g.lineWidth = 2; g.setLineDash([3, 9]); g.lineCap = 'round'; g.beginPath(); g.arc(x, s, 70, 0, 7); g.stroke();
  words(day, x, s + 3, 44, BIG, CLOTH, 118);
  return cv;
}
export const toFile = (cv) => new Promise((done, failed) => cv.toBlob((b) => (b ? done(new File([b], 'nau-thar.png', { type: 'image/png' })) : failed(new Error('No picture'))), 'image/png'));
