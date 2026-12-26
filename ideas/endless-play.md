# Endless play

A second way to play: you stay the same animal after your eggs have hatched. No new valley, no strike, no end.

**Status:** open, to be built on the branch `idea/storyline`. Asked for by Philipp on 26 December 2026 ("Endless play as option playmode, you stay the adult even after eggs hatched, new tasks here"). The tasks are Claude's suggestions.

## How it works today

- When the eggs hatch you choose what to pass on, then live on as a descendant in a new valley (`inherit`, `heir` and `nextGen` in `src/60-main.js`).
- The goals (`GOALS` in `src/50-game.js`) lead from the first drink to the first nest. After that the display only says "Live on".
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
- Everything that works in the story works here too, except the volcano's eruption with its hint and the strike.
- First slice: the choice, staying the adult after hatching, and three tasks. Second: young that leave and return. Third: changing years.

## Technical note

- `hatch(n)` decides: story goes to `inherit`, endless clears the nest and goes on. The mate stays (`P.mateQ`).
- The climate is fixed while the page loads. Changing years without a reload can only touch weather, light, thirst and numbers of animals, not the water level.
- The tasks can use `GOALS` with a list of their own, and `find` for the accomplishments.

## Sources

1. See [First escape from the nest](first-escape.md).
