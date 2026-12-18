# SEESAW SHOWDOWN

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/fariddesu/makefun-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/fariddesu/makefun-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Tip the Big-Top Seesaw, Pass What You Hold · 24 Cards · 3 Rivals · ±10 Tilt**

An original offline HTML5 circus card duel built for the [make.fun $100 Best Card Game bounty](https://make.fun/bounty/best-card-game-20261218-0000) (`best-card-game-20261218-0000`).

## Hook & Rules

- Both players hold **4 cards** and start with **20 HP**.
- Each turn, stage **1 or 2 cards** onto the shared **Big-Top Seesaw (`-10` to `+10` TILT)**.
- **Every unplayed card left in your hand passes straight into your Rival's hand next turn** (and your Rival's unplayed cards pass to you).
- **3 Suits:** **Strongman** (Heavy Tilt weights), **Cannon** (Direct HP blasts + Tilt), **Safety Net** (Heal + Shield).
- **Win a match** by pushing TILT to **`+10` (Rival Launched)** or dropping the Rival to **`0 HP`**.
- **Defeat all 3 Rivals** (*Rookie Clown*, *Ringmaster*, *Flying Trapeze Ace*) to win the run.
- **Lose** if TILT drops to **`-10` (You Launched)** or your HP hits **`0`**.

## Controls

- **Mouse:** Click cards to stage/unstage, click **Lock Turn** to resolve.
- **Keyboard:** `1`–`4` toggle cards, `Space` / `Enter` lock turn, `H` toggle rules, `R` restart.

## Run Locally

```bash
node serve.ts
```

Open `http://localhost:8080` in desktop Chrome.

## Build Dossier Locally

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```
