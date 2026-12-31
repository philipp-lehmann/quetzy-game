# A colony on the river bank

Hundreds of small birds nest on an open sandbar. They rise in a cloud when anything comes close, and small pterosaurs live among them.

**Status:** part done, first part built on 25 December 2026: one colony, rising and settling, eggs as food. Open: catching birds in flight, chicks, small pterosaurs among them. Asked for by Philipp on 25 December 2026 as "bird colony / small pterodactyls".

## How it differs from the small pterosaur

[A small pterosaur in the mountains](small-pterosaur.md) is about danger: ledges, dives at your wings, a fight for eggs. This one is about life and food in the open valley. It needs no cliffs, so it can come first. The flight and the bodies built here can be reused there.

## What was built

- **One colony in every valley,** on an open sandbar with water on several sides, about 400 to 900 m from Heron Bend. 84 nests and 140 birds. Nothing grows on the bar, and droppings colour it white.
- **They share one mood.** They rise, nearest first, when you walk or land close, for tyrannosaurs, raptors, large plant-eaters, a threat call and a coming storm. After 13 quiet seconds they come down one by one. A few are always under way by day.
- **Eggs:** 26 nests hold one, worth 2 food. A robbed nest stays empty for four days. The list is saved with the life.
- **Sneaking pays:** while the colony is up they swoop at you and 7 of 10 strikes miss, droppings fall, and tyrannosaurs within 260 m come to look. Stalk and pause, and they stay on their nests.
- **Measured with a simple test player** at half size: about 16 to 20 food in a minute of sneaking. Fishing gave 34 to 58 at a somewhat larger size.
- **In the ash years** the nests are there, but empty.
- **Look:** a guess. Toothed snout without a beak, two long tail feathers instead of a fan.
- **Numbers to tune:** `BIRDS` in `src/54-birds.js`.

## How it worked before

- The only fliers besides you are up to 130 simple dots circling in warm air. They show thermals, never land, and can't be caught.

## Science check

- **Supported elsewhere:** a bird colony on the ground beside a river. In Romania, eggs and bones of enantiornithine birds, adults and young, were swept together by a flood at the end of the Cretaceous. The author estimates hundreds of nests [1].
- **Guess:** birds in this valley. No bird was found in a quick search for this place and time, though bird bones are fragile and easily lost. Enantiornithines did live in North America [2].
- **Guess:** small pterosaurs among them. One of about 1.5 m is known from Canada, about 77 million years ago [3]. Nothing shows the two nesting together.
- **The name:** not "pterodactyl". Pterodactylus lived in the Jurassic of Europe, far earlier.
- **Avoid:** gulls, ducks or other living birds. Enantiornithines had teeth and small claws on the wing.

## In the game

- **Seen from afar:** a pale patch on a sandbar with a flickering cloud above it. A landmark that moves.
- **They rise together** when you land, when a tyrannosaur passes, or when a storm comes. So the colony also warns you of hunters.
- **Food:** eggs and chicks for those who sneak, birds in the air for those who fly well. Small bites each, but many. After a raid the nests near you are empty for some days.
- **Snapping one in flight** is a new skill: match the speed of the cloud and strike.
- **They pester you** if you stay: noise and droppings, no damage.
- **Later:** a flood washes the bar clean, as in Romania, and other hunters come to raid it too.

## Rules for building it

- Peaceful by nature. The danger is who else comes to eat.
- The start stays kind: not beside the place where a life begins, but near enough to find on the first or second day.
- It must not beat fishing as food. Many small bites cost time.
- First slice: one colony, rising and settling, eggs as food. Second: catching birds in flight. Third: small pterosaurs among them.

## Technical note

- The dots in `flock` (`src/30-life.js`) are drawn as one instanced mesh with the wing beat in the shader. Use the same way for a few hundred birds: far ones as dots, only the nearest thirty with a real body.
- One shared state for the cloud (sitting, rising, circling, settling) with small differences for each bird. No separate thinking for each.
- The bar must be found in every generated valley, like the basking places in `src/54-turtles.js`: open, flat, beside water. In the drylands the river bed offers many, in the ash years the colony is empty.
- Shares the egg part with [Scavenge nests](scavenge-nests.md).

## Sources

Read as search excerpts and summaries, not full papers.

1. The drowned bird colony, Scientific American: https://www.scientificamerican.com/blog/tetrapod-zoology/drowned-cretaceous-bird-colony/ and the paper from 2012: https://link.springer.com/doi/10.1007/s00114-012-0917-1
2. An enantiornithine from North America, PeerJ 2018: https://peerj.com/articles/5910/
3. Martin-Silverstone et al. 2016, Royal Society Open Science: https://pmc.ncbi.nlm.nih.gov/articles/PMC5108964
