# Snow in the mountains

White peaks above a warm valley. A place to fly to, and a sign of which age you live in.

**Status:** part done. Snow by climate, tracks, soft landings, the cold and the find are in since 2 January 2027, see [Built so far](#built-so-far). Meltwater and food in the snow are open. Asked for by Philipp on 30 December 2026: "In the mountains a snowy area. Maybe not in all ages". Which levels have snow, and everything it does, is Claude's suggestion.

## What the game has today

Checked on 30 December 2026.

- **Heights:** the highest peaks reach 720 to 825 m in four valleys measured, Smoking Hill about 650 m. About 2 % of the land lies above 450 m.
- **Does it look right?** Yes, in a quick trial outside the repository, with snow from about 500 m and only on slopes that are not too steep. The peaks look like high mountains, also from the river.
- **Cold:** it already gets colder the higher you are, from about 150 m on.
- **Rock colour:** the ground is already painted by height and steepness, so snow is one more colour there.

## Science check

- **Known here:** it was warm. Soils from this very area point to 21 to 23 °C as the yearly average around 70 to 69 million years ago [1].
- **So snow is invented.** With the usual 6.5 °C less per kilometre, a peak of 800 m would still average about 17 °C. Lasting snow would need mountains several kilometres high, and none are known right here. Our own estimate.
- **Supported elsewhere:** cold mountains in the same warm world. Scratched stones suggest short-lived glaciers in high mountains in southern China, at about 30° north, in the Late Cretaceous [2].
- **Supported elsewhere:** a model that fits fossil shells puts mountains as high as the Andes in western North America at that time [3]. Snow far up there is plausible, but this valley is not there.
- **Avoid:** snow or frost on the valley floor, as said in [Stamina, tiredness and warmth](body-needs.md).
- The field book should say it plainly: the snow is the game speaking.

## Which ages have it

| Level | Climate | Snow |
| --- | --- | --- |
| 1 | Wetlands | A good cap on all high peaks. The largest amount, because it rains most |
| 2 | Green valley | The highest peaks and shaded gullies |
| 3 | First drought | Only patches in the shade |
| 4 | Drylands | None. The bare peaks show that something is missing |
| 5 | Ash years | None on Smoking Hill. Elsewhere grey streaks, ash on old snow |
| After the strike | Wasteland | Dirty snow may lie lower than ever before, because it is cold and dark. To be decided |

You can read the climate from the mountains before you reach the first water. In endless play the climate of the valley decides.

## In the game

- **A goal for the eye:** "First snow" as a find in the field book, and a landing up there as a landmark for the hill explorer.
- **Cold up there:** as today, a little more when you stand on snow. You notice it and leave in time, and it never kills you quickly. Flying past costs nothing extra.
- **Tracks:** your own prints stay for a while. Others show who has been there: a small pterosaur, a lizard, once another Quetzalcoatlus. Following a track leads to something, such as a ledge with eggs or a frozen carcass.
- **Food that keeps:** now and then a carcass in the snow that no hunter has found. A small reward for the climb, and for scavengers.
- **Meltwater:** snow feeds the mountain streams. Much snow means strong waterfalls in spring colours, none means thin ones. The first step is only the look, the water in the valley stays as it is.
- **Fun first:** nothing up there is needed for a goal, a nest or a step.

## Built so far

2 January 2027. All numbers stand in `src/19-snow.js` and `src/58-snow.js`.

- **Where it lies:** worked out from height, steepness, hollows and the side away from the sun, with a ragged edge. Steep walls stay bare. Share of the land under snow in one valley per climate: wetlands 2.1 %, green valley 0.7 %, first drought 0.4 %, drylands none, ash years 0.8 %, grey.
- **Never** on Smoking Hill, in the badlands, or on the low uplands far south of the river.
- **Changing years in endless play:** a dry year moves the snow line 130 m up, a wet one 75 m down, and ash makes it grey.
- **Plants and boulders** up there carry snow, and only some ferns stick out.
- **Tracks:** yours, those of others of your kind and of dinosaurs, 640 at most and 260 on the lowest graphics. The oldest make room for new ones. They are not saved.
- **Somebody was here:** the first time you walk in snow after loading, the trail of another Quetzalcoatlus lies close by where there is room for it. It ends where it took off.
- **Soft landing:** a landing may be 2.4 m/s harder before it hurts, with a puff of snow.
- **Cold:** a little colder while you stand in it. By itself it never makes you so cold that it does harm.
- **Find** "Snow" and a field note that says the snow is invented. The map shows it too.
- **Four scenes** in the test menu, under "Snow in the mountains".
- **Left out for now:** meltwater and stronger falls, a carcass in the snow, prints of small pterosaurs and lizards, snow lower down after the strike, falling snow.

## Cost

- **The colour** costs next to nothing. In the trial the frame time on the Mac mini stayed at about 3 ms, and the difference was smaller than the variation between two runs. Not measured on a phone. As built: up to 0.06 ms more per picture, at the lowest and the highest quality, which is about the variation between runs.
- **Tracks** are the expensive part. A fixed number of prints that are reused, fewer on low graphics.
- No falling snow at first. If so later, only near the peaks and with the drops that rain already uses.

## Rules for building it

- White must not hide the display: its text needs its shadow against bright peaks.
- First slice: the colour by climate and height, and the find. Then tracks, then meltwater and carcass.

## Sources

1. Nordt, Atchley and Dworkin 2003, GSA Today, with soils from Dawson Creek in Big Bend: https://rock.geosociety.org/gsatoday/archive/13/12/pdf/i1052-5173-13-12-4.pdf
2. Yu and others 2025, GSA Bulletin, abstract: https://eprints.whiterose.ac.uk/id/eprint/231831/
3. Sewall and Fricke 2013, Andean-scale highlands in the Late Cretaceous Cordillera, Earth and Planetary Science Letters, abstract: https://doi.org/10.1016/j.epsl.2012.12.002
