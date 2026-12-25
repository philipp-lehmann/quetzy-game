# A nicer nesting spot

The place where you raise your young should look like a home, not like a pale disc on open ground.

**Status:** done on 25 December 2026, except for the small extras listed below. Asked for by Philipp on 24 December 2026: it felt barren.

## What was built

- **The nest:** a bowl with a raised rim in the colour of the ground, fern leaves inside and six spotted eggs, half covered. It follows the slope and nothing grows through it. Four loads of twigs and fresh leaves arrive on the rim during the watch.
- **Egg Island:** two leaning palms, bleached logs, stones, low bushes at the edge and small white flowers. **West Shore:** driftwood, smooth stones and flowers in the sand. **High Shelf:** a row of broken rock as a windbreak and tufts of dry scrub.
- **The heir** starts beside the old nest, with broken shells in it. Dust shines in the light by day.
- **Checked:** all three places at dawn, by day and at dusk, a dry and an ashy valley, and raids. Guarded nests lose as many eggs as before. About 5 percent more triangles near a nest.
- **Numbers to tune:** `NESTLOOK` in `src/53-nest.js`.

**Left for later:** your mate carrying the twigs in sight, others of your kind visiting, footprints and snails. After loading a saved life, the old nest always lies on Egg Island, because the save does not hold where you were born.

## How it looked before

- The nest is a flat, light disc with six eggs on it. It has no rim, no bedding and no shadow of its own. Ferns and reeds grow straight through it, and on a slope it lies flat instead of following the ground.
- The nest is all there is. No log, stone, bush or shade within sight, only the same ferns or reeds as everywhere.
- The three places play differently but look much alike up close.
- Part of this is on purpose: `NO_BUSH` in `src/30-life.js` keeps bushes and tall ferns 28 to 48 m away, so that you see raiders coming.

## Science check

- **Supported in another pterosaur:** Hamipterus from China nested in groups on the shore of a lake and buried its eggs in moist sand [1].
- **Supported there too:** soft, pliable shells [2]. Eggs like that dry out easily, which speaks for damp ground or a cover.
- **Guess:** everything about nests of Quetzalcoatlus. A rim, bedding of leaves and both parents working on it are borrowed from living birds.

## In the game

**The nest itself**
- A shallow bowl scraped into the ground, with a raised rim of sand or earth, lined with fern leaves and thin twigs. The eggs lie half covered and are cream with faint spots.
- It follows the slope, and no plant grows through it.
- **It grows with the watch:** your mate lays a leaf or twig on the rim now and then. By the end it looks lived in, with footprints around it.
- Once the eggs hatch, broken shells stay in the bowl for a while.

**The place around it**, each with its own character:

| Place | Around the nest |
| --- | --- |
| Egg Island | A leaning palm for shade, a bleached log at the water, low leafy bushes at the edge, snails in the wet sand |
| West Shore | Warm, clean sand with ripples, driftwood, smooth stones, a reed belt that opens towards the lake |
| High Shelf | Broken rock as a windbreak, tufts of dry scrub, a wide view over the valley |

- In the drylands and the ash years the same things look dry or dusty.
- **Light:** the morning sun should fall into the bowl. Dust or insects dance in it.
- **Others of your kind** land nearby for a while on Egg Island. One or two, only to look at.

## Rules for building it

- **You must still see raiders coming.** Keep the ring from about 8 to 35 m low, no higher than a troodontid's hip. Tall things stand alone and thin, or at the outer edge.
- Looks only: no change to hatching time, raids or food. The place still decides those.
- Nothing solid between nest and water that you, your mate or raiders get stuck on.
- The three places move in generated valleys. Put everything relative to the nest site and the ground there, never at fixed coordinates.
- Existing nests in saved lives get the new look without losing eggs.
- Compare pictures of all three places before and after, by day and at dusk, and check the frame rate.
- First slice: the nest itself, at all three places. Second: the surroundings. Third: twigs from your mate and visitors.
- Looks only, so it can go on `main`.

## Technical note

- The nest is `nestG`: its first child is the disc, the others are the eggs, and `stepNest` in `src/53-family.js` hides eggs by their position in that list. Add new parts in a separate group, or eggs disappear in the wrong order. The accomplishments page clones `nestG` for two pictures.
- `layEggs` in `src/50-game.js` places it. The sites are `NESTS` in `src/53-sites.js`.
- `carpets` in `src/30-life.js` decide plants in the shader. A small circle around the nest can clear ferns and reeds the way `uShore` does.

## Sources

1. Smithsonian Magazine on Hamipterus: https://www.smithsonianmag.com/science-nature/found-fossilized-flying-reptiles-plus-eggs-180951661/
2. Phys.org on the same find: https://phys.org/news/2014-06-3d-pterosaur-eggs-parents.pdf
