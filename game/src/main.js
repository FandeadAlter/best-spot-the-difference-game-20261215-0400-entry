// Twelve Minutes Later — a spot-the-difference story game.
// Two panels show the same place minutes apart; every difference is a story clue.
// Mouse: click a difference in either panel. Keyboard: arrows/WASD move the lens,
// Enter guesses, H hint, P pause, M mute, R restart scene, N next scene.
import { SCENES, PANEL_W, PANEL_H } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const W = 1600, H = 900;
const PANEL_X = [36, 812], PANEL_Y = 118;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const c = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const G = {
  screen: 'title', // title | play | pause | complete | timeup | win
  scene: 0,
  found: new Set(),
  score: 0,
  sceneScore: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  combo: 0,
  lastFind: -99,
  elapsed: 0,
  clue: '',
  clueNo: 0,
  wrong: [], // {panel,x,y,until}
  hintIdx: -1,
  hintUntil: 0,
  reveal: false,
  stars: 0,
  totalMistakes: 0,
  completed: [false, false, false],
  best: 0,
};
try { G.best = Number.parseInt(window.localStorage.getItem('twelve-minutes-best') ?? '0', 10) || 0; } catch { G.best = 0; }

const mouse = { x: -99, y: -99, inside: false };
const lens = { x: 376, y: 310, panel: 1, visible: false };
let buttons = [];
let animT = 0;

function scene() { return SCENES[G.scene]; }
function remaining() { return scene().diffs.length - G.found.size; }
function announce(msg) { if (status) status.textContent = msg; }

function startScene(idx, keepScore = true) {
  G.scene = idx;
  G.found = new Set();
  G.mistakes = 0;
  G.hintsLeft = 3;
  G.hintsUsed = 0;
  G.timeLeft = scene().timeLimit;
  G.combo = 0;
  G.lastFind = -99;
  G.elapsed = 0;
  G.wrong = [];
  G.hintIdx = -1;
  G.reveal = false;
  G.sceneScore = 0;
  if (!keepScore) { G.score = 0; G.totalMistakes = 0; G.completed = [false, false, false]; }
  G.clue = `Same place, ${scene().minutes} minutes apart. ${scene().diffs.length} things changed — each one is a clue to what happened. Click a change in either picture.`;
  G.clueNo = 0;
  G.screen = 'play';
  announce(`${scene().name}. Find ${scene().diffs.length} differences.`);
}

