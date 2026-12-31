# Stamina, tiredness and warmth

Split today's single stamina value into three needs, each with its own cure. Requested by Philipp to be built next.

| Need | Goes down when | Cure |
| --- | --- | --- |
| Stamina | flapping, running, launching, scaring | Rest: stand still or glide |
| Tiredness | staying awake, hard flying | Sleep |
| Temperature | night, rain, wind up high, wading and swimming | Warmth: sun, shelter, moving |

**Status:** done on 23 December 2026. All three are in, in `src/54-needs.js`.

Decided while building:
- Hard flying costs extra rest only once you are already sleepy, so the first two days are always free of any penalty.
- Basking needs no button: stand still in the sun while cool and the wings open.
- Cold takes health only after 20 seconds of being very cold, and never below 40.

Open:
- Tuning by feel. The numbers were tested in simulation, not by a person playing.
- The mate does not feel the cold. The eggs do since 27 December 2026: how much cover they want depends on the weather, see [A fuller nesting cycle](nesting-cycle.md).

## How it worked before

- One value, `P.stam`. It refills in about 8 seconds of standing still, so nothing builds up over a day.
- Sleeping heals, saves and skips time, but you never have to do it.
- Temperature is only a line of text ("Nights are cold"). Heat makes you thirsty sooner, and nothing else.

## Science check

- **Supported in living birds:** long flights cost sleep. Frigatebirds slept 0.7 hours a day in the air and 12.8 hours a day back on land [1]. They slept in the air only while soaring or gliding [1].
- **Guess:** that a Quetzalcoatlus slept in a similar way. No fossil shows it.
- **Debated:** how warm-blooded pterosaurs were. A 2022 study found high metabolic rates [2]. A reanalysis says the method is too uncertain to show that [3]. A 2026 study of another pterosaur puts its body heat above most living reptiles and below small warm-blooded animals [4].
- **Supported:** the valley was warm, about 18 °C on average over the year, 21 to 22 °C in warm spells [5] (corrected on 23 December 2026, it said 21 to 23 °C on average). Cold should be a problem of night, rain and altitude, never of a normal day.
- **Guess:** that small young animals cool faster than adults. It follows from size in general, but nobody has measured it here.
- **Avoid:** snow, frost or freezing to death on the valley floor.

## In the game

**Stamina, rest**
- Stays quick, as it is now. It is the bar in the middle of the screen.

**Tiredness, sleep**
- New value, full after a night's sleep. It drains slowly: no effect at all for the first two game days awake (about 27 minutes of play), empty after about three (about 41 minutes). Skipping one night is always fine.
- Hard flying speeds this up only a little, at most by a quarter.
- Low (only after those two days): the stamina limit shrinks a little and refills more slowly, eyelids droop at the edge of the picture, the animal yawns.
- Empty: no sprint and weak flapping. It never kills by itself and never knocks you out in mid-air.
- Only sleep restores it. A daytime nap restores part of it. In the open you sleep worse than at a roost.
- You can lie down to sleep at any time of day once you are tired, not only at night.

**Temperature, warmth**
- New value with a comfortable middle. Show it only when it matters.
- Cools: night, rain, high altitude, being wet. Warms: sunlight, basking with open wings, flapping, the warm ground at Smoking Hill, the nest or a roost out of the wind.
- Cold: stamina refills slowly, shivering, stiff launch. Very cold for a long time costs a little health.
- Too hot at midday: more thirst, as today. Shade and wading help.
- Hatchlings cool faster, adults hardly notice a normal night.

**On screen**
- Say what helps, not only what is wrong: "Sleepy. Find a roost." "Cold. Stand in the sun." "Out of breath. Stand still."
- Add tiredness and warmth next to health, food and water, hidden or faint while they are fine, so the corner stays calm.

## Rules for building it

- **Fun first (Philipp's request): you can stay active for a long time.** Needs give a session rhythm, they never interrupt it. If a number feels strict, make it milder.
- Stamina must last at least as long as it does today, and refill at least as fast when you are rested and warm.
- Cold builds up slowly and only slows you down at first. A normal clear night must be playable from start to end without stopping to warm up.
- A new player must be fine through the whole first day without knowing any of this. The first night teaches sleep, the first cold rain teaches warmth.
- No more than one new warning at a time.
- Old saved lives load with full rest and normal temperature.
- Sleeping restores tiredness only for the hours slept. Today `stepSleep` sets stamina to 100 at once; that can stay.
- The deeper chest trait affects stamina only.
- Update the "How to play" text and add a field note that marks the guesses.
- Test: 25 minutes of active play without sleep and with no penalty from tiredness, three days awake, a night at a roost, a night in the open, rain at night as a hatchling, a long high flight, a nap, an old save.

## Code

`survive`, `sleep` and `stepSleep`, `save` and the HUD in `src/60-main.js`; `freshLife`, flapping, running, launching and the sleep prompt in `src/50-game.js`; bars and help text in `src/index.html`.

## Sources

Read as abstracts, excerpts and press releases, not full papers.

1. Rattenborg 2017, review of sleep in flight: https://pmc.ncbi.nlm.nih.gov/articles/PMC5206601
2. Yale on Wiemann et al. 2022: https://news.yale.edu/2022/05/25/taking-dinosaurs-temperature-new-biomarker
3. UC Davis on the reanalysis in Nature: https://lettersandscience.ucdavis.edu/news/reanalysis-shows-dinosaurs-not-so-warm-blooded
4. De Araújo et al. 2026, Paleobiology: https://doi.org/10.1017/pab.2026.10111
5. GSA Today, December 2003, west Texas climate: https://www.geosociety.org/gsatoday/archive/13/12/pdf/i1052-5173-13-12-4.pdf
