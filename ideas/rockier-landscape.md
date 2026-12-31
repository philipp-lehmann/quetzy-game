# Rockier, more varied landscape

More kinds of ground, with rocky areas and sharper changes in height.

**Status:** done on 26 December 2026. Dry fans and low terraces are left open. Philipp asked for three things: steep ground must not be green, waterfalls, and patterns of erosion.

## What is built

- **Bare slopes:** the first slice below, with one table of limits (`STEEP` in `src/10-core.js`) for ground, plants, map and loose stones.
- **Erosion:** rain runs down the finished height map and cuts where much water comes together on steep ground. Cliffs get flutes and buttresses, the volcano gets rills, the mountains get valleys (`EROSION` and `erode` in `src/09-erosion.js`). It takes one to three seconds of loading, depending on the computer.
- **Waterfalls:** up to six, two or three in dry and ash valleys. The same rain finds the places, so each stands where a stream would really reach a cliff, and runs on to the nearest river or lake (`FALLS` and `carveFalls`). They look different in every generated valley. The drawing, mist and sound are in `src/31-falls.js`.
- **Fresh water:** you can drink from the pools and streams, and no crocodilian lives there. In dry valleys the stream seeps away after a while.
- **Stony rivers:** pebbles on banks and beds, larger stones in the current with foam behind them, and waves that drift with it (`src/19-flow.js`, `src/32-stones.js`), asked for by Philipp. The river itself is supported; how stony it was is a guess, not checked against a source.
- **Boulders** lie on bare slopes and more of them at the foot of cliffs.

## Left open

- **Dry fan and low terraces,** as described below.
- **Heat over rock** as extra lift, and lizards on the ledges.
- **Something to find behind a fall,** such as a ledge to sleep on.
- **Science of the falls:** water cutting back into hard rock is well understood, but no waterfall is known from this valley. Their places are a guess.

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
