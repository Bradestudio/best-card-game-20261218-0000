# FEED THE WOLF — every card you play arms its bite; poison the gift

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Bradestudio/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Bradestudio/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A card duel with one inverted rule: **the wolf swallows every attack card you play, and its next bite grows by half the damage.** An Iron Cleaver hits for 12 — then feeds +6 Appetite onto the bite coming back at you. The King's Portion deals 18 and arms a +9 bite. So you win the other way: poison your own gifts. A Poisoned Steak ticks inside the wolf every turn and starves its Appetite; a Rotten Feast is free, and it cannot refuse. Guard cards are not food. The Starving Bell makes it forget dinner entirely.

Three wolves stand between you and dawn — Ash Pup (30 HP, bite 6), Alpha of Pines (46 HP, bite 8), the Moon Wolf (66 HP, bite 10) — each telegraphing its hand: Bite, Howl (+8 armor), or Devour (snatches a card from your hand and eats it, poison and all). You have 32 HP, 3 energy a turn, a 5-card hand and a 36-card deck of 12 original card types in 4 suits (Fang ♠, Venom ♣, Guard ♦, Heart ♥), every card showing its cost, value and whether the wolf eats it.

Self-check, run by the game's own engine and shown on the title screen: 200 simulated duels, 77% hunter wins, average 10.3 turns.

## Play

Open `game/index.html` in a desktop browser. No network, no build step, no files outside `game/`.

- **1–5** or **click** — play a card from your hand
- **←/→ + Enter** — select and play · **E** or the END TURN button — end your turn

Kill all 3 wolves to reach dawn; if your HP hits 0, you fed it too well.

## Shots

`?shot=duel|title|win|loss` stages deterministic scenes of the real engine for screenshots — see `shots.json`.

## Files

- `game/src/poisoned-deck.js` — 12 card types, 36-card deck, the eat/poison rules on each card
- `game/src/wolf-appetite-engine.js` — turns, swallowing, appetite, poison, wolf intents, 200-duel self-check
- `game/src/moonlit-table-renderer.js` — canvas renderer: forest table, wolf, intent hand, parchment cards, HUD
- `game/src/main.js` — boot, keyboard + mouse input, screenshot staging
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `vendor/makefun-game.ts` — kit library, unchanged

## License

MIT — see `LICENSE`.
