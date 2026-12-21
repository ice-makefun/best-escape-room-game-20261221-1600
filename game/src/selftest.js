// selftest.js — proves the room can be escaped: every lock refuses the
// wrong answer, accepts the earned one, and only in the chained order.
// Open the game with ?selftest=1 to see the results.

import { createState, lockProgress, hintReady, rankFor } from './state.js';
import * as P from './puzzles.js';

export function runSelftest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  const s = createState();
  s.phase = 'play';

  // searching the room
  P.searchDrawer(s);
  check('drawer yields the screwdriver', s.inventory.includes('screwdriver'));
  P.searchCoat(s);
  check('coat yields the paper scrap', s.inventory.includes('scrap'));

  // LOCK I: wrong wheels refuse, high water opens
  s.dial = [1, 1, 5, 8].slice(0, 3);
  check('stopped-clock time does not open the cabinet',
        P.tryDial(s) === false && !s.flags.cabinetOpen);
  s.dial = [4, 1, 7];
  check('high-water 04:17 opens the cabinet', P.tryDial(s) === true);
  check('cabinet yields brass key and glass fuse',
        s.inventory.includes('key') && s.inventory.includes('fuse'));

  // LOCK II: panel, fuse, power — each gated on the last
  s.selected = null;
  check('panel refuses bare hands', P.openPanel(s) === false);
  s.selected = 'screwdriver';
  check('screwdriver opens the panel', P.openPanel(s) === true);
  check('power switch does nothing without a fuse', P.flipPower(s) === false);
  s.selected = null;
  check('fuse clip refuses empty hands', P.insertFuse(s) === false);
  s.selected = 'fuse';
  check('held fuse seats in the clip', P.insertFuse(s) === true);
  check('fuse leaves the inventory once seated', !s.inventory.includes('fuse'));
  P.pressKeypad(s, '7');
  check('keypad is dead before power', s.keypadEntry === '');
  check('switch restores power', P.flipPower(s) === true && s.flags.powerOn);

  // the shelf code: gulls, bell, fathoms, keys
  for (const d of '1234') P.pressKeypad(s, d);
  check('wrong keypad code is refused and cleared',
        !s.flags.boltOpen && s.keypadEntry === '');
  for (const d of '7193') P.pressKeypad(s, d);
  check('keeper’s shelf code draws the bolt', s.flags.boltOpen);

  // LOCK III: key, chain, door — in that order
  const s2 = createState(); s2.phase = 'play';
  s2.inventory = ['key']; s2.selected = 'key';
  P.useDoor(s2);
  check('brass key alone cannot beat the bolt', !s2.flags.padlockOpen);
  s.selected = 'key';
  P.useDoor(s);
  check('brass key opens the padlock once the bolt is drawn', s.flags.padlockOpen);
  P.useDoor(s);
  check('chain slides free', s.flags.chainOff && s.phase === 'play');
  P.useDoor(s);
  check('door opens and the game is won', s.flags.doorOpen && s.phase === 'win');

  // checklist, hints, clues, rank
  check('checklist shows all three locks open',
        lockProgress(s).every(l => l.done));
  check('tide chart carries the dial clue in plain sight',
        P.EXAMINE.chart.body.join(' ').includes('04:17'));
  check('shelf carries the keypad clue in plain sight',
        P.EXAMINE.shelf.body.join(' ').includes('SEVEN GULLS'));
  const s3 = createState(); s3.phase = 'play'; s3.elapsed = 200;
  check('hint waits until the room has stalled', hintReady(s3) === true);
  s3.lastProgressAt = 190;
  check('hint hides again after progress', hintReady(s3) === false);
  check('hint names the first unfinished step',
        P.hintFor(s3).toLowerCase().includes('search'));
  s.hintsUsed = 0; s.elapsed = 300;
  check('fast, hintless escape earns the keeper rank',
        rankFor(s) === 'Keeper of the Tide');

  return results;
}
