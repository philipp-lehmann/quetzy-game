# Cimi, the neighbour in the burrow

One small mammal that you get to know. It lives in a burrow near the place where you hatch, and in every generation a descendant of it is there again. It is the only one left when you are alone in the ash.

**Status:** open, to be built on the branch `idea/storyline`. Suggested by Claude and agreed to by Philipp on 27 December 2026: the burrow near the nest, a descendant in every generation, leftovers, the warning, that you can eat it and lose your lookout, its return in the ash, and its skeleton in the end titles. Philipp chose the name on the same day: Cimi, after *Cimolestes*, a real small mammal from the end of the dinosaur age. The details below are Claude's suggestions.

## How it works today

- Small mammals (`mammal` and `multi` in `src/50-game.js`) are food. They hide among ferns, flee and are gone. None has a home, and none is there twice.
- The first life begins at Heron Bend, far from any nest. Every later one begins about ten metres from the nest place where you hatched (`bornSpot` in `src/58-valleys.js`).
- You leave no scraps when you eat. What you can leave is a catch you let go of, and that also draws troodontids from up to 27 m and crocodilians from up to 34 m (`DRAWS` in `src/58-bait.js`).

## Science check

- **Supported:** *Cimolestes* lived in western North America at the end of the Cretaceous and is also reported from the Paleocene, so its kind outlived the impact. How long is disputed. Its teeth suit insects and other small animals [4].
- **Avoid as a fact:** that it lived in this valley. No find from here is known to us.
- **Doubtful:** that it lived in a burrow. Most finds are teeth. The one skeleton provisionally assigned to it suggests an agile climber with a grasping tail, and it is from the Eocene, more than ten million years after the impact [4]. The burrow is borrowed from the multituberculates of Montana, which lived in groups and probably dug, about 75.5 million years ago [1]. The field note says so.
- **Supported:** mammals as a group survived the impact, with heavy losses [2].
- **Likely, not certain:** living on the ground helped, because the forests were gone. The authors call their own signal less clear for mammals than for birds [3].
- **Avoid as a fact:** that its burrow saved it. One of the sources calls that a myth [2]. The game shows that it looks out, and the field note leaves the reason open.
- **Guess:** that it stays near a large pterosaur, eats its leftovers and reacts to the same dangers. Small animals near large ones do such things today.

## In the game

- **The burrow:** a hole with a small heap of earth, a few steps from where you hatch. From the second generation on that is also in sight of the old nest.
- **The animal:** modelled on *Cimolestes*, a small insect-eater. The `mammal` model is the base, with a long tail and a pale stripe over the nose. All its descendants share the stripe, so that you know it again, and every one of them is called Cimi.
- **It gets used to you.** At first only a nose at the hole. If you stay calm, or let go of a catch near the hole, it comes closer over the days and eats beside you. Food on the ground can draw hunters too, so a gift is a small risk. No bar and no points: you see it by how close it comes.
- **It warns you.** It stops, sits up and dives into its hole some seconds before a hunter arrives. That is earlier than you would notice it yourself. It never says so in words.
- **You can eat it.** It is a small meal. Then the hole stays empty for this life and nobody warns you. No reproach. In the next generation a descendant is there again, because it was never alone in its burrow.
- **By level:** easy to win over in the wetlands, most useful in the green valley when hunters come at night, thinner and bolder in the drought and the drylands. In the ash years it goes underground before each ash fall and so shows when to seek shelter.
- **The impact:** it vanishes before the ground shakes. The last sign, and only those who know it can read it.
- **In the ash:** if you live on alone, the hole opens one morning and it looks out. It stays a while. You are the last of your kind, and it is the start of what comes next. Whoever ate it sees another one from the same burrow.
- **The end titles:** a tiny skeleton curled up in its burrow, right under yours. The label takes it for chance.

## Rules for building it

- It is never needed. Everything can be managed without it.
- The name Cimi appears once, in the field note after you have met it a few times, and then above it like the names of other animals. No hearts, no tasks with it.
- It doesn't die in front of you by itself. Other hunters don't catch it. Troodontid packs chase every `mammal` today (`src/58-packs.js`), so it has to be left out there.
- Scenes in the test menu: the first meeting, the warning, the look out of the burrow in the ash.
- Endless play has it too, without the ending.
- First part: burrow, getting used to you, warning, eating it. Second part: the skeleton in the end titles. Third part: the return in the ash. If time gets short, the return and the end titles come first, with a simple burrow.

## Sources

Read as summaries, not full papers.

1. University of Washington, Mammal social behavior in the Cretaceous: https://www.washington.edu/news/2020/11/02/mammal-social-behavior-cretaceous/
2. National Geographic, The mammals who lived: https://www.nationalgeographic.com/science/article/the-mammals-who-lived
3. Futurity, on the study of ground-dwelling mammals: https://www.futurity.org/?p=2642052
4. Wikipedia, Cimolestes: https://en.wikipedia.org/wiki/Cimolestes
