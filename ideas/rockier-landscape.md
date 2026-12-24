# Rockier, more varied landscape

More kinds of ground, with rocky areas and sharper changes in height.

**Status:** open. On 24 December 2026 Philipp added: steep ground must not be green. That is the first slice.

## First slice: steep ground is bare

- **Today:** the ground turns to rock only between about 37 and 52 degrees. Trees thin out between about 29 and 40 degrees, ferns between 31 and 42. So quite steep slopes are still green.
- **Better:** green up to about 25 degrees, then dry grass and soil with stones, bare rock from about 35 degrees. Loose ground does not hold much steeper than that anyway.
- **Not a clean line:** the edge follows gullies and ledges. Plants hang on in hollows and on flat steps, and scree collects at the foot.
- **Same rule for everything:** ground colour, trees, ferns and the map use the same limits, in every climate.
- **Where:** `rk` in `GROUND` (`src/20-render.js`) and `grows` in `src/10-core.js`. The ground colour comes from the height map, so it costs no frame rate.
- **Check:** the river terraces and the volcano must not turn to bare rock by accident, and small animals still need cover.

## Science check

- **Supported:** mountains nearby. In this period West Texas lay between young mountains to the north and the Mexican Cordillera [1], and local uplift was already causing erosion [2].
- **Supported:** the valley itself was low. It was a broad plain of rivers, floodplain and shallow lakes [3]. Rock belongs on its edges.
- **Liberty already taken:** the mauve badlands. Those colours are the mud and soil of this valley as it looks today, turned to rock and cut open. At the time they were flat, wet ground.
- **Guess:** cliffs, arches and boulder fields as drawn.

## In the game

- **Foothills:** sandstone ledges, boulder fields and scree between forest and mountains. Lizards sun themselves there, and small mammals hide between rocks.
- **Dry fan:** gravel spreading out where a stream leaves the mountains, with few plants and strong thermals.
- **Low terraces:** old river banks one to five metres high. They break the flat plain and give small animals a launch edge.
- **Gullies:** about 10 m wide, from [Small crevasses](crevasses.md), in the badlands and foothills.
- **Why it matters:** rock heats up quickly and makes lift, ledges make safe roosts, and rough ground makes landing harder.

## Technical note

Terrain comes from one function, `world()` in `src/10-core.js`. Add zones there and give rock its own mask, because the ground shader only knows forest, plants, volcano and badlands.

## Sources

1. GSA 2017 abstract on the Tornillo Basin: https://gsa.confex.com/gsa/2017AM/webprogram/Paper308225.html
2. Lehman et al. 2021, Geosphere: https://www.geo.vu.nl/~smit/georeis_USA_2025/files/Lehman2021.pdf
3. Lehman 2021, J. Vertebrate Paleontology: https://www.tandfonline.com/doi/full/10.1080/02724634.2019.1593184
