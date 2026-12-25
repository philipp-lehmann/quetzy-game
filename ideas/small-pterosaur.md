# A small pterosaur in the mountains

A small relative nests on the high ledges. Its eggs are food, but it defends them in the air and goes for your wings.

**Status:** open. Asked for by Philipp on 24 December 2026. A peaceful colony on the river bank has [a page of its own](bird-colony.md) and comes first.

## Science check

- **Supported here:** more than one pterosaur. Three species are named from the rocks of this valley: two of Quetzalcoatlus and the short-beaked Wellnhopterus [1].
- **Supported elsewhere:** a really small one. An almost grown animal from Hornby Island in Canada had a wingspan of about 1.5 m. It lived about 77 million years ago, well before this game [2]. Small ones are rare as fossils, partly because small bones are lost more easily [2].
- **Guess:** a small species in this valley.
- **Unlikely, or at least unsupported:** nesting on cliffs. The known eggs were probably buried near water [3]. Ledges are borrowed from seabirds, and the field note must say so.
- **Guess:** defending the nest together. Gulls and terns do it today.
- **The name:** not "pterodactyl". Pterodactylus is a much older animal from the Jurassic of Europe. Suggested in the game: "small azhdarchoid", or a plain nickname.

## In the game

- **Where:** a few colonies on ledges in the mountains and near High Shelf, seen from afar as circling dots.
- **Eggs as food:** land on the ledge and take them. Small, but rich. The nest stays empty for the rest of that life.
- **They warn first:** they rise and call when you come close. Leave and they settle again.
- **Then they attack your wings:** one after another they dive at the wing skin. A hit makes you jolt, lose height and tire. Several hits strain the wing: you can glide but not flap, and near rock that can end in a crash.
- **What helps:** speed, diving away, coming at night or in a storm, or being fully grown. On the ground you can snap at them.
- **Why go there:** food in a place without tyrannosaurs, for those who fly well. It also gives the mountains a purpose.

## Rules for building it

- Never without a warning, and never far from the colony. They give up after about 300 metres.
- One or two attack at a time.
- One hit never brings you down. There is always time to glide to a landing.
- On Easy half as many hits count, on Invincible none.
- The High Shelf nest must stay usable: no colony right beside it.
- First slice: one colony with eggs, warning and dives. Later: they steal your eggs too.

## Technical note

- The strained wing exists in `src/54-wounds.js` (`P.wing`) and does exactly this: gliding without flapping. Hits only need to lead up to it.
- The flying birds are only decoration. This animal needs its own small flight, a body from `src/40-creatures.js`, and drawing many at once cheaply.
- Ledges must be found in every generated valley, like the West Shore in `src/53-sites.js`. It gets better with real rock faces from [Rockier landscape](rockier-landscape.md), so build that first.
- Shares the egg part with [Scavenge nests](scavenge-nests.md).

## Sources

Read as search excerpts, not full papers.

1. Brown et al. 2021 on the pterosaurs of Big Bend: https://doi.org/10.1080/02724634.2019.1780599
2. Martin-Silverstone et al. 2016, Royal Society Open Science: https://pmc.ncbi.nlm.nih.gov/articles/PMC5108964
3. Scientific American on the eggs of Hamipterus: https://www.scientificamerican.com/article/eggs-in-1-basket-china-fossil-find-opens-up-lost-world-of-pterosaurs/
