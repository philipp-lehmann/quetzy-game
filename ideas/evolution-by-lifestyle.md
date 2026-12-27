# Lifestyles

How you live gives you tasks of your own and decides what your line becomes. River hunter, hill explorer, scavenger or puzzle solver: the game notices, you never pick a class.

**Status:** part done on the branch `idea/storyline`: counted silently (28 December 2026), without any effect. Asked for by Philipp on 24 December 2026 as evolution by lifestyle and put aside for later. Taken up again on 26 December 2026: "Individual tasks. Maybe we can nudge the players to different lifestyles. River hunters, hill explorers, scavengers, puzzle solvers". The tasks and the mapping to branches are Claude's suggestions. Goes with [Five levels, five problems](story-levels.md).

## How it works today

- After hatching you pick one free step on the evolution tree, on any of five branches. How you lived makes no difference.
- The goals are the same for everybody (`GOALS` in `src/50-game.js`).
- The accomplishments already cover the four styles in part, such as "Top of Smoking Hill", "Takeaway", "Stolen meal" and "From up high". They only record, they don't suggest anything.
- Counted since 28 December 2026 (`P.stats.ways` in `src/58-tally.js`), for this life only, shown in the test menu under "You". The points are Claude's suggestion, at most 12 a day for each lifestyle. Going in circles brings nothing: a landing counts only 300 m or more from every other one of that day, water only where you have not waded that day, and one trick or theft counts twice a day at most:
  - **River hunter:** 1 for 10 food from the water, 1 for 100 m walked in water.
  - **Hill explorer:** 2 for a landmark, 1 for each kilometre in a straight line from launch to landing, 1 for a flight above 300 m, 3 for a night at a roost.
  - **Scavenger:** 1 for 10 food from eggs or from carcasses you did not kill yourself, 2 for a catch stolen from an owned bank.
  - **Puzzle solver:** 2 for each trick that worked: bait, a dropped shell, a hunter led into another animal, noise, a safe drink, prey driven to you.
- Not counted yet: the nest site, and catches taken out of another animal's bill, which the game does not have.

## Science check

- **Avoid:** passing on what a parent trained. A parent that flies a lot does not hatch young with longer wings.
- **Unlikely:** a Quetzalcoatlus that lived mainly from carrion, see [Scavenge cadavers](scavenge-cadavers.md). The scavenger in the game therefore also takes eggs, scraps, stolen catches and the small animals around a carcass.
- **Supported here:** hunting small animals on foot along streams, the best backed of the four.
- **Supported in general:** selection. In a line that lives high up, those who cope with it raise more young, over thousands of years. Many thousands of years pass between two lives here, so the game can say "your line lived in the heights", not "you flew a lot".

## In the game

| Lifestyle | How the game notices | Tasks it offers, one at a time | Branch it leans to |
| --- | --- | --- | --- |
| **River hunter** | Fish, turtles, frogs, time spent wading | Catch a big bowfin. Take a fish from under a crocodilian. Win a bank of your own | Legs |
| **Hill explorer** | Height, distance, landmarks, nights at roosts | Cross the valley without landing. Sleep on Condor Crag. Find every waterfall | Wings, or Chest in the cold |
| **Scavenger** | Food from carcasses, eggs and other animals' catches | Be first at a fresh kill. Rob the colony unseen. Live two days from what others leave | Hunger |
| **Puzzle solver** | Tricks that worked: bait, dropped shells, animals led into each other | Crack a turtle on rock. Lure a pack away. Free a kill without a fight | Eyes |

- **A nudge, not a class.** Each task is one line on the display, offered when you are near a chance for it. Ignore it, and it goes. Do it, and the next one of this kind comes a bit later, a bit harder.
- **You can mix and change.** The styles add up. After a while without any lean, the game offers one from the style you have tried least.
- **It shows:** the field book gets a line like "Mostly a river hunter, sometimes an explorer". The fossil tells it too: fish scales by the ribs, a high ledge as the place of the find, gnawed foreign bones, or a cracked shell in the bill.
- **Nest site counts:** Egg Island, West Shore and High Shelf each push a branch. It is one clear choice per life, so it should weigh the most.
- **You can see it coming:** the evolution screen shows during the life which way it leans.

## The decision

**Decided by Philipp, 26 December 2026: lifestyle adds a bonus.** The tree stays as it is and you choose any step freely. On top, the branch your strongest lifestyle leans to gets half a step.

- Two halves on the same branch make a whole step, so a line that stays true to its lifestyle gets further. In the story you pass something on four times, so that is up to two extra steps. In endless play it goes on with every clutch, up to the same limit as the tree.
- The tree shows a half step as a half filled diamond, with a sentence such as "Half a step from a life by the river".
- A half step has half the effect of a whole one, so that it is felt at once.
- Is the branch full, the half goes to the next strongest lifestyle.
- Without a clear lean there is no bonus, and the game says so kindly.

## Rules for building it

- **All four carry you through a life.** None is the right one, and each works in every valley, only more or less comfortably. Scavenging stays the hardest.
- No grinding: flapping in circles must not pay. Count what succeeded (prey caught, distance covered, nights survived), with a limit per day.
- Hunger must not reward starving yourself on purpose.
- First slice: count silently and show the lean in the test menu (done, the evolution screen comes later), without any effect. Then see whether it matches how a life felt.

## Technical note

Needs counters in the save, set back at hatching. The nest site is already known. The half step is kept beside `P.traits`, and `trait(k)` adds it. Check every place that uses `trait(k)` as a whole number, such as the names of the steps and `drawTree` in `src/58-evolve.js`. The steps can be shown on [the fossil skeleton](evolution-skeleton.md) either way.
