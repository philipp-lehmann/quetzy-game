# A valley that changes with each generation

You leave a nest, and your young grow up in a different valley. Landscape and climate move on with every life, so the evolution tree becomes an answer to something.

**Status:** part done. Since 24 December 2026 every generation gets a generated valley of its own. The drylands (generation 4) and the ash years (generation 5 and later) are in. Still open: the other climates, landmarks and lakes that move, the choice between valleys and the finale.

**Decided, 24 December 2026:**
- Valleys are generated, not drawn, so every line plays out differently.
- Many thousands of years pass between two lives.
- The climate gets harder with each generation, in the order below.
- A line is six lives long, one per climate. That leaves five choices on a tree of 15 steps, so every line turns out different. Not built yet: today a line goes on without end.
- Death stays as it is: you go back to your last rest.

## How it works today

- A valley is made from a number that is saved with the life (`layOut` in `src/10-core.js`). It decides the course of the river, the side streams, hills, mountains and forests. The game rejects a number if the start has no water, the nest island is no island, or similar (`flaw`).
- Number 0 is the valley laid out by hand. The very first life begins there. Older saves stay there too.
- Landmarks and lakes keep their places for now, except Heron Bend, the Dancing Bar and the West Shore.
- The page reloads to move to another valley, about four seconds.
- The climate comes from `CLIMATES` and `LADDER` in `src/09-climate.js`. Climates that are missing borrow another: generations 1 to 3 are green, 4 is dry, 5 and later are ash.
- In the drylands the water sinks by 1.1 m (the whole land is raised instead) and the river bed rises into bars, so about half the river holds water. Measured over 60 valleys, the longest dry stretch is about 650 m on average.

## Science check

- **Supported here:** a warm phase at about 70 to 69 million years ago, the time of this game. Ancient soils in Big Bend point to a mean of 21 to 23 °C and much more carbon dioxide than today [1]. A second one followed shortly before the end of the Cretaceous [1].
- **Supported here:** change between wetter and drier times, but over thousands of years, see [Drought and wildfire](drought-and-wildfire.md).
- **Supported here:** volcanic ash. The game's field notes mention an ash bed about 69 million years old.
- **Guess:** the order, the strength and the speed of the ages below.
- **Avoid:** real evolution or climate change from parent to child. Both take thousands of years. See the first decision.

- **Supported in general:** the Cretaceous ended with an asteroid impact at Chicxulub in Mexico, about 66 million years ago, not far from here. The game is set about 3 million years earlier.

## The climate ladder

One step per generation, each harder than the one before.

| Generation | Climate | What you see | What gets harder | What still helps you | Branch that helps |
| --- | --- | --- | --- | --- | --- |
| 1 | Subtropical wetlands | High water, wide shallows, palms, mist | Little: weak lift over water | Water and small prey everywhere | Any |
| 2 | Green valley | The valley as it is today | As today | Everything in balance | Any |
| 3 | Ferns | Dense ferns, few trees, less open ground | Raptors have cover, prey is hard to see, few places to launch | Much small prey | Legs, eyes |
| 4 | Drylands | Pale ground, dust, streams dry, lakes shrunk | Water is far apart and hunters wait at it, hot days, cold nights | Strong thermals, fish trapped in pools | Hunger, wings |
| 5 | Ash | Grey ground, dim red sun, dead trees | Weak lift, little food, cold, poor sight | Few hunters, warm ground at Smoking Hill | Chest, eyes |
| 6 | Apocalypse (idea) | A second sun in the sky, then fire, ash and dark | Everything, and it does not end | What your line has inherited | All |

- **You know what is coming:** the evolution screen shows the next climate before you choose.
- **Never a trap:** the matching branch makes a climate easier. No branch is required.
- **The start stays kind:** in the wetlands, crocodilians must not make the first days harder than today.

**Apocalypse, a first thought:** the last generation has no nest and no heir. It begins as a quiet day. Then the light comes, and the only question is how long you last. The number of days is the result of the whole line. This needs a jump of 3 million years, which one sentence can carry.

## Open questions

1. **What stays after the end?** Suggested: accomplishments and a family line with how far it came. No bonuses for the next line, so the start stays fair.

## Order of work

1. Done: a generated valley for each generation.
2. Landmarks and lakes move too.
3. The climate ladder. Done: Drylands, Ash. Next: Wetlands, Ferns.
4. A choice between two or three valleys after hatching, each with a hint.
5. Apocalypse.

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
