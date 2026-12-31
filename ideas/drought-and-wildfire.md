# Drought and wildfire

The valley itself becomes the danger. Water shrinks, animals crowd together, and one dry storm can set the ferns alight.

**Status:** part done. Drought is in, in two forms: as the climate of generations 3 and 4 since 24 and 25 December 2026, and as a dry year of three days in [Endless play](endless-play.md) since 31 December 2026 (`src/58-years.js`). Open: water that really shrinks within one life, and all of the wildfire.

## Science check

- **Supported here:** a warm, dry climate. Limy layers in the ancient soils point to a mean of 16 to 22 °C and less than a metre of rain a year [1].
- **Supported here:** change between wetter and drier times, but over thousands of years [2]. Climates like this one usually have a marked dry season [1].
- **Guess:** a single drought within one life. Normal for such a climate, but no fossil shows one.
- **Supported in general:** wildfire was common throughout the Cretaceous, probably helped by more oxygen in the air [3]. I found no charcoal reported from this valley, so fire here is a guess.
- **Guess:** hunting at the edge of a fire. Storks and birds of prey do it today. Look for a source before it goes into a field note.
- **Avoid:** burning grassland. Use ferns, dry leaves and trees instead.

## In the game

**Drought**
- Comes at most once in a life, after the first few days, and lasts two to three days.
- Side channels and small lakes fall dry, mud shows, colours turn pale. The Long Shallows and the river keep water.
- Everyone comes to the last water: more prey, but crocodilians and tyrannosaurs too. Drinking becomes a decision.
- Trapped fish in shrinking pools are easy food.
- It ends with a storm, which should feel like a reward.

**Wildfire**
- Only in a drought and only from dry lightning, in ferns or forest. Smoke shows it from far away.
- The front moves slowly with the wind. On foot you can get out of its way, and water and open sand stop it.
- Heat gives the strongest rising air in the game. Smoke in it costs health, so ride the edge.
- Small animals run ahead of the fire. That is the best hunting in the valley, for you and for others.
- Burnt ground stays dark, then ferns come back within a few days.

## Rules for building it

- Never at Heron Bend in the first days, and never on Egg Island while you have a nest there.
- Nobody dies without warning: smoke, sound and one line of text come first.
- First slice: drought. Second: fire. Each is worth having alone.
- Watch the frame rate. The fire is a line of particles and a glow, not real flames on every fern.
- Add both events to `FINDS`.

## Built differently

- **A dry year** comes in endless play only, after the first hatched clutch, and again and again instead of once in a life. Plants turn yellow, thirst and warm air grow. The river and the lakes keep their water, so nobody gathers at the last pool.
- **In the story** a drought lasts a whole generation. There the water is lower from the start, and hunters stay around the lakes that are left.

## Technical note

- Water sits at height zero everywhere and the terrain is baked once. A real drop in water level is a large change. Cheaper: raise the bed of selected side channels and lakes in the shader and in `heightAt` together, or limit it to one or two lakes.
- `weather` and `thermals` are in `src/30-life.js`, warmth in `src/54-needs.js`.
- Read together with [Small streams](small-streams.md), which has the same water problem.

## Sources

Read as abstracts and excerpts, not full papers.

1. Lehman 2021, Habitat of the giant pterosaur Quetzalcoatlus: https://doi.org/10.1080/02724634.2019.1593184
2. Conifer woods from Big Bend: https://www.researchgate.net/publication/222327912_Upper_Cretaceous-Paleocene_conifer_woods_from_Big_Bend_National_Park_Texas
3. Fire record of the Cretaceous, GSA Bulletin 2020: https://core.ac.uk/download/305077812.pdf
