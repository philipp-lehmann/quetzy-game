# A valley that changes with each generation

You leave a nest, and your young grow up in a different valley. Landscape and climate move on with every life, so the evolution tree becomes an answer to something.

**Status:** part done. Since 24 December 2026 every generation gets a generated valley of its own. Since 25 December 2026 no two of the first five generations share a climate: wetlands, green valley, first drought, drylands, ash years. Since 30 December 2026 the story ends in generation 5, see [The ending](the-ending.md). Still open: Ferns, landmarks and lakes that move, and the choice between two or three valleys.

**Decided, 24 December 2026:**
- Valleys are generated, not drawn, so every line plays out differently.
- Many thousands of years pass between two lives.
- The climate gets harder with each generation, in the order below.
- A line was planned as six lives, one per climate. **Changed on 26 December 2026: five lives, the impact comes in the ash years**, see [The ending](the-ending.md). That leaves four choices on a tree of 15 steps, so every line turns out different. Built on 30 December 2026.
- Death stays as it is: you go back to your last rest.

**Decided, 25 December 2026:**
- Each generation has its own map and its own climate. Where a climate is missing, the game works it out from its two neighbours.
- In the wetlands about a third of the valley floor is under water.
- Egg Island stays one main island there, with three small palm islets around it.

## How it works today

- A valley is made from a number that is saved with the life (`layOut` in `src/10-core.js`). It decides the course of the river, the side streams, hills, mountains and forests. The game rejects a number if the start has no water, the nest island is no island, or similar (`flaw`).
- Number 0 is the valley laid out by hand. The very first life begins there, in the wetlands. River, hills and landmarks stay where they are, only the water is higher. Older saves stay there too, in the green valley.
- Landmarks and lakes keep their places for now, except Heron Bend, the Dancing Bar and the West Shore.
- The page reloads to move to another valley, about four seconds.
- The climate comes from `CLIMATES` and `LADDER` in `src/09-climate.js`. See the levels below.
- In the drylands the water sinks by 1.1 m (the whole land is raised instead) and the river bed rises into bars, so about half the river holds water. Measured over 60 valleys, the longest dry stretch is about 650 m on average.
- In the wetlands the water rises by 0.6 m, and ankle-deep pools spread over the valley floor. Higher water alone hardly showed: 13 % of the floor instead of 10 %. With the pools it is 33 %.
- Crocodilians can't enter the pools, and don't attack you there. In the river and the lakes they do.
- Thermals that start over water are up to 40 % weaker. The two steady ones near the start keep their strength, so the first flights are as easy as before.

## The levels

| Generation | Climate | Water level | Valley floor under water | Warm air | Thirst in the heat | Trees | Fog |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Wetlands | 0.6 m higher | 33 % | 0.9 ×, over water down to 0.54 × | 1 × | 1 ×, plus palm groves | 1.5 ×, mist at dawn and dusk |
| 2 | Green valley | as built | 10 % | 1 × | 1 × | 1 × | 1 × |
| 3 | First drought | 0.55 m lower | 7 % | 1.15 × | 1.5 × | 0.75 × | 1.35 × |
| 4 | Drylands | 1.1 m lower | 4 % | 1.3 × | 2 × | 0.5 × | 1.7 × |
| 5, the last one | Ash years | as built | 10 % | 0.6 × | 1 × | 0.6 × | 2.7 × |

- The first drought is `blend(green, dry, .5)`: every number and colour lies halfway. It stands in for Ferns.
- There is no generation 6 in a new story. A line from before that is already past generation 5 stays in the ash years and is asked whether it wants the ending or endless play.
- All values are in `CLIMATES`, the order is in `LADDER`.

## Science check

- **Supported here:** a warm phase at about 70 to 69 million years ago, the time of this game. Ancient soils in Big Bend point to a mean of 21 to 23 °C and much more carbon dioxide than today [1]. A second one followed shortly before the end of the Cretaceous [1].
- **Supported here:** change between wetter and drier times, but over thousands of years, see [Drought and wildfire](drought-and-wildfire.md).
- **Supported here:** volcanic ash. The game's field notes mention an ash bed about 69 million years old.
- **Supported here:** fan palms around shallow lakes, with snails, mussels and arthropods in them, and subtropical forest on higher ground [2].
- **Supported in general:** warm air rises less over water. Ospreys climb 1.6 times slower over the sea than over land [3].
- **Guess:** that the valley was ever as wet as in generation 1, the mist, the dense palm groves, more small prey, and pools without crocodilians.
- **Guess:** the first drought as a step between two generations.
- **Guess:** the order, the strength and the speed of the ages below.
- **Avoid:** real evolution or climate change from parent to child. Both take thousands of years. See the first decision.

