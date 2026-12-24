# Dinosaurs that swim

Troodontids should swim through deep water, not run across it.

**Status:** open. Asked for by Philipp on 24 December 2026.

## How it works today

- `step` in `src/40-creatures.js` never lets an animal sink deeper than 40% of its leg length. For a troodontid that is 30 cm, whatever the depth. Over deep water it therefore runs on the surface, at full speed.
- The same line applies to every dinosaur, so raptors and the large ones do it too.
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

## Rules for building it

- Raids on Egg Island must stay possible and fair. Slower swimmers arrive later, so check how many eggs are lost before and after.
- No attacks while swimming.
- First slice: troodontids and raptors. Second: wading depth for the large animals.
- Small enough for `main`.

## Sources

Read as an overview, not as full papers.

1. Smithsonian Magazine on swimming dinosaurs: https://www.smithsonianmag.com/science-nature/did-dinosaurs-swim-47506260/