function guess(panel, px, py) {
  if (G.screen !== 'play') return;
  const diffs = scene().diffs;
  let bestIdx = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist < d.r + 14 && dist < bestDist) { bestDist = dist; bestIdx = i; }
  });
  if (bestIdx >= 0) {
    G.found.add(bestIdx);
    G.combo = (G.elapsed - G.lastFind < 9) ? G.combo + 1 : 0;
    G.lastFind = G.elapsed;
    const pts = 100 + G.combo * 25;
    G.score += pts; G.sceneScore += pts;
    if (G.hintIdx === bestIdx) G.hintIdx = -1;
    G.clue = diffs[bestIdx].clue;
    G.clueNo = G.found.size;
    sfx.found(G.combo);
    announce(`Found. ${remaining()} remaining. ${G.clue}`);
    if (remaining() === 0) completeScene();
  } else {
    G.mistakes += 1; G.totalMistakes += 1;
    G.combo = 0;
    G.score = Math.max(0, G.score - 30); G.sceneScore -= 30;
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.wrong.push({ panel, x: px, y: py, until: animT + 0.9 });
    sfx.wrong();
    announce(`Not a difference. Minus 5 seconds. ${remaining()} remaining.`);
    if (G.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (G.screen !== 'play' || G.hintsLeft <= 0) return;
  const unfound = scene().diffs.map((d, i) => i).filter((i) => !G.found.has(i));
  if (!unfound.length) return;
  G.hintIdx = unfound[Math.floor(Math.random() * unfound.length)];
  G.hintUntil = animT + 3.2;
  G.hintsLeft -= 1; G.hintsUsed += 1;
  G.score = Math.max(0, G.score - 75); G.sceneScore -= 75;
  sfx.hint();
  announce('Hint: look inside the pulsing ring.');
}

function completeScene() {
  const bonus = Math.ceil(G.timeLeft) * 5;
  G.score += bonus; G.sceneScore += bonus;
  G.completed[G.scene] = true;
  const flaws = G.mistakes + G.hintsUsed * 2;
  G.stars = flaws === 0 ? 3 : flaws <= 4 ? 2 : 1;
  G.screen = G.scene === SCENES.length - 1 ? 'win' : 'complete';
  if (G.screen === 'win') {
    sfx.win();
    if (G.score > G.best) {
      G.best = G.score;
      try { window.localStorage.setItem('twelve-minutes-best', String(G.best)); } catch { /* private mode */ }
    }
  } else sfx.complete();
  announce(`Scene complete. Score ${G.score}.`);
}

function timeUp() {
  G.screen = 'timeup';
  G.reveal = true;
  sfx.timeup();
  announce(`Time up. ${remaining()} differences were still hidden; they are circled in grey.`);
}

function tick(dt) {
  animT += dt;
  if (G.screen !== 'play') return;
  G.elapsed += dt;
  const before = Math.ceil(G.timeLeft);
  G.timeLeft -= dt;
  if (G.timeLeft <= 10.5 && Math.ceil(G.timeLeft) !== before && G.timeLeft > 0) sfx.tick();
  if (G.timeLeft <= 0) { G.timeLeft = 0; timeUp(); }
  G.wrong = G.wrong.filter((w) => w.until > animT);
}

// ------------------------------------------------------------------ drawing
const INK = '#241811';
function rr(x, y, w, h, r, fill, stroke, lw = 2) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function circ(x, y, r, fill, stroke, lw = 2) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function txt(s, x, y, size, fill, align = 'center', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.font = `${weight} ${size}px ${font}`;
  c.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, fill, align = 'left', weight = '400', lh = 1.32) {
  c.font = `${weight} ${size}px Georgia, serif`;
  const words = s.split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    if (c.measureText(cur ? `${cur} ${w}` : w).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  lines.forEach((ln, i) => txt(ln, x, y + i * size * lh, size, fill, align, weight));
  return lines.length;
}
function button(id, x, y, w, h, label, opts = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  const fill = opts.disabled ? '#4a4238' : hover ? '#f2c94c' : (opts.fill ?? '#fdf3d8');
  rr(x, y, w, h, h / 2, fill, INK, 2.5);
  txt(label, x + w / 2, y + h / 2 + 1, opts.size ?? 19, opts.disabled ? '#9a8f7d' : INK, 'center', '800', 'ui-sans-serif, sans-serif');
  if (!opts.disabled) buttons.push({ id, x, y, w, h });
}
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawBackground() {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#221733'); g.addColorStop(0.55, '#33204a'); g.addColorStop(1, '#1d1428');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,240,210,0.05)';
  for (let x = 24; x < W; x += 48) for (let y = 24; y < H; y += 48) {
    c.beginPath(); c.arc(x + ((y / 48) % 2) * 24, y, 2.2, 0, Math.PI * 2); c.fill();
  }
}

function drawHUD() {
  const sc = scene();
  txt('TWELVE MINUTES LATER', 36, 34, 30, '#fdf3d8', 'left', '800');
  txt(`${sc.name} — ${sc.place}`, 36, 70, 19, '#d8c8a8', 'left', '400');
  // scene pips
  SCENES.forEach((s, i) => {
    const x = 36 + i * 118;
    const active = i === G.scene;
    rr(x, 86, 108, 4, 2, active ? '#f2c94c' : G.completed[i] ? '#3f9e63' : 'rgba(255,255,255,0.22)');
  });
  // centre remaining counter — the number the whole game is about
  const rem = remaining();
  rr(560, 14, 480, 82, 41, '#fdf3d8', INK, 3);
  circ(622, 55, 30, rem === 0 ? '#3f9e63' : '#c0392b', INK, 3);
  txt(String(rem), 622, 57, 40, '#ffffff', 'center', '800', 'ui-sans-serif, sans-serif');
  txt(rem === 1 ? 'DIFFERENCE' : 'DIFFERENCES', 668, 40, 25, INK, 'left', '800', 'ui-sans-serif, sans-serif');
  txt(rem === 0 ? 'ALL FOUND!' : 'STILL TO FIND', 668, 70, 25, '#8a5a34', 'left', '800', 'ui-sans-serif, sans-serif');
  // found dots
  const total = sc.diffs.length;
  const dotW = Math.min(30, 170 / total);
  for (let i = 0; i < total; i++) {
    circ(1016 - (total - 1 - i) * dotW, 55, 10, i < G.found.size ? '#3f9e63' : '#e4d5b8', INK, 2);
    if (i < G.found.size) txt('✓', 1016 - (total - 1 - i) * dotW, 56, 13, '#fff', 'center', '800', 'ui-sans-serif, sans-serif');
  }
  // right stats
  const urgent = G.timeLeft <= 30 && G.screen === 'play';
  rr(1072, 14, 150, 82, 18, urgent ? '#c0392b' : 'rgba(255,255,255,0.1)', urgent ? INK : 'rgba(255,243,216,0.35)', 2.5);
  txt('TIME', 1147, 34, 15, urgent ? '#ffd9d0' : '#d8c8a8', 'center', '700', 'ui-sans-serif, sans-serif');
  txt(fmtTime(G.timeLeft), 1147, 68, 38, urgent ? '#ffffff' : '#fdf3d8', 'center', '800', 'ui-monospace, monospace');
  rr(1236, 14, 170, 82, 18, 'rgba(255,255,255,0.1)', 'rgba(255,243,216,0.35)', 2.5);
  txt('SCORE', 1321, 34, 15, '#d8c8a8', 'center', '700', 'ui-sans-serif, sans-serif');
  txt(String(G.score), 1321, 68, 38, '#f2c94c', 'center', '800', 'ui-monospace, monospace');
  if (G.combo > 0 && G.screen === 'play') txt(`combo ×${G.combo + 1}`, 800, 104, 15, '#ffd166', 'center', '700', 'ui-sans-serif, sans-serif');
  button('hint', 1420, 14, 144, 38, `Hint · ${G.hintsLeft}`, { disabled: G.hintsLeft <= 0 || G.screen !== 'play', size: 18 });
  button('mute', 1420, 58, 68, 38, isMuted() ? 'Muted' : 'Sound', { size: 15 });
  button('pause', 1496, 58, 68, 38, G.screen === 'pause' ? 'Play' : 'Pause', { size: 15, disabled: G.screen !== 'play' && G.screen !== 'pause' });
}

function chalkCircle(x, y, r, color, seed, width = 5) {
  c.save();
  c.strokeStyle = color; c.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    c.beginPath();
    c.lineWidth = width - pass * 1.8;
    c.globalAlpha = pass === 0 ? 0.55 : 0.95;
    const wob = 2.5 + (seed % 3);
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2 + seed * 0.7 + pass * 0.06;
      const rad = r + Math.sin(a * 3 + seed) * wob;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
  }
  c.restore();
}

function drawPanel(panel) {
  const sc = scene();
  const x0 = PANEL_X[panel];
  // frame + drop shadow
  rr(x0 - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 18, 'rgba(0,0,0,0.45)');
  rr(x0 - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 18, null, '#f2c94c', 3);
  c.save();
  c.beginPath(); c.roundRect(x0, PANEL_Y, PANEL_W, PANEL_H, 13); c.clip();
  c.translate(x0, PANEL_Y);
  sc.draw(c, panel === 1, animT);
  // markers on found differences, in both panels
  const order = [...G.found];
  order.forEach((idx, n) => {
    const d = sc.diffs[idx];
    chalkCircle(d.x, d.y, d.r, '#ff4757', idx + 1);
    chalkCircle(d.x, d.y, d.r + 7, 'rgba(255,255,255,0.9)', idx + 4, 2.5);
    const bx = d.x + d.r * 0.78, by = d.y - d.r * 0.78;
    circ(bx, by, 15, '#ff4757', '#ffffff', 3);
    txt(String(n + 1), bx, by + 1, 17, '#ffffff', 'center', '800', 'ui-sans-serif, sans-serif');
  });
  // revealed unfound (time up)
  if (G.reveal) {
    sc.diffs.forEach((d, i) => {
      if (!G.found.has(i)) {
        c.setLineDash([9, 8]);
        circ(d.x, d.y, d.r, 'rgba(255,255,255,0.14)', '#e8e8e8', 3.5);
        c.setLineDash([]);
      }
    });
  }
  // hint ring
  if (G.hintIdx >= 0 && animT < G.hintUntil && G.screen === 'play') {
    const d = sc.diffs[G.hintIdx];
    const pulse = 1 + Math.sin(animT * 6) * 0.1;
    c.setLineDash([12, 9]);
    circ(d.x, d.y, d.r * pulse + 12, null, '#ffd166', 5);
    c.setLineDash([]);
    circ(d.x, d.y, d.r * pulse + 12, null, 'rgba(36,24,17,0.55)', 1.8);
  }
  // wrong guesses
  for (const w of G.wrong) {
    if (w.panel !== panel) continue;
    const a = Math.max(0, Math.min(1, (w.until - animT) / 0.5));
    c.save(); c.globalAlpha = a;
    c.strokeStyle = '#ff4757'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(w.x - 17, w.y - 17); c.lineTo(w.x + 17, w.y + 17);
    c.moveTo(w.x + 17, w.y - 17); c.lineTo(w.x - 17, w.y + 17);
    c.stroke(); c.restore();
  }
  c.restore();
  // time label chip
  const label = panel === 0 ? `${sc.before} · BEFORE` : `${sc.after} · AFTER`;
  rr(x0 + 16, PANEL_Y + 14, 196, 42, 21, panel === 0 ? 'rgba(36,24,17,0.82)' : '#c0392b', '#fdf3d8', 2.5);
  circ(x0 + 40, PANEL_Y + 35, 9, panel === 0 ? '#d8c8a8' : '#ffd166', INK, 2);
  txt(label, x0 + 58, PANEL_Y + 36, 20, '#fdf3d8', 'left', '800', 'ui-sans-serif, sans-serif');
  if (panel === 1) txt(`+${sc.minutes} min`, x0 + PANEL_W - 18, PANEL_Y + 36, 19, 'rgba(253,243,216,0.95)', 'right', '700', 'ui-sans-serif, sans-serif');
}

function drawClueStrip() {
  rr(36, 756, 1528, 112, 20, 'rgba(253,243,216,0.97)', INK, 3);
  rr(56, 770, 150, 84, 14, '#175e57', INK, 2.5);
  txt('STORY', 131, 794, 21, '#fdf3d8', 'center', '800', 'ui-sans-serif, sans-serif');
  txt('CLUE', 131, 820, 21, '#ffd166', 'center', '800', 'ui-sans-serif, sans-serif');
  txt(G.clueNo > 0 ? `${G.clueNo} of ${scene().diffs.length} found` : 'nothing found yet', 131, 844, 14, 'rgba(253,243,216,0.85)', 'center', '600', 'ui-sans-serif, sans-serif');
  wrap(G.clue, 232, 792, 880, 25, INK, 'left', '400', 1.3);
  txt('Click a change in either picture', 1532, 788, 18, '#5d4a33', 'right', '700', 'ui-sans-serif, sans-serif');
  txt('Arrows + Enter · H hint · P pause · M mute', 1532, 818, 17, '#8a7455', 'right', '400', 'ui-sans-serif, sans-serif');
  txt(`Mistakes ${G.mistakes} · wrong click −5s`, 1532, 846, 17, '#8a7455', 'right', '400', 'ui-sans-serif, sans-serif');
}

function drawLens() {
  if (G.screen !== 'play') return;
  let lx = null, ly = null;
  if (mouse.inside) {
    for (let p = 0; p < 2; p++) {
      if (mouse.x >= PANEL_X[p] && mouse.x <= PANEL_X[p] + PANEL_W && mouse.y >= PANEL_Y && mouse.y <= PANEL_Y + PANEL_H) {
        lx = mouse.x; ly = mouse.y;
      }
    }
  }
  if (lx === null && lens.visible) { lx = PANEL_X[lens.panel] + lens.x; ly = PANEL_Y + lens.y; }
  if (lx === null) return;
  circ(lx, ly, 34, 'rgba(255,255,255,0.1)', '#fdf3d8', 3.5);
  circ(lx, ly, 34, null, 'rgba(36,24,17,0.6)', 1.4);
  c.strokeStyle = '#fdf3d8'; c.lineWidth = 2.5; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(lx - 12, ly); c.lineTo(lx - 4, ly); c.moveTo(lx + 4, ly); c.lineTo(lx + 12, ly);
  c.moveTo(lx, ly - 12); c.lineTo(lx, ly - 4); c.moveTo(lx, ly + 4); c.lineTo(lx, ly + 12);
  c.stroke();
  c.beginPath(); c.moveTo(lx + 24, ly + 24); c.lineTo(lx + 44, ly + 44);
  c.strokeStyle = '#8a5a34'; c.lineWidth = 9; c.stroke();
}

function overlayCard(w, h) {
  c.fillStyle = 'rgba(16,10,24,0.72)'; c.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  rr(x + 8, y + 10, w, h, 26, 'rgba(0,0,0,0.5)');
  rr(x, y, w, h, 26, '#fdf3d8', INK, 3.5);
  return [x, y];
}
function stars(x, y, n, size = 30) {
  for (let i = 0; i < 3; i++) {
    txt('★', x + (i - 1) * (size * 1.5), y, size * 1.5, i < n ? '#e8a13c' : '#d8c8a8');
  }
}

function drawTitle() {
  const [x, y] = overlayCard(1180, 700);
  txt('TWELVE MINUTES LATER', W / 2, y + 66, 58, INK, 'center', '800');
  txt('a spot-the-difference story in three scenes', W / 2, y + 112, 24, '#8a5a34', 'center', '400');
  wrap('Two pictures of the same place, minutes apart. Everything that changed is a clue — a price chalked up, a banana sold, a cat who woke up. Find all 27 differences across the warung, the morning market and the night harbor before the clock runs out.',
    x + 90, y + 150, 1000, 22, '#4a3826', 'center', '400', 1.35);
  // scene cards with live mini renders
  SCENES.forEach((s, i) => {
    const cx = x + 70 + i * 360, cy = y + 262;
    rr(cx, cy, 330, 300, 18, '#ffffff', INK, 3);
    c.save();
    c.beginPath(); c.roundRect(cx + 10, cy + 10, 310, 256, 12); c.clip();
    c.translate(cx + 10, cy + 10); c.scale(310 / PANEL_W, 256 / PANEL_H);
    s.draw(c, i === 1, 1.2);
    c.restore();
    txt(`${i + 1}. ${s.name}`, cx + 165, cy + 284, 18.5, INK);
    buttons.push({ id: `scene${i}`, x: cx, y: cy, w: 330, h: 300 });
  });
  txt('Click a scene to start there, or play all three in order.', W / 2, y + 592, 19, '#8a7455', 'center', '400', 'ui-sans-serif, sans-serif');
  button('start', W / 2 - 170, y + 616, 340, 56, '▶  Start at the warung', { fill: '#f2c94c', size: 23 });
  if (G.best > 0) txt(`Best score ${G.best}`, x + 1130, y + 44, 18, '#8a7455', 'right', '600', 'ui-sans-serif, sans-serif');
}

function drawComplete() {
  const sc = scene();
  const [x, y] = overlayCard(900, 560);
  txt('SCENE COMPLETE', W / 2, y + 58, 26, '#175e57', 'center', '800', 'ui-sans-serif, sans-serif');
  txt(sc.name, W / 2, y + 104, 42, INK, 'center', '800');
  stars(W / 2, y + 162, G.stars, 34);
  txt(`All ${sc.diffs.length} differences found · ${fmtTime(sc.timeLimit - G.timeLeft)} used · ${G.mistakes} mistakes · ${G.hintsUsed} hints`,
    W / 2, y + 208, 20, '#5d4a33', 'center', '400', 'ui-sans-serif, sans-serif');
  rr(x + 70, y + 238, 760, 150, 16, '#f6ead2', '#d8c8a8', 2);
  txt('WHAT HAPPENED IN THOSE MINUTES', W / 2, y + 266, 16, '#8a5a34', 'center', '800', 'ui-sans-serif, sans-serif');
  wrap(sc.story, x + 110, y + 300, 680, 21, '#4a3826', 'center', '400', 1.35);
  txt(`Scene score ${G.sceneScore}   ·   Total ${G.score}`, W / 2, y + 428, 26, INK, 'center', '800', 'ui-sans-serif, sans-serif');
  button('next', W / 2 - 330, y + 466, 320, 56, `Next: ${SCENES[G.scene + 1].name.split(',')[0]} →`, { fill: '#f2c94c', size: 21 });
  button('replay', W / 2 + 10, y + 466, 320, 56, 'Replay this scene', { size: 21 });
}

function drawTimeUp() {
  const [x, y] = overlayCard(820, 440);
  txt('TIME UP', W / 2, y + 70, 52, '#c0392b', 'center', '800');
  txt(`${remaining()} of ${scene().diffs.length} differences stayed hidden — circled in grey behind this card.`,
    W / 2, y + 130, 21, '#4a3826', 'center', '400', 'ui-sans-serif, sans-serif');
  wrap(scene().story, x + 80, y + 176, 660, 20, '#5d4a33', 'center', '400', 1.35);
  txt(`Score ${G.score}`, W / 2, y + 300, 26, INK, 'center', '800', 'ui-sans-serif, sans-serif');
  button('retry', W / 2 - 330, y + 340, 320, 56, 'Try this scene again', { fill: '#f2c94c', size: 21 });
  button('title', W / 2 + 10, y + 340, 320, 56, 'Back to scenes', { size: 21 });
}

function drawWin() {
  const [x, y] = overlayCard(920, 600);
  // trophy
  const tx = W / 2, ty = y + 96;
  c.beginPath(); c.moveTo(tx - 42, ty - 48); c.lineTo(tx + 42, ty - 48);
  c.quadraticCurveTo(tx + 40, ty + 18, tx, ty + 26);
  c.quadraticCurveTo(tx - 40, ty + 18, tx - 42, ty - 48);
  c.fillStyle = '#f2c94c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(tx - 52, ty - 30, 20, Math.PI * 0.5, Math.PI * 1.6); c.strokeStyle = '#e8a13c'; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.arc(tx + 52, ty - 30, 20, Math.PI * 1.4, Math.PI * 0.5); c.stroke();
  rr(tx - 9, ty + 24, 18, 26, 4, '#e8a13c', INK, 2.5);
  rr(tx - 34, ty + 50, 68, 14, 5, '#8a5a34', INK, 2.5);
  txt('★', tx, ty - 18, 44, '#fff3c4');
  txt('YOU READ THE WHOLE EVENING', W / 2, y + 212, 40, INK, 'center', '800');
  stars(W / 2, y + 262, G.stars, 30);
  wrap('All 27 differences across the warung, the market and the harbor — and Kopi the cat, awake for every minute of it.',
    x + 110, y + 306, 700, 22, '#4a3826', 'center', '400', 1.35);
  txt(`Final score ${G.score}   ·   Best ${G.best}   ·   ${G.totalMistakes} mistakes all evening`,
    W / 2, y + 398, 24, INK, 'center', '800', 'ui-sans-serif, sans-serif');
  button('again', W / 2 - 330, y + 452, 320, 56, 'Play the evening again', { fill: '#f2c94c', size: 21 });
  button('title', W / 2 + 10, y + 452, 320, 56, 'Back to scenes', { size: 21 });
  txt('Thanks for playing Twelve Minutes Later.', W / 2, y + 548, 18, '#8a7455', 'center', '400');
}

function drawPause() {
  const [, y] = overlayCard(620, 420);
  txt('PAUSED', W / 2, y + 80, 48, INK, 'center', '800');
  txt('The twelve minutes can wait.', W / 2, y + 134, 21, '#8a7455', 'center', '400');
  button('resume', W / 2 - 160, y + 180, 320, 54, 'Keep looking', { fill: '#f2c94c', size: 21 });
  button('restart', W / 2 - 160, y + 248, 320, 54, 'Restart scene', { size: 21 });
  button('title', W / 2 - 160, y + 316, 320, 54, 'Back to scenes', { size: 21 });
}

function draw() {
  buttons = [];
  drawBackground();
  drawHUD();
  drawPanel(0);
  drawPanel(1);
  // centre divider badge
  circ(W / 2, PANEL_Y + PANEL_H / 2, 30, '#fdf3d8', INK, 3);
  txt('vs', W / 2, PANEL_Y + PANEL_H / 2 + 1, 24, '#c0392b', 'center', '800');
  drawClueStrip();
  drawLens();
  if (G.screen === 'title') drawTitle();
  else if (G.screen === 'complete') drawComplete();
  else if (G.screen === 'timeup') drawTimeUp();
  else if (G.screen === 'win') drawWin();
  else if (G.screen === 'pause') drawPause();
  canvas.style.cursor = buttons.some((b) => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h) ? 'pointer' : 'default';
}

// ------------------------------------------------------------------ input
function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (W / rect.width),
    y: (ev.clientY - rect.top) * (H / rect.height),
  };
}
function act(id) {
  sfx.click();
  if (id === 'hint') useHint();
  else if (id === 'mute') { setMuted(!isMuted()); announce(isMuted() ? 'Sound off.' : 'Sound on.'); }
  else if (id === 'pause') G.screen = G.screen === 'pause' ? 'play' : 'pause';
  else if (id === 'resume') G.screen = 'play';
  else if (id === 'start') startScene(0, false);
  else if (id.startsWith('scene')) startScene(Number(id.slice(5)), false);
  else if (id === 'next') startScene(Math.min(SCENES.length - 1, G.scene + 1), true);
  else if (id === 'replay' || id === 'retry' || id === 'restart') startScene(G.scene, G.screen !== 'timeup');
  else if (id === 'again') startScene(0, false);
  else if (id === 'title') G.screen = 'title';
}
canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev); mouse.x = p.x; mouse.y = p.y; mouse.inside = true;
});
canvas.addEventListener('pointerleave', () => { mouse.inside = false; mouse.x = -99; mouse.y = -99; });
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev); mouse.x = p.x; mouse.y = p.y;
  for (const b of [...buttons].reverse()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { act(b.id); return; }
  }
  if (G.screen !== 'play') return;
  for (let panel = 0; panel < 2; panel++) {
    if (p.x >= PANEL_X[panel] && p.x <= PANEL_X[panel] + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      lens.panel = panel; lens.x = p.x - PANEL_X[panel]; lens.y = p.y - PANEL_Y;
      guess(panel, lens.x, lens.y);
      return;
    }
  }
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  if (k === 'm') { setMuted(!isMuted()); return; }
  if (k === 'p' || k === 'escape') {
    if (G.screen === 'play') G.screen = 'pause';
    else if (G.screen === 'pause') G.screen = 'play';
    return;
  }
  if (G.screen === 'title' && (k === 'enter' || k === ' ')) { startScene(0, false); return; }
  if (G.screen === 'complete' && (k === 'n' || k === 'enter')) { act('next'); return; }
  if (G.screen === 'win' && k === 'enter') { act('again'); return; }
  if (G.screen === 'timeup' && k === 'r') { act('retry'); return; }
  if (G.screen !== 'play') return;
  const step = ev.shiftKey ? 42 : 18;
  lens.visible = true;
  if (k === 'arrowleft' || k === 'a') lens.x -= step;
  else if (k === 'arrowright' || k === 'd') lens.x += step;
  else if (k === 'arrowup' || k === 'w') lens.y -= step;
  else if (k === 'arrowdown' || k === 's') lens.y += step;
  else if (k === 'tab') { ev.preventDefault(); lens.panel = 1 - lens.panel; }
  else if (k === 'h') { useHint(); return; }
  else if (k === 'r') { startScene(G.scene, true); return; }
  else if (k === 'enter' || k === ' ') { guess(lens.panel, lens.x, lens.y); return; }
  else return;
  // lens wraps into the other panel at the edges
  if (lens.x < 0) { lens.panel = 0; lens.x = Math.max(0, lens.x); }
  if (lens.x > PANEL_W) { lens.panel = 1; lens.x = Math.min(PANEL_W, lens.x); }
  lens.y = Math.max(0, Math.min(PANEL_H, lens.y));
});