- **Supported in general:** the Cretaceous ended with an asteroid impact at Chicxulub in Mexico, about 66 million years ago, not far from here. The game is set about 3 million years earlier.

## The climate ladder

One step per generation, each harder than the one before.

| Generation | Climate | What you see | What gets harder | What still helps you | Branch that helps |
| --- | --- | --- | --- | --- | --- |
| 1 | Subtropical wetlands | High water, wide shallows, palms, mist | Little: weak lift over water | Water and small prey everywhere | Any |
| 2 | Green valley | The valley as it is today | As today | Everything in balance | Any |
| 3 | Ferns (until then: First drought) | Dense ferns, few trees, less open ground | Raptors have cover, prey is hard to see, few places to launch | Much small prey | Legs, eyes |
| 4 | Drylands | Pale ground, dust, streams dry, lakes shrunk | Water is far apart and hunters wait at it, hot days, cold nights | Strong thermals, fish trapped in pools | Hunger, wings |
| 5 | Ash, then the impact | Grey ground, dim red sun, dead trees | Weak lift, little food, cold, poor sight | Few hunters, warm ground at Smoking Hill | Chest, eyes |

- **You know what is coming:** the evolution screen shows the next climate before you choose.
- **Never a trap:** the matching branch makes a climate easier. No branch is required.
- **The start stays kind:** in the wetlands, crocodilians must not make the first days harder than today.

**Now a page of its own since 26 December 2026:** [The ending](the-ending.md).

**Apocalypse, a first thought:** the last generation has no nest and no heir. It begins as a quiet day. Then the light comes, and the only question is how long you last. The number of days is the result of the whole line. This needs a jump of 3 million years, which one sentence can carry.

## Open questions

1. **What stays after the end?** Built: the accomplishments, and the ended line in the saves with its fossil. No bonuses for the next line, so the start stays fair. A museum wall for all lines is a suggestion in [The ending](the-ending.md).

## Order of work

1. Done: a generated valley for each generation.
2. Landmarks and lakes move too.
3. The climate ladder. Done: Wetlands, First drought, Drylands, Ash. Next: Ferns.
4. A choice between two or three valleys after hatching, each with a hint.
5. Done on 30 December 2026: the apocalypse, as [The ending](the-ending.md) in generation 5.

## Rules for building it

- Every climate stays playable on Normal.
- The climate follows from the generation, and is saved with the life. A change to the ladder never changes a valley someone lives in.
- Watch the frame rate in Ferns.

## Technical note

- **Cheap:** colours of ground, sky and haze, how often storms come, wind, thermal strength, numbers of animals (`HERDS` and the test menu already scale them).
- **Medium:** tree and fern density. Both are scattered once at the start, but every generation reloads anyway, so the climate can set it.
- **Medium, was large:** water. It sits at height zero, and the terrain is worked out once while loading. Raising or lowering the whole of `world()` before that does the same as moving the water. The flat places have fixed heights and must move with it.
- **Changing `layOut` changes every saved valley.** If the rules change, saves need a version for them.

## Sources

Read as excerpts, not full papers.

1. Nordt, Atchley and Dworkin 2003, Terrestrial evidence for two greenhouse events in the latest Cretaceous, GSA Today 13(12): https://www.geosociety.org/gsatoday/archive/13/12/pdf/i1052-5173-13-12-4.pdf
2. Lehman 2021, Habitat of the giant pterosaur Quetzalcoatlus: https://doi.org/10.1080/02724634.2019.1593184
3. Duriez et al. on ospreys crossing the Mediterranean, Biology Letters: https://crbpo.mnhn.fr/IMG/pdf/duriez_biol_lett_balbu_sea_uplift_telemetry_3d.pdf
