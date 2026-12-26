# A valley that connects

Animals react to each other, to food and to noise, not only to you. Then the valley itself sets the puzzles, and you solve them with what you already know.

**Status:** open. On 26 December 2026 Philipp said the game has reached a certain amount of content and suggested connecting its mechanics and adding puzzles. No separate puzzle level: the valley is the puzzle. The examples are Claude's suggestions. Comes before new animals.

## How it works today

- Nearly every animal looks only at you. Exceptions: the tyrannosaur that follows the duckbills and sets off their stampede, small fish and turtles that flee from crocodilians, and other Quetzalcoatlus that send troodontids away from their nest.
- You can carry food, drop it, and crack turtles on rock. Dropped food just lies there. Only you take it up again.
- Raptors and packs notice food in your bill, but not on the ground.
- Noise counts against you (running, cracking shells, calls), but nobody else's noise counts, and yours can't be used to draw someone somewhere.
- The tyrannosaur smells you downwind, with blood on your beak from further away.

## Science check

- **Supported:** animals that respond to carcasses, to alarm and to each other. It holds for almost all living birds and reptiles, so the general idea is safe.
- **Guess:** every single reaction here. No fossil shows a Quetzalcoatlus luring anyone. Herons that put bait on the water to catch fish are a living example of the skill. A source has to be looked up when the field note is written.

## Four rules everything shares

A few general rules instead of many special cases. Each animal gets a short line in one table.

| Rule | Who follows it |
| --- | --- |
| **Food draws.** Dropped food and open carcasses attract whoever eats it, from downwind further | Troodontids, raptors, crocodilians, lizard, tyrannosaur |
| **Hunters are feared.** Prey and herds keep away from a hunter that is near or charging | Small animals, herds, colony |
| **Alarm spreads.** Flight, squeals and a stampede wake and scatter others | Herds, colony, sleepers |
| **Big ones clear their space.** A charge hits whoever stands in the way, not only you | Torosaurus, sauropods, tyrannosaur, stampede |

## Puzzles that follow from them

- **Bait:** drop a catch upwind of the nest, and the troodontids turn aside before they reach the eggs.
- **Free kill:** let the tyrannosaur chase you into the Torosaurus, then return to its carcass.
- **Wake-up call:** crack a turtle or call beside a sleeping herd, and the pack that follows you has other worries.
- **Crossing:** throw a fish to the crocodilian and drink on the other side.
- **Colony:** scare the birds up, and the raptor below is distracted. The eggs are free for a moment.
- **A nest you can't reach directly:** wind and ledges as steps, rest on each one. Fits the male's own choice of nest site.
- **Dry years:** everyone meets at the last water, so all rules apply in one place.

## Rules for building it

- **Never the only way.** Flying off, waiting or fighting still works. The trick is quicker or brings more.
- **You must be able to read it.** An animal that has noticed something lifts its head and looks there before it goes.
- **Same cause, same effect.** A trick that worked once works again, or the reason it failed can be seen.
- No arrows and no quest list. The first time a trick works, there is a field note and an accomplishment, such as "Not my problem any more".
- The valley must not run empty while you are elsewhere. Animals out of your sight do not hunt each other.
- First slice: food draws, for troodontids and the crocodilian, with the bait at the nest. Second: big ones hit others, with the free kill. Third: alarm. Fourth: fear of hunters.
- A scene in the test menu for every puzzle.

## Technical note

- One list of events (`food`, `noise`, `alarm`, `hunter`) with place, strength and age. Animals ask it a few times a second, not every frame.
- Range as a table next to `HERDS` and `KIND`, so that a new animal needs one line.
- Dropped food already has a place and lies still (`c.lies` in `src/54-carry.js`), and the wind is known (`wind`).
- `src/57-solid.js` already keeps animals apart. A charge that hits another one can start there.
