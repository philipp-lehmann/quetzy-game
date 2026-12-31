# Lifestyles

How you live gives you tasks of your own and decides what your line becomes. River hunter, hill explorer, scavenger or puzzle solver: the game notices, you never pick a class.

**Status:** done on 30 December 2026: counted since 28 December, tasks, nest site and half step since 30 December. Nobody has played it yet, so whether the tasks come at the right moments is open. Asked for by Philipp on 24 December 2026 as evolution by lifestyle and put aside for later. Taken up again on 26 December 2026: "Individual tasks. Maybe we can nudge the players to different lifestyles. River hunters, hill explorers, scavengers, puzzle solvers". The tasks and the mapping to branches are Claude's suggestions. Goes with [Five levels, five problems](story-levels.md).

## How it works today

- After hatching you pick one free step on the evolution tree, on any of five branches. A clear way of life brings half a step on top.
- The goals are the same for everybody (`GOALS` in `src/50-game.js`).
- The accomplishments already cover the four styles in part, such as "Top of Smoking Hill", "Takeaway", "Stolen meal" and "From up high". They only record, they don't suggest anything.
- Counted since 28 December 2026 (`P.stats.ways` in `src/58-tally.js`), for this life only, shown in the test menu under "You". The points are Claude's suggestion, at most 12 a day for each lifestyle. Going in circles brings nothing: a landing counts only 300 m or more from every other one of that day, water only where you have not waded that day, and one trick or theft counts twice a day at most:
  - **River hunter:** 1 for 10 food from the water, 1 for 100 m walked in water.
  - **Hill explorer:** 2 for a landmark, 1 for each kilometre in a straight line from launch to landing, 1 for a flight above 300 m, 3 for a night at a roost.
  - **Scavenger:** 1 for 10 food from eggs or from carcasses you did not kill yourself, 2 for a catch stolen from an owned bank.
  - **Puzzle solver:** 2 for each trick that worked: bait, a dropped shell, a hunter led into another animal, noise, a safe drink, prey driven to you.
- Catches taken out of another animal's bill count as stolen ones.

### Built on 30 December 2026

In `src/58-ways.js`. The numbers are Claude's suggestions.

- **A clear lean:** at least 8 points, and 1.25 times the second way. Otherwise the game says "You live a bit of everything", and nothing comes on top.
- **The nest site** counts 15 points, or 30 % of all others if that is more. Egg Island is for the river hunter, High Shelf for the hill explorer. The West Shore has raiders and food close by, so it goes to the puzzle solver or the scavenger, whichever you do more of. A place of your own counts by what the ground is like, open ground for the scavenger.
- **Branches:** river Legs, hills Wings and then Chest, scavenger Hunger, puzzles Eyes. If the branch is full, the next way with at least 8 points gets it.
- **Half a step** is a half in `P.traits`, so all effects are half as well.
- **Twelve tasks,** three for each way, each only offered when the chance is really close:

| River hunter | Hill explorer | Scavenger | Puzzle solver |
| --- | --- | --- | --- |
| Catch 3 animals in or by the water, later 4 and 5 | Land 1 km from where you took off, later 1.5 and 2 | Eat 12 food from an animal you did not kill, later 20 and 28 | Drop a mussel from the air onto rock |
| Catch a bowfin or a gar | Stand beside a waterfall you have not been to | Eat 2 eggs of other animals, later 3 and 4 | Drink while a crocodilian eats what you dropped |
| Catch something with a crocodilian close by | Sleep at a roost until morning | Take a catch from someone who carries it | Drop a catch for the pack that follows you |

- **When:** in the first generation after the first five goals, from a wingspan of 3 m, never with a nest, in danger, hungry or thirsty. Twice from the way you lean to, then once from the one you have tried least. One goes after 2.5 minutes away from the chance, or 5.5 without progress. Each comes at most twice in a life.
- A task done gives 4 points, within the daily limit.
- **Landmarks** and the flights to them count a quarter while the goal is "See the valley", because everyone has to do that. Before, river hunters came out as hill explorers.
- **The line in the field book** stands at the top of the notes (`wayLine()`).
- **Tried with 13 scripted lives** of 12 to 20 minutes in all five climates: the ten that kept to one way were all recognised as that way. Of three mixed ones, one got no half step, one leaned towards scavenging, and in one the nest site decided. The script could not die, jumped from chance to chance, and set off the tricks of the puzzle solver directly. Nobody has played it yet, so whether the tasks come at the right moments is open.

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
- First slice: count silently and show the lean in the test menu (done). Still to be seen is whether it matches how a life felt.

## Technical note

The counters lie in `P.stats.ways` and start again at hatching, in endless play with each clutch. `trait(k)` can be a half, so use `stepName` and `stepGain` for the names of steps. The steps can be shown on [the fossil skeleton](evolution-skeleton.md) either way.
