// ui.js — the frame around the room: three-lock checklist, tide timer,
// narration line, hover labels, and the close-up overlays for examining,
// the dial cabinet, and the keypad.

import { lockProgress, hintReady, rankFor } from './state.js';
import { EXAMINE } from './puzzles.js';
import { HOTSPOTS } from './objects.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

export function fmtTime(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.floor(Math.max(0, sec) % 60);
  return m + ':' + String(s).padStart(2, '0');
}

export function drawHud(ctx, s, t) {
  ctx.fillStyle = '#0d1c20'; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#c9a24b'; ctx.fillRect(0, 56, 1280, 2);
  ctx.textBaseline = 'middle';
  // three-lock checklist
  let x = 24;
  ctx.font = '700 12px Georgia, serif'; ctx.fillStyle = '#9db8b4';
  ctx.fillText('ESCAPE', x, 18);
  x += 58;
  for (const lock of lockProgress(s)) {
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = lock.done ? '#5ee88a' : '#e8c766';
    ctx.fillText(lock.done ? '✓' : '🔒', x, 19);
    ctx.font = '600 14.5px Georgia, serif';
    ctx.fillStyle = lock.done ? '#9fe8a8' : '#e6d7b4';
    const label = lock.name;
    ctx.fillText(label, x + 22, 19);
    x += 34 + ctx.measureText(label).width + 26;
    const next = lock.steps.find(([, done]) => !done);
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillStyle = lock.done ? '#5f8a6a' : '#8fa8a4';
    ctx.fillText(lock.done ? 'open' : 'next: ' + (next ? next[0] : ''), x - 26, 40);
  }
  // room name, right of the checklist
  ctx.font = '700 16px Georgia, serif'; ctx.fillStyle = '#e6d7b4';
  ctx.fillText('THE TIDE ARCHIVE', x + 6, 28);
  // tide timer
  const urgent = s.timeLeft < 120 && s.phase === 'play';
  ctx.textAlign = 'right';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillStyle = urgent && Math.sin(t * 6) > 0 ? '#ff8a6a' : '#e6d7b4';
  ctx.fillText('🌊 ' + fmtTime(s.timeLeft), 1256, 20);
  ctx.font = 'italic 12px Georgia, serif'; ctx.fillStyle = '#8fa8a4';
  ctx.fillText('until the tide bell', 1256, 42);
  ctx.textAlign = 'left';
  // tide bar under the timer
  ctx.fillStyle = '#1d363d'; rr(ctx, 1096, 48, 160, 5, 2.5); ctx.fill();
  ctx.fillStyle = urgent ? '#e05a3a' : '#4a9aa8';
  rr(ctx, 1096, 48, 160 * Math.max(0, s.timeLeft / 600), 5, 2.5); ctx.fill();
  ctx.textBaseline = 'alphabetic';
}

export function drawMessage(ctx, s, t) {
  ctx.fillStyle = 'rgba(10,22,26,0.92)';
  ctx.fillRect(0, 606, 1280, 42);
  ctx.fillStyle = '#33504e'; ctx.fillRect(0, 606, 1280, 1.6);
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 16.5px Georgia, serif';
  ctx.fillStyle = '#e9dfc6';
  const text = s.message || 'Click things to examine them. The door has three locks.';
  ctx.fillText('“' + text + '”', 28, 628);
  if (hintReady(s)) {
    const pulse = 0.65 + Math.sin(t * 4) * 0.35;
    ctx.textAlign = 'right';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillStyle = `rgba(255,200,90,${pulse})`;
    ctx.fillText('💡 the room has stalled — press H for a hint', 1252, 628);
    ctx.textAlign = 'left';
  }
  ctx.textBaseline = 'alphabetic';
}

export function drawHover(ctx, s, mouse) {
  if (!s.hover || s.overlay || s.phase !== 'play') return;
  const h = HOTSPOTS.find(o => o.id === s.hover);
  if (!h) return;
  const r = h.rect;
  ctx.strokeStyle = 'rgba(232,199,102,0.9)'; ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 5]);
  rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 8); ctx.stroke();
  ctx.setLineDash([]);
  const label = h.label(s);
  ctx.font = '600 14px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const lx = Math.min(1272 - w, Math.max(8, mouse.x - w / 2));
  const ly = Math.max(64, mouse.y - 44);
  ctx.fillStyle = 'rgba(13,28,32,0.94)';
  rr(ctx, lx, ly, w, 28, 7); ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#f4e3ae'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, ly + 15);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}

// ---- overlays -----------------------------------------------------------

function dim(ctx) {
  ctx.fillStyle = 'rgba(4,12,15,0.62)';
  ctx.fillRect(0, 56, 1280, 550);
}

export function closeRect() { return { x: 0, y: 0, w: 0, h: 0 }; } // Esc / click outside

