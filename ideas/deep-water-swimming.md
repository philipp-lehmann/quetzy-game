# Swimming in deeper water

Make deep water a place of its own: you float, paddle, get swept along, and fight your way back into the air.

**Status:** part done on 24 December 2026. In: floating, paddling, wake, sinking head, the river's current and the water launch. Open: fish in deeper water that you snatch from the surface. The river mosasaur made deeper pools unnecessary: it lives in the stretches deeper than 1.9 m that the valleys already have. Three palm islets stand around Egg Island in the wetlands, more islands are open.

## What is built

- In deep water the body lies low and flat, the wings are half folded and the feet paddle. The head sinks as stamina runs out. A wake follows you.
- Paddling is 1.5 m/s for a hatchling and 2.3 m/s for an adult, faster with Shift. The river carries you at up to 1.2 m/s, so you can always swim against it while rested. Lakes stand still.
- Hold Space to push along the surface. In still air an adult needs four pushes, a hatchling two. A headwind saves one or more. Letting go costs only the stamina spent.
- **Changed from the plan:** tiredness never drowns you. The middle of the largest lake is about 270 m from standing depth for a hatchling, too far for a fair countdown. Worn out you paddle at 60% speed and cannot launch, and cold and crocodilians are danger enough.
- The code is in `src/54-swim.js`, with all numbers in `SWIM`.

## How it was before

- You swim as soon as the water is deeper than 1.35 m for an adult, less for a young animal. About 40% of the water in the valley is that deep.
- The deepest spot is only 3.4 m, and just 8% is deeper than 2.2 m. So there is no truly deep water yet.
- Swimming looks like walking with the feet at a fixed depth. The body does not float, bob or tilt.
- It is slower than walking and slowly drains stamina, which never refills in water. Launching costs 34 stamina instead of 9.
- The river has no current that moves you.

## Science check

- **Supported:** some pterosaurs swam. Rock layers in North America carry many parallel scratch marks read as paddling feet, without any hand prints [1].
- **Supported by a model:** they floated badly. In a 2014 study of four other species, head, neck and body lay flat on the water, with the nostrils at or near the surface. The authors see a risk of drowning on long stays [2].
- **Supported by a model:** launching from water by pushing off with all four limbs. It had been proposed for the largest kinds, Quetzalcoatlus included, and a 2022 model shows it was feasible for a small relative with webbed feet [3].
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
- No drowning from tiredness, see above.
- Hatchlings launch from water more easily, because they are light. That is a guess.

## Technical note

- Lakes and the river bed are shaped in `heightAt` in `src/10-core.js`. Deepen the middle of The Long Shallows only a little, or not at all, since its name and the real basin both say shallow. Better: one or two deep river pools and one deeper lake.
- Changing the ground can move saved positions, nests, crocodilian spots and places. Test an old save.
- `walk` in `src/50-game.js` sets `P.swim` and calls `stepSwim`. The body pose is in `src/40-creatures.js`, the wake in the water shader in `src/20-render.js`.
- Done: floating pose, paddling, wake, water launch, current. Next: fish in deep water, then more islands. Fish stay in deep water only in the wasteland so far.

## Sources

Read as abstracts, excerpts and press releases, not full papers.

1. Mark Witton on swim tracks and floating: https://markwitton-com.blogspot.com/2015/09/the-life-aquatic-with-flying-reptiles.html
2. Hone and Henderson 2014, Palaeogeography, Palaeoclimatology, Palaeoecology: https://doi.org/10.1016/j.palaeo.2013.11.022
3. Pittman et al. 2022, Scientific Reports: https://doi.org/10.1038/s41598-022-10507-2
