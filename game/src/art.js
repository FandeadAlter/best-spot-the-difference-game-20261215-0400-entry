// Hand-drawn canvas art for the three scenes. Every object is drawn in code, so the
// BEFORE and AFTER panels are the exact same drawing with a handful of named
// differences toggled by the `after` flag. Panel space is 752 x 620.

export const PANEL_W = 752;
export const PANEL_H = 620;

const INK = '#2a1c14';

function rr(c, x, y, w, h, r, fill, stroke, lw = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function circ(c, x, y, r, fill, stroke, lw = 2) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function ell(c, x, y, rx, ry, fill, stroke, lw = 2, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function line(c, x1, y1, x2, y2, stroke, lw = 3, cap = 'round') {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = lw; c.lineCap = cap; c.stroke();
}
function poly(c, pts, fill, stroke, lw = 2) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
function txt(c, s, x, y, size, fill, align = 'center', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.font = `${weight} ${size}px ${font}`;
  c.fillText(s, x, y);
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
// Deterministic scatter so both panels (and every frame) agree.
function scatter(seed, n, x0, y0, x1, y1) {
  const out = []; let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff; const a = s / 0x7fffffff;
    s = (s * 1103515245 + 12345) & 0x7fffffff; const b = s / 0x7fffffff;
    out.push([x0 + a * (x1 - x0), y0 + b * (y1 - y0)]);
  }
  return out;
}
function shadow(c, x, y, rx, ry, a = 0.22) {
  ell(c, x, y, rx, ry, `rgba(20,10,5,${a})`);
}
// Kopi the cat, the mascot who is in every scene. pose: 'sleep' | 'sit' | 'paw'
function cat(c, x, y, s, pose) {
  const fur = '#e8862e', dark = '#b85f14', cream = '#f7e3c2';
  shadow(c, x, y + 26 * s, 44 * s, 9 * s, 0.25);
  if (pose === 'sleep') {
    ell(c, x, y + 8 * s, 42 * s, 24 * s, fur, INK, 2.5);
    for (let i = -1; i <= 1; i++) line(c, x + i * 18 * s, y - 12 * s, x + i * 20 * s, y + 2 * s, dark, 4 * s);
    circ(c, x - 34 * s, y + 4 * s, 19 * s, fur, INK, 2.5);
    poly(c, [[x - 48 * s, y - 8 * s], [x - 44 * s, y - 24 * s], [x - 32 * s, y - 13 * s]], fur, INK, 2);
    poly(c, [[x - 28 * s, y - 13 * s], [x - 20 * s, y - 25 * s], [x - 16 * s, y - 9 * s]], fur, INK, 2);
    line(c, x - 42 * s, y + 4 * s, x - 34 * s, y + 4 * s, INK, 2.5); // closed eye
    line(c, x - 26 * s, y + 4 * s, x - 19 * s, y + 4 * s, INK, 2.5);
    circ(c, x - 31 * s, y + 10 * s, 3 * s, '#c94f5e');
    c.beginPath(); c.arc(x + 40 * s, y + 12 * s, 16 * s, -0.4, 2.4);
    c.strokeStyle = fur; c.lineWidth = 9 * s; c.lineCap = 'round'; c.stroke();
    txt(c, 'z', x - 58 * s, y - 26 * s, 20 * s, 'rgba(255,244,214,0.9)', 'center', '700', 'Georgia, serif');
    txt(c, 'z', x - 70 * s, y - 44 * s, 14 * s, 'rgba(255,244,214,0.65)', 'center', '700', 'Georgia, serif');
    return;
  }
  // sitting upright
  ell(c, x, y + 6 * s, 30 * s, 32 * s, fur, INK, 2.5);
  ell(c, x, y + 14 * s, 17 * s, 22 * s, cream);
  for (let i = -1; i <= 1; i++) line(c, x + i * 15 * s, y - 18 * s, x + i * 17 * s, y - 6 * s, dark, 4 * s);
  circ(c, x, y - 34 * s, 23 * s, fur, INK, 2.5);
  poly(c, [[x - 20 * s, y - 48 * s], [x - 17 * s, y - 68 * s], [x - 5 * s, y - 54 * s]], fur, INK, 2);
  poly(c, [[x + 20 * s, y - 48 * s], [x + 17 * s, y - 68 * s], [x + 5 * s, y - 54 * s]], fur, INK, 2);
  poly(c, [[x - 16 * s, y - 51 * s], [x - 14 * s, y - 61 * s], [x - 8 * s, y - 53 * s]], '#f2a7a7');
  poly(c, [[x + 16 * s, y - 51 * s], [x + 14 * s, y - 61 * s], [x + 8 * s, y - 53 * s]], '#f2a7a7');
  circ(c, x - 9 * s, y - 36 * s, 3.4 * s, INK); circ(c, x + 9 * s, y - 36 * s, 3.4 * s, INK);
  circ(c, x - 8 * s, y - 37.5 * s, 1.2 * s, '#fff'); circ(c, x + 10 * s, y - 37.5 * s, 1.2 * s, '#fff');
  poly(c, [[x - 3.5 * s, y - 29 * s], [x + 3.5 * s, y - 29 * s], [x, y - 25 * s]], '#c94f5e');
  line(c, x - 22 * s, y - 27 * s, x - 34 * s, y - 29 * s, 'rgba(42,28,20,0.7)', 1.6);
  line(c, x + 22 * s, y - 27 * s, x + 34 * s, y - 29 * s, 'rgba(42,28,20,0.7)', 1.6);
  if (pose === 'paw') {
    line(c, x + 24 * s, y + 2 * s, x + 44 * s, y - 22 * s, fur, 11 * s);
    circ(c, x + 46 * s, y - 25 * s, 8 * s, cream, INK, 2);
    line(c, x - 16 * s, y + 18 * s, x - 18 * s, y + 36 * s, fur, 11 * s);
  } else {
    line(c, x - 16 * s, y + 18 * s, x - 18 * s, y + 36 * s, fur, 11 * s);
    line(c, x + 16 * s, y + 18 * s, x + 18 * s, y + 36 * s, fur, 11 * s);
  }
  ell(c, x - 19 * s, y + 38 * s, 10 * s, 5 * s, cream, INK, 2);
  ell(c, x + 19 * s, y + 38 * s, 10 * s, 5 * s, cream, INK, 2);
  c.beginPath(); c.arc(x + 34 * s, y + 26 * s, 17 * s, 0.2, 2.7);
  c.strokeStyle = fur; c.lineWidth = 9 * s; c.lineCap = 'round'; c.stroke();
}
function jar(c, x, y, w, h, body, lid, fillLevel = 0.7) {
  rr(c, x - w / 2, y - h, w, h, 5, 'rgba(235,245,240,0.55)', INK, 2);
  const fh = h * fillLevel;
  rr(c, x - w / 2 + 3, y - fh, w - 6, fh - 2, 4, body);
  rr(c, x - w / 2 - 2, y - h - 8, w + 4, 10, 3, lid, INK, 2);
  line(c, x - w / 2 + 6, y - h + 8, x - w / 2 + 6, y - 10, 'rgba(255,255,255,0.65)', 3);
}
function bottle(c, x, y, h, col, label) {
  rr(c, x - 10, y - h + 22, 20, h - 22, 5, col, INK, 2);
  rr(c, x - 4.5, y - h, 9, 26, 3, col, INK, 2);
  rr(c, x - 6, y - h - 7, 12, 8, 2, '#c94f3e', INK, 1.6);
  rr(c, x - 10, y - h + 44, 20, 20, 2, label);
  line(c, x - 6, y - h + 30, x - 6, y - 12, 'rgba(255,255,255,0.5)', 3);
}
function cup(c, x, y, col) {
  poly(c, [[x - 15, y - 20], [x + 15, y - 20], [x + 11, y], [x - 11, y]], col, INK, 2);
  ell(c, x, y - 20, 15, 4.5, '#4a2c17', INK, 1.6);
  c.beginPath(); c.arc(x + 19, y - 11, 7, -1.2, 1.2); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
  ell(c, x, y + 4, 20, 4, 'rgba(255,250,238,0.9)', INK, 1.4);
}
function steam(c, x, y, t, big = 1) {
  c.strokeStyle = 'rgba(255,252,245,0.85)'; c.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    c.beginPath(); c.lineWidth = 4.5 * big;
    const ph = t * 1.6 + i * 1.3;
    for (let k = 0; k <= 20; k++) {
      const yy = y - k * 3.4 * big;
      const xx = x + i * 13 * big + Math.sin(ph + k * 0.45) * 6 * big * (k / 20);
      if (k === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
    }
    c.stroke();
  }
}
function plant(c, x, y, s, pot = '#b5502f') {
  poly(c, [[x - 20 * s, y - 30 * s], [x + 20 * s, y - 30 * s], [x + 15 * s, y], [x - 15 * s, y]], pot, INK, 2);
  rr(c, x - 23 * s, y - 38 * s, 46 * s, 11 * s, 3, pot, INK, 2);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    const ex = x + Math.cos(a) * 44 * s, ey = y - 36 * s + Math.sin(a) * 46 * s;
    line(c, x, y - 36 * s, ex, ey, '#2e7d4f', 4 * s);
    ell(c, ex, ey, 13 * s, 6 * s, i % 2 ? '#3f9e63' : '#2e7d4f', INK, 1.4, a);
  }
}
function crate(c, x, y, w, h, col = '#a9743c') {
  rr(c, x, y, w, h, 4, col, INK, 2.5);
  for (let i = 1; i < 3; i++) line(c, x + 3, y + (h / 3) * i, x + w - 3, y + (h / 3) * i, 'rgba(60,35,15,0.55)', 3);
  line(c, x + 6, y + 4, x + w - 6, y + h - 4, 'rgba(60,35,15,0.4)', 5);
  line(c, x + w - 6, y + 4, x + 6, y + h - 4, 'rgba(60,35,15,0.4)', 5);
  rr(c, x, y, w, 12, 4, '#c08a4a', INK, 2);
}
function stool(c, x, y, col) {
  shadow(c, x, y + 52, 34, 7, 0.25);
  ell(c, x, y, 34, 11, col, INK, 2.5);
  ell(c, x, y - 4, 34, 11, col, INK, 2.5);
  line(c, x - 24, y + 4, x - 30, y + 50, INK, 5);
  line(c, x + 24, y + 4, x + 30, y + 50, INK, 5);
  line(c, x - 28, y + 34, x + 28, y + 34, INK, 3.5);
}

// ---------------------------------------------------------------- scene 1: warung
function drawWarung(c, after, t) {
  grad(c, 0, 0, PANEL_W, 330, [[0, '#33255c'], [0.45, '#8a3d5c'], [0.78, '#d96f3c'], [1, '#f2a65a']]);
  circ(c, 648, 252, 58, 'rgba(255,190,110,0.35)');
  circ(c, 648, 252, 40, '#ffd98a');
  // birds
  for (const [bx, by, s] of [[120, 70, 1], [180, 48, 0.7], [560, 60, 0.85], [620, 92, 0.6]]) {
    c.beginPath(); c.arc(bx - 9 * s, by, 9 * s, 3.4, 5.9); c.strokeStyle = '#241a3d'; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(bx + 9 * s, by, 9 * s, 3.5, 6.0); c.stroke();
  }
  // rooftops silhouette
  c.fillStyle = '#3a2a52';
  c.fillRect(0, 292, PANEL_W, 60);
  for (const [x, w, h] of [[-10, 130, 46], [120, 110, 30], [520, 120, 40], [640, 130, 58]]) {
    poly(c, [[x, 296 - h], [x + w / 2, 296 - h - 30], [x + w, 296 - h]], '#2e2145');
    c.fillRect(x + 8, 296 - h, w - 16, h + 6);
  }
  line(c, 96, 210, 96, 262, '#241a3d', 3); line(c, 72, 222, 120, 222, '#241a3d', 2.5); line(c, 78, 238, 114, 238, '#241a3d', 2.5);
  for (const [x, y] of scatter(7, 26, 8, 8, 744, 130)) circ(c, x, y, 1.6, 'rgba(255,240,210,0.75)');
  // back wall of the stall
  grad(c, 0, 300, PANEL_W, 320, [[0, '#8a5a34'], [1, '#6b4226']]);
  rr(c, 52, 158, 648, 330, 8, '#f3dfba', INK, 3);
  for (let x = 84; x < 700; x += 32) line(c, x, 162, x, 484, 'rgba(160,115,70,0.35)', 2);
  rr(c, 52, 158, 648, 26, 8, '#e8cfa0');
  // ground
  grad(c, 0, 488, PANEL_W, 132, [[0, '#5d4030'], [1, '#3c2a20']]);
  for (let x = -40; x < 800; x += 92) line(c, x, 620, x + 60, 492, 'rgba(0,0,0,0.25)', 3);
  line(c, 0, 540, PANEL_W, 540, 'rgba(0,0,0,0.22)', 3); line(c, 0, 584, PANEL_W, 584, 'rgba(0,0,0,0.22)', 3);
  ell(c, 620, 578, 86, 13, 'rgba(242,166,90,0.28)');
  ell(c, 620, 578, 52, 8, 'rgba(255,205,130,0.3)');

  // awning: striped, scalloped
  for (let i = 0; i < 12; i++) {
    const x0 = 30 + i * 58;
    poly(c, [[x0, 62], [x0 + 58, 62], [x0 + 70, 142], [x0 - 12, 142]], i % 2 ? '#f6ead2' : '#1f7a72', 'rgba(42,28,20,0.35)', 1.5);
  }
  for (let i = 0; i < 12; i++) {
    const x0 = 18 + i * 58;
    c.beginPath(); c.arc(x0 + 29, 142, 29, 0, Math.PI);
    c.fillStyle = i % 2 ? '#e9dcc0' : '#19665f'; c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  }
  line(c, 30, 62, 726, 62, INK, 4);
  rr(c, 212, 78, 328, 46, 10, '#fdf3d8', INK, 3);
  txt(c, 'WARUNG KOPI SENJA', 376, 102, 27, '#175e57');
  line(c, 58, 140, 58, 500, '#5d3a1e', 10); line(c, 694, 140, 694, 500, '#5d3a1e', 10);

  // string bulbs under the awning (difference 3: the middle bulb dies)
  const bulbs = [];
  for (let i = 0; i <= 10; i++) {
    const x = 84 + i * 58.4;
    const y = 176 + Math.sin((i / 10) * Math.PI) * 20;
    bulbs.push([x, y]);
  }
  c.beginPath(); c.moveTo(58, 164);
  for (const [x, y] of bulbs) c.lineTo(x, y - 12);
  c.lineTo(694, 164); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  bulbs.forEach(([x, y], i) => {
    const dead = after && i === 5;
    line(c, x, y - 12, x, y - 4, INK, 3);
    if (!dead) circ(c, x, y + 6, 17, 'rgba(255,205,110,0.4)');
    circ(c, x, y + 6, 9, dead ? '#5a5248' : '#ffd98a', INK, 2);
    if (dead) { line(c, x - 5, y + 1, x + 5, y + 11, '#2a1c14', 2); }
    else circ(c, x - 3, y + 3, 2.6, '#fff7dd');
  });

  // menu board (difference 2: kopi price chalked up)
  rr(c, 84, 206, 158, 168, 8, '#5d3a1e', INK, 3);
  rr(c, 94, 216, 138, 148, 5, '#23403a');
  txt(c, 'MENU', 163, 240, 24, '#ffe9b0');
  line(c, 112, 258, 214, 258, 'rgba(255,233,176,0.6)', 2);
  const menu = [['KOPI', after ? '6' : '5'], ['TEH', '3'], ['MIE', '10'], ['PISANG', '2']];
  menu.forEach(([name, price], i) => {
    txt(c, name, 108, 282 + i * 24, 17, '#f4ecd8', 'left', '600', 'ui-monospace, monospace');
    txt(c, price, 218, 282 + i * 24, 17, i === 0 && after ? '#ffd166' : '#f4ecd8', 'right', '700', 'ui-monospace, monospace');
  });

  // poster (difference 8: sun becomes moon)
  rr(c, 452, 202, 96, 118, 5, '#fdf3d8', INK, 2.5);
  rr(c, 460, 210, 80, 72, 4, after ? '#2b2a5e' : '#f7b267');
  if (after) {
    circ(c, 500, 242, 19, '#f6ead2');
    circ(c, 510, 236, 16, '#2b2a5e');
    for (const [x, y] of [[472, 224], [526, 262], [478, 266]]) circ(c, x, y, 2.4, '#ffe9b0');
  } else {
    circ(c, 500, 246, 19, '#ffdf6b', '#d96f3c', 3);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(c, 500 + Math.cos(a) * 25, 246 + Math.sin(a) * 25, 500 + Math.cos(a) * 33, 246 + Math.sin(a) * 33, '#d96f3c', 3.5);
    }
    poly(c, [[460, 282], [488, 262], [514, 282]], '#7a9e57');
    poly(c, [[492, 282], [518, 266], [540, 282]], '#5d8a43');
  }
  txt(c, after ? 'SELAMAT MALAM' : 'SELAMAT SORE', 500, 300, 12.5, '#7a4a22');

  // wall clock (difference 1: twelve minutes pass)
  circ(c, 612, 238, 46, '#5d3a1e', INK, 3);
  circ(c, 612, 238, 39, '#fdf6e0', INK, 2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 612 + Math.cos(a) * 32, 238 + Math.sin(a) * 32, 612 + Math.cos(a) * 36, 238 + Math.sin(a) * 36, INK, i % 3 === 0 ? 3.5 : 2);
  }
  const mins = after ? 52 : 40;
  const hourA = ((5 + mins / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (mins / 60) * Math.PI * 2 - Math.PI / 2;
  line(c, 612, 238, 612 + Math.cos(hourA) * 20, 238 + Math.sin(hourA) * 20, INK, 5);
  line(c, 612, 238, 612 + Math.cos(minA) * 31, 238 + Math.sin(minA) * 31, '#b5502f', 3.5);
  circ(c, 612, 238, 4.5, INK);
  txt(c, '12', 612, 212, 13, INK); txt(c, '6', 612, 266, 13, INK);

  // shelf with jars and bottles
  rr(c, 262, 322, 170, 12, 3, '#7a4a22', INK, 2.5);
  line(c, 282, 334, 282, 352, '#5d3a1e', 6); line(c, 412, 334, 412, 352, '#5d3a1e', 6);
  jar(c, 292, 322, 40, 58, '#6b3f1d', '#c94f3e', 0.8);
  jar(c, 336, 322, 36, 50, '#f2e3c2', '#1f7a72', 0.55);
  bottle(c, 374, 322, 74, '#2e7d4f', '#fdf3d8');
  bottle(c, 406, 322, 66, '#c96a2e', '#fdf3d8');
  // noodle packets row
  for (let i = 0; i < 4; i++) {
    rr(c, 262 + i * 34, 356, 30, 38, 3, ['#e8a13c', '#c94f3e', '#1f7a72', '#e8a13c'][i], INK, 2);
    circ(c, 277 + i * 34, 372, 8, '#fdf3d8', INK, 1.5);
    line(c, 268 + i * 34, 386, 286 + i * 34, 386, 'rgba(255,255,255,0.8)', 3);
  }

  // hanging bananas (difference 4: one banana taken)
  line(c, 556, 168, 556, 232, '#5d3a1e', 4);
  const nBanana = after ? 4 : 5;
  for (let i = 0; i < nBanana; i++) {
    const a = -0.9 + i * 0.45;
    const bx = 556 + Math.sin(a) * 34, by = 252 + Math.cos(a) * 16;
    c.beginPath(); c.arc(bx, by, 30, a + 2.4, a + 4.1);
    c.strokeStyle = '#f2c94c'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.arc(bx, by, 30, a + 2.4, a + 4.1);
    c.strokeStyle = 'rgba(160,110,20,0.5)'; c.lineWidth = 3; c.stroke();
  }
  circ(c, 556, 238, 9, '#7a9e57', INK, 2);
  rr(c, 524, 328, 68, 24, 5, '#fdf3d8', INK, 2);
  txt(c, 'PISANG 2rb', 558, 340, 13, '#7a4a22');

  // radio on the right shelf
  rr(c, 596, 356, 88, 52, 8, '#8a4a2e', INK, 2.5);
  circ(c, 622, 382, 17, '#5d3a1e', INK, 2);
  circ(c, 622, 382, 10, '#c9a06a');
  rr(c, 648, 366, 28, 14, 3, '#f2e3c2', INK, 1.6);
  line(c, 652, 373, 672, 373, '#c94f3e', 2.5);
  circ(c, 656, 394, 5, '#f2e3c2', INK, 1.6); circ(c, 670, 394, 5, '#f2e3c2', INK, 1.6);
  line(c, 676, 356, 716, 292, INK, 3); circ(c, 716, 292, 4, INK);
  if (t % 2 < 1) { txt(c, '♪', 706, 330, 22, 'rgba(255,233,176,0.9)'); }

  // counter
  rr(c, 66, 428, 620, 22, 5, '#8a5a34', INK, 3);
  rr(c, 76, 450, 600, 74, 5, '#a9743c', INK, 3);
  for (let x = 116; x < 676; x += 56) line(c, x, 454, x, 520, 'rgba(60,35,15,0.45)', 3);
  rr(c, 76, 450, 600, 14, 5, '#c08a4a');
  // stove + kettle (difference 5: steam gone, kettle taken off the boil)
  rr(c, 252, 404, 96, 26, 5, '#3c3c44', INK, 2.5);
  circ(c, 278, 417, 6, after ? '#5a5a66' : '#ff8c42', INK, 1.6);
  circ(c, 300, 417, 6, after ? '#5a5a66' : '#ffb347', INK, 1.6);
  circ(c, 322, 417, 6, after ? '#5a5a66' : '#ff8c42', INK, 1.6);
  ell(c, 300, 388, 38, 30, '#b8c4cc', INK, 2.5);
  poly(c, [[266, 378], [240, 362], [248, 350], [272, 366]], '#9fb2bc', INK, 2.5);
  c.beginPath(); c.arc(300, 362, 26, Math.PI * 1.05, Math.PI * 1.95);
  c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  circ(c, 300, 360, 8, '#5d3a1e', INK, 2);
  line(c, 276, 396, 324, 396, 'rgba(255,255,255,0.55)', 4);
  if (!after) steam(c, 246, 344, t, 1.15);
  cup(c, 196, 428, '#fdf6e0');
  cup(c, 392, 428, '#1f7a72');
  jar(c, 440, 428, 34, 48, '#ffffff', '#c94f3e', 0.65);
  // glass display case with fritters
  rr(c, 470, 372, 104, 58, 6, 'rgba(220,240,238,0.4)', INK, 2.5);
  for (let i = 0; i < 6; i++) ell(c, 490 + (i % 3) * 30, 416 - Math.floor(i / 3) * 22, 13, 9, i % 2 ? '#d98e3c' : '#b85f14', INK, 1.6);
  line(c, 482, 380, 510, 420, 'rgba(255,255,255,0.6)', 5);

  // Kopi the cat on the counter (difference 6: asleep -> awake)
  cat(c, 636, after ? 392 : 398, 0.92, after ? 'sit' : 'sleep');

  // bicycle with basket (difference 7: red umbrella appears in the basket)
  shadow(c, 140, 592, 108, 10, 0.3);
  circ(c, 84, 552, 40, null, '#22222a', 6); circ(c, 84, 552, 40, null, 'rgba(255,255,255,0.25)', 2);
  circ(c, 212, 552, 40, null, '#22222a', 6); circ(c, 212, 552, 40, null, 'rgba(255,255,255,0.25)', 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    line(c, 84 - Math.cos(a) * 36, 552 - Math.sin(a) * 36, 84 + Math.cos(a) * 36, 552 + Math.sin(a) * 36, 'rgba(200,205,215,0.7)', 2);
    line(c, 212 - Math.cos(a) * 36, 552 - Math.sin(a) * 36, 212 + Math.cos(a) * 36, 552 + Math.sin(a) * 36, 'rgba(200,205,215,0.7)', 2);
  }
  line(c, 84, 552, 140, 492, '#1f7a72', 7); line(c, 140, 492, 212, 552, '#1f7a72', 7);
  line(c, 140, 492, 128, 552, '#1f7a72', 7); line(c, 128, 552, 84, 552, '#1f7a72', 6);
  line(c, 196, 486, 212, 552, '#175e57', 7);
  line(c, 118, 486, 148, 486, INK, 8); // saddle
  line(c, 196, 486, 206, 466, INK, 5);
  c.beginPath(); c.arc(214, 464, 13, 2.6, 5.6); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  circ(c, 128, 552, 10, '#3c3c44', INK, 2);
  // basket
  poly(c, [[222, 486], [272, 486], [264, 528], [230, 528]], '#c08a4a', INK, 2.5);
  for (let i = 0; i < 4; i++) line(c, 228 + i * 12, 488, 234 + i * 10, 526, 'rgba(90,55,25,0.6)', 2.5);
  line(c, 224, 502, 270, 502, 'rgba(90,55,25,0.6)', 2.5);
  if (after) {
    line(c, 246, 492, 268, 428, '#7a2e2e', 5);
    poly(c, [[268, 428], [238, 478], [254, 466], [266, 482], [278, 464], [292, 476]], '#c94f3e', INK, 2.5);
    circ(c, 268, 424, 5, '#7a2e2e');
  } else {
    ell(c, 247, 482, 20, 9, '#f2e3c2', INK, 2); // a wrapped parcel instead
    line(c, 230, 482, 264, 482, '#c94f3e', 3);
  }

  // stools, crate, gas cylinder, plant
  stool(c, 356, 528, '#c94f3e'); stool(c, 452, 536, '#1f7a72'); stool(c, 548, 528, '#e8a13c');
  cup(c, 356, 522, '#fdf6e0');
  crate(c, 612, 528, 92, 62);
  for (let i = 0; i < 4; i++) circ(c, 634 + i * 20, 524, 11, '#f2c94c', INK, 1.8);
  rr(c, 292, 540, 34, 56, 12, '#2e7d4f', INK, 2.5);
  circ(c, 309, 536, 9, '#9fb2bc', INK, 2); txt(c, 'GAS', 309, 570, 12, '#eaf6ee');
  plant(c, 42, 606, 1.05); plant(c, 716, 606, 0.9, '#1f7a72');
}

// ---------------------------------------------------------------- scene 2: market
function fruitPyramid(c, x, y, col, hi, rows, skipTop) {
  const r = 17;
  for (let row = 0; row < rows; row++) {
    const n = rows - row;
    for (let i = 0; i < n; i++) {
      if (skipTop && row === rows - 1) continue;
      const fx = x + (i - (n - 1) / 2) * (r * 1.82);
      const fy = y - row * (r * 1.55);
      circ(c, fx, fy, r, col, INK, 2);
      circ(c, fx - 6, fy - 6, 5, hi);
      line(c, fx, fy - r, fx + 3, fy - r - 7, '#5d3a1e', 3);
      ell(c, fx + 9, fy - r - 4, 7, 3.5, '#3f9e63', null, 1, -0.5);
    }
  }
}
function priceTag(c, x, y, label, price, hot) {
  line(c, x, y + 16, x, y + 34, '#5d3a1e', 3.5);
  rr(c, x - 34, y - 18, 68, 36, 5, '#fdf6e0', INK, 2.5);
  txt(c, label, x, y - 7, 11.5, '#7a4a22', 'center', '700', 'ui-sans-serif, sans-serif');
  txt(c, price, x, y + 9, 17, hot ? '#c0392b' : '#23403a', 'center', '800', 'ui-sans-serif, sans-serif');
}
function drawMarket(c, after, t) {
  grad(c, 0, 0, PANEL_W, 300, [[0, '#a8d8ea'], [0.6, '#d8ecd8'], [1, '#f6ead2']]);
  circ(c, 92, 74, 52, 'rgba(255,220,130,0.45)'); circ(c, 92, 74, 34, '#ffdf6b', '#e8a13c', 3);
  for (const [x, y, s] of [[300, 66, 1], [560, 50, 0.8], [660, 96, 0.65]]) {
    ell(c, x, y, 44 * s, 17 * s, 'rgba(255,255,255,0.92)');
    ell(c, x - 30 * s, y + 6 * s, 30 * s, 13 * s, 'rgba(255,255,255,0.92)');
    ell(c, x + 32 * s, y + 6 * s, 32 * s, 14 * s, 'rgba(255,255,255,0.92)');
  }
  // distant roofs + trees
  poly(c, [[0, 268], [140, 208], [300, 268]], '#7a9e57');
  poly(c, [[430, 268], [600, 196], [752, 268]], '#6b8f4e');
  for (const [x, y] of [[70, 236], [690, 226], [640, 248]]) {
    line(c, x, y + 34, x, y, '#5d3a1e', 7);
    circ(c, x, y - 16, 34, '#3f7d4f', INK, 2); circ(c, x - 24, y, 24, '#4c9159'); circ(c, x + 24, y, 24, '#35704a');
  }
  // market hall roof
  poly(c, [[16, 176], [376, 104], [736, 176], [736, 200], [376, 130], [16, 200]], '#b5502f', INK, 3);
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 50;
    line(c, x, 172 - Math.abs(i - 6.5) * -2, x + 22, 196, 'rgba(90,40,20,0.35)', 3);
  }
  rr(c, 256, 128, 240, 48, 10, '#175e57', INK, 3);
  txt(c, 'PASAR PAGI', 376, 153, 32, '#fdf3d8');
  line(c, 44, 196, 44, 520, '#6b4226', 11); line(c, 708, 196, 708, 520, '#6b4226', 11);
  line(c, 376, 176, 376, 300, '#6b4226', 9);
  // bunting
  for (let i = 0; i < 16; i++) {
    const x = 58 + i * 42;
    const y = 212 + Math.sin((i / 15) * Math.PI) * 22;
    poly(c, [[x, y], [x + 30, y + 3], [x + 15, y + 30]], ['#c94f3e', '#e8a13c', '#1f7a72', '#d94f6a'][i % 4], INK, 1.6);
  }
  c.beginPath(); c.moveTo(44, 208);
  for (let i = 0; i <= 16; i++) c.lineTo(58 + i * 42, 212 + Math.sin((i / 15) * Math.PI) * 22);
  c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  // back wall + ground
  rr(c, 44, 240, 664, 250, 6, '#f3e2c0');
  for (let x = 76; x < 700; x += 40) line(c, x, 244, x, 486, 'rgba(170,130,85,0.3)', 2);
  grad(c, 0, 490, PANEL_W, 130, [[0, '#c9a878'], [1, '#9a7a4e']]);
  for (const [x, y] of scatter(21, 60, 10, 500, 742, 612)) ell(c, x, y, 7, 2.6, 'rgba(90,65,35,0.35)');

  // vendor behind centre stall (difference 7: flower appears in apron pocket)
  const vx = 376, vy = 300;
  ell(c, vx, vy + 74, 46, 52, '#7a4a8c', INK, 2.5); // dress
  poly(c, [[vx - 34, vy + 40], [vx + 34, vy + 40], [vx + 42, vy + 122], [vx - 42, vy + 122]], '#f6ead2', INK, 2.5); // apron
  rr(c, vx + 8, vy + 84, 26, 24, 4, '#e9dcc0', INK, 2); // pocket
  if (after) {
    line(c, vx + 21, vy + 88, vx + 26, vy + 66, '#2e7d4f', 3.5);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circ(c, vx + 26 + Math.cos(a) * 8, vy + 60 + Math.sin(a) * 8, 6.5, '#d94f6a', INK, 1.4);
    }
    circ(c, vx + 26, vy + 60, 5, '#ffdf6b', INK, 1.4);
  }
  line(c, vx - 42, vy + 52, vx - 84, vy + 96, '#a8663c', 15);
  line(c, vx + 42, vy + 52, vx + 80, vy + 88, '#a8663c', 15);
  circ(c, vx - 86, vy + 98, 10, '#a8663c', INK, 2); circ(c, vx + 82, vy + 90, 10, '#a8663c', INK, 2);
  circ(c, vx, vy, 34, '#b87444', INK, 2.5);
  c.beginPath(); c.arc(vx, vy - 6, 38, Math.PI * 1.02, Math.PI * 1.98);
  c.fillStyle = '#1f7a72'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  ell(c, vx, vy - 34, 30, 13, '#1f7a72', INK, 2);
  for (let i = -2; i <= 2; i++) circ(c, vx + i * 15, vy - 30 - Math.abs(i) * -2, 3, '#ffd166');
  circ(c, vx - 12, vy + 2, 3.4, INK); circ(c, vx + 12, vy + 2, 3.4, INK);
  c.beginPath(); c.arc(vx, vy + 10, 11, 0.25, Math.PI - 0.25); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  circ(c, vx - 22, vy + 10, 6, 'rgba(217,79,106,0.55)'); circ(c, vx + 22, vy + 10, 6, 'rgba(217,79,106,0.55)');
  circ(c, vx - 36, vy + 14, 5, '#ffd166', INK, 1.6); circ(c, vx + 36, vy + 14, 5, '#ffd166', INK, 1.6);

  // hanging chillies (difference 3: string gets shorter)
  line(c, 272, 240, 272, 262, INK, 3);
  const nChili = after ? 5 : 8;
  for (let i = 0; i < nChili; i++) {
    const cy = 272 + i * 19, cx = 272 + (i % 2 ? 11 : -11);
    line(c, 272, cy - 8, cx, cy, '#2e7d4f', 2.5);
    c.beginPath(); c.arc(cx, cy + 8, 13, 2.2, 5.2);
    c.strokeStyle = i % 3 === 2 ? '#e8a13c' : '#c0392b'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
  }
  // hanging garlic + shallots right of vendor
  for (const [hx, col] of [[478, '#f2e3c2'], [508, '#b5658c']]) {
    line(c, hx, 240, hx, 264, INK, 3);
    for (let i = 0; i < 5; i++) {
      ell(c, hx + (i % 2 ? 9 : -9), 276 + i * 17, 10, 13, col, INK, 1.8);
      line(c, hx + (i % 2 ? 9 : -9), 264 + i * 17, hx + (i % 2 ? 9 : -9), 256 + i * 17, '#7a9e57', 3);
    }
  }

  // stalls (tables)
  for (const [x, w, col] of [[36, 228, '#1f7a72'], [276, 216, '#c94f3e'], [504, 216, '#e8a13c']]) {
    rr(c, x, 428, w, 20, 4, '#8a5a34', INK, 2.5);
    rr(c, x + 6, 448, w - 12, 62, 4, col, INK, 2.5);
    for (let i = 0; i < 6; i++) line(c, x + 22 + i * ((w - 40) / 5), 452, x + 22 + i * ((w - 40) / 5), 506, 'rgba(255,255,255,0.35)', 5);
    line(c, x + 14, 510, x + 10, 548, '#5d3a1e', 7); line(c, x + w - 14, 510, x + w - 10, 548, '#5d3a1e', 7);
  }
  // left stall: fruit (difference 2: top orange sold; 1: mango price drops)
  fruitPyramid(c, 112, 414, '#f28c28', '#ffd9a0', 4, after);
  fruitPyramid(c, 208, 414, '#f2c94c', '#fff0b0', 3, false);
  priceTag(c, 112, 300, 'JERUK', '15rb', false);
  priceTag(c, 208, 322, 'MANGGA', after ? '18rb' : '20rb', after);
  // watermelons under left stall
  for (let i = 0; i < 3; i++) {
    ell(c, 84 + i * 62, 566, 30, 22, '#2e7d4f', INK, 2.5);
    c.beginPath(); c.ellipse(84 + i * 62, 566, 18, 21, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(20,70,40,0.7)'; c.lineWidth = 4; c.stroke();
  }
  // centre stall: greens, tomatoes, scales (difference 4: needle swings)
  for (let i = 0; i < 5; i++) {
    const gx = 306 + i * 30;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.5;
      ell(c, gx + Math.cos(a) * 16, 414 + Math.sin(a) * 18, 15, 7, k % 2 ? '#3f9e63' : '#2e7d4f', INK, 1.4, a);
    }
  }
  for (let i = 0; i < 7; i++) {
    const tx = 316 + (i % 4) * 26, ty = 402 - Math.floor(i / 4) * 22;
    circ(c, tx, ty, 12.5, '#d94f3e', INK, 2); circ(c, tx - 4, ty - 4, 3.5, '#ffb3a0');
    poly(c, [[tx - 6, ty - 11], [tx + 6, ty - 11], [tx, ty - 18]], '#2e7d4f');
  }
  priceTag(c, 330, 348, 'TOMAT', '12rb', false);
  // balance scales
  const sx = 452;
  line(c, sx, 428, sx, 330, '#3c3c44', 7);
  ell(c, sx, 432, 30, 8, '#3c3c44', INK, 2);
  circ(c, sx, 326, 10, '#e8a13c', INK, 2.5);
  const tilt = after ? 0.16 : -0.05;
  const lx = sx - 52, rx = sx + 52;
  const ly = 326 - Math.sin(tilt) * 52, ry = 326 + Math.sin(tilt) * 52;
  line(c, lx, ly, rx, ry, '#3c3c44', 5);
  for (const [px, py] of [[lx, ly], [rx, ry]]) {
    line(c, px, py, px - 24, py + 34, INK, 2.5); line(c, px, py, px + 24, py + 34, INK, 2.5);
    c.beginPath(); c.arc(px, py + 34, 26, 0.15, Math.PI - 0.15);
    c.fillStyle = '#c9a06a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  }
  circ(c, lx - 8, ly + 28, 11, '#f2c94c', INK, 2); circ(c, lx + 10, ly + 30, 10, '#f2c94c', INK, 2);
  rr(c, rx - 12, ry + 16, 24, 18, 3, '#3c3c44', INK, 2); txt(c, '1kg', rx, ry + 25, 10, '#fdf6e0', 'center', '700', 'ui-sans-serif, sans-serif');
  // right stall: parasol (difference 5: one panel changes colour), flowers, sacks
  line(c, 612, 428, 612, 236, '#5d3a1e', 7);
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI + (i / 8) * Math.PI, a1 = Math.PI + ((i + 1) / 8) * Math.PI;
    let col = i % 2 ? '#fdf3d8' : '#d94f6a';
    if (after && i === 5) col = '#1f7a72';
    c.beginPath(); c.moveTo(612, 236);
    c.arc(612, 236, 118, a0, a1); c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  }
  circ(c, 612, 228, 7, '#e8a13c', INK, 2);
  // flower buckets (difference 6: a red rose becomes white / is bought)
  for (const [bx, cols] of [[548, ['#d94f6a', '#e8a13c', '#d94f3e', '#f2c94c', '#d94f6a']],
                            [612, ['#f28c28', '#d94f6a', '#f2c94c', '#e8a13c', '#d94f3e']],
                            [676, ['#d94f3e', '#f6ead2', '#d94f6a', '#f28c28', '#e8a13c']]]) {
    poly(c, [[bx - 26, 428], [bx + 26, 428], [bx + 20, 384], [bx - 20, 384]], '#7a8a99', INK, 2.5);
    line(c, bx - 24, 404, bx + 24, 404, 'rgba(255,255,255,0.5)', 4);
    cols.forEach((col, i) => {
      const fx = bx - 24 + i * 12, fy = 356 - (i % 2) * 16;
      let cc = col;
      if (after && bx === 548 && i === 2) cc = '#ffffff';
      line(c, bx, 388, fx, fy + 8, '#2e7d4f', 3.5);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        circ(c, fx + Math.cos(a) * 7, fy + Math.sin(a) * 7, 6, cc, INK, 1.2);
      }
      circ(c, fx, fy, 4.5, '#ffdf6b', INK, 1.2);
    });
  }
  priceTag(c, 676, 300, 'BUNGA', '10rb', false);
  // rice sacks
  for (const [x, label] of [[540, 'BERAS'], [606, 'GULA']]) {
    poly(c, [[x - 34, 592], [x - 30, 528], [x + 30, 528], [x + 34, 592]], '#e9dcc0', INK, 2.5);
    rr(c, x - 30, 522, 60, 14, 5, '#c9b088', INK, 2);
    ell(c, x, 528, 24, 6, '#fffaf0', INK, 1.6);
    txt(c, label, x, 562, 15, '#7a4a22');
  }
  // kid with balloon (difference 8: balloon colour)
  const kx = 672, ky = 512;
  shadow(c, kx, ky + 84, 30, 7, 0.25);
  line(c, kx - 8, ky + 44, kx - 12, ky + 80, '#3c4a6b', 11);
  line(c, kx + 8, ky + 44, kx + 14, ky + 80, '#3c4a6b', 11);
  ell(c, kx - 14, ky + 83, 11, 5, '#c94f3e', INK, 2); ell(c, kx + 16, ky + 83, 11, 5, '#c94f3e', INK, 2);
  rr(c, kx - 20, ky, 40, 48, 10, '#e8a13c', INK, 2.5);
  line(c, kx - 20, ky + 10, kx - 38, ky + 34, '#a8663c', 10);
  line(c, kx + 20, ky + 10, kx + 36, ky - 18, '#a8663c', 10);
  circ(c, kx, ky - 22, 21, '#b87444', INK, 2.5);
  c.beginPath(); c.arc(kx, ky - 28, 22, Math.PI * 1.05, Math.PI * 1.95);
  c.fillStyle = '#2a1c14'; c.fill();
  circ(c, kx - 7, ky - 20, 2.8, INK); circ(c, kx + 7, ky - 20, 2.8, INK);
  c.beginPath(); c.arc(kx, ky - 14, 7, 0.3, Math.PI - 0.3); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  const balCol = after ? '#1f9eaa' : '#d94f3e';
  c.beginPath(); c.moveTo(kx + 36, ky - 18);
  c.quadraticCurveTo(kx + 52, ky - 52, kx + 44, ky - 78);
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  ell(c, kx + 44, ky - 106, 27, 33, balCol, INK, 2.5);
  ell(c, kx + 34, ky - 120, 8, 14, 'rgba(255,255,255,0.55)', null, 1, -0.4);
  poly(c, [[kx + 39, ky - 74], [kx + 49, ky - 74], [kx + 44, ky - 66]], balCol, INK, 2);
  // chickens (difference 9: one wanders off) + Kopi watching
  const chickens = after ? [[150, 576], [216, 590]] : [[150, 576], [216, 590], [282, 574]];
  for (const [cx, cy] of chickens) {
    shadow(c, cx, cy + 20, 26, 5, 0.22);
    ell(c, cx, cy, 26, 19, '#fdf6e0', INK, 2.5);
    poly(c, [[cx - 22, cy - 8], [cx - 40, cy - 26], [cx - 30, cy - 2], [cx - 42, cy - 14], [cx - 24, cy + 4]], '#e9dcc0', INK, 2);
    circ(c, cx + 24, cy - 16, 11, '#fdf6e0', INK, 2.5);
    circ(c, cx + 20, cy - 27, 5, '#d94f3e'); circ(c, cx + 27, cy - 28, 5, '#d94f3e');
    poly(c, [[cx + 33, cy - 18], [cx + 44, cy - 14], [cx + 33, cy - 10]], '#e8a13c', INK, 1.6);
    circ(c, cx + 26, cy - 18, 2.4, INK);
    ell(c, cx - 2, cy - 2, 15, 10, '#f2e3c2', INK, 1.8, -0.3);
    line(c, cx - 6, cy + 17, cx - 6, cy + 26, '#e8a13c', 3.5);
    line(c, cx + 8, cy + 17, cx + 8, cy + 26, '#e8a13c', 3.5);
  }
  for (const [x, y] of scatter(33, 22, 120, 596, 330, 614)) circ(c, x, y, 2.6, '#f2c94c');
  cat(c, 404, 566, 0.78, 'sit');
  basketOf(c, 452, 592);
}
function basketOf(c, x, y) {
  poly(c, [[x - 34, y - 34], [x + 34, y - 34], [x + 26, y], [x - 26, y]], '#c08a4a', INK, 2.5);
  for (let i = 0; i < 5; i++) line(c, x - 28 + i * 14, y - 32, x - 22 + i * 11, y - 2, 'rgba(90,55,25,0.6)', 2.5);
  line(c, x - 32, y - 18, x + 32, y - 18, 'rgba(90,55,25,0.6)', 2.5);
  circ(c, x - 16, y - 38, 13, '#d94f3e', INK, 2); circ(c, x + 4, y - 42, 14, '#f28c28', INK, 2);
  circ(c, x + 20, y - 36, 12, '#3f9e63', INK, 2);
}

