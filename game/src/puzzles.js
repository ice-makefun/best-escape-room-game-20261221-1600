// puzzles.js — the chained locks. Each lock's answer is earned from the
// room itself: the tide chart, the shelf of titled books, the brass key.

import { DIAL_CODE, KEYPAD_CODE, say, progressed } from './state.js';
import { sfx } from './audio.js';

export function give(s, item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
}

export function searchDrawer(s) {
  if (s.flags.drawerSearched) {
    say(s, 'The drawer holds only twine, sealing wax, and a smell of camphor.');
    return;
  }
  s.flags.drawerSearched = true;
  give(s, 'screwdriver');
  progressed(s);
  sfx.drawer(); setTimeout(() => sfx.pickup(), 220);
  say(s, 'Under a stack of tide ledgers: a flat-head screwdriver. Taken.');
}

export function searchCoat(s) {
  if (s.flags.coatSearched) {
    say(s, 'The keeper’s coat. Still damp. The pockets are empty now.');
    return;
  }
  s.flags.coatSearched = true;
  give(s, 'scrap');
  progressed(s);
  sfx.pickup();
  say(s, 'A paper scrap in the coat pocket: “The keeper’s rule is on the shelf. — M.”');
}

export function tiltPainting(s) {
  s.flags.paintingTilted = !s.flags.paintingTilted;
  sfx.click();
  say(s, s.flags.paintingTilted
    ? 'Behind the harbour painting: tally scratches, and “M. was here” in pencil.'
    : 'You straighten the painting. The harbour looks calmer than the real one.');
}

export function stirCat(s) {
  s.flags.catStirred = true;
  sfx.meow();
  say(s, 'The archive cat opens one eye, judges you, and goes back to sleep.');
}

// LOCK I — the dial cabinet. The code is the high-water time, framed on
// the wall in plain sight; the stopped clock is the decoy.
export function turnDial(s, wheel, delta) {
  s.dial[wheel] = (s.dial[wheel] + delta + 10) % 10;
  sfx.dialTick();
}

export function tryDial(s) {
  sfx.dialTry();
  if (s.dial.every((d, i) => d === DIAL_CODE[i])) {
    s.flags.cabinetOpen = true;
    give(s, 'key');
    give(s, 'fuse');
    progressed(s);
    s.overlay = null;
    setTimeout(() => { sfx.unlock(); sfx.clunk(); }, 160);
    say(s, 'The cabinet sighs open: a brass key and a glass fuse, nested in felt.');
    return true;
  }
  s.shake = 0.35; s.flash = 0.4;
  setTimeout(() => sfx.error(), 140);
  say(s, 'The wheels grind and refuse. The keeper trusts the tide, not the clock.');
  return false;
}

// LOCK II, first half — power. The panel is screwed shut; the fuse inside
// the cabinet wakes the keypad.
export function openPanel(s) {
  if (s.flags.panelOpen) return true;
  if (s.selected !== 'screwdriver') {
    say(s, 'The fuse panel is screwed shut with four flat-head screws.');
    return false;
  }
  s.flags.panelOpen = true;
  s.selected = null;
  progressed(s);
  sfx.screw();
  say(s, 'Four screws, one held breath — the panel cover comes away.');
  return true;
}

export function insertFuse(s) {
  if (!s.flags.panelOpen) return openPanel(s);
  if (s.flags.fuseIn) { say(s, 'The fuse sits snug in its clips.'); return true; }
  if (s.selected !== 'fuse') {
    say(s, 'An empty fuse clip, blackened at one end. It wants a glass fuse.');
    return false;
  }
  s.flags.fuseIn = true;
  s.selected = null;
  s.inventory = s.inventory.filter(i => i !== 'fuse');
  progressed(s);
  sfx.fuseIn();
  say(s, 'The fuse clicks into its clips. Now the red switch.');
  return true;
}

export function flipPower(s) {
  if (!s.flags.fuseIn) {
    sfx.click();
    say(s, 'You flip the switch. Nothing. The circuit is still missing its fuse.');
    return false;
  }
  if (s.flags.powerOn) { say(s, 'The room hums. The keypad by the door glows amber.'); return true; }
  s.flags.powerOn = true;
  progressed(s);
  sfx.power();
  say(s, 'Power. The desk lamp steadies, and the keypad by the door wakes amber.');
  return true;
}

