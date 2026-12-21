// inventory.js — the things you have found, drawn as little brass-and-paper
// icons along the bottom bar. Click (or keys 1-4) to hold an item, then click
// where it belongs.

export const ITEMS = {
  scrap:       { name: 'Paper scrap',  hint: '“The keeper’s rule is on the shelf. — M.”' },
  screwdriver: { name: 'Screwdriver',  hint: 'Flat head, well worn. Something is screwed shut.' },
  key:         { name: 'Brass key',    hint: 'Heavy, warm from the cabinet. It fits a padlock.' },
  fuse:        { name: 'Glass fuse',   hint: 'Intact. Somewhere a circuit is waiting for it.' },
};

export const BAR_Y = 648;
const SLOT = 92;

export function slotRect(i) {
  return { x: 356 + i * (SLOT + 10), y: BAR_Y + 8, w: SLOT, h: 56 };
}

export function inventoryAt(s, x, y) {
  for (let i = 0; i < s.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return s.inventory[i];
  }
  return null;
}

export function drawItemIcon(ctx, id, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineWidth = 2.4;
  if (id === 'scrap') {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(-13, -16); ctx.lineTo(10, -18); ctx.lineTo(14, 12);
    ctx.lineTo(2, 17); ctx.lineTo(-11, 13); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a7648'; ctx.stroke();
    ctx.strokeStyle = '#5a4a30'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-8, -8 + i * 7); ctx.lineTo(8 - i * 3, -9 + i * 7); ctx.stroke();
    }
  } else if (id === 'screwdriver') {
    ctx.rotate(-0.7);
    ctx.fillStyle = '#7a2e22';
    ctx.beginPath(); ctx.roundRect(-6, 2, 12, 20, 5); ctx.fill();
    ctx.fillStyle = '#c8ccd2'; ctx.fillRect(-2.4, -20, 4.8, 23);
    ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-4, -23, 8, 4);
  } else if (id === 'key') {
    ctx.rotate(0.5);
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -11, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, 20); ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(9, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 19); ctx.lineTo(11, 19); ctx.stroke();
    ctx.fillStyle = '#f4cf7d';
    ctx.beginPath(); ctx.arc(-3, -14, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'fuse') {
    ctx.rotate(0.9);
    ctx.fillStyle = 'rgba(190,225,230,0.85)';
    ctx.beginPath(); ctx.roundRect(-6, -14, 12, 28, 6); ctx.fill();
    ctx.strokeStyle = '#7fa3a8'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = '#c2571f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -14);
    ctx.lineTo(-3, -5); ctx.lineTo(3, 3); ctx.lineTo(0, 14); ctx.stroke();
    ctx.fillStyle = '#b9bec6';
    ctx.fillRect(-6.5, -19, 13, 6); ctx.fillRect(-6.5, 13, 13, 6);
  }
  ctx.restore();
}

export function drawInventory(ctx, s) {
  ctx.fillStyle = '#101d20';
  ctx.fillRect(0, BAR_Y, 1280, 720 - BAR_Y);
  ctx.fillStyle = '#c9a24b';
  ctx.fillRect(0, BAR_Y, 1280, 2);
  ctx.fillStyle = '#9db8b4';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 28, BAR_Y + 22);
  ctx.fillStyle = '#5f7a76';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(s.selected ? 'holding: ' + ITEMS[s.selected].name + ' — click where it belongs'
                          : 'click an item to hold it · keys 1–4', 28, BAR_Y + 46);
  for (let i = 0; i < 4; i++) {
    const r = slotRect(i);
    const id = s.inventory[i];
    const held = id && s.selected === id;
    ctx.fillStyle = held ? '#2c4438' : '#18282c';
    ctx.strokeStyle = held ? '#e8c766' : '#33504e';
    ctx.lineWidth = held ? 2.4 : 1.4;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5f7a76';
    ctx.font = '11px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), r.x + 7, r.y + 11);
    if (id) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 24, 0.82);
      ctx.fillStyle = held ? '#f4e3ae' : '#cfe0da';
      ctx.font = '600 12px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + r.h - 9);
    } else {
      ctx.fillStyle = '#31484a';
      ctx.font = 'italic 12px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + r.h / 2);
    }
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9db8b4';
  ctx.font = '600 13px Georgia, serif';
  ctx.fillText('H  hint · Esc  close', 1252, BAR_Y + 22);
  ctx.fillStyle = '#5f7a76';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('a hint costs 15 seconds of tide', 1252, BAR_Y + 46);
  ctx.textAlign = 'left';
}