// ---------------------------------------------------------------- scene 3: harbor
function boat(c, x, y, s, hull, sailCol, lanternCol, t) {
  shadow(c, x, y + 34 * s, 120 * s, 10 * s, 0.3);
  line(c, x, y - 150 * s, x, y + 6 * s, '#4a3220', 7 * s);
  // furled sail + rigging
  poly(c, [[x + 4 * s, y - 146 * s], [x + 66 * s, y - 30 * s], [x + 4 * s, y - 30 * s]], sailCol, INK, 2.5);
  for (let i = 1; i < 4; i++) line(c, x + 4 * s, y - 146 * s + i * 30 * s, x + (66 - i * 16) * s, y - 146 * s + i * 30 * s, 'rgba(90,70,50,0.45)', 2);
  line(c, x, y - 150 * s, x - 104 * s, y - 8 * s, 'rgba(240,235,220,0.75)', 2);
  line(c, x, y - 150 * s, x + 108 * s, y - 8 * s, 'rgba(240,235,220,0.75)', 2);
  // flag
  const wave = Math.sin(t * 3 + x) * 3;
  poly(c, [[x, y - 150 * s], [x + 34 * s, y - 142 * s + wave], [x, y - 132 * s]], '#d94f3e', INK, 1.8);
  // hull
  poly(c, [[x - 118 * s, y - 14 * s], [x + 118 * s, y - 14 * s], [x + 86 * s, y + 30 * s], [x - 80 * s, y + 30 * s]], hull, INK, 3);
  rr(c, x - 118 * s, y - 22 * s, 236 * s, 13 * s, 5, '#8a5a34', INK, 2.5);
  for (let i = 0; i < 7; i++) circ(c, x - 84 * s + i * 28 * s, y + 6 * s, 6.5 * s, '#ffd98a', INK, 1.8);
  line(c, x - 100 * s, y + 20 * s, x + 96 * s, y + 20 * s, 'rgba(255,255,255,0.35)', 3 * s);
  // lantern at mast top
  circ(c, x, y - 162 * s, 24 * s, lanternCol.replace(')', ',0.35)').replace('rgb', 'rgba'));
  rr(c, x - 9 * s, y - 172 * s, 18 * s, 22 * s, 4, lanternCol, INK, 2.2);
  line(c, x - 9 * s, y - 161 * s, x + 9 * s, y - 161 * s, INK, 2);
  // crates + nets on deck
  crate(c, x - 96 * s, y - 52 * s, 44 * s, 32 * s);
  ell(c, x + 66 * s, y - 30 * s, 30 * s, 14 * s, '#7a8a6b', INK, 2);
  for (let i = -2; i <= 2; i++) line(c, x + 66 * s + i * 12 * s, y - 42 * s, x + 66 * s + i * 12 * s, y - 18 * s, 'rgba(40,55,35,0.6)', 2);
}
function drawHarbor(c, after, t) {
  grad(c, 0, 0, PANEL_W, 330, [[0, '#101736'], [0.55, '#1d2a5c'], [1, '#33507a']]);
  for (const [x, y] of scatter(51, 110, 6, 6, 746, 260)) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + x * 0.7));
    circ(c, x, y, (x % 7 < 1 ? 2.2 : 1.3), `rgba(255,246,220,${tw.toFixed(2)})`);
  }
  // moon (difference 1: crescent fattens)
  circ(c, 646, 86, 54, 'rgba(246,234,210,0.16)');
  circ(c, 646, 86, 38, '#f6ead2', INK, 2.5);
  circ(c, 646 + (after ? 17 : 30), 78, 33, '#16204a');
  circ(c, 628, 100, 6, 'rgba(190,175,150,0.8)'); circ(c, 620, 76, 4.5, 'rgba(190,175,150,0.8)');
  // hills
  poly(c, [[0, 320], [150, 252], [320, 320]], '#1a2c4e');
  poly(c, [[420, 320], [590, 262], [752, 320]], '#16263f');
  for (const [x, y] of scatter(67, 18, 20, 272, 730, 312)) circ(c, x, y, 2.6, 'rgba(255,205,110,0.9)');
  for (const [x, y, s] of [[250, 84, 1], [470, 128, 0.75]]) {
    ell(c, x, y, 62 * s, 16 * s, 'rgba(38,52,96,0.85)');
    ell(c, x - 38 * s, y + 8 * s, 40 * s, 12 * s, 'rgba(38,52,96,0.85)');
    ell(c, x + 42 * s, y + 8 * s, 42 * s, 13 * s, 'rgba(38,52,96,0.85)');
  }
  // distant sailboat on the horizon
  poly(c, [[486, 312], [526, 312], [518, 322], [494, 322]], '#101c38');
  poly(c, [[506, 310], [506, 272], [524, 310]], 'rgba(220,228,240,0.8)');
  poly(c, [[502, 310], [502, 280], [488, 310]], 'rgba(190,200,220,0.65)');
  circ(c, 506, 268, 3, '#ffd98a');
  // sea
  grad(c, 0, 316, PANEL_W, 196, [[0, '#274b73'], [1, '#122a4a']]);
  for (let i = 0; i < 46; i++) {
    const [x, y] = scatter(90 + i, 1, 8, 330, 700, 500)[0];
    const w = 16 + (i % 5) * 9;
    line(c, x, y, x + w, y, `rgba(170,215,245,${0.14 + (i % 4) * 0.07})`, 2.6);
  }
  // moonlight path
  for (let i = 0; i < 12; i++) {
    const y = 332 + i * 15, w = 26 + i * 7;
    line(c, 646 - w / 2 + Math.sin(t * 2 + i) * 5, y, 646 + w / 2 + Math.sin(t * 2 + i) * 5, y, 'rgba(246,234,210,0.34)', 3.2);
  }
  // lighthouse (difference 2: beam switches off)
  poly(c, [[28, 356], [86, 300], [150, 330], [168, 372], [20, 380]], '#24344f', INK, 2.5);
  poly(c, [[70, 318], [82, 196], [116, 196], [128, 318]], '#f2ede0', INK, 2.5);
  poly(c, [[76, 272], [80, 238], [118, 238], [122, 272]], '#c94f3e');
  poly(c, [[73, 318], [75, 298], [124, 298], [126, 318]], '#c94f3e');
  rr(c, 78, 172, 42, 28, 4, '#2a2a3a', INK, 2.5);
  circ(c, 99, 186, 11, after ? '#5a5a66' : '#ffd98a', INK, 2);
  poly(c, [[72, 172], [99, 146], [126, 172]], '#c94f3e', INK, 2.5);
  rr(c, 90, 282, 17, 30, 7, '#4a3220', INK, 2);
  if (!after) {
    const g = c.createLinearGradient(110, 186, 470, 300);
    g.addColorStop(0, 'rgba(255,217,138,0.5)'); g.addColorStop(1, 'rgba(255,217,138,0)');
    c.fillStyle = g;
    poly(c, [[110, 178], [478, 258], [478, 348], [110, 196]], g);
    circ(c, 99, 186, 26, 'rgba(255,217,138,0.4)');
  }
  // boats (difference 3: big boat lantern turns teal)
  boat(c, 322, 398, 1.0, '#175e57', '#f2e3c2', after ? 'rgb(45,212,191)' : 'rgb(255,190,90)', t);
  boat(c, 606, 372, 0.62, '#7a3b4f', '#e9dcc0', 'rgb(255,190,90)', t + 2);
  // buoy (difference 6: stripes change colour)
  const bob = Math.sin(t * 1.8) * 4;
  ell(c, 215, 472 + bob, 30, 7, 'rgba(170,215,245,0.35)');
  poly(c, [[193, 472 + bob], [237, 472 + bob], [227, 434 + bob], [203, 434 + bob]], after ? '#1f9eaa' : '#d94f3e', INK, 2.5);
  poly(c, [[198, 456 + bob], [232, 456 + bob], [229, 444 + bob], [201, 444 + bob]], '#fdf6e0');
  circ(c, 215, 426 + bob, 8, '#ffd98a', INK, 2);
  circ(c, 215, 426 + bob, 17, 'rgba(255,217,138,0.3)');
  // dock
  grad(c, 0, 500, PANEL_W, 120, [[0, '#6b4a2e'], [1, '#45301e']]);
  for (let x = 0; x <= PANEL_W; x += 62) line(c, x, 502, x - 14, 620, 'rgba(30,18,8,0.55)', 4);
  line(c, 0, 502, PANEL_W, 502, '#8a6238', 7);
  line(c, 0, 556, PANEL_W, 556, 'rgba(30,18,8,0.4)', 3);
  for (const x of [70, 300, 530, 700]) { rr(c, x, 492, 20, 44, 5, '#4a3220', INK, 2.5); }
  // signpost (difference 9: one letter's light goes out)
  line(c, 104, 606, 104, 448, '#4a3220', 10);
  rr(c, 30, 420, 150, 42, 8, '#175e57', INK, 3);
  const word = 'PELABUHAN';
  [...word].forEach((ch, i) => {
    const dim = after && i === 4;
    txt(c, ch, 48 + i * 16.5, 442, 19, dim ? 'rgba(253,243,216,0.28)' : '#fdf3d8');
  });
  circ(c, 104, 414, 8, '#ffd98a', INK, 2); circ(c, 104, 414, 18, 'rgba(255,217,138,0.32)');
  // fish crates (difference 4: a fish is taken)
  crate(c, 196, 536, 104, 66);
  const nFish = after ? 3 : 4;
  for (let i = 0; i < nFish; i++) {
    const fx = 222 + i * 24, fy = 532 - (i % 2) * 7;
    ell(c, fx, fy, 17, 8, i % 2 ? '#9fc6d8' : '#c7dde8', INK, 2, -0.35);
    poly(c, [[fx + 14, fy - 4], [fx + 26, fy - 13], [fx + 25, fy + 3]], '#7aa8bc', INK, 1.8);
    circ(c, fx - 10, fy - 3, 2.4, INK);
  }
  crate(c, 196, 602 - 0, 104, 20);
  // Kopi on a crate (difference 10: asleep -> paw up, hoping for fish)
  crate(c, 322, 548, 92, 56, '#8a6238');
  cat(c, 368, after ? 512 : 520, 0.8, after ? 'paw' : 'sleep');
  // hanging net (difference 8: a fish appears in the net)
  line(c, 452, 500, 452, 428, '#4a3220', 8);
  line(c, 452, 432, 512, 446, '#4a3220', 6);
  c.beginPath(); c.arc(482, 452, 34, 0.1, Math.PI - 0.1);
  c.strokeStyle = '#c9b088'; c.lineWidth = 3; c.stroke();
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.arc(482 + i * 4, 452, 34 - Math.abs(i) * 3, 0.15, Math.PI - 0.15);
    c.strokeStyle = 'rgba(201,176,136,0.75)'; c.lineWidth = 1.8; c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.arc(482, 452 + i * 2, 12 + i * 8, 0.2, Math.PI - 0.2);
    c.strokeStyle = 'rgba(201,176,136,0.6)'; c.lineWidth = 1.6; c.stroke();
  }
  if (after) {
    ell(c, 484, 470, 20, 9, '#c7dde8', INK, 2, 0.3);
    poly(c, [[466, 464], [452, 454], [454, 474]], '#7aa8bc', INK, 1.8);
    circ(c, 496, 466, 2.6, INK);
  }
  // seagull on a post (difference 5: gull arrives)
  if (after) {
    const gx = 540, gy = 470;
    ell(c, gx, gy, 24, 15, '#f2f4f6', INK, 2.5, -0.15);
    ell(c, gx - 4, gy - 4, 16, 9, '#c9d4dc', INK, 1.8, -0.3);
    circ(c, gx + 22, gy - 14, 11, '#ffffff', INK, 2.5);
    poly(c, [[gx + 31, gy - 16], [gx + 46, gy - 11], [gx + 31, gy - 7]], '#e8a13c', INK, 1.8);
    circ(c, gx + 25, gy - 16, 2.6, INK);
    poly(c, [[gx - 22, gy - 4], [gx - 40, gy - 12], [gx - 34, gy + 4]], '#aebfcc', INK, 2);
    line(c, gx - 4, gy + 13, gx - 4, gy + 24, '#e8a13c', 3.5);
    line(c, gx + 8, gy + 13, gx + 8, gy + 24, '#e8a13c', 3.5);
  }
  // fisherman (difference 7: hat changes colour)
  const fx = 656, fy = 528;
  shadow(c, fx, fy + 74, 52, 8, 0.3);
  rr(c, fx - 34, fy + 44, 76, 30, 6, '#7a4a22', INK, 2.5); // bench crate
  line(c, fx - 6, fy + 26, fx + 26, fy + 46, '#3c4a6b', 15);
  line(c, fx + 26, fy + 46, fx + 30, fy + 72, '#3c4a6b', 13);
  ell(c, fx + 34, fy + 74, 13, 6, '#2a2a3a', INK, 2);
  ell(c, fx, fy + 4, 27, 36, '#c96a2e', INK, 2.5);
  line(c, fx + 20, fy - 8, fx + 52, fy + 12, '#a8663c', 12);
  circ(c, fx + 2, fy - 44, 21, '#b87444', INK, 2.5);
  ell(c, fx + 2, fy - 58, 34, 9, after ? '#c0392b' : '#f2c94c', INK, 2.5);
  c.beginPath(); c.arc(fx + 2, fy - 58, 21, Math.PI, Math.PI * 2);
  c.fillStyle = after ? '#c0392b' : '#f2c94c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  circ(c, fx + 12, fy - 42, 2.8, INK);
  c.beginPath(); c.arc(fx + 8, fy - 34, 6, 0.3, Math.PI - 0.6); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  // rod + line + bobber
  line(c, fx + 44, fy + 16, fx + 108, fy - 66, '#4a3220', 4.5);
  c.beginPath(); c.moveTo(fx + 108, fy - 66);
  c.quadraticCurveTo(fx + 118, fy - 10, fx + 104, fy + 30 + Math.sin(t * 2.2) * 3);
  c.strokeStyle = 'rgba(240,245,250,0.85)'; c.lineWidth = 1.8; c.stroke();
  circ(c, fx + 104, fy + 32 + Math.sin(t * 2.2) * 3, 5.5, '#d94f3e', INK, 1.8);
  // bucket + coiled rope + lantern on dock
  poly(c, [[588, 606], [628, 606], [622, 566], [594, 566]], '#7a8a99', INK, 2.5);
  ell(c, 608, 566, 15, 5, '#9fc6d8', INK, 2);
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.ellipse(150, 600 - i * 7, 34 - i * 6, 10 - i * 1.5, 0, 0, Math.PI * 2);
    c.strokeStyle = '#c9a06a'; c.lineWidth = 5; c.stroke();
  }
  rr(c, 700, 556, 30, 40, 6, '#2a2a3a', INK, 2.5);
  rr(c, 706, 564, 18, 24, 4, '#ffd98a');
  circ(c, 715, 576, 30, 'rgba(255,217,138,0.3)');
  line(c, 715, 556, 715, 544, INK, 3.5);
  plant(c, 34, 614, 0.8, '#175e57');
}

