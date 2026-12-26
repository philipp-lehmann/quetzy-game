# Hard: a fourth difficulty level

A level above Normal: food is scarcer, hunters are bolder, and mistakes cost more.

**Status:** done on 26 December 2026. Asked for by Philipp on 25 December 2026, because surviving was really easy. All numbers are the row `hard` in `src/49-difficulty.js`.

**As built:** the table below, with these changes. Raptors keep their bluff as on Normal, because every warning should stay. Lives on Hard from the first day are marked in the saved lives and with the find "The hard way", not in the family tree.

**Measured** with a simple test player, a quarter grown, that walks to the nearest food, catches every second animal and wanders on when nothing is within 40 m, seven and a half minutes: it never went below 27 food on Hard, not even in the ash years. In the wetlands it walked about 500 m on Hard and 230 m on Normal. Healing from 20 to 80 health took 267 seconds against 133. Single runs, so only a rough guide.

## How it works today

- **Changed on 25 December 2026:** Normal now has about half the small prey, and a place you hunt in runs low for some minutes (`FORAGE` in `src/54-forage.js`). A player who keeps moving still stays full, so Hard is still worth building. The numbers below are from before that. Hard can use a smaller share and a longer wait in the same table.

- There are three levels: Normal, Easy and Invincible. Normal is the hardest. All factors are in one table in `src/49-difficulty.js`, with Normal as 1. So this is a new level on top, not a change to an existing one.
- **Why it is easy, measured on Normal in the first valley:** standing still, a hatchling uses 6 food a minute, a grown animal 10. Within 120 m lie 80 to 100 food, enough for 8 to 17 minutes without going anywhere.
- **Eaten prey is replaced nearby.** New small animals keep appearing around you, up to about 32, so a good spot never runs out.
- **Healing is quick:** with food and water in order you go from nearly dead to full health in under four minutes.
- **No level changes how much food there is.** Levels only change how fast you get hungry. Only the climate changes the amount of prey, so later generations are harder than the first.

## Science check

Nothing to check. The animals and the valley stay the same.

## In the game

| | Normal | Hard, first guess |
| --- | --- | --- |
| Small prey | as today | about half as many, and slower to come back |
| A good feeding spot | never runs out | empty for a while, so you move on |
| Hunger and thirst | as today | about a quarter faster |
| Healing | as today | half as fast, only when well fed |
| Damage | as today | about a third more |
| Hunters | as today | notice you from farther away, chase longer, give up later |
| Raptors and troodontids | as today | come more often, and a bluff works less often |
| Nest raids | as today | closer together |
| Other Quetzalcoatlus | [territories](territories.md), once built | angry sooner, chase farther |
| Limp and strained wing | as today | last longer |

- **Choosing:** the same buttons at the start of a life and in the pause menu. Suggested name: "Hard". Suggested line: "Less to eat, bolder hunters. Every mistake counts."
- **Saved lives** show the level, as they do for Easy.
- **A reason to choose it:** mark lives lived on Hard throughout in the saved lives and the family tree. No bonus for growth.

## Rules for building it

- **Harder through choices, not through waiting.** Scarcity must make you travel, take risks and pick fights, not search the same bank for longer.
- **Always fair:** every warning stays as it is on Normal, with the same time to react. Hunters are bolder, not invisible or faster.
- **The first minutes stay possible:** a hatchling always finds its first three meals. After that it gets lean.
- **Never on top of a hard climate without a limit.** Drylands and ash years already cut prey. Together there must always be enough within flying distance to live on.
- Tiredness stays as on Normal: needs must not stop long active play.
- The dance stays as it is.
- Hunger never makes up more than half of the challenge. If it feels like housekeeping, take hunger back and make the hunters bolder.

## Technical note

- One new row in `HARD`. New columns: `prey` (how many), `back` (how fast prey returns), `heal`. For the other three levels they are 1.
- `preyOf` in `src/57-test.js` multiplies the test menu and the climate. Add the level there. `spawnCritter` in `src/50-game.js` decides where new prey appears: remember where you ate and skip that spot for a while.
- Healing sits in `survive` in `src/60-main.js`, and hunters use `ease().sight` and `ease().raid`. Raptors look only at the test menu and the climate so far, so they need the level too.
- The choices are written into `src/index.html` for the pause menu, and come from the table at the start of a life.
- **Test by numbers:** let a simple player live three days on Normal and on Hard, and compare meals, damage and distance. Old saves must load unchanged.
- Fits together with [Fight back](fight-back.md) and [Scavenge cadavers](scavenge-cadavers.md): when small prey is scarce, bigger risks pay off.
