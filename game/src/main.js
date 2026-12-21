// main.js — boot, input, and the frame loop. Mouse examines and uses;
// keyboard holds items (1-4), turns dial wheels, types the keypad, and
// asks for a hint (H) once the room has stalled.

import { createState, say, hintReady } from './state.js';
import { drawRoom } from './room.js';
import { drawInventory, inventoryAt, ITEMS } from './inventory.js';
import { hotspotAt } from './objects.js';
import * as P from './puzzles.js';
import { sfx, startRain, ensureAudio } from './audio.js';
import {
  drawHud, drawMessage, drawHover, drawOverlay, drawTitle, drawEnd,
  dialButtons, keypadButtons, beginRect, againRect,
} from './ui.js';
import { runSelftest } from './selftest.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let s = createState();
const mouse = { x: 640, y: 360 };
let dialWheel = 0;
let thunderAt = 26;

function restart() {
  s = createState();
  s.phase = 'play';
  say(s, 'The surge has sealed the street. Three locks between you and the stairs.');
}

function takeHint() {
  if (s.phase !== 'play') return;
  if (!hintReady(s)) {
    say(s, 'Not yet. The room rewards looking before asking.');
    return;
  }
  s.hintsUsed++;
  s.timeLeft = Math.max(1, s.timeLeft - 15);
  s.lastProgressAt = s.elapsed;
  sfx.click();
  say(s, 'Hint: ' + P.hintFor(s));
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function click(x, y) {
  ensureAudio(); startRain();
  if (s.phase === 'title') {
    if (inRect(x, y, beginRect())) { sfx.unlock(); restart(); }
    return;
  }
  if (s.phase === 'win') {
    if (inRect(x, y, againRect())) restart();
    return;
  }
  if (s.phase === 'fail') {
    if (inRect(x, y, { x: 500, y: 400, w: 280, h: 54 })) restart();
    return;
  }
  if (s.overlay) {
    if (s.overlay.type === 'examine') { s.overlay = null; sfx.click(); return; }
    const btns = s.overlay.type === 'dial' ? dialButtons() : keypadButtons();
    for (const b of btns) {
      if (!inRect(x, y, b)) continue;
      if (b.id === 'close') { s.overlay = null; sfx.click(); }
      else if (b.id.startsWith('up')) P.turnDial(s, Number(b.id[2]), 1);
      else if (b.id.startsWith('down')) P.turnDial(s, Number(b.id[4]), -1);
      else if (b.id === 'try') P.tryDial(s);
      else if (b.id.startsWith('key')) {
        const d = b.id.slice(3);
        if (d === '⌫') { s.keypadEntry = s.keypadEntry.slice(0, -1); sfx.click(); }
        else P.pressKeypad(s, d);
      }
      return;
    }
    return;
  }
  const item = inventoryAt(s, x, y);
  if (item) {
    s.selected = s.selected === item ? null : item;
    sfx.click();
    if (s.selected) say(s, ITEMS[item].name + ' — ' + ITEMS[item].hint);
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) spot.act(s);
}

function key(k) {
  ensureAudio(); startRain();
  if (s.phase === 'title' && (k === 'Enter' || k === ' ')) { restart(); return; }
  if ((s.phase === 'win' || s.phase === 'fail') && k === 'Enter') { restart(); return; }
  if (k === 'Escape') { s.overlay = null; s.selected = null; return; }
  if (s.overlay?.type === 'dial') {
    if (k === 'Tab') dialWheel = (dialWheel + 1) % 3;
    else if (k === 'ArrowUp' || k === 'ArrowRight') P.turnDial(s, dialWheel, 1);
    else if (k === 'ArrowDown' || k === 'ArrowLeft') P.turnDial(s, dialWheel, -1);
    else if (k >= '0' && k <= '9') { s.dial[dialWheel] = Number(k); sfx.dialTick(); }
    else if (k === 'Enter') P.tryDial(s);
    return;
  }
  if (s.overlay?.type === 'keypad') {
    if (k >= '0' && k <= '9') P.pressKeypad(s, k);
    else if (k === 'Backspace') s.keypadEntry = s.keypadEntry.slice(0, -1);
    else if (k.toLowerCase() === 'c') P.pressKeypad(s, 'C');
    return;
  }
  if (s.overlay?.type === 'examine') { s.overlay = null; return; }
  if (k.toLowerCase() === 'h') takeHint();
  else if (k >= '1' && k <= '4') {
    const item = s.inventory[Number(k) - 1];
    if (item) {
      s.selected = s.selected === item ? null : item;
      sfx.click();
      if (s.selected) say(s, ITEMS[item].name + ' — ' + ITEMS[item].hint);
    }
  }
}

canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * 1280 / r.width;
  mouse.y = (e.clientY - r.top) * 720 / r.height;
  const spot = s.phase === 'play' && !s.overlay ? hotspotAt(mouse.x, mouse.y) : null;
  s.hover = spot ? spot.id : null;
  canvas.style.cursor = spot || s.overlay || s.phase !== 'play' ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  click((e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height);
});
window.addEventListener('keydown', e => {
  if (e.key === 'Tab') e.preventDefault();
  key(e.key);
});

