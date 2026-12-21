// room.js — paints the whole archive in one frame: storm window, tide
// chart, keeper's shelf, dial cabinet, fuse panel, keypad, chained iron
// door, and the cat who owns the rug. Everything is drawn, nothing loaded.

export const LAYOUT = {
  window:  { x: 84,  y: 104, w: 168, h: 268 },
  coat:    { x: 262, y: 140, w: 58,  h: 330 },
  chart:   { x: 336, y: 108, w: 150, h: 184 },
  clock:   { x: 496, y: 106, w: 88,  h: 88 },
  painting:{ x: 596, y: 104, w: 160, h: 158 },
  desk:    { x: 320, y: 420, w: 292, h: 142 },
  drawer:  { x: 338, y: 452, w: 138, h: 58 },
  cabinet: { x: 622, y: 314, w: 130, h: 162 },
  shelf:   { x: 788, y: 92,  w: 184, h: 386 },
  panel:   { x: 984, y: 196, w: 54,  h: 106 },
  keypad:  { x: 1046, y: 248, w: 42, h: 96 },
  door:    { x: 1096, y: 96, w: 152, h: 446 },
  cat:     { x: 408, y: 532, w: 124, h: 62 },
  crates:  { x: 64,  y: 468, w: 188, h: 116 },
};

const INK = '#12262b';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function shadow(ctx, x, y, w, h, r = 6) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 5, y + 7, w, h, r); ctx.fill();
}

function drawWalls(ctx, s, t) {
  const g = ctx.createLinearGradient(0, 56, 0, 606);
  g.addColorStop(0, '#27444a'); g.addColorStop(0.62, '#1d363d');
  g.addColorStop(0.63, '#3a2c20'); g.addColorStop(1, '#241a12');
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 550);
  // wall panels + wainscot rail
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 118) {
    ctx.strokeRect(x, 78, 98, 330);
  }
  ctx.fillStyle = '#2e2118'; ctx.fillRect(0, 424, 1280, 10);
  ctx.fillStyle = '#43301f'; ctx.fillRect(0, 424, 1280, 3);
  // floor boards in perspective
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    const x = i * 96 - 60;
    ctx.beginPath(); ctx.moveTo(640 + (x - 640) * 0.55, 434); ctx.lineTo(x, 606); ctx.stroke();
  }
  for (const y of [462, 498, 540, 578]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  // ceiling pipe with valve
  ctx.fillStyle = '#17303a'; ctx.fillRect(0, 60, 1280, 14);
  ctx.fillStyle = '#28505c'; ctx.fillRect(0, 60, 1280, 4);
  ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(1010, 92, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(995, 92); ctx.lineTo(1025, 92);
  ctx.moveTo(1010, 77); ctx.lineTo(1010, 107); ctx.stroke();
  // rug
  ctx.fillStyle = '#5d2730';
  ctx.beginPath(); ctx.ellipse(520, 566, 308, 36, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(520, 566, 288, 29, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,75,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(520, 566, 240, 21, 0, 0, Math.PI * 2); ctx.stroke();
  // tide water creeping under the door, wider as time runs out
  const wet = Math.min(1, s.elapsed / 600);
  ctx.fillStyle = 'rgba(70,140,150,0.5)';
  ctx.beginPath();
  ctx.ellipse(1150 - wet * 160, 590, 90 + wet * 190, 10 + wet * 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,220,225,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const rx = 1120 - wet * 120 + Math.sin(t * 1.4 + i * 2.1) * 26;
    ctx.beginPath(); ctx.ellipse(rx, 588 + i * 5, 34 + i * 16, 3.4, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawWindow(ctx, s, t) {
  const { x, y, w, h } = LAYOUT.window;
  shadow(ctx, x, y, w, h, 70);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 74);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 74);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0d2030'); sky.addColorStop(0.55, '#16303e');
  sky.addColorStop(0.56, '#0e2c34'); sky.addColorStop(1, '#07181f');
  ctx.fillStyle = sky; ctx.fillRect(x, y - 40, w, h + 40);
  // moon behind storm cloud
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath(); ctx.arc(x + 118, y + 52, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(13,32,48,0.85)';
  ctx.beginPath(); ctx.ellipse(x + 96 + Math.sin(t * 0.11) * 8, y + 48, 52, 15, 0, 0, Math.PI * 2); ctx.fill();
  // lighthouse beam sweeping the harbour
  const beam = Math.sin(t * 0.45) * 0.5;
  ctx.fillStyle = 'rgba(244,220,150,0.20)';
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 128);
  ctx.lineTo(x + w + 30, y + 128 + beam * 150 - 26);
  ctx.lineTo(x + w + 30, y + 128 + beam * 150 + 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0a1418';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 196); ctx.lineTo(x + 20, y + 122);
  ctx.lineTo(x + 30, y + 122); ctx.lineTo(x + 36, y + 196); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4dc96';
  ctx.beginPath(); ctx.arc(x + 25, y + 128, 5, 0, Math.PI * 2); ctx.fill();
  // heaving sea
  ctx.strokeStyle = 'rgba(150,205,215,0.7)'; ctx.lineWidth = 2.4;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 196 + row * 16 + Math.sin(px * 0.09 + t * 2.2 + row * 1.7) * 3.4;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // rain on the glass
  ctx.strokeStyle = 'rgba(190,225,235,0.5)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 46; i++) {
    const rx = x + ((i * 53) % w);
    const ry = y + ((i * 97 + t * 260) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 13); ctx.stroke();
  }
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 74);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 74);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 16); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 150); ctx.lineTo(x + w, y + 150); ctx.stroke();
  ctx.fillStyle = '#43301f'; ctx.fillRect(x - 8, y + h, w + 16, 10);
}

