# 64 Lies in the Lantern City — 8 Zones × 8 Differences

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Muspinku/makefun-spot-difference-dec16/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Muspinku/makefun-spot-difference-dec16/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A complete, original spot-the-difference game for the
[make.fun spot the difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Eight glowing districts of one lantern city — Lantern Market, Clockwork
Garden, Coral Observatory, Snow Tram Depot, Ember Bakery Row, Violet Aviary,
Golden Canal and Midnight Carnival. Each pair of pictures hides **8 lies**
(recolours, vanishings, swapped symbols, flips, growth, shrinkage and sudden
stripes): **64 differences** in all.

- Click a difference in **either** picture; found lies ring green on both.
- Combo scoring (×1–×9), wrong clicks cost 5 seconds, 3 shrinking-ring
  hints per zone, a loud timer bar, stars and time bonuses per zone.
- Keyboard: `H` hint · `R` restart zone · `1`–`8` jump zone · `Enter` next.
- Procedural canvas art and WebAudio blips — no assets, no network, plays
  offline from static files in desktop Chrome.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page; `game/src/` — zones, scene building,
  rendering, audio, game rules and boot, one job per file.
- `screenshots/` — four real renders of the game (cover first).
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` (kit copy, unchanged).

MIT licensed; see `LICENSE`.
