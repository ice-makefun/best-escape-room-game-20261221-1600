# The Tide Archive

![competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ice-makefun/best-escape-room-game-20261221-1600/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ice-makefun/best-escape-room-game-20261221-1600/reward.svg)

An escape room game for the [make.fun best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

You are the night archivist of a harbour archive. A storm surge has sealed
the street, the iron door is bolted, chained, and padlocked, and the tide
bell rings in ten minutes. One room, three locks, and every answer hidden
in plain sight:

1. **The Dial Cabinet** — three brass wheels. The keeper trusts the tide,
   not the clock: the framed tide chart says when high water comes.
2. **The Dead Keypad** — first restore power (the panel is screwed shut,
   and the fuse is in the cabinet), then enter the keeper's code from the
   shelf: what flies, what rings, what drowns, what opens.
3. **The Iron Door** — the brass key turns the padlock, the chain slides
   free, and dawn is on the other side.

Search the desk and the keeper's coat, hold items from the inventory bar
(click, or keys 1–4), and click where they belong. A hint (H) is offered
only once the room has stalled, and it costs fifteen seconds of tide.
The archive cat is not a clue. The cat is never a clue.

## Play

Static files, no network, no build step:

- Open `game/index.html` in a desktop browser, or
- `node serve.ts` and visit http://localhost:8080

Add `?selftest=1` to run the built-in proof that every lock refuses the
wrong answer and accepts the earned one, in order.

## Layout

- `game/src/room.js` — paints the whole room in one frame
- `game/src/puzzles.js` — the chained locks and their clues
- `game/src/objects.js` — clickable things and what they do
- `game/src/inventory.js` — found items along the bottom bar
- `game/src/ui.js` — checklist, tide timer, close-up overlays
- `game/src/audio.js` — synthesised rain, dials, chains, and one cat
- `game/src/state.js` — game state and the three-lock progress model
- `main.ts` — hands `game/` and `screenshots/` in with a dossier

MIT licensed. All art and sound are drawn and synthesised in code.