export function dialButtons() {
  const cx = 640, cy = 330;
  const btns = [];
  for (let i = 0; i < 3; i++) {
    const wx = cx - 110 + i * 110;
    btns.push({ id: 'up' + i, x: wx - 34, y: cy - 96, w: 68, h: 40, label: '▲' });
    btns.push({ id: 'down' + i, x: wx - 34, y: cy + 56, w: 68, h: 40, label: '▼' });
  }
  btns.push({ id: 'try', x: cx - 130, y: cy + 118, w: 260, h: 48, label: 'TRY THE WHEELS' });
  btns.push({ id: 'close', x: cx + 216, y: cy - 168, w: 38, h: 38, label: '✕' });
  return btns;
}

export function keypadButtons() {
  const cx = 640, top = 182;
  const btns = [];
  const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['C', '0', '⌫']];
  rows.forEach((row, r) => row.forEach((d, c) => {
    btns.push({ id: 'key' + d, x: cx - 108 + c * 76, y: top + 106 + r * 62,
                w: 64, h: 52, label: d });
  }));
  btns.push({ id: 'close', x: cx + 132, y: 116, w: 38, h: 38, label: '✕' });
  return btns;
}

function drawButton(ctx, b, fill, text) {
  ctx.fillStyle = fill; rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = b.label.length > 2 ? '700 16px Georgia, serif' : '700 21px Georgia, serif';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}

function drawDial(ctx, s) {
  dim(ctx);
  const cx = 640, cy = 330;
  ctx.fillStyle = '#1d363d'; rr(ctx, cx - 270, cy - 190, 540, 400, 16); ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c766'; ctx.font = '700 24px Georgia, serif';
  ctx.fillText('THE DIAL CABINET', cx, cy - 148);
  ctx.fillStyle = '#9db8b4'; ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('three brass wheels · the keeper trusts the tide, not the clock', cx, cy - 122);
  for (let i = 0; i < 3; i++) {
    const wx = cx - 110 + i * 110;
    const g = ctx.createLinearGradient(0, cy - 52, 0, cy + 52);
    g.addColorStop(0, '#8a6a2a'); g.addColorStop(0.5, '#f0d488'); g.addColorStop(1, '#8a6a2a');
    ctx.fillStyle = g; rr(ctx, wx - 42, cy - 52, 84, 104, 10); ctx.fill();
    ctx.strokeStyle = '#5a4416'; ctx.lineWidth = 2.4; ctx.stroke();
    if (i === (s.dialWheel ?? 0)) {
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3.4;
      rr(ctx, wx - 47, cy - 57, 94, 114, 12); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(44,32,22,0.45)'; ctx.font = '700 26px Georgia, serif';
    ctx.fillText(String((s.dial[i] + 9) % 10), wx, cy - 26);
    ctx.fillText(String((s.dial[i] + 1) % 10), wx, cy + 44);
    ctx.fillStyle = '#2c2016'; ctx.font = '700 52px Georgia, serif';
    ctx.fillText(String(s.dial[i]), wx, cy + 18);
  }
  for (const b of dialButtons()) {
    drawButton(ctx, b, b.id === 'try' ? '#5d2730' : '#27444a', '#f4e3ae');
  }
  ctx.fillStyle = '#8fa8a4'; ctx.font = 'italic 13.5px Georgia, serif';
  ctx.fillText('arrows turn a wheel · Tab chooses · Enter tries', cx, cy + 190);
  ctx.textAlign = 'left';
}

function drawKeypad(ctx, s, t) {
  dim(ctx);
  const cx = 640;
  ctx.fillStyle = '#16282e'; rr(ctx, cx - 190, 100, 380, 472, 16); ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c766'; ctx.font = '700 23px Georgia, serif';
  ctx.fillText('THE DOOR KEYPAD', cx, 140);
  ctx.fillStyle = '#9db8b4'; ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillText('what flies · what rings · what drowns · what opens', cx, 164);
  // display
  ctx.fillStyle = '#0d2c22'; rr(ctx, cx - 118, 180, 236, 52, 8); ctx.fill();
  ctx.strokeStyle = '#2e6a4a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#7fe8b0'; ctx.font = '700 34px monospace';
  const shown = (s.keypadEntry + '····').slice(0, 4).split('').join(' ');
  ctx.fillText(shown, cx, 218);
  for (const b of keypadButtons()) {
    drawButton(ctx, b, b.id === 'close' ? '#27444a' : '#1f3a42', '#e6f2e8');
  }
  ctx.fillStyle = '#8fa8a4'; ctx.font = 'italic 13.5px Georgia, serif';
  ctx.fillText('type the four numbers · C clears', cx, 556);
  ctx.textAlign = 'left';
}

function drawExamine(ctx, s) {
  dim(ctx);
  const info = EXAMINE[s.overlay.id];
  if (!info) return;
  const w = 620, h = 74 + info.body.length * 30;
  const x = 640 - w / 2, y = 330 - h / 2;
  ctx.fillStyle = '#e6d7b4'; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,42,0.5)'; ctx.lineWidth = 1.4;
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 7); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d2730'; ctx.font = '700 25px Georgia, serif';
  ctx.fillText(info.title, 640, y + 48);
  ctx.fillStyle = '#31424a'; ctx.font = '17.5px Georgia, serif';
  info.body.forEach((line, i) => ctx.fillText(line, 640, y + 90 + i * 30));
  ctx.fillStyle = '#8a7648'; ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('click anywhere to step back', 640, y + h - 18);
  ctx.textAlign = 'left';
}

