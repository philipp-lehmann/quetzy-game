# Dinosaurs that swim

Troodontids should swim through deep water, not run across it.

**Status:** done 2026-12-25. Asked for by Philipp on 24 December 2026.

## How it was before

- `step` in `src/40-creatures.js` never let an animal sink deeper than 40% of its leg length. For a troodontid that was 30 cm, whatever the depth. Over deep water it therefore ran on the surface, at full speed.
- The same line applied to every dinosaur.
- Troodontids cross water often: they come for the eggs on Egg Island.

## Science check

- **Supported in other theropods:** swim tracks from Utah and from La Rioja in Spain. The Spanish animal swam against a current with strokes like exaggerated walking [1].
- **Guess:** troodontids. Nothing shows them swimming, but most land animals can.

## In the game

- **Wading:** as deep as the hips it walks on the bottom and slows down.
- **Swimming:** deeper than that the body lies low and level, head and neck up, tail trailing, legs kicking below. A small wake and splashes.
- **Slower:** about a third of its running speed. You see raiders coming across the lake, and water becomes a real way to escape.
- **Out of the water:** it runs again once its feet touch the ground.
- **Large ones:** tyrannosaurs already turn away from deep water. Alamosaurus and Torosaurus wade and need the right depth, no swimming.

## As built

- **Who swims:** troodontids and raptors, marked with `swim` in `SPEC`. `PADDLE` in `src/40-creatures.js` is the speed in deep water, 0.34 of running.
- **Raiders come from farther out** on Egg Island, 84 m instead of 58 m, so you see them swim. They set out where you are not looking.
- **Eggs lost, before and after:** 0.8 and 0.7 per nest with the mate on guard, over 14 nests each. Without any guard the first egg goes after 50 s instead of 31 s.
- **Thieves** swim off with the egg slowly, so you have about 15 s to catch one on the water.
- **Raptors** still hunt from the bank only. They swim to get away.
- **No bites** while they swim, or while you do.
- **Large ones** wade to the hip. Alamosaurus crosses one river, up to 2.4 m deep, and now walks on its bed.

## Rules it was built by

- Raids on Egg Island must stay possible and fair. Slower swimmers arrive later, so check how many eggs are lost before and after.
- No attacks while swimming.
- First slice: troodontids and raptors. Second: wading depth for the large animals.
- Small enough for `main`.

## Sources

Read as an overview, not as full papers.

1. Smithsonian Magazine on swimming dinosaurs: https://www.smithsonianmag.com/science-nature/did-dinosaurs-swim-47506260/
