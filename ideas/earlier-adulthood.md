# Adult at eight metres

You are grown up from a wingspan of 8 m, and go on growing after that.

> **Changed on 26 December 2026**, asked for by Philipp: adult at about 8 m, slower growth, and 11 m as the exception. See "Smaller and slower" below. The rest of this page describes the first version.

**Status:** done 2026-12-25. Asked for by Philipp on 24 December 2026: being mature only when fully grown came too late.

## How it was before

- `adult()` in `src/50-game.js` meant 100% grown. Until then nobody bowed to you, and there was no pairing and no nest.
- Everyone has their own full size between 10 and 12.5 m. So the largest animals waited longest, although they pass 10 m well before the end.

## Science check

- **Supported in a relative:** Pterodaustro, a small pterosaur from Argentina, was mature at about 53% of its adult size and kept growing for years [1].
- **Guess:** Quetzalcoatlus itself. Ten metres is about 80 to 100% of full size here, which is on the careful side.

## In the game

- **Adult** from 10 m wingspan, or when fully grown. The second part keeps someone whose full size is exactly 10 m from missing it.
- **What it saves:** about a quarter of the food for an average animal, and over a third for one that will reach 12.5 m.
- **One message at 10 m:** you are grown up, others will answer you now, and you are still growing. The message at full size stays. The next goal appears only after you had time to read it; before, it covered the message at full size at once.
- **A small choice:** nest early, or grow to your full size first for a larger record on the title screen.

## As built

- `GROWN` in `src/50-game.js` is 9.95, because the screen shows that as 10.0 m.
- The find "Full size" still needs full size, not 10 m.
- Growing goes on with a nest, tested with a clutch laid at 10.1 m.

## Smaller and slower

- **Adult from 8 m** (`GROWN` 7.95), or when fully grown.
- **Full size** runs from 8.5 to 11.5 m, most of them near 10. In 100,000 draws 2.2% could reach 11 m, and only after growing to the very end.
- **Growth** (`GROWTH` in `src/50-game.js`) is .0012 for each unit of food instead of .00185. An average animal is adult after about 275 food instead of 227, and fully grown after about 460 instead of 297. An animal of 8.5 m needs about 385 until it is adult, because it slows down near its own full size.
- **Everything tied to size moved along:** the first strength in a fight from 4 m, full from 5, double from 8. Troodontids are curious up to 4 m and run from 6. A bank can be taken from 6 m. A young tyrannosaur respects 7.2 m. Sauropod hatchlings can be swallowed from 5 m. Crocodilians leave adults on the shore alone. Raptors, the cliff colony and the beginner's hints follow in the same way.
- **Saves:** nobody shrinks. Whoever is already larger than the new full size keeps the old one. Everyone else keeps their wingspan and has less left to grow. The record on the title stays.
- **Science:** estimates of the full wingspan sit around 10 to 12 m. So the average of 10 m is at the lower end, and 8 m for an adult is 70 to 94% of full size, on the careful side of what is known from Pterodaustro [1].

## Rules it was built by

- The goal "Reach full size" becomes "Grow up", at 10 m. Lives that are past it move on by themselves.
- The evolution screen says "You are fully grown" when `adult()` is true. Change that text too.
- After hatching a clutch you may still not be fully grown. Check that growing on works then, and that the record keeps the size reached.
- Small enough for `main`.

## Technical note

- `adult` is used in `src/50-game.js`, `53-family.js`, `53-sites.js` and `58-evolve.js`. The peers do not use it.

## Sources

1. Chinsamy, Codorniú and Chiappe 2008, Biology Letters: https://pmc.ncbi.nlm.nih.gov/articles/PMC2610039