// ------------------------------------------------------------------ shots
// ?shot=warung|pasar|pelabuhan|hint stages a real mid-game state through the same
// guess() path a player uses, then freezes the clock for the screenshot.
function stageShot(name) {
  const plans = {
    warung: { scene: 0, finds: [0, 1, 5], timeLeft: 167, score: 350, mistakes: 1, mouseAt: [1, 556, 262] },
    pasar: { scene: 1, finds: [0, 1, 6, 8], timeLeft: 183, score: 925, mistakes: 2, mouseAt: [1, 452, 352] },
    pelabuhan: { scene: 2, finds: [1, 4, 9], timeLeft: 214, score: 1600, mistakes: 1, mouseAt: [0, 470, 470] },
    hint: { scene: 0, finds: [0, 2, 3, 7], timeLeft: 121, score: 575, mistakes: 3, hint: 6, mouseAt: [1, 636, 394] },
  };
  const plan = plans[name] ?? plans.warung;
  startScene(plan.scene, false);
  G.score = plan.score; G.mistakes = plan.mistakes; G.totalMistakes = plan.mistakes;
  G.timeLeft = plan.timeLeft;
  for (const idx of plan.finds) {
    const d = scene().diffs[idx];
    G.elapsed += 4;
    guess(1, d.x, d.y);
  }
  G.score = plan.score; // staged score, after the real finds above
  if (plan.hint !== undefined) {
    G.hintIdx = plan.hint; G.hintUntil = 1e9; G.hintsLeft = 2; G.hintsUsed = 1;
  }
  const [panel, mx, my] = plan.mouseAt;
  mouse.x = PANEL_X[panel] + mx; mouse.y = PANEL_Y + my; mouse.inside = true;
  animT = 1.2;
  let painted = 0;
  function paint() {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

window.__game = G; // headless playtest hook
if (shotName) {
  stageShot(shotName);
} else {
  startScene(0, false);
  G.screen = 'title';
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