// ---- staged screenshots (?shot=cover|dial|keypad|escape) ----------------
// Real renders of this same code, with the state set to the moment the
// screenshot should show.
function stage(shot) {
  restart();
  const f = s.flags;
  if (shot === 'cover') {
    P.searchDrawer(s); P.searchCoat(s);
    s.dial = [4, 1, 7]; P.tryDial(s);
    s.elapsed = 138; s.timeLeft = 462; s.lastProgressAt = 130;
    s.hover = 'keypad';
    mouse.x = 1067; mouse.y = 296;
    say(s, 'The cabinet yields a brass key and a glass fuse. The keypad is still dead.');
  } else if (shot === 'dial') {
    P.searchDrawer(s); P.searchCoat(s);
    s.dial = [4, 1, 7];
    s.elapsed = 96; s.timeLeft = 504;
    s.overlay = { type: 'dial' };
    say(s, 'High water, 04:17. The keeper trusts the tide, not the clock.');
  } else if (shot === 'keypad') {
    P.searchDrawer(s); P.searchCoat(s);
    s.dial = [4, 1, 7]; P.tryDial(s);
    s.selected = 'screwdriver'; P.openPanel(s);
    s.selected = 'fuse'; P.insertFuse(s); P.flipPower(s);
    s.keypadEntry = '719';
    s.elapsed = 264; s.timeLeft = 336; s.lastProgressAt = 250;
    s.overlay = { type: 'keypad' };
    say(s, 'What flies, what rings, what drowns, what opens…');
  } else if (shot === 'escape') {
    P.searchDrawer(s); P.searchCoat(s);
    s.dial = [4, 1, 7]; P.tryDial(s);
    s.selected = 'screwdriver'; P.openPanel(s);
    s.selected = 'fuse'; P.insertFuse(s); P.flipPower(s);
    for (const d of '7193') P.pressKeypad(s, d);
    s.selected = 'key'; P.useDoor(s); P.useDoor(s);
    s.elapsed = 402; s.timeLeft = 198; s.wonAt = 402; s.hintsUsed = 1;
    P.useDoor(s);
    s.doorSwing = 1;
    say(s, 'Dawn, rain, and the harbour bell. You are out.');
  }
}
if (params.get('shot')) stage(params.get('shot'));

let selftest = null;
if (params.get('selftest')) {
  selftest = runSelftest();
  window.__selftest = selftest;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (s.phase === 'play') {
    s.elapsed += dt;
    s.timeLeft -= dt;
    if (s.timeLeft <= 0) {
      s.timeLeft = 0; s.phase = 'fail'; s.overlay = null;
      sfx.bell(); setTimeout(() => sfx.splash(), 600);
    }
    if (s.elapsed > thunderAt) {
      thunderAt = s.elapsed + 24 + Math.random() * 30;
      sfx.thunder();
    }
  }
  const target = s.flags.doorOpen ? 1 : 0;
  s.doorSwing += Math.sign(target - s.doorSwing) * Math.min(Math.abs(target - s.doorSwing), dt * 0.55);
  s.shake = Math.max(0, s.shake - dt);
  s.flash = Math.max(0, s.flash - dt);

  ctx.save();
  if (s.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 9 * s.shake * 3,
                  (Math.random() - 0.5) * 7 * s.shake * 3);
  }
  drawRoom(ctx, s, t);
  ctx.restore();
  drawHud(ctx, s, t);
  drawMessage(ctx, s, t);
  drawInventory(ctx, s);
  drawHover(ctx, s, mouse);
  if (s.flash > 0) {
    ctx.fillStyle = `rgba(200,50,30,${s.flash * 0.28})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  drawOverlay(ctx, s, t);
  if (s.phase === 'title') drawTitle(ctx, s, t);
  drawEnd(ctx, s, t);
  if (selftest) {
    ctx.fillStyle = 'rgba(6,16,20,0.94)';
    ctx.fillRect(240, 70, 800, 40 + selftest.length * 24);
    ctx.strokeStyle = '#c9a24b'; ctx.strokeRect(240, 70, 800, 40 + selftest.length * 24);
    ctx.font = '700 17px monospace'; ctx.fillStyle = '#e8c766';
    const passed = selftest.filter(r => r.ok).length;
    ctx.fillText(`SELFTEST ${passed}/${selftest.length} PASS`, 264, 98);
    ctx.font = '14.5px monospace';
    selftest.forEach((r, i) => {
      ctx.fillStyle = r.ok ? '#7fe8b0' : '#ff8a6a';
      ctx.fillText((r.ok ? 'PASS ' : 'FAIL ') + r.name, 264, 126 + i * 24);
    });
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// a small handle for automated play-testing
window.__game = { get state() { return s; }, click, key, restart };
