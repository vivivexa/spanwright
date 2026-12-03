# spanwright

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vivivexa/spanwright/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vivivexa/spanwright/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**SPANWRIGHT — a word game where every word builds the bridge.** A small, complete word game for desktop Chrome. No install, no network, no build step.

## The twist

Your words **are** the bridge. A word's **length** is the plank's length in spans; its **letter values** are the plank's strength. Cross a 36-span dusk gorge to light the lighthouse — but after every 4th plank a gust tests your weakest plank, and two cracks bring the bridge down.

## How to play

1. Build a word (3+ letters) from your rack of 8 wooden letter tiles. Click tiles, or type.
2. **Length = spans.** A 7-letter word lays a 7-span plank. Reach 36 spans to win.
3. **Letter values = strength.** Rare letters (J, Q, X, Z) make strong timber. A gust after every 4th plank cracks any plank with strength under 9. Two cracks = collapse.
4. **Every rack hides one good word** (5–8 letters) among the tiles, so a strong play always exists. Used tiles are replaced; you have 70 tiles in all.
5. Shuffle is free. Hint reveals a playable word (caps the win at ★★). Swap rack costs 4 tiles.
6. Win in ≤8 planks for ★★★, ≤11 for ★★.

**Controls:** click tiles or type letters · `Enter` lay plank · `Backspace` erase a letter · `Esc` clear word.

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page: scene, meters, rack, panels
- `game/style.css` — cream panels, wooden tiles, dusk colours
- `game/src/config.js` — every number the rules quote
- `game/src/words.js` — the word list, dictionary checks, word finder
- `game/src/bag.js` — seeded random source and the rack builder (plant word + filler)
- `game/src/bridge.js` — planks, spans, gusts, cracks, win/lose
- `game/src/render.js` — the canvas gorge: sky, cliffs, river, planks, lighthouse
- `game/src/ui.js` — tiles, preview, meters, banners, end panel
- `game/src/audio.js` — synthesized WebAudio sounds (no audio files)
- `game/src/shots.js` — screenshot staging through the game's own rules
- `game/src/main.js` — wiring: input, frame loop, test hook
- `screenshots/` — 4 captures of the running game (cover first by name)
- `vendor/makefun-game.ts` — the dossier library, unchanged from the kit

MIT licensed. All art is drawn in code; all sound is synthesized; the word list is a common-English base list expanded by regular endings at load.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server pointed at `game/` works too; open `game/index.html` in desktop Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vivivexa&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
