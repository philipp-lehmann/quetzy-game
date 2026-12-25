# Ankylosaur

An armoured plant eater that wants to be left alone. The first danger you can hear, see and simply walk around.

**Status:** done on 25 December 2026, as a nodosaur with shoulder spikes and no tail club.

## What was built

- **Two of them,** one at the edge of the Dark Timber and one near a western lake. In the ash years only the first is left.
- **It never chases.** It looks up, stamps about once a second, turns its nearer shoulder to you and, after three stamps, shoves whoever is still within about 5 m. Stalking lets you come closer before it minds.
- **Damage:** 46 health for a flapling, 15 for a full-grown animal.
- **Easy prey:** a lizard or small mammal runs from its feet every 13 to 26 seconds while you are near, at most two at a time.
- **Shelter:** a tyrannosaur that hunts you gives up while you stand within 17 m. There is a ring between that and its stamping where both leave you alone.
- **Spikes:** the largest pair stands upright on the shoulders by choice. In Edmontonia the largest pointed forward.
- **Numbers to tune:** `NODO` in `src/58-nodosaur.js`.
- **Changed from the plan:** nothing. The papers behind the species list could not be checked: the list gives none.

## Science check

- **Supported, thinly:** ankylosaurs lived here. A species list for the Javelina Formation names fragments of an unnamed ankylosaur and an undescribed nodosaurid [1]. Check the papers behind that list before building.
- **Open question:** the tail club. Only one of the two groups, the ankylosaurids, had one. Nodosaurids had none, but many had long shoulder spikes. What lived here is not settled, so pick one and say so.
- **Supported in a relative:** healed injuries on the flanks of Zuul from Montana suggest that ankylosaurids used their clubs on each other. The authors found no convincing evidence that clubs evolved against predators [2]. A swing at you is still possible, but a guess.
- **Guess:** its temper, and that it would care about a pterosaur at all.

## In the game

- **Where:** one or two, alone, at the edge of the Dark Timber and near water.
- **Suggestion:** build the nodosaurid. It is the better match for the list, has shoulder spikes instead of a club, and looks different from everything else in the valley.
- **How it behaves:** it grazes with its head low. Come close and it stamps, then turns its shoulder towards you. Stay, and it shoves: a short, heavy step to the side. It never chases.
- **What it is good for:** small animals flee from its feet, so prey is easier to catch close by. Tyrannosaurs leave it alone, so standing near it is a shelter with a price.
- **Damage:** enough to end a hatchling's day, a bruise for an adult. Always announced by the stamp.

## Rules for building it

- It must not feel like a second Torosaurus. That one charges. This one holds its ground.
- One new body, and at most two animals in the valley.
- Add it to `FINDS`, and add a field note on the open question of the club.

## Technical note

- Large walkers are `Dino` with an entry in `SPEC` in `src/40-creatures.js`. The Torosaurus behaviour in `src/50-game.js` is the nearest starting point.
- Droppings have a list of who leaves them in `src/57-droppings.js`.

## Sources

1. Species list on Wikipedia, check against the papers it cites: https://en.wikipedia.org/wiki/Javelina_Formation
2. Arbour, Zanno & Evans 2022, Biology Letters: https://pmc.ncbi.nlm.nih.gov/articles/PMC9727678