export function drawOverlay(ctx, s, t) {
  if (!s.overlay) return;
  if (s.overlay.type === 'dial') drawDial(ctx, s);
  else if (s.overlay.type === 'keypad') drawKeypad(ctx, s, t);
  else if (s.overlay.type === 'examine') drawExamine(ctx, s);
}

// ---- title / win / fail -------------------------------------------------

export function beginRect() { return { x: 490, y: 468, w: 300, h: 58 }; }
export function againRect() { return { x: 250, y: 452, w: 280, h: 54 }; }

export function drawTitle(ctx, s, t) {
  ctx.fillStyle = 'rgba(4,12,15,0.66)';
  ctx.fillRect(0, 56, 1280, 550);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a24b'; ctx.font = '600 15px Georgia, serif';
  ctx.fillText('A  S T O R M  ·  A  S U R G E  ·  O N E  L O C K E D  R O O M', 640, 158);
  ctx.fillStyle = '#f4e3ae'; ctx.font = '700 74px Georgia, serif';
  ctx.fillText('THE TIDE ARCHIVE', 640, 232);
  ctx.fillStyle = '#cfe0da'; ctx.font = '18.5px Georgia, serif';
  const lines = [
    'You are the night archivist. The surge has sealed the street,',
    'the iron door is bolted, chained, and padlocked —',
    'and the tide bell rings in ten minutes.',
    'Three locks. Every answer is hidden in plain sight.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 282 + i * 30));
  ctx.fillStyle = '#9db8b4'; ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('mouse to examine and use · 1–4 hold an item · H hint (once stalled) · Esc close', 640, 432);
  const b = beginRect();
  drawButton(ctx, { ...b, label: 'BEGIN THE NIGHT SHIFT' }, '#5d2730', '#f4e3ae');
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, s, t) {
  if (s.phase === 'win') {
    ctx.fillStyle = 'rgba(20,16,10,0.42)';
    ctx.fillRect(0, 56, 760, 550);
    const x = 90, y = 150;
    ctx.fillStyle = 'rgba(13,28,32,0.94)'; rr(ctx, x, y, 600, 380, 16); ctx.fill();
    ctx.strokeStyle = '#e8c766'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5ee88a'; ctx.font = '700 15px Georgia, serif';
    ctx.fillText('✓  DIAL CABINET   ✓  KEYPAD   ✓  IRON DOOR', x + 300, y + 46);
    ctx.fillStyle = '#f4e3ae'; ctx.font = '700 56px Georgia, serif';
    ctx.fillText('YOU ESCAPED', x + 300, y + 112);
    ctx.fillStyle = '#cfe0da'; ctx.font = '19px Georgia, serif';
    ctx.fillText('out in ' + fmtTime(s.wonAt) + ' · ' + fmtTime(s.timeLeft) +
                 ' of tide to spare · ' + s.hintsUsed +
                 (s.hintsUsed === 1 ? ' hint' : ' hints'), x + 300, y + 156);
    ctx.fillStyle = '#e8c766'; ctx.font = 'italic 700 26px Georgia, serif';
    ctx.fillText('rank: ' + rankFor(s), x + 300, y + 202);
    ctx.fillStyle = '#9db8b4'; ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('The cat remains. The cat always remains.', x + 300, y + 242);
    drawButton(ctx, { ...againRect(), label: 'WORK ANOTHER NIGHT' }, '#5d2730', '#f4e3ae');
    ctx.textAlign = 'left';
  } else if (s.phase === 'fail') {
    ctx.fillStyle = 'rgba(6,24,32,0.72)';
    ctx.fillRect(0, 56, 1280, 550);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#bfe0e8'; ctx.font = '700 58px Georgia, serif';
    ctx.fillText('THE TIDE BELL RINGS', 640, 262);
    ctx.fillStyle = '#cfe0da'; ctx.font = '19px Georgia, serif';
    ctx.fillText('Water over the floorboards, over the ledgers, over your boots.', 640, 312);
    ctx.fillText('The keeper’s answers are still in plain sight. Try the night again.', 640, 342);
    drawButton(ctx, { x: 500, y: 400, w: 280, h: 54, label: 'TRY THE NIGHT AGAIN' },
               '#5d2730', '#f4e3ae');
    ctx.textAlign = 'left';
  }
}
