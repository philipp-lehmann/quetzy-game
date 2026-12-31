# Small streams

Side streams that feed the river.

**Status:** part done. Three low side streams are in the game since 24 December 2026 (`BROOKS` in `src/10-core.js`). Since 26 December 2026 streams also come down from the hills, below the waterfalls, see [Rockier landscape](rockier-landscape.md). In the first drought and the drylands the side streams are dry for the whole generation. Still open: swelling after storms, and shrinking to pools within one life.

**Decided while building, 2026-12-24:**
- One stream starts beside Heron Bend, one comes from the side of the Dark Timber, and one drains The Long Shallows into the river.
- The water is about 20 cm deep, so even a hatchling wades. Crocodilians cannot enter and do not hunt you while you stand in it. Raptors can still follow you.
- Small fish, mussels, snails and crabs live there, but no gar. Insects were left out, because the game has none as prey.
- The water is drawn muddier than its depth. Clear water looked like a dirt track from the air.

## Science check

- **Supported:** this was a landscape of stream channels, flowing south-east [1].
- **Supported:** it suits you in particular. Fossils of the giant species come from stream deposits, and it may have preferred life along rivers [1].
- **Guess:** clear, stony mountain brooks. Near the valley floor streams would have been slow and muddy.

## In the game

- **Safe water:** too shallow for crocodilians. Young animals get a safer place to drink, further from open ground.
- **Food:** crabs, small fish and insects in ankle-deep water. Probing works everywhere along them.
- **Navigation:** follow any stream down and you reach the river.
- **Seasons:** after a storm they swell and carry you off, in dry spells they shrink to pools that gather animals.

## Technical note

All water sits at height zero, so the three streams run through low ground. The streams below the waterfalls have a sloped water surface of their own (`src/31-falls.js`). Swelling or drying out needs a water level that can move, as in [Drought and wildfire](drought-and-wildfire.md). The course of a stream is written twice, in `brookNear()` and in the ground shader (`BROOK` in `src/20-render.js`). Change both together.

## Sources

1. Lehman 2021, J. Vertebrate Paleontology: https://www.tandfonline.com/doi/full/10.1080/02724634.2019.1593184