// ---------------------------------------------------------------- scene data
// x, y, r are in panel space; clue is the story beat revealed when found.
export const SCENES = [
  {
    id: 'warung',
    name: 'Warung Kopi at Dusk',
    place: 'a coffee stall as the light goes',
    before: '17:40', after: '17:52', minutes: 12, timeLimit: 210,
    story: 'In twelve minutes the warung filled with evening: a price went up, a banana was sold, the kettle came off the boil, someone left a red umbrella against the rain that never came — and Kopi the cat woke up for all of it.',
    draw: drawWarung,
    diffs: [
      { x: 612, y: 238, r: 50, clue: 'The wall clock says it plainly: twelve minutes have passed.' },
      { x: 196, y: 282, r: 44, clue: 'Kopi went from 5 to 6 — evening prices, chalked up while nobody watched.' },
      { x: 376, y: 202, r: 36, clue: 'The middle bulb gave up. The warung glows a little dimmer now.' },
      { x: 556, y: 262, r: 54, clue: 'One banana is gone from the bunch. Sold, or eaten by the cook.' },
      { x: 274, y: 354, r: 58, clue: 'No more steam: the kettle came off the boil, the last pot is poured.' },
      { x: 636, y: 394, r: 58, clue: 'Kopi the cat was asleep. Twelve minutes later, Kopi is awake and judging.' },
      { x: 252, y: 468, r: 58, clue: 'A red umbrella appeared in the bicycle basket. Someone expects rain.' },
      { x: 500, y: 252, r: 52, clue: 'The poster flipped from “selamat sore” to “selamat malam” — good evening became good night.' },
    ],
  },
  {
    id: 'pasar',
    name: 'Pasar Pagi, Morning Market',
    place: 'the first hour of trading',
    before: '06:10', after: '06:24', minutes: 14, timeLimit: 240,
    story: 'Fourteen minutes of market morning: the top orange sold, mangoes got cheaper, the scales tipped, a rose was bought for somebody, and one chicken simply walked away from the story.',
    draw: drawMarket,
    diffs: [
      { x: 208, y: 322, r: 42, clue: 'Mangoes dropped from 20 to 18. The early crowd haggles hard.' },
      { x: 112, y: 338, r: 42, clue: 'The top orange of the pyramid is gone — the first sale of the day.' },
      { x: 272, y: 332, r: 56, clue: 'The chilli string is shorter. Somebody likes it hot.' },
      { x: 452, y: 352, r: 60, clue: 'The scales tipped: a kilo of mangoes now outweighs the weight.' },
      { x: 656, y: 172, r: 54, clue: 'One panel of the parasol changed colour — a patch, sewn on between customers.' },
      { x: 548, y: 356, r: 42, clue: 'A red rose turned white in the bucket. Or it was bought, and a white one took its place.' },
      { x: 402, y: 360, r: 42, clue: 'A flower appeared in Ibu Sari’s apron pocket. Someone is sweet on the vendor.' },
      { x: 716, y: 406, r: 50, clue: 'The kid’s balloon changed from red to teal. Traded with a friend, obviously.' },
      { x: 282, y: 574, r: 50, clue: 'Three chickens became two. One has plans of her own.' },
    ],
  },
  {
    id: 'pelabuhan',
    name: 'Pelabuhan, Night Harbor',
    place: 'boats coming home in the dark',
    before: '21:05', after: '21:21', minutes: 16, timeLimit: 270,
    story: 'Sixteen minutes at the harbor: the lighthouse rested, the moon fattened, a gull claimed the post, a fish landed in the net — and Kopi, who followed you here, raised a paw for supper.',
    draw: drawHarbor,
    diffs: [
      { x: 646, y: 86, r: 54, clue: 'The crescent moon grew fatter. Or the clouds stopped nibbling it.' },
      { x: 99, y: 186, r: 54, clue: 'The lighthouse beam switched off — every boat is home.' },
      { x: 322, y: 236, r: 42, clue: 'The big boat’s lantern turned teal. A new bulb, or a signal.' },
      { x: 248, y: 532, r: 54, clue: 'One fish is missing from the crate. Dinner, somewhere nearby.' },
      { x: 540, y: 462, r: 50, clue: 'A seagull arrived and claimed the post like it pays rent.' },
      { x: 215, y: 450, r: 46, clue: 'The buoy’s stripes changed from red to teal — repainted, or replaced.' },
      { x: 658, y: 470, r: 46, clue: 'The fisherman’s hat changed from yellow to red. His wife brought the dry one.' },
      { x: 482, y: 468, r: 50, clue: 'A fish appeared in the hanging net. The harbor provides.' },
      { x: 114, y: 441, r: 48, clue: 'One letter of PELABUHAN went dark. The harbor keeps a little mystery.' },
      { x: 368, y: 512, r: 54, clue: 'Kopi followed you to the harbor and is raising a paw for a fish.' },
    ],
  },
];
