# Harder early food

Food at the start should take a little finding out. Shells hide among stones and have to be cracked, and as you grow you leave them behind for bigger prey.

**Status:** done 2026-12-24 (`src/54-shells.js`). Small carcasses, the second slice, are not built. They come with [Scavenge cadavers](scavenge-cadavers.md). Asked for by Philipp on 24 December 2026.

**Decided while building, 2026-12-24:**
- The first mussel takes three hits on hard ground, the second two, every later one a single hit. You know a kind after three.
- Grown animals and heirs know all of this from the start.
- Flat stones lie along every bank, about 800 in the valley and 16 within 120 m of Heron Bend.
- The list of finds no longer names a snail or mussel you have only looked at, because that gave the answer away.
- A mussel can be carried on foot, while swimming and in flight.
- **From the air:** a strike lets it fall. It keeps your speed, so it lands ahead of you. A ring shows where, golden over rock and flat stones, pale over soft ground. A fall of more than six metres onto something hard opens it at once.
- It may miss a flat stone by two metres and still hit it. In a test over 40 flat stones the ring and the landing spot agreed every time.
- An opened one stays marked for a minute, so you find it again after landing. In deep water it is lost. Tumbling makes you let go.

## How it worked before

- Snails (2 food) and mussels (4 food) lie still and are never missed. One strike and they are eaten, shell and all.
- A label names every animal nearby and its food, such as "Snail, 2 food". Lookalike stones would fool nobody while it does.
- Holding E in the shallows ("Probe the mud for shellfish") is easier still: about 3 food every 1.5 seconds with a 62% chance, without end. Hardening the snails alone would only send everyone there.
- Snails and mussels came in to make the start easier. That reason still counts: the first day must not turn into starving.
- The first big prey is the Alamosaurus hatchling (34 food), from a wingspan of six metres.

## Science check

- **Supported here:** clams, snails and crustaceans in the shallow lakes of this valley [1]. They were probably food for the smaller species, Quetzalcoatlus lawsoni.
- **Supported here, for the stones:** chert pebbles and lumps of lime at the base of some river sandstones [2].
- **Supported in living birds:** gulls and crows drop clams and whelks on hard ground, and more than 20 other birds use rocks this way. In one gull study almost half of the young only pecked at their clams, and the rest needed more drops than adults [3]. That is the trial and error of this idea.
- **Supported in living birds:** song thrushes smash snails against a stone [4].
- **Guess:** that any pterosaur did either. Say so in the field note.
- **Against it:** a 2008 study notes that azhdarchids lack the features some storks have for holding hard-shelled prey, and rejects probing in mud as their way of life [5]. Shells are therefore a side dish for the young, not the main food.

## In the game

**Stones among the shells**
- Smooth stones lie between snails and mussels along the bank. Pecking one gives a dull clack and costs a moment, nothing else.
- You can tell them apart by looking: a snail leaves a trail in the wet sand, a mussel stands on edge, shows a pale slit and lets out a bubble now and then. A stone does nothing.
- Until you have eaten your first few of a kind, the label only says "Something small". After that it names what you know, but only from close by. Stones never get a label.

**Cracking**
- Snails are swallowed whole, as now. Mussels are shut: you pick one up and hold it in the beak.
- Strike again to throw it down. On rock or a large flat stone it cracks after two or three throws, on sand or mud it just lies there. One hint says so after the second failed throw.
- Dropping one from the air onto hard ground opens it at once.
- The noise carries a little, so don't do it beside a tyrannosaur.

**Growing out of it**
- With practice it takes one throw. That way it stays a lesson, not a chore.
- Shells barely help a larger animal grow. Crabs, fish and mammals take over, then small carcasses, then Alamosaurus hatchlings.
- Small carcasses are part of [Scavenge cadavers](scavenge-cadavers.md), hatching days of [Scavenge nests](scavenge-nests.md).

## Rules for building it

- The start stays kind. Snails and small fish must be enough to live on, and a stone never costs health.
- "Probe the mud" has to change with it: it should turn up a closed mussel, a snail or a stone, never food straight away.
- Same buttons as now: strike to pick up, strike to throw. It must work on touch and with a controller. Any other action lets go of the shell.
- Existing lives that are already grown should not have to learn it again.
- Add cracking a shell to `FINDS` in `src/56-finds.js`, and adjust the field note "Shellfish and mud".
- First slice: stones, labels, cracking and the change to probing. Second: small carcasses. Third: dropping from the air.

## Technical note

- `KIND`, `spawnCritter`, `stepCritters` and `stepCatch` in `src/50-game.js`. Snails and mussels have the flag `still`. `stepCatch` swallows after 1.15 seconds, so holding a shell needs its own state beside `P.catch`.
- The label is set in `hud` in `src/60-main.js`. Probing is in `act`, `fn === 'probe'`.
- Rocky ground close to Heron Bend is scarce. Place a few large flat stones along the bank, always in the same spots.

## Sources

Read as abstracts, excerpts and overviews, not full papers.

1. Lehman 2021, Habitat of the giant pterosaur Quetzalcoatlus: https://doi.org/10.1080/02724634.2019.1593184
2. Lehman et al. 2018 on the Javelina and Black Peaks formations: https://geo.vu.nl/~smit/georeis_USA_2025/files/Lehman2018.pdf
3. Audubon on birds that drop their food: https://audubon.org/news/gravity-gives-these-birds-drop-tough-crack-foods
4. BBC Wildlife on song thrushes and snails: https://www.discoverwildlife.com/animal-facts/birds/do-birds-other-than-song-thrushes-break-snail-shells-on-stones
5. Witton & Naish 2008, PLoS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC2386974