function drawChartAndClock(ctx, s) {
  const c = LAYOUT.chart;
  shadow(ctx, c.x, c.y, c.w, c.h);
  ctx.fillStyle = '#4a3520'; rr(ctx, c.x, c.y, c.w, c.h, 4); ctx.fill();
  ctx.fillStyle = '#e6d7b4'; rr(ctx, c.x + 8, c.y + 8, c.w - 16, c.h - 16, 2); ctx.fill();
  ctx.fillStyle = '#31424a'; ctx.textAlign = 'center';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('TIDE TABLE', c.x + c.w / 2, c.y + 34);
  ctx.strokeStyle = '#7d94a0'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = 0; px <= c.w - 44; px += 6) {
      const py = c.y + 58 + i * 15 + Math.sin(px * 0.16 + i) * 4;
      px === 0 ? ctx.moveTo(c.x + 22 + px, py) : ctx.lineTo(c.x + 22 + px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#7a2e22';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('HIGH WATER', c.x + c.w / 2, c.y + 122);
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('04:17', c.x + c.w / 2, c.y + 154);
  ctx.fillStyle = '#5a4a30'; ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('trust the tide, never the clock', c.x + c.w / 2, c.y + 170);
  // stopped clock, the decoy
  const k = LAYOUT.clock, cx = k.x + 44, cy = k.y + 44;
  shadow(ctx, k.x, k.y, 88, 88, 44);
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9dfc6';
  ctx.beginPath(); ctx.arc(cx, cy, 37, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#31424a'; ctx.font = '700 12px Georgia, serif';
  for (let n = 1; n <= 12; n++) {
    const a = n / 12 * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(a) * 29, cy + Math.sin(a) * 29 + 4);
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  const ha = (11.97 / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (58 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ha) * 19, cy + Math.sin(ha) * 19); ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ma) * 29, cy + Math.sin(ma) * 29); ctx.stroke();
  ctx.fillStyle = '#7a2e22';
  ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'left';
}

