# Endless play

A second way to play: you stay the same animal after your eggs have hatched. No new valley, no strike, no end.

**Status:** done: the last two of the eight tasks are in since 1 January 2027, see [Built so far](#built-so-far). Nobody has played it for long yet. Asked for by Philipp on 26 December 2026 ("Endless play as option playmode, you stay the adult even after eggs hatched, new tasks here"). The tasks are Claude's suggestions.

## How the story works

- When the eggs hatch you choose what to pass on, then live on as a descendant in a new valley (`inherit`, `heir` and `nextGen` in `src/60-main.js`).
- The goals (`GOALS` in `src/50-game.js`) lead from the first drink to the first nest.
- You don't age. A life ends only by an accident, a hunter or hunger, and you go back to your last rest.

## Science check

- **Guess:** how long a Quetzalcoatlus lived and whether it nested every year. Large animals usually do so many times.
- **Unlikely:** parents that feed or guide their young for long. Pterosaur hatchlings had well formed wings, and experts disagree on how early they flew [1]. So the young leave soon.

## In the game

- **The choice** at the start of a line: "Story, five generations with an end" or "Endless, one life without an end". Stored with the life. Old saves stay as they are and can be switched once.
- **After hatching** you see the young climb out and leave the nest over a day. You keep your size, your partner and your valley. You may choose one step for yourself, up to a limit, so that the evolution tree keeps its use.
- **New tasks**, one at a time, never a must:

| Task | What it uses |
| --- | --- |
| See your young safely off the nest island | Raids, calls |
| Raise a clutch at each of the three nest sites | Nest sites |
| Hold a bank of your own for five days | Territories |
| Drive the tyrannosaur from its kill with a trick | The connected valley |
| Bring your partner a feast before every clutch | Carrying food, courtship |
| Visit every landmark in one flight, without landing | Wind, warm air |
| Live through a drought and an ash fall in the same valley | Climate |
| Fill the field book | Notes and accomplishments |

- **The valley changes around you:** wet years, a drought and light ash come and go over many days, so that a long life doesn't stand still.
- **Grown young return:** now and then one of your own crosses the valley. It has your crest colour and greets you.

## Rules for building it

- Tasks give a story, not points. No daily duties and no timers.
- Never harder just because you have played for long.
- Everything that works in the story works here too, except the constant eruption and the strike.
- First slice: the choice, staying the adult after hatching, and three tasks. Second: young that leave and return. Third: changing years.

## Built so far

Built on 28 December 2026. What differs from the plan above, and what was left open there:

- **The choice** says "Story" and "Endless". It didn't promise five generations or an end, because the ending wasn't built then. It is since 30 December 2026. A life from before the choice can be switched to endless once, not back. A life begun with the choice keeps it.
- **The young** climb out within seconds, one after the other. The first leaves about an hour and a half after hatching, the last after about 22 hours. Nobody leaves in the dark. Until the last one is gone you can't lay again. The mate you have stands guard with you.
- **Raids:** at most two for each brood, and only while you are near. On Easy and Invincible one raider comes at a time. A raider that has caught one lets go when it is struck or scared.
- **See your young off** is done when at least half of those that hatched fly away while you are within 130 m. It counts at every nest, so also at a male's own place.
- **Three nest sites:** a male can lay at the three sites as well as anywhere else, so both sexes can do it. His own places don't count for it.
- **Hold a bank** works for both sexes. The five days need not be in a row. The owner you drive off stays away for half a day, then one, one and a half, and two, so four scare calls are enough. That holds in endless play only. The bank of your own mate doesn't count, and without a free bank the task is left out.
- **One step for each clutch,** however many hatched, up to the 15 steps of the tree. A step you put off waits in the pause menu under Evolution.
- **Lifestyle** keeps adding up and does not start again at hatching: it is still the same life.
- **An old save in the ash years** that is switched stays in its valley. The mountain stops erupting there, but light, air and food stay as they are in the ash years.
- The code is in `src/58-endless.js`.

Built on 31 December 2026:

- **Changing years:** from your first hatched clutch on, a drought (3 days), a wet year (2) and light ash (2) come round, with two good days between them. They blend over within about 17 hours of game time. Weather, light, warmth, thirst, warm air, small animals and the colour of the plants change. The water level stays, because it is fixed while the page loads, so a drought does not empty the river. In a valley that is already dry or full of ash, a year adds only a little.
- **Grown young return:** the last eight that flew off are remembered with crest and wing pattern. By day, about every one to two days, one lands near you, larger than when it left, greets you and flies on after about a minute. You can answer with any call. It never comes in a storm, in the ash, or when a hunter is near. That pterosaurs knew their grown young is invented.
- **A feast before the eggs:** done once, not before every clutch, so that it does not become a duty. A catch of at least 18 food, given to your mate no more than a day before you lay.
- **Across the valley in one flight:** six landmarks, not all eleven. A test pilot with the real keys got no further than six on one stomach in most valleys, and the shortest way past all of them is over 12 km.
- **Good years and bad:** live through one drought and one ash year. The task comes up only when the years have begun.
- The code is in `src/58-years.js`, `src/58-return.js` and `src/58-endless.js`.

Built on 1 January 2027, in `src/58-trick.js`:

- **A meal from the tyrannosaur:** while the task is open, a kill lies 42 to 56 m from a Torosaurus herd, and the tyrannosaur follows you twice as long. Lead it past the herd. Once it is hit there, it leaves, and 15 food from its kill finish the task. A scripted player did it in 18 of 20 tries and died in two, both times by the herd.
- **Know your neighbours:** instead of the whole field book, only animals that live in this valley, and you may miss a few. That is 29 or 30 of 33 to 37 kinds, depending on the climate. What you met earlier in the life counts.

## Technical note

- `hatch(n)` decides: story goes to `inherit`, endless clears the nest and goes on. The mate stays (`P.mateQ`).
- The climate is fixed while the page loads. Changing years without a reload can only touch weather, light, thirst and numbers of animals, not the water level.
- The tasks can use `GOALS` with a list of their own, and `find` for the accomplishments.

## Sources

1. See [First escape from the nest](first-escape.md).
