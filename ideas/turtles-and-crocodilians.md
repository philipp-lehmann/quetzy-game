# Turtles worth the risk

A turtle is a good meal behind a shut shell. Opening one takes time, and crocodilians live where the turtles do.

**Status:** done 2026-12-25. Asked for by Philipp on 24 December 2026.

## How it was before

- A turtle gives 15 food, more than almost anything else a young animal can catch. It hardly moves, and one strike swallows it, shell and all.
- Turtles appear at random at the edge of any water around you, two at most.
- There are few crocodilians. The first valley tries seven fixed spots, and in a test five animals came up for about 2 km² of water. From a random spot on the bank the nearest one was 670 m away, and only one bank spot in twenty had one within 100 m.
- They hit a young animal hard (up to 58), but a grown one only lightly (13). Once you are nearly grown they ignore you beyond nine metres.

## Science check

- **Supported here:** crocodilians and turtles both lived in this valley, see [More predators](more-predators.md). The only turtle on the species list is an unnamed softshell [1]. Softshells have a leathery rim, so a hard, domed shell is a stretch. Say so in the field note.
- **Supported elsewhere in Texas:** crocodile relatives ate turtles. At a site in Arlington, about 95 million years old, 17 of 29 shell pieces examined had tooth marks [2].
- **Supported in living birds:** eagles and bearded vultures drop turtles on rocks, and ravens turn them over and get in near the hind legs [3].
- **Guess:** that Quetzalcoatlus opened turtles at all.

## In the game

**Opening a turtle**
- **Several pecks:** the first one makes it pull in its head and legs. After that every peck cracks the shell a little more, five for a young animal, three for a grown one. The last one opens it, and you eat it with one more strike. Philipp chose pecks over holding a button (24 December 2026).
- You see how far you are: cracks spread over the shell, and the sound changes.
- Every peck is loud and carries. Your head is down while you do it.
- If you stop for about eight seconds, it puts its head out and walks for the water. The cracks stay.
- **The quick way,** in since 26 December 2026 with [Carry food](carry-food.md): take it up and drop it on rock, as with a mussel.

**Crocodilians where the turtles are**
- Turtles gather at fixed basking places: a dozen sandy banks and logs, always the same ones in a valley, shown by several turtles in a row.
- At each of them live one or two crocodilians. That makes about three times as many as now, and they are where you want to be.
- They notice the noise of every peck and creep closer. Ripples and turtles sliding into the water warn you.
- They catch turtles too. A place where the turtles have all gone is a warning.
- **A threat for the grown as well:** about 25 damage instead of 13, and they no longer lose interest in you while you work on a turtle.
- **Your choice:** finish the turtle, or leave when the ripples come. With [Carry food](carry-food.md) you can also take it away from the water and open it there.

## As built

- **Turtle places:** 12 in a valley, 6 in the drylands, with 3 to 5 turtles in a row and an old log beside them. All the numbers are in `BASK` and `PECK` in `src/54-turtles.js`.
- **Crocodilians:** about 20 instead of 7 or fewer. About a quarter of the shore has one within 100 m, before it was a twentieth. The nearest to Heron Bend is over 250 m away, and none live by the nests, the roosts or the dance.
- **One turtle takes** about 7 seconds for a young animal and 5 for a grown one, and gives 20 food instead of 15. In a test of 18 tries, 16 ended with a meal before the crocodilian arrived. Staying for a second one is the risk.
- **Ripples come first,** at least 2.5 seconds before a lunge, and only one crocodilian comes at a time.
- **A shut turtle** pulls its head out after 8 seconds and slips into the water. Those that slid away climb out again after 45 seconds, an eaten one is replaced after 150.
- **Drinking:** a hatchling stood 15 seconds at each of 41 flat stones on the banks, and none was attacked.
- **Left out:** crocodilians that catch turtles themselves.

## Controls

- Nothing new: strike is X on a controller, click or F on the keyboard, and a button on touch. No holding.
- Holding strike stays free for [Carry food](carry-food.md), where it keeps a catch in the beak. The same hold picks up a turtle, shut or open.

## Rules for building it

- The start stays kind: no crocodilian within 170 m of Heron Bend, as now, and side streams stay free of them.
- Never two crocodilians attacking at once. Every attack shows ripples first.
- Drinking must stay possible at quiet banks. Most of the shore stays free.
- Check the numbers in all climates. In the drylands little water is left, so fewer there.
- Does not have to wait for [Carry food](carry-food.md).

## Technical note

- Crocodilians are placed in `populate` and moved in `stepCroc` in `src/50-game.js`. Turtles come from `spawnCritter`.
- A strike lands in `stepStrike` in `src/50-game.js`. Count hits on the turtle as `c.hits` does for a mussel in `src/54-shells.js`.
- `P.din` already makes the crack of a mussel carry. Let crocodilians hear it.

## Sources

Read as overviews and press reports, not full papers.

1. Species list on Wikipedia: https://en.wikipedia.org/wiki/Javelina_Formation
2. National Geographic on the Arlington crocodile: https://www.nationalgeographic.com/science/article/the-nutcracker-croc-of-cretaceous-texas
3. Biology Insights on birds that eat turtles: https://biologyinsights.com/do-birds-eat-turtles-from-eggs-to-adults/
