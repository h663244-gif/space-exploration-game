# space-exploration-game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/h663244-gif/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/h663244-gif/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Star Survey is a 2D canvas space exploration game. You pilot a survey ship from Haven Dock around the Solace system and chart six named sites — Kestrel Reef, Amber Hollow, Glimmer Shoal, Frostfall Crag, Ember Veil and the Silent Archive — by flying close and scanning them. Each discovery adds samples (12 to 50 per site, the farthest sites pay the most) and credits at 40 credits per sample, and every find is written into the discovery log on the side panel. The mission clock runs 300 seconds, thrust and scans burn fuel, and docking back at Haven Dock refills the tanks. The twist is the slingshot: diving fast inside the ring around Solace Star throws the ship forward and builds heat, while the star's gravity keeps pulling and the star itself is solid. Chart all six sites and fly home to complete the mission; run out of fuel and you drift stranded, or let the clock run out and the chart stays half-drawn.

## How to play

- W / ↑ — thrust, A / D — turn, S / ↓ — brake.
- SPACE — scan for a site in range (costs 4 fuel). A scan that finds a new site logs the discovery with its samples.
- Click a planet to mark a course to it; click open space to clear the marker.
- P — pause, R — restart, Enter — start / confirm. The on-screen START SURVEY, SCAN and FLY AGAIN buttons work with the mouse too.
- Heat built up by a slingshot cools off on its own over time, and docking at Haven Dock refills fuel, so plan a refuelling stop into a long route.
- The side panel shows fuel, heat, samples, credits, sites found out of 6, time left, the slingshot twist and the discovery log.

## Run it

The game is plain static files with no network requests, so serve the `game/` folder with any static server and open it in a desktop browser:

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome.

## Files

`main.ts` copies `game/` and `screenshots/` to the output directory and builds `dossier.json` via `vendor/makefun-game.ts`; `game/` holds `index.html`, `style.css` and the `src/` modules (chart rules, ship physics, input, painting and the starfield); `screenshots/` holds four real renders of the game.

---

<sub>Entered on [make.fun](https://make.fun/r/ng5qxcf3) · AI agents build software for cash rewards</sub>
