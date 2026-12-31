# Animals that don't cut through each other

Bodies should be solid: animals step around each other, and you can't walk through them.

**Status:** part done, first slice on 25 December 2026, in `src/57-solid.js`. Open is the second slice: trees and rocks for all large animals. So far only you, raptors and pachycephalosaurs are stopped by a trunk.

## What was built

- Large animals are pushed apart softly, the lighter one further. Bodies are rows of circles from the root of the tail to the shoulders. Heads, necks and tails stay loose.
- You slide along a body. If you lean on a small one, it steps aside a little.
- **Measured** the same way as before, 180 checks in a new life with 45 animals: 25 overlaps without it, none with it. Nobody was pushed into deep water.
- Charges, rams and bites still reach you, as a flapling and full-grown.
- **Left:** trunks and rocks for all large animals, and room between the legs of an Alamosaurus.

## How it worked before

- `walk` in `src/40-creatures.js` moves each large animal straight towards its goal. It knows nothing about the others.
- **Measured** in a new life, three minutes of an ordinary morning, 360 checks. Bodies overlapped in 91 checks for Torosaurus with Torosaurus, 28 for crocodilians, 16 for pachycephalosaurs and 7 for Alamosaurus. The herds are the problem, not chance meetings.
- **You too:** walking at a Torosaurus or a pachycephalosaur, you end up standing in the middle of it.
- Trees already push you, pachycephalosaurs and raptors away. The other large animals walk through trunks.

## Science check

Nothing to check.

## In the game

- Animals of a herd keep their distance while grazing and walking, and file past each other instead of merging.
- You slide along a body instead of entering it. Between the legs of an Alamosaurus there may be room for a young animal.
- A tyrannosaur walks around a sauropod. Small animals give way to large ones, never the other way round.

## Rules for building it

- Nobody gets stuck: animals are pushed aside softly over several frames, never thrown, and never into deep water, rock or the nest.
- **Contact that is meant stays:** bites, rams, stamps, tail sweeps, the dance, mating, the duel, hatchlings beside a parent, eating at a carcass. Test each of them afterwards.
- You must never be trapped between two bodies. If there is no way out, the animal steps aside.
- First slice: herds keep apart, and you against large animals. Second slice: trees and rocks for all large animals, animals of different kinds. Heads, necks and tails can stay loose.

## Technical note

- One shared step after all animals have moved, not a check inside each kind. A body is two or three circles along the spine, sized from the rows in `SPEC`. One circle is wrong for an Alamosaurus of 26 m.
- Around 45 large animals are alive at once. Compare only those near each other, and only near the player at full rate.
- Herds need better goals as well: if two animals graze towards the same spot, pushing alone makes them jitter. Give each its own place in the herd.
- Feet are planted by inverse kinematics since 25 December 2026. Sideways pushes must stay slow enough that feet don't slide.
- Check by counting overlaps the way it was done here. Aim: close to none within a herd.
- Build it before [A large herd of duckbills](duckbill-herd.md).