function drawPainting(ctx, s) {
  const p = LAYOUT.painting;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + 8);
  ctx.rotate(s.flags.paintingTilted ? 0.055 : 0.012);
  ctx.translate(-p.w / 2, -8);
  shadow(ctx, 0, 0, p.w, p.h);
  ctx.fillStyle = '#6b4d22'; rr(ctx, 0, 0, p.w, p.h, 3); ctx.fill();
  const g = ctx.createLinearGradient(0, 10, 0, p.h - 10);
  g.addColorStop(0, '#c98d4e'); g.addColorStop(0.55, '#8a5a44');
  g.addColorStop(0.56, '#2c4a52'); g.addColorStop(1, '#1a333c');
  ctx.fillStyle = g; ctx.fillRect(10, 10, p.w - 20, p.h - 20);
  ctx.fillStyle = '#f0d9a0';
  ctx.beginPath(); ctx.arc(p.w - 44, 44, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14242a';  // little harbour boats
  for (const [bx, by, bs] of [[38, 96, 1], [88, 110, 0.75], [118, 92, 0.55]]) {
    ctx.beginPath();
    ctx.moveTo(bx - 16 * bs, by); ctx.lineTo(bx + 16 * bs, by);
    ctx.lineTo(bx + 9 * bs, by + 8 * bs); ctx.lineTo(bx - 9 * bs, by + 8 * bs);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(bx - 1, by - 26 * bs, 2, 26 * bs);
    ctx.fillStyle = '#e6d7b4';
    ctx.beginPath(); ctx.moveTo(bx + 2, by - 25 * bs);
    ctx.lineTo(bx + 15 * bs, by - 3); ctx.lineTo(bx + 2, by - 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#14242a';
  }
  if (s.flags.paintingTilted) {
    ctx.fillStyle = 'rgba(230,215,180,0.9)';
    ctx.font = 'italic 12px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('M. was here', 16, p.h - 16);
  }
  ctx.restore();
}

const BOOK_COLORS = ['#6e2f28', '#2e4a3a', '#31456e', '#6e5a28', '#4a2e52',
                     '#28505c', '#7a4a22', '#3a3a44', '#5d2730', '#2c5548'];
const KEEPER_BOOKS = [
  { title: 'SEVEN GULLS', color: '#28505c' },
  { title: 'ONE BELL', color: '#6e5a28' },
  { title: 'NINE FATHOMS', color: '#31456e' },
  { title: 'THREE KEYS', color: '#6e2f28' },
];

function drawShelf(ctx, s) {
  const b = LAYOUT.shelf;
  shadow(ctx, b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#2c2016'; rr(ctx, b.x, b.y, b.w, b.h, 4); ctx.fill();
  ctx.fillStyle = '#1d150e'; ctx.fillRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20);
  const shelfYs = [b.y + 92, b.y + 184, b.y + 286, b.y + b.h - 12];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  shelfYs.forEach((sy, row) => {
    if (row === 2) return;                    // the keeper's row, drawn below
    let bx = b.x + 16;
    while (bx < b.x + b.w - 30) {
      const bw = 13 + rnd() * 12, bh = 58 + rnd() * 26;
      ctx.fillStyle = BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
      ctx.fillRect(bx, sy - bh, bw, bh);
      ctx.fillStyle = 'rgba(230,200,130,0.75)';
      ctx.fillRect(bx + 2, sy - bh + 8, bw - 4, 2.4);
      ctx.fillRect(bx + 2, sy - 14, bw - 4, 2.4);
      bx += bw + 2.5;
      if (rnd() < 0.1) bx += 14;              // a gap where a book is missing
    }
    ctx.fillStyle = '#43301f'; ctx.fillRect(b.x + 8, sy, b.w - 16, 8);
  });
  // the keeper's four, gold-lettered, standing apart
  const ky = shelfYs[2];
  KEEPER_BOOKS.forEach((book, i) => {
    const bx = b.x + 22 + i * 40, bw = 32, bh = 92;
    ctx.fillStyle = book.color;
    rr(ctx, bx, ky - bh, bw, bh, 3); ctx.fill();
    ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.8;
    ctx.strokeRect(bx + 3.5, ky - bh + 3.5, bw - 7, bh - 7);
    ctx.save();
    ctx.translate(bx + bw / 2 + 4, ky - bh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#e8c766'; ctx.font = '700 11.5px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(book.title, 0, 0);
    ctx.restore();
  });
  ctx.fillStyle = '#43301f'; ctx.fillRect(b.x + 8, ky, b.w - 16, 8);
  // brass plaque with the keeper's rule
  ctx.fillStyle = '#8a6a2a'; rr(ctx, b.x + 18, ky + 16, b.w - 36, 34, 4); ctx.fill();
  ctx.fillStyle = '#2c2016'; ctx.font = '700 9.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WHAT FLIES · WHAT RINGS', b.x + b.w / 2, ky + 30);
  ctx.fillText('WHAT DROWNS · WHAT OPENS', b.x + b.w / 2, ky + 45);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}

function drawDesk(ctx, s, t) {
  const d = LAYOUT.desk;
  shadow(ctx, d.x, d.y + 26, d.w, d.h - 20);
  ctx.fillStyle = '#4a3520'; rr(ctx, d.x, d.y + 18, d.w, 16, 3); ctx.fill();
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(d.x + 12, d.y + 34, d.w - 24, d.h - 34);
  // drawer
  const dr = LAYOUT.drawer;
  ctx.fillStyle = s.flags.drawerSearched ? '#2c2016' : '#43301f';
  rr(ctx, dr.x, dr.y, dr.w, dr.h, 4); ctx.fill();
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dr.x + dr.w / 2 - 22, dr.y + 24); ctx.lineTo(dr.x + dr.w / 2 + 22, dr.y + 24);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2 - 22, dr.y + 24, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2 + 22, dr.y + 24, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c766'; ctx.font = '700 10px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LEDGERS', dr.x + dr.w / 2, dr.y + 46);
  // papers, ledger, cold tea, all resting on the desktop
  ctx.fillStyle = '#e6d7b4';
  ctx.save(); ctx.translate(d.x + 62, d.y + 12); ctx.rotate(-0.08);
  ctx.fillRect(-34, -8, 68, 22); ctx.restore();
  ctx.save(); ctx.translate(d.x + 116, d.y + 13); ctx.rotate(0.14);
  ctx.fillStyle = '#d9c9a4'; ctx.fillRect(-28, -7, 56, 18); ctx.restore();
  ctx.fillStyle = '#5d2730'; rr(ctx, d.x + 158, d.y - 2, 54, 24, 3); ctx.fill();
  ctx.fillStyle = '#e8c766'; ctx.font = '700 9px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LEDGER', d.x + 185, d.y + 13);
  ctx.fillStyle = '#cfd8d4';
  ctx.beginPath(); ctx.ellipse(d.x + 232, d.y + 12, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e4a22';
  ctx.beginPath(); ctx.ellipse(d.x + 232, d.y + 11, 10, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  // desk lamp — steadier once power is restored
  const lx = d.x + 272, ly = d.y + 18;
  ctx.fillStyle = '#1c2c30';
  ctx.beginPath(); ctx.ellipse(lx, ly, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c4a52'; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - 4, ly - 48); ctx.lineTo(lx - 34, ly - 64); ctx.stroke();
  ctx.fillStyle = '#2e6a4a';
  ctx.beginPath();
  ctx.moveTo(lx - 56, ly - 48); ctx.lineTo(lx - 14, ly - 48);
  ctx.lineTo(lx - 24, ly - 74); ctx.lineTo(lx - 46, ly - 74);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx - 56, ly - 48); ctx.lineTo(lx - 14, ly - 48); ctx.stroke();
  const flick = s.flags.powerOn ? 1 : 0.72 + Math.sin(t * 23) * 0.12 + (Math.sin(t * 3.7) > 0.92 ? -0.3 : 0);
  const glow = ctx.createRadialGradient(lx - 31, ly - 40, 6, lx - 31, ly - 40, 190);
  glow.addColorStop(0, `rgba(255,214,140,${0.34 * flick})`);
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx - 31, ly - 40, 190, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(255,226,160,${flick})`;
  ctx.beginPath(); ctx.ellipse(lx - 31, ly - 43, 15, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'left';
}

function drawCoatAndCrates(ctx, s) {
  const c = LAYOUT.coat;
  ctx.strokeStyle = '#2c2016'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(c.x + 29, c.y + 330); ctx.lineTo(c.x + 29, c.y + 26); ctx.stroke();
  ctx.lineWidth = 4.4;
  for (const a of [-0.9, -0.35, 0.35, 0.9]) {
    ctx.beginPath(); ctx.moveTo(c.x + 29, c.y + 44);
    ctx.lineTo(c.x + 29 + Math.sin(a) * 30, c.y + 44 - Math.cos(a) * 26); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(c.x + 6, c.y + 330); ctx.lineTo(c.x + 52, c.y + 330); ctx.stroke();
  // the keeper's oilskin coat
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.moveTo(c.x + 12, c.y + 40); ctx.quadraticCurveTo(c.x + 29, c.y + 22, c.x + 46, c.y + 40);
  ctx.lineTo(c.x + 52, c.y + 196); ctx.quadraticCurveTo(c.x + 29, c.y + 210, c.x + 6, c.y + 196);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(c.x + 27, c.y + 40, 4, 162);
  ctx.fillStyle = '#6e5422';
  rr(ctx, c.x + 10, c.y + 138, 17, 22, 3); ctx.fill();
  rr(ctx, c.x + 33, c.y + 138, 17, 22, 3); ctx.fill();
  if (!s.flags.coatSearched) {
    ctx.fillStyle = '#e6d7b4';
    ctx.save(); ctx.translate(c.x + 41, c.y + 140); ctx.rotate(0.2);
    ctx.fillRect(-6, -10, 12, 14); ctx.restore();
  }
  // crates and a barrel, left floor
  const k = LAYOUT.crates;
  shadow(ctx, k.x, k.y + 30, k.w, k.h - 24);
  ctx.fillStyle = '#5a4228'; rr(ctx, k.x, k.y + 44, 104, 72, 3); ctx.fill();
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(k.x, k.y + 44); ctx.lineTo(k.x + 104, k.y + 116);
  ctx.moveTo(k.x + 104, k.y + 44); ctx.lineTo(k.x, k.y + 116); ctx.stroke();
  ctx.fillStyle = '#6b4d2c'; rr(ctx, k.x + 26, k.y, 84, 48, 3); ctx.fill();
  ctx.strokeRect(k.x + 26, k.y, 84, 48);
  ctx.fillStyle = '#e6d7b4'; ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('CHARTS — 1911', k.x + 68, k.y + 29);
  ctx.fillStyle = '#4a3520';
  ctx.beginPath(); ctx.ellipse(k.x + 150, k.y + 62, 34, 54, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 4;
  for (const dy of [-32, 0, 32]) {
    ctx.beginPath(); ctx.ellipse(k.x + 150, k.y + 62 + dy, 34 - Math.abs(dy) * 0.16, 8, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.textAlign = 'left';
}

function drawCabinet(ctx, s) {
  const c = LAYOUT.cabinet;
  ctx.fillStyle = '#2c2016'; ctx.fillRect(c.x + 8, c.y + c.h, c.w - 16, 478 - (c.y + c.h));
  shadow(ctx, c.x, c.y, c.w, c.h, 8);
  const g = ctx.createLinearGradient(c.x, c.y, c.x + c.w, c.y + c.h);
  g.addColorStop(0, '#33565e'); g.addColorStop(1, '#1d363d');
  ctx.fillStyle = g; rr(ctx, c.x, c.y, c.w, c.h, 8); ctx.fill();
  ctx.strokeStyle = '#12262b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#c9a24b';
  for (const [rx, ry] of [[12, 12], [c.w - 12, 12], [12, c.h - 12], [c.w - 12, c.h - 12]]) {
    ctx.beginPath(); ctx.arc(c.x + rx, c.y + ry, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c766';
  ctx.fillText('KEEPER’S CABINET', c.x + c.w / 2, c.y + 26);
  if (s.flags.cabinetOpen) {
    ctx.fillStyle = '#0d1c20'; rr(ctx, c.x + 14, c.y + 40, c.w - 28, c.h - 62, 5); ctx.fill();
    ctx.fillStyle = '#5d2730'; rr(ctx, c.x + 20, c.y + c.h - 52, c.w - 40, 26, 4); ctx.fill();
    ctx.fillStyle = '#9db8b4'; ctx.font = 'italic 11.5px Georgia, serif';
    ctx.fillText('empty felt', c.x + c.w / 2, c.y + 74);
    // door swung wide
    ctx.fillStyle = '#27444a';
    ctx.beginPath();
    ctx.moveTo(c.x + 4, c.y + 36); ctx.lineTo(c.x - 34, c.y + 52);
    ctx.lineTo(c.x - 34, c.y + c.h - 18); ctx.lineTo(c.x + 4, c.y + c.h - 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#12262b'; ctx.lineWidth = 2.4; ctx.stroke();
  } else {
    // three brass combination wheels in a window
    ctx.fillStyle = '#0d1c20'; rr(ctx, c.x + 24, c.y + 44, c.w - 48, 40, 6); ctx.fill();
    ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 2; ctx.stroke();
    s.dial.forEach((d, i) => {
      const wx = c.x + 42 + i * 26;
      const wg = ctx.createLinearGradient(0, c.y + 46, 0, c.y + 82);
      wg.addColorStop(0, '#8a6a2a'); wg.addColorStop(0.5, '#e8c766'); wg.addColorStop(1, '#8a6a2a');
      ctx.fillStyle = wg; rr(ctx, wx - 10, c.y + 48, 20, 32, 3); ctx.fill();
      ctx.fillStyle = '#2c2016'; ctx.font = '700 21px Georgia, serif';
      ctx.fillText(String(d), wx, c.y + 72);
    });
    // handle wheel
    const hx = c.x + c.w / 2, hy = c.y + 122;
    ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(hx, hy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(a) * 21, hy + Math.sin(a) * 21); ctx.stroke();
    }
    ctx.fillStyle = '#e8c766';
    ctx.beginPath(); ctx.arc(hx, hy, 5.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'left';
}

function drawPanelAndKeypad(ctx, s, t) {
  const p = LAYOUT.panel;
  shadow(ctx, p.x, p.y, p.w, p.h, 5);
  ctx.fillStyle = '#37474d'; rr(ctx, p.x, p.y, p.w, p.h, 5); ctx.fill();
  ctx.strokeStyle = '#12262b'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#e8c766'; ctx.font = '700 9.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('FUSE', p.x + p.w / 2, p.y + 15);
  if (!s.flags.panelOpen) {
    ctx.fillStyle = '#c8ccd2';
    for (const [sx, sy] of [[9, 26], [p.w - 9, 26], [9, p.h - 10], [p.w - 9, p.h - 10]]) {
      ctx.beginPath(); ctx.arc(p.x + sx, p.y + sy, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(p.x + sx - 3, p.y + sy); ctx.lineTo(p.x + sx + 3, p.y + sy); ctx.stroke();
    }
    ctx.fillStyle = '#f0d9a0'; ctx.font = '700 15px Georgia, serif';
    ctx.fillText('⚡', p.x + p.w / 2, p.y + 62);
  } else {
    ctx.fillStyle = '#101d20'; rr(ctx, p.x + 7, p.y + 22, p.w - 14, p.h - 30, 4); ctx.fill();
    // fuse clips
    ctx.strokeStyle = '#8a929c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p.x + 14, p.y + 40); ctx.lineTo(p.x + 22, p.y + 40);
    ctx.moveTo(p.x + p.w - 22, p.y + 40); ctx.lineTo(p.x + p.w - 14, p.y + 40); ctx.stroke();
    if (s.flags.fuseIn) {
      ctx.fillStyle = 'rgba(190,225,230,0.9)';
      rr(ctx, p.x + 20, p.y + 34, p.w - 40, 12, 6); ctx.fill();
      ctx.strokeStyle = '#c2571f'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(p.x + 22, p.y + 40);
      ctx.lineTo(p.x + p.w / 2 - 3, p.y + 36); ctx.lineTo(p.x + p.w / 2 + 3, p.y + 44);
      ctx.lineTo(p.x + p.w - 22, p.y + 40); ctx.stroke();
    } else {
      ctx.fillStyle = '#5f7a76'; ctx.font = 'italic 10px Georgia, serif';
      ctx.fillText('no fuse', p.x + p.w / 2, p.y + 44);
    }
    // red switch
    ctx.fillStyle = s.flags.powerOn ? '#3f7a4a' : '#7a2e22';
    rr(ctx, p.x + 16, p.y + 62, p.w - 32, 26, 4); ctx.fill();
    ctx.fillStyle = '#f4e3ae'; ctx.font = '700 10.5px Georgia, serif';
    ctx.fillText(s.flags.powerOn ? 'ON' : 'OFF', p.x + p.w / 2, p.y + 79);
    if (s.flags.powerOn) {
      ctx.fillStyle = '#9fe8a8';
      ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 30, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // keypad beside the door
  const k = LAYOUT.keypad;
  shadow(ctx, k.x, k.y, k.w, k.h, 6);
  ctx.fillStyle = '#1c2c30'; rr(ctx, k.x, k.y, k.w, k.h, 6); ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.6; ctx.stroke();
  const led = s.flags.boltOpen ? '#5ee88a'
    : s.flags.powerOn ? (Math.sin(t * 4) > 0 ? '#ffb84d' : '#c97e1f') : '#5a2a24';
  ctx.fillStyle = led;
  ctx.beginPath(); ctx.arc(k.x + k.w / 2, k.y + 13, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = s.flags.powerOn ? '#0d2c22' : '#0a1416';
  rr(ctx, k.x + 6, k.y + 24, k.w - 12, 15, 3); ctx.fill();
  ctx.fillStyle = '#7fe8b0'; ctx.font = '700 11px monospace';
  ctx.fillText(s.flags.boltOpen ? 'OPEN' : '•'.repeat(s.keypadEntry.length) || '····',
               k.x + k.w / 2, k.y + 36);
  ctx.fillStyle = '#33504e';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    ctx.beginPath();
    ctx.arc(k.x + 11 + col * 10, k.y + 52 + r * 11, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'left';
}

function drawDoor(ctx, s, t) {
  const d = LAYOUT.door;
  // dawn light spilling in once open
  if (s.doorSwing > 0.02) {
    const g = ctx.createLinearGradient(d.x, 0, d.x - 420 * s.doorSwing, 0);
    g.addColorStop(0, `rgba(255,205,130,${0.5 * s.doorSwing})`);
    g.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(d.x + 6, d.y + 30); ctx.lineTo(d.x - 430 * s.doorSwing, 470);
    ctx.lineTo(d.x - 300 * s.doorSwing, 606); ctx.lineTo(d.x + 6, d.y + d.h);
    ctx.closePath(); ctx.fill();
    const dg = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    dg.addColorStop(0, '#f7c873'); dg.addColorStop(0.6, '#e08a4e'); dg.addColorStop(1, '#7a4a3a');
    ctx.fillStyle = dg; ctx.fillRect(d.x + 8, d.y + 8, d.w - 16, d.h - 8);
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 210, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,30,0.8)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {           // gulls in the dawn
      const gx = d.x + 34 + i * 30, gy = d.y + 90 + (i % 2) * 34 + Math.sin(t * 2 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(gx - 9, gy); ctx.quadraticCurveTo(gx - 3, gy - 6, gx, gy);
      ctx.quadraticCurveTo(gx + 3, gy - 6, gx + 9, gy); ctx.stroke();
    }
  }
  const swing = s.doorSwing;
  const dw = d.w * (1 - swing * 0.86);
  const dx = d.x + (d.w - dw);
  shadow(ctx, d.x, d.y, d.w, d.h, 6);
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 10;
  ctx.strokeRect(d.x + 3, d.y + 3, d.w - 6, d.h - 6);
  const g = ctx.createLinearGradient(dx, d.y, dx + dw, d.y);
  g.addColorStop(0, '#2c4a52'); g.addColorStop(0.5, '#3a5c64'); g.addColorStop(1, '#223e46');
  ctx.fillStyle = g; ctx.fillRect(dx + 6, d.y + 8, dw - 12, d.h - 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2.4;
  for (const fy of [0.24, 0.52, 0.8]) {
    ctx.strokeRect(dx + 16, d.y + d.h * fy - 52, dw - 32, 104);
  }
  ctx.fillStyle = '#16282e';
  for (let i = 0; i < 9; i++) {
    for (const fx of [14, dw - 14]) {
      ctx.beginPath();
      ctx.arc(dx + fx, d.y + 24 + i * (d.h - 48) / 8, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // porthole
  const px = dx + dw / 2, py = d.y + 92;
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath(); ctx.arc(px, py, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = swing > 0.4 ? '#f7c873' : '#0e2c34';
  ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,225,235,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(px - 12, py - 14); ctx.lineTo(px + 4, py + 16); ctx.stroke();
  // wheel handle
  const hx = dx + dw / 2, hy = d.y + 268;
  ctx.strokeStyle = '#8a929c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(hx, hy, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + (s.flags.boltOpen ? 0.7 : 0.2);
    ctx.beginPath(); ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(a) * 24, hy + Math.sin(a) * 24); ctx.stroke();
  }
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();
  // brass plate
  ctx.fillStyle = '#8a6a2a'; rr(ctx, dx + dw / 2 - 52, d.y + 150, 104, 30, 4); ctx.fill();
  ctx.fillStyle = '#2c2016'; ctx.font = '700 10.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TO THE HARBOUR', dx + dw / 2, d.y + 163);
  ctx.fillText('STAIRS', dx + dw / 2, d.y + 176);
  // chain + padlock
  if (!s.flags.chainOff) {
    ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(d.x + 2, d.y + 318);
    ctx.quadraticCurveTo(dx + dw / 2, d.y + 356, d.x + d.w - 2, d.y + 318);
    ctx.stroke();
    ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 2;
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const lx = (1 - u) * (1 - u) * (d.x + 2) + 2 * (1 - u) * u * (dx + dw / 2) + u * u * (d.x + d.w - 2);
      const ly = (1 - u) * (1 - u) * (d.y + 318) + 2 * (1 - u) * u * (d.y + 356) + u * u * (d.y + 318);
      ctx.beginPath(); ctx.ellipse(lx, ly, 6.4, 4.2, u * 2 - 1, 0, Math.PI * 2); ctx.stroke();
    }
    const lx = dx + dw / 2, ly = d.y + 352;
    if (!s.flags.padlockOpen) {
      ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(lx, ly - 8, 11, Math.PI, 0); ctx.stroke();
    } else {
      ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(lx - 8, ly - 8, 11, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    }
    ctx.fillStyle = '#c9a24b'; rr(ctx, lx - 17, ly - 8, 34, 30, 5); ctx.fill();
    ctx.fillStyle = '#2c2016';
    ctx.beginPath(); ctx.arc(lx, ly + 4, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(lx - 2, ly + 4, 4, 9);
  } else {
    // chain pooled on the floor
    ctx.strokeStyle = '#7d848e'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(d.x + 44 + i * 8, d.y + d.h + 16 - i * 5, 34 - i * 8, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.textAlign = 'left';
}

function drawCat(ctx, s, t) {
  const c = LAYOUT.cat, cx = c.x + 62, cy = c.y + 40;
  const breathe = Math.sin(t * 1.6) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 20, 58, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3f4a';                       // curled body
  ctx.beginPath(); ctx.ellipse(cx, cy + breathe * 0.3, 52, 24 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c3038'; ctx.lineWidth = 3;  // tail wrapped round
  ctx.beginPath(); ctx.ellipse(cx + 6, cy + 8, 54, 18, 0, 0.15 * Math.PI, 0.95 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#454b58';                       // head on paws
  ctx.beginPath(); ctx.arc(cx - 40, cy - 4, 19, 0, Math.PI * 2); ctx.fill();
  for (const ex of [-52, -30]) {                   // ears
    ctx.beginPath();
    ctx.moveTo(cx + ex, cy - 16); ctx.lineTo(cx + ex + 5, cy - 30);
    ctx.lineTo(cx + ex + 12, cy - 15); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#22262e'; ctx.lineWidth = 2.2;
  if (s.flags.catStirred && Math.sin(t * 0.7) > 0.55) {
    ctx.fillStyle = '#e8c766';                     // one judgemental eye
    ctx.beginPath(); ctx.ellipse(cx - 46, cy - 6, 3.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14181e';
    ctx.fillRect(cx - 46.8, cy - 10, 1.6, 8);
  } else {
    ctx.beginPath(); ctx.arc(cx - 46, cy - 8, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx - 30, cy - 8, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#c98a94';                       // nose
  ctx.beginPath(); ctx.moveTo(cx - 41, cy + 1); ctx.lineTo(cx - 35, cy + 1);
  ctx.lineTo(cx - 38, cy + 5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,225,230,0.65)'; ctx.lineWidth = 1.2;
  for (const wy of [-1, 3]) {
    ctx.beginPath(); ctx.moveTo(cx - 34, cy + wy); ctx.lineTo(cx - 16, cy + wy - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 42, cy + wy); ctx.lineTo(cx - 58, cy + wy - 2); ctx.stroke();
  }
  if (Math.sin(t * 0.5) > 0.3) {                   // floating Z
    ctx.fillStyle = 'rgba(200,220,225,0.8)';
    ctx.font = 'italic 700 15px Georgia, serif';
    ctx.fillText('z', cx - 66, cy - 30 - (t * 7 % 14));
    ctx.font = 'italic 700 11px Georgia, serif';
    ctx.fillText('z', cx - 58, cy - 22 - (t * 7 % 10));
  }
}

function drawLampAndDust(ctx, s, t) {
  const lx = 640;
  ctx.strokeStyle = '#14181e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx, 56); ctx.lineTo(lx + Math.sin(t * 0.9) * 5, 116); ctx.stroke();
  const sway = Math.sin(t * 0.9) * 5;
  ctx.fillStyle = '#28503c';
  ctx.beginPath();
  ctx.moveTo(lx + sway - 34, 142); ctx.lineTo(lx + sway + 34, 142);
  ctx.lineTo(lx + sway + 16, 112); ctx.lineTo(lx + sway - 16, 112);
  ctx.closePath(); ctx.fill();
  const flick = s.flags.powerOn ? 1 : 0.8 + Math.sin(t * 19) * 0.08;
  const glow = ctx.createRadialGradient(lx + sway, 150, 10, lx + sway, 150, 430);
  glow.addColorStop(0, `rgba(255,214,140,${0.20 * flick})`);
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx + sway, 150, 430, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(255,232,175,${flick})`;
  ctx.beginPath(); ctx.ellipse(lx + sway, 143, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // dust motes in the lamplight
  ctx.fillStyle = 'rgba(240,225,190,0.5)';
  for (let i = 0; i < 34; i++) {
    const mx = 200 + ((i * 173 + t * (6 + i % 5)) % 880);
    const my = 130 + ((i * 89 + Math.sin(t * 0.6 + i) * 16) % 380);
    ctx.beginPath(); ctx.arc(mx, my, 1.3, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawRoom(ctx, s, t) {
  drawWalls(ctx, s, t);
  drawWindow(ctx, s, t);
  drawChartAndClock(ctx, s);
  drawPainting(ctx, s);
  drawShelf(ctx, s);
  drawCoatAndCrates(ctx, s);
  drawDesk(ctx, s, t);
  drawCabinet(ctx, s);
  drawPanelAndKeypad(ctx, s, t);
  drawDoor(ctx, s, t);
  drawCat(ctx, s, t);
  drawLampAndDust(ctx, s, t);
  // vignette for unease
  const v = ctx.createRadialGradient(640, 340, 380, 640, 340, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,8,10,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 56, 1280, 550);
}
