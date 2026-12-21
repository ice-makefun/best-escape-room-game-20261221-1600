// objects.js — what in the room can be clicked, what it is called while
// you hover it, and what happens. Order matters: smaller, more specific
// hotspots are tested before the furniture behind them.

import { LAYOUT } from './room.js';
import { say } from './state.js';
import { sfx } from './audio.js';
import * as P from './puzzles.js';

export const HOTSPOTS = [
  { id: 'drawer', rect: LAYOUT.drawer,
    label: s => s.flags.drawerSearched ? 'Desk drawer (searched)' : 'Search the desk drawer',
    act: s => P.searchDrawer(s) },
  { id: 'coat', rect: LAYOUT.coat,
    label: s => s.flags.coatSearched ? 'The keeper’s coat' : 'Search the coat pocket',
    act: s => P.searchCoat(s) },
  { id: 'cabinet', rect: LAYOUT.cabinet,
    label: s => s.flags.cabinetOpen ? 'Dial cabinet (open)' : 'Dial cabinet — three brass wheels',
    act: s => {
      if (s.flags.cabinetOpen) say(s, 'The cabinet is empty but for the felt lining.');
      else { s.overlay = { type: 'dial' }; sfx.click(); }
    } },
  { id: 'panel', rect: LAYOUT.panel,
    label: s => !s.flags.panelOpen ? 'Fuse panel — screwed shut'
      : !s.flags.fuseIn ? 'Fuse panel — empty clip'
      : !s.flags.powerOn ? 'Fuse panel — flip the switch' : 'Fuse panel — humming',
    act: s => {
      if (!s.flags.panelOpen) P.openPanel(s);
      else if (!s.flags.fuseIn) P.insertFuse(s);
      else P.flipPower(s);
    } },
  { id: 'keypad', rect: LAYOUT.keypad,
    label: s => s.flags.boltOpen ? 'Keypad — bolt drawn'
      : s.flags.powerOn ? 'Keypad — enter the keeper’s code' : 'Keypad — dead, no power',
    act: s => {
      if (!s.flags.powerOn) P.pressKeypad(s, '1');
      else if (s.flags.boltOpen) say(s, 'The bolt is drawn. The chain and padlock remain.');
      else { s.overlay = { type: 'keypad' }; sfx.click(); }
    } },
  { id: 'door', rect: LAYOUT.door,
    label: s => s.flags.chainOff ? 'Open the iron door'
      : s.flags.padlockOpen ? 'Slide the chain free'
      : s.flags.boltOpen ? 'Padlock — it wants the brass key'
      : 'Iron door — bolt, chain, padlock',
    act: s => P.useDoor(s) },
  { id: 'chart', rect: LAYOUT.chart,
    label: () => 'Examine the tide chart',
    act: s => { s.overlay = { type: 'examine', id: 'chart' }; sfx.click(); } },
  { id: 'clock', rect: LAYOUT.clock,
    label: () => 'Examine the stopped clock',
    act: s => { s.overlay = { type: 'examine', id: 'clock' }; sfx.click(); } },
  { id: 'painting', rect: LAYOUT.painting,
    label: () => 'The harbour painting',
    act: s => P.tiltPainting(s) },
  { id: 'shelf', rect: LAYOUT.shelf,
    label: () => 'Examine the keeper’s shelf',
    act: s => { s.overlay = { type: 'examine', id: 'shelf' }; sfx.click(); } },
  { id: 'window', rect: LAYOUT.window,
    label: () => 'The harbour window',
    act: s => { s.overlay = { type: 'examine', id: 'window' }; sfx.click(); } },
  { id: 'desk', rect: LAYOUT.desk,
    label: () => 'The archivist’s desk',
    act: s => { s.overlay = { type: 'examine', id: 'desk' }; sfx.click(); } },
  { id: 'cat', rect: LAYOUT.cat,
    label: () => 'The archive cat',
    act: s => P.stirCat(s) },
  { id: 'crates', rect: LAYOUT.crates,
    label: () => 'Crates of old charts',
    act: s => { sfx.click(); say(s, 'Charts of harbours that no longer exist. Nothing to pry with.'); } },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}
