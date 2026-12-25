# Troodontids that live in the valley

You can watch them, avoid them and hunt them, by day too, instead of only meeting them when they come for you.

**Status:** open. Asked for by Philipp on 25 December 2026, on one condition: you must be able to attack them. So the first part of [Fight back](fight-back.md) comes right before this, or together with it. Build it on the same branch, `idea/fight-back`.

## How it works today

- Troodontids don't live anywhere. There are two ways to meet them, and both create them on the spot:
  - **At night,** when you stand in the open away from a sleeping place. Up to three appear 45 m from you, circle and rush in. At daylight they run off and are removed.
  - **At your nest,** as egg thieves, by day as well.
- A strike makes one flee for good, and then it vanishes. It never dies and never leaves anything to eat.
- By day the small hunter is the raptor. It too appears near you, in ferns and forest, and is alone.

## Science check

- **Supported in relatives:** a troodontid from Utah, Talos, was about 2 m long and weighed about 38 kg [1]. That fits the animal in the game.
- **Guess, but a good one:** what they ate. A review from 2026 thinks the best-known North American one was probably an omnivore that took plants and small animals such as mammals and baby dinosaurs [2].
- **Uncertain:** day or night. A study of eye bones reads small meat-eating dinosaurs as night hunters [3]. So let them rest and forage at the edges of the day, and stay most dangerous at night.
- **Guess:** living in small groups, and which kind lived in this valley.

## In the game

- **Small groups of two to four** each have a home: a thicket, a fallen trunk, a bank. Three or four groups in a valley.
- **Their day:**
  - Morning and evening they forage: they chase lizards and mammals, scratch in the ground, pick fruit under palms.
  - At midday they lie in the shade, one keeps watch.
  - At night they hunt, and then also you.
- **What they do when they see you:**
  - You are small: they come closer, curious, and test you. By day they need a reason, such as a catch in your beak or an injury.
  - You are about their size: both sides keep a distance.
  - You are large: they run, and you can hunt them.
- **Attacking them:** strike one and the others scatter, or gang up if you are small. You can kill and eat one. Large meal, real risk.
- **Everything connects:** the night attackers and the egg thieves come from these groups. Kill or scare off the nearest group, and the next nights and nest watches are calmer for some days.
- They follow a tyrannosaur's kill, raid the bird colony, and flee from large herds.

## Rules for building it

- **No roaming before you can fight back.** That was the condition.
- **By day they are life, not harassment.** A healthy animal that minds its own business is left alone.
- **Never more than one group at you at once,** and not together with a raptor. The two share a daily budget, so days don't become more dangerous than today, only livelier.
- The start stays kind: no home near the place where a life begins.
- **Raids stay balanced:** number and timing as today. Only where the raiders come from changes, and a group you drove off counts for something.
- The raptor keeps its own role: alone, hidden, in the forest. Troodontids are seen in the open and in groups.
- First slice: groups with a home that forage, rest and flee. Second: night attacks and raids come from them. Third: they react to the kill, the colony and the herds.

## Technical note

- `raiders` in `src/50-game.js` mixes night attackers and egg thieves, and `stepRaiders` removes them when they are far away. The new groups need a list that stays, like `pachys` with their `groups` in `src/52-pachys.js`: home, mood, a place for each.
- Only groups near you move at full rate. Far ones just stand where their day says they should be.
- `raidFrom` in `src/53-family.js` decides where raiders start: use the nearest group that can reach the nest, and keep today's way as a fallback, or a nest far from any group would be safe.
- The accomplishment says "Comes out at night." That needs a new line.
- Test menu: `HERDS` gets a row for them, and "Troodontids" under the hunters keeps its meaning for attacks.
- Ten to sixteen more animals: check the frame rate, and [solid animals](solid-animals.md) for the groups.

## Sources

Read as summaries and press releases, not full papers.

1. Zanno et al. 2011 on Talos, PLoS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC3176273
2. Fan, Miller and Pittman 2026, Biological Reviews: https://doi.org/10.1002/brv.70145
3. UC Davis on Schmitz and Motani 2011: https://www.ucdavis.edu/news/eyes-have-it-some-dinosaurs-were-nocturnal
