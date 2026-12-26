# Carry food

Take a catch with you in the beak, and bring it to someone.

**Status:** done on 26 December 2026. Asked for by Philipp on 24 December 2026. Feeding your own young stays with [First escape from the nest](first-escape.md).

## What was built

- **Carry:** hold strike for a little over half a second and the catch stays in the beak. Strike lets go, hold E swallows. A short strike still swallows by itself.
- **What you let go of lies there** and can be eaten or picked up later, until you are 150 m away. In deep water it sinks.
- **Turtles** that are shut can be carried from a wingspan of about 6.7 m. From six metres up onto rock or a flat stone they break at once.
- **A full beak** means no strike, call or drink. The heaviest catch costs 16 % speed, 12 % of the jump and half as much breath again for a launch.
- **A gift before the dance:** from 8 food on it saves a round. Less forgives one mistake, and 18 or more does both. A rival still has to be faced first, and the dance never has less than one round.
- **At the nest:** 16 food keep your mate on watch for a full turn of 80 seconds, without a swap.
- Numbers at the top of `src/54-carry.js`.

## How it worked before

- Only mussels can be carried. Everything else is swallowed about a second after the strike.
- **"Mussels disappear when taking off":** this was true until the mussels from the air of 24 December 2026. In the version on `main` now, the mussel stayed in the beak in a test at three sizes, from the ground into the air.
- **Two leftovers from that test, fixed on 25 December 2026:** in flight the mussel hovered about 20 cm behind the tip of the beak. And a cracked mussel vanished beyond 150 m while its golden ring stayed. Now it sits in the beak, and it waits as long as the ring does, about a minute.
- Your mate already brings food to the nest, but you never see any. Courtship is a dance without gifts.

## Science check

- **Supported in living birds:** courtship feeding. Terns, gulls and others bring food to a partner. It feeds her before she lays and strengthens the bond [1].
- **Guess:** that any pterosaur did it, or carried food in its beak over a distance. Say so in the field note.

## In the game

- **Carry:** hold strike to keep a catch in the beak instead of swallowing it. Strike lets go of it, hold E swallows it.
- **Turtles too:** a short strike pecks at the shell, holding strike picks the turtle up, so you can carry it away or drop it on rock. See [Turtles worth the risk](turtles-and-crocodilians.md). Mussels stay in the beak after a short strike, as today.
- **What fits:** fish, crabs, lizards and small mammals. It dangles from the beak, and large ones slow you down a little and make a launch harder.
- **What it costs:** no strike, no call and no drinking with a full beak.
- **A gift:** walk up to a possible mate with food and offer it. The dance is then one round shorter. A better catch impresses more, a stone does not.
- **At the nest:** bring food to your mate on watch. It stays longer and guards better, and you don't have to swap.
- **For your young:** later, if [First escape from the nest](first-escape.md) gets built.

## Rules for building it

- A gift helps but is never needed. Philipp likes the dance as it is.
- A normal, short strike must still swallow by itself, as today. Nobody should starve holding a fish.
- Works with one hand on touch and with rebound controller buttons.
- Winning against a rival also makes the dance one round shorter. Together, never less than one round.
- First carrying. Then the gift. Then the nest.

## Technical note

- `P.shell` in `src/54-shells.js` already holds, throws and drops. Widen it to any catch instead of adding a second system. `stepCatch` in `src/50-game.js` swallows.
- The dance starts in `startDance(q, need)`, and `need` is the number of rounds. Feeding the mate is `nest.fed` in `src/53-family.js`.

## Sources

1. Stanford, Birds of Stanford essays, courtship feeding: https://web.stanford.edu/group/stanfordbirds/text/essays/Courtship_Feeding.html
