// state.js — the whole game state and its three-lock progress model.

export const DIAL_CODE = [4, 1, 7];       // high water, from the tide chart
export const KEYPAD_CODE = '7193';       // gulls, bell, fathoms, keys
export const TIDE_SECONDS = 600;         // ten minutes before the bell

export function createState() {
  return {
    phase: 'title',            // title | play | win | fail
    timeLeft: TIDE_SECONDS,
    elapsed: 0,
    hintsUsed: 0,
    lastProgressAt: 0,         // elapsed seconds of the last real progress
    flags: {
      drawerSearched: false,   // desk drawer -> screwdriver
      coatSearched: false,     // coat pocket -> paper scrap
      paintingTilted: false,   // reveals tally scratches
      catStirred: false,
      cabinetOpen: false,      // LOCK I
      panelOpen: false,        // fuse panel unscrewed
      fuseIn: false,
      powerOn: false,
      boltOpen: false,         // LOCK II (keypad)
      padlockOpen: false,      // brass key
      chainOff: false,
      doorOpen: false,         // LOCK III
    },
    inventory: [],             // item ids, in pickup order
    selected: null,            // selected inventory item id
    dial: [0, 0, 0],           // combination wheels
    dialWheel: 0,              // wheel the arrow keys turn
    keypadEntry: '',
    overlay: null,             // {type:'examine'|'dial'|'keypad'|'panel', id?}
    message: '',
    messageAt: -99,
    hover: null,               // hotspot id under the mouse
    shake: 0,                  // screen-shake seconds left
    flash: 0,                  // red error flash seconds left
    doorSwing: 0,              // 0 shut .. 1 wide open
    lampFlicker: 0,
    wonAt: 0,
  };
}

// The three locks, each with the sub-steps the checklist shows.
export function lockProgress(s) {
  const f = s.flags;
  return [
    { name: 'I · The Dial Cabinet', done: f.cabinetOpen,
      steps: [ ['read the room', f.coatSearched || f.drawerSearched],
               ['open the cabinet', f.cabinetOpen] ] },
    { name: 'II · The Dead Keypad', done: f.boltOpen,
      steps: [ ['restore power', f.powerOn],
               ['enter the keeper’s code', f.boltOpen] ] },
    { name: 'III · The Iron Door', done: f.doorOpen,
      steps: [ ['turn the brass key', f.padlockOpen],
               ['slide the chain, escape', f.doorOpen] ] },
  ];
}

export function say(s, text) {
  s.message = text;
  s.messageAt = s.elapsed;
}

export function progressed(s) {
  s.lastProgressAt = s.elapsed;
}

// A hint is offered only once the room has stalled for 75 seconds.
export function hintReady(s) {
  return s.phase === 'play' && s.elapsed - s.lastProgressAt > 75;
}

export function rankFor(s) {
  if (s.hintsUsed === 0 && s.elapsed < 360) return 'Keeper of the Tide';
  if (s.hintsUsed <= 2 && s.elapsed < 540) return 'Night Archivist';
  return 'Drenched, but out';
}
