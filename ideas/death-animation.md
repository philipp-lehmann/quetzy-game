# Death animation

Dying should look like something that happened to this animal, not like a model tipping over.

**Status:** done on 24 December 2026, in `src/59-death.js`. All kinds are in. Asked for by Philipp on 24 December 2026.

## How it was before

- `die()` in `src/60-main.js` plays a cry, and `tick` rolls the body to one side while the end panel waits 2.6 seconds. Every death looks the same, on the ground and in the air.
- `P.cause` already holds the reason as text, such as "You starved" or "A Torosaurus gored you".

## Science check

- **Guess:** all of it. No fossil shows how one collapsed. The limits are the joints: the wing folds at its long fourth finger, and the neck is long and stiff.

## In the game

- **On the ground:** the legs give way, the wings fold out unevenly, and the neck and head come down last.
- **In the air:** the wings go slack and it falls, then lies where it lands. Over water it ends floating, wings spread.
- **Starved, thirsty or exhausted:** slower. It sinks down as if to sleep and the head drops.
- **Caught by a crocodilian or tyrannosaur:** a short struggle, then the camera pulls away. No blood.
- **The camera** drifts slowly up and back, and then the end panel opens.

## Rules for building it

- Three to four seconds at most, and any button skips it. People die often while learning.
- The body must rest on the ground or the water, not hover or sink in. The sleeping pose had that fault once.
- "Go back to your last rest" must bring back a clean pose, with no leftover roll or slack wings.
- First slice: ground and air. Second: slow deaths and predators.
- Test it as a hatchling, fully grown, on a slope, in water and in flight.

## Technical note

- Choose the version from a short key set together with `P.cause`, not by reading the text.
- `P.how` is that key: 'caught', 'weak' or empty. A new predator passes 'caught' as the third argument of `hurt`.
