# Ankylosaur

An armoured plant eater that wants to be left alone. The first danger you can hear, see and simply walk around.

**Status:** open.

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
