# Frogs and newts in the small streams

Frogs sit on the banks of the side streams, and newt-like salamanders creep over the bottom.

**Status:** first slice built on 25 December 2026 in `src/58-small.js`, on the branch `idea/new-animals`: frogs that sit, warn each other and jump, their calls at night, and salamanders. The salamanders creep along the water's edge, because nobody could see them on the bed. Left: turning stones to find them, and the last pools in dry times. Asked for by Philipp on 25 December 2026.

## How it is today

- Three side streams run into the river. Small fish, mussels and crabs live in them, the same as in the river.
- There is little reason to choose a stream over the river, apart from safety from crocodilians.

## Science check

- **Supported close by:** a site in Big Bend has jaws and bones of frogs, bones of salamanders and more than a hundred jaw pieces of Albanerpeton, a salamander-like animal with scales [1]. It is several million years older than this valley.
- **Adjust: salamanders, not true newts.** The finds there probably belong to the scapherpetontids, which stayed in the water. Name them salamanders in the game.
- **Guess:** their colours, their calls, and that a Quetzalcoatlus ate them.

## In the game

- **Frogs** sit still at the edge and are hard to see. Come too close and they jump into the water, one after the other. Walk slowly, or strike from above, and you get one.
- **Salamanders** lie under stones in the shallows. Turn the stone over with your beak, then be quick.
- **Dusk chorus:** frogs call at night after rain. The sound leads you to a stream in the dark, and stops when something comes near. That is a warning too.
- **Early food:** small and safe, for the first days of a life. Few calories, and also a little water.
- **In dry times** the streams shrink, and the last pools are full of them for a short while.

## Rules for building it

- Must not make early food too easy again: small bites, and they need care or patience.
- The chorus stays quiet enough to sleep by.
- Only in and beside the side streams and quiet shallows, never in the main river.
- First slice: frogs that sit, jump and can be eaten. Second: salamanders under stones. Third: the chorus.

## Technical note

- `inBrook` and `inShallows` in `src/50-game.js` already find the streams, and `spawnCritter` picks what lives there.
- Turning stones exists for the hidden shells in `src/54-shells.js`.
- New kinds in `KIND`, the finds, the test menu and `CLIMATE.prey`.
- Fits together with [Small streams](small-streams.md), where swelling and drying out are still open.

## Sources

Read as an excerpt, not the full paper.

1. Rowe et al. 1992 on the small animals of the Aguja Formation: https://www.jsg.utexas.edu/rowe/files/017-Rowe-et-al-19921.pdf
