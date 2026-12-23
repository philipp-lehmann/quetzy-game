# Swimming in deeper water

Make deep water a place of its own: you float, paddle, get swept along, and fight your way back into the air.

**Status:** open.

## How it works today

- You swim as soon as the water is deeper than 1.35 m for an adult, less for a young animal. About 40% of the water in the valley is that deep.
- The deepest spot is only 3.4 m, and just 8% is deeper than 2.2 m. So there is no truly deep water yet.
- Swimming looks like walking with the feet at a fixed depth. The body does not float, bob or tilt.
- It is slower than walking and slowly drains stamina, which never refills in water. Launching costs 34 stamina instead of 9.
- The river has no current that moves you.

## Science check

- **Supported:** some pterosaurs swam. Rock layers in North America carry many parallel scratch marks read as paddling feet, without any hand prints [1].
- **Supported by a model:** they floated badly. In a 2014 study of four other species, head, neck and body lay flat on the water, with the nostrils at or near the surface. The authors see a risk of drowning on long stays [2].
- **Supported by a model:** launching from water by pushing off with all four limbs. It was worked out for large pterosaurs, Quetzalcoatlus included [3].
- **Guess:** how Quetzalcoatlus itself floated. It was not among the four species in the floating study, and its long neck may have changed the balance.
- **Avoid:** diving, swimming underwater, or resting on the water like a duck.

## In the game

- **Float:** body low and flat, wings half folded, neck raised with effort, feet paddling. Gentle bobbing and a wake.
- **Head up:** the longer you stay, the lower the head sinks. Resting on the water is possible for a while, but not forever.
- **Current:** the river carries you downstream. Drift with it to travel for free, or cross it at an angle.
- **Water launch:** a few hopping pushes across the surface, then up. More speed and a headwind make it easier. A failed try only costs stamina.
- **Water landing:** coming down on deep water is soft but wet, and you have to get out again.
- **Why go there:** fish in deeper water that you snatch from the surface, islands that ground predators do not reach, and an escape from a tyrannosaur.
- **Why not stay:** crocodilians, cold and wet wings (see [Stamina, tiredness and warmth](body-needs.md)), and a slowly sinking head.

## Rules for building it

- Fun first: swimming must feel like a choice, not a punishment. A rested animal can cross any lake in the valley without danger from tiredness alone.
- No dead end: with empty stamina you still drift and paddle slowly to the shore.
- Drowning only after a long, clearly announced struggle, and never on the first day.
- Hatchlings launch from water more easily, because they are light. That is a guess.

## Technical note

- Lakes and the river bed are shaped in `heightAt` in `src/10-core.js`. Deepen the middle of The Long Shallows only a little, or not at all, since its name and the real basin both say shallow. Better: one or two deep river pools and one deeper lake.
- Changing the ground can move saved positions, nests, crocodilian spots and places. Test an old save.
- Swimming lives in `walk` in `src/50-game.js` (`P.swim`, `P.depth`), the body pose in `src/40-creatures.js` and `animateMe` in `src/60-main.js`.
- First slice: floating pose, paddling, wake and water launch. Second: current and deep pools. Third: fish and islands.

## Sources

Read as abstracts, excerpts and press releases, not full papers.

1. Mark Witton on swim tracks and floating: https://markwitton-com.blogspot.com/2015/09/the-life-aquatic-with-flying-reptiles.html
2. Hone and Henderson 2014, Palaeogeography, Palaeoclimatology, Palaeoecology: https://doi.org/10.1016/j.palaeo.2013.11.022
3. Pittman et al. 2022, Scientific Reports: https://doi.org/10.1038/s41598-022-10507-2
