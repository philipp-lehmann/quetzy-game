# Venomous lizard

A slow, tough relative of the Gila monster that comes for your eggs at dusk. It takes the place of the venomous snake Philipp asked about.

**Status:** done on 25 December 2026, in `src/58-lizard.js`. A hunt of its own for other small animals is not built.

## Science check

- **Supported nearby:** relatives of the Gila monster, called monstersaurs, turn up in most Late Cretaceous basins of western North America, mostly as fragments. The best one, Bolg amondol from Utah, was as big as a savannah monitor and about 76 million years old [1][2].
- **Not known here:** I found none from the Javelina Formation. Call it "a monstersaur", without a species name.
- **Supported in relatives:** venom. Estesia from Mongolia had venom grooves in its teeth. Gobiderma, from the same rocks, had none [3].
- **Guess:** venom in the American ones, and what it would do to a pterosaur.
- **Guess:** eating pterosaur eggs. Living Gila monsters find and eat buried eggs [4].
- **Avoid:** venomous snakes. The group that holds vipers and cobras spread after the dinosaurs were gone [5]. A large harmless snake that eats eggs is possible: a 3.5 m one lay in a dinosaur nest in India [6]. In Texas it would be invented.

## Built, 2026-12-25

In `src/58-lizard.js`. It comes only between 4:30 and 8:00 or between 15:30 and 22:00. Three lie in the sun in the Mauve Badlands. Left alone at the nest it eats two eggs, then goes. Whoever pecks it from the front still gets bitten, from behind or the side not. The venom never takes stamina below 26, so launching and resting always stay possible. Not built: a hunt for other small animals.

## In the game

- **When:** at dusk and in the evening, once per nest. It replaces one troodontid raid and is never added on top. There were too many raiders before.
- **How it moves:** slowly, in a straight line, low in the ferns. You see the ferns move before you see the lizard.
- **Tough:** one peck does not send it away. It takes three, or one and a scare call.
- **The bite:** only if you stand close in front of it for too long. Stamina drains for about 40 seconds and vaulting takes longer. It never kills.
- **The way to win:** peck from behind or the side, then step back. Your mate knows how, if it is on watch and well fed.
- **Away from the nest:** rarely one basks on a rock in the badlands. It ignores you unless you step on it.

## Rules for building it

- The bite must be easy to read: a short warning with open mouth, a coloured stamina bar, one plain line of text.
- Hatchlings can meet one but must be able to walk away from it.
- Add it to `FINDS`, and add a field note that says why it is a lizard and not a snake.

## Technical note

- Raids are started in `stepNest` in `src/53-family.js` and moved in `stepRaiders` in `src/50-game.js`. `guardNest` handles the mate.
- The body can start from `small.lizard` in `src/40-creatures.js`, but needs moving legs. It is larger and seen from close up.

## Sources

Read as abstracts and press releases, not full papers.

1. Woolley et al. 2025, Royal Society Open Science: https://pmc.ncbi.nlm.nih.gov/articles/PMC12201607/
2. University of Utah on Bolg amondol: https://attheu.utah.edu/facultystaff/new-monstersaur-species-a-goblin-prince-among-dinosaurs/
3. Early evolution of Monstersauria, conference abstract: https://sicb.org/abstracts/early-evolution-of-monstersauria-reptilia-squamata/
4. Darren Naish on Gila monsters and their relatives: https://www.scientificamerican.com/blog/tetrapod-zoology/monstersauria-vs-goannasauria/
5. Zaher et al. 2019 on the origin of advanced snakes: https://pmc.ncbi.nlm.nih.gov/articles/PMC6512042
6. Wilson et al. 2010 on Sanajeh, PLOS Biology: https://doi.org/10.1371/journal.pbio.1000322