// LOCK II, second half — the keypad. The code is the shelf: what flies,
// what rings, what drowns, what opens. Seven gulls, one bell, nine
// fathoms, three keys.
export function pressKeypad(s, digit) {
  if (!s.flags.powerOn) {
    sfx.click();
    say(s, 'The keypad is dead glass. No power, no code.');
    return;
  }
  if (s.flags.boltOpen) { say(s, 'The bolt is already drawn. The door waits on its chain.'); return; }
  sfx.beep(Number(digit) || 0);
  if (digit === 'C') { s.keypadEntry = ''; return; }
  s.keypadEntry = (s.keypadEntry + digit).slice(0, 4);
  if (s.keypadEntry.length === 4) {
    if (s.keypadEntry === KEYPAD_CODE) {
      s.flags.boltOpen = true;
      progressed(s);
      s.overlay = null;
      setTimeout(() => { sfx.unlock(); sfx.clunk(); }, 200);
      say(s, 'A deep clunk inside the door: the electric bolt draws back.');
    } else {
      s.shake = 0.35; s.flash = 0.4;
      setTimeout(() => sfx.error(), 160);
      say(s, 'The keypad flashes red. What flies, what rings, what drowns, what opens…');
      s.keypadEntry = '';
    }
  }
}

// LOCK III — the iron door: padlock (brass key), then chain, then out.
// The bolt must be drawn first, so the key alone never suffices.
export function useDoor(s) {
  const f = s.flags;
  if (!f.boltOpen) {
    sfx.chain();
    say(s, 'The iron door does not give: an electric bolt, a chain, and a padlock.');
    return;
  }
  if (!f.padlockOpen) {
    if (s.selected === 'key') {
      f.padlockOpen = true;
      s.selected = null;
      progressed(s);
      sfx.unlock();
      say(s, 'The brass key turns like it remembers the way. The padlock falls open.');
    } else {
      sfx.chain();
      say(s, 'The bolt is drawn, but the padlock still holds the chain. It wants a key.');
    }
    return;
  }
  if (!f.chainOff) {
    f.chainOff = true;
    progressed(s);
    sfx.chain();
    say(s, 'You slide the chain free. It pools on the floorboards like a tired snake.');
    return;
  }
  f.doorOpen = true;
  s.phase = 'win';
  s.wonAt = s.elapsed;
  sfx.creak();
  setTimeout(() => { sfx.bell(); sfx.splash(); }, 700);
  say(s, 'Dawn, rain, and the harbour bell. You are out.');
}

export const EXAMINE = {
  chart: {
    title: 'The Tide Chart',
    body: ['Framed and faded, the keeper’s own hand:',
           '“HIGH WATER 04:17 — and rising.',
           'Trust the tide, never the clock.”',
           'Below, a column of smaller tides, all of them past.'],
  },
  clock: {
    title: 'The Stopped Clock',
    body: ['The archive clock stopped at 11:58,',
           'the night the old keeper retired.',
           'Nobody has wound it since. It is not a clue;',
           'it is a warning about trusting clocks.'],
  },
  shelf: {
    title: 'The Keeper’s Shelf',
    body: ['Four books stand apart, their spines lettered in gold:',
           'SEVEN GULLS · ONE BELL · NINE FATHOMS · THREE KEYS',
           'A brass plaque beneath them reads:',
           '“Shelve by my rule: what flies, what rings,',
           'what drowns, what opens.”'],
  },
  window: {
    title: 'The Harbour Window',
    body: ['Rain needling the glass, the harbour black and heaving.',
           'The surge has sealed the street door below;',
           'the iron door is the only way out,',
           'and the tide is still coming in.'],
  },
  desk: {
    title: 'The Archivist’s Desk',
    body: ['Ledgers, a cold cup of tea, a blotter mapped with ink.',
           'One drawer, half open. The lamp burns',
           'on whatever power the building still has.'],
  },
};

export function hintFor(s) {
  const f = s.flags;
  if (!f.drawerSearched && !f.coatSearched)
    return 'Search the room first: the desk drawer and the keeper’s coat.';
  if (!f.cabinetOpen)
    return 'The cabinet wants three numbers. The framed tide chart is in plain sight — high water.';
  if (!f.panelOpen)
    return f.drawerSearched
      ? 'The fuse panel by the bookshelf is screwed shut. You are carrying the tool for that.'
      : 'The fuse panel is screwed shut. Search the desk drawer for a tool.';
  if (!f.fuseIn)
    return 'Hold the glass fuse, then click the open fuse panel.';
  if (!f.powerOn)
    return 'Flip the red switch inside the fuse panel.';
  if (!f.boltOpen)
    return 'Read the keeper’s shelf. What flies, what rings, what drowns, what opens — count them.';
  if (!f.padlockOpen)
    return 'Hold the brass key and click the iron door.';
  if (!f.chainOff)
    return 'Click the door again to slide the chain free.';
  return 'Click the door. Go.';
}
