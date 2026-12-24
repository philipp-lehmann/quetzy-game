# More plants: ferns and bushes

A second kind of fern and some low bushes, so the ground looks less uniform.

**Status:** done 2026-12-24. Asked for by Philipp on 24 December 2026.

**How it was built, 2026-12-24:**
- All three are new entries in `carpets` in `src/30-life.js`. They grow in loose groups and keep off the nest sites.
- **Frame rate:** a carpet with nothing to show nearby is no longer drawn, such as reeds far from a shore. At the test spot at the edge of the woods that saves about as many triangles as the new plants add. Drawing time stayed within two per cent at all three graphics levels, measured without a graphics card. Near water at the edge of the woods both are drawn, which is up to about 13 per cent more triangles.
- **Small prey:** of 293 small animals counted on land, 4 stood under a tall fern or a bush.
- They do not hide you from hunters. That is still a separate decision.

## How it was before

- The undergrowth had two plants: one fern and the reeds. Between them and the trees there was only the tree fern.

## Science check

- **Supported elsewhere:** ferns as the main ground cover. In a flora from Wyoming, buried by volcanic ash at about this time, ferns and their relatives made up 49 per cent of the cover. Broad-leaved flowering plants had 61 per cent of the species, but only 12 per cent of the cover [1].
- **Supported here:** broad-leaved trees. Five kinds of their wood are known from the Javelina Formation [2].
- **Guess:** low bushes in this valley. I found no direct evidence for shrubs here, only for trees.
- **So:** plenty of fern, fewer bushes. Still no grass.

## In the game

- **Tall fern:** upright and darker than the present one, in the shade of the woods.
- **Leafy bush:** one to two metres, in loose groups at the edge of the woods and in the meadows.
- **Dry scrub:** low and sparse, towards the badlands.
- You walk through all of them. Whether they also hide you from hunters is a separate decision.

## Rules for building it

- It must not cost frame rate. Measure before and after, at every graphics level.
- Small prey, snails and droppings must stay easy to see.
- Keep the Dancing Bar, the nest sites and the wet sand open.
- Add the new plants to `FINDS`.

## Technical note

- Undergrowth is made by `carpet` in `src/30-life.js`: a patch of clumps that moves with the camera. A new plant is one more entry in `carpets`, and the graphics levels then thin it out by themselves.
- Leaf shapes for all three are already in `leafTex`: leaf spray, conifer branch and fern frond.
- `src/56-finds.js` uses `carpets` by number, so add new ones at the end.

## Sources

Read as abstracts and search excerpts, not full papers.

1. Big Cedar Ridge flora, Nature 1993: https://www.nature.com/articles/363342a0.pdf
2. Wheeler & Lehman 2000, IAWA Journal: https://geo.vu.nl/~smit/georeis_USA_2025/files/wheeler-lehman2000.pdf
