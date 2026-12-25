# A river mosasaur in the deep pools

Something long and dark lives in the deepest water. Wading is safe, swimming across is not.

**Status:** first part done on 25 December 2026, on the branch `idea/new-animals`. Asked for by Philipp on the same day as "mosasaur or elasmosaur as a threat in bigger streams".

## What is built

- One mosasaur, about 5 m long, in the nearest large stretch of deep water, a second in the wetlands, none in the drylands. At least 600 m from where a life begins and 160 m from every nest place.
- Its back rolls at the surface now and then. Swim there and a wake comes towards you, about 7 to 10 seconds ahead of the bite.
- The bite costs a full-grown animal about 40 of 100 health and a flapling about 64, strains the wing for a while, and never kills one that came in healthy. Then it leaves you alone for over a minute.
- Launch or reach water you can stand in and it turns away. It never comes there, and crocodilians hold back while it hunts.
- Field note with the source, two accomplishments, a row in the test menu. Numbers: `MOSA` in `src/58-mosasaur.js`.
- The ground was not deepened: the valleys already have stretches deeper than 1.9 m that are large enough, so saved positions stay where they are.

**Still open:** hunting gar, turtles and drinking animals, leftovers on the bank, visibly darker water, the largest fish in the same pool.

## How it worked before

- Crocodilians lie in shallow water near the bank and lunge at you there. Nothing hunts in open water.
- The deepest spot is about 3.4 m, and only 8% of the water is deeper than 2.2 m. That is too shallow to hide a large animal, so the deep pools of [Swimming in deeper water](deep-water-swimming.md) have to come first.

## Science check

- **Supported elsewhere, and new:** mosasaurs in rivers right at the end of the Cretaceous. A tooth found in river deposits in North Dakota, about 66 million years old, carries the chemical mark of fresh water. The animal may have been up to 11 m long [1].
- **Supported elsewhere:** a mosasaur relative that lived in rivers for good. Pannoniasaurus from Hungary grew to about 6 m, most were 3 to 4 m, and it may have ambushed land animals at the water's edge like a crocodile. It is about 20 million years older than this game [2].
- **Unlikely here:** none has been reported from the rocks of this valley as far as a quick search shows, and the sea was 300 to 400 km away. The field note must say that it is borrowed from North Dakota.
- **Elasmosaur, as a threat: unlikely.** Some did enter rivers. Fluvionectes from Alberta was 5 to 7 m long, but lived about 10 million years earlier, close to the sea, and such finds are rare [3]. With a small head it hunted small prey. That is a guess, but a fair one.
- **Suggestion:** the mosasaur is the danger. An elasmosaur would suit [Journey to the sea](journey-to-the-sea.md) better, as a harmless sight near the coast.

## In the game

- **One animal, about 5 to 6 m,** in the largest deep pool of a valley. A second only in the wetlands. None in the drylands: the pools are too small.
- **You can read the danger:** the water there is dark, turtles and crocodilians keep away, and now and then a long back rolls at the surface.
- **How it hunts:** a wake comes towards you while you swim. You have some seconds to paddle to standing depth or to launch. The bite pulls you under for a moment, costs a lot of health and leaves a strained wing.
- **It is not only after you:** it takes gar, turtles and drinking animals. What it leaves drifts ashore as food.
- **Why go there:** the largest fish live in the same pool.

## Rules for building it

- Always warned: dark water first, then the wake, then the bite. Never in water you can stand in, never while drinking at the bank.
- One bite does not kill a healthy animal, except on the hardest level once it exists. On Invincible it only bumps you.
- A hatchling never meets it at the start: its pool is far from where a life begins and from the nest places.
- Crocodilians keep their job in the shallows. The two never hunt you at the same time.
- First slice: one animal, dark water, wake and bite. Later: hunting other animals, leftovers on the bank.

## Technical note

- `src/54-swim.js` knows how deep you are and how fast you launch from water. The wake exists in the water shader in `src/20-render.js`.
- The creature needs a new row in `SPEC`: a long body with paddles and a tail that beats sideways. `Dino` expects legs that plant their feet, so it needs a mode without steps.
- The pool must be found or made in each generated valley (`src/58-valleys.js`), and deepening the ground can move saved positions.

## Sources

Read as press releases and summaries, not full papers.

1. Uppsala University, December 2025: https://www.uu.se/en/press/press-releases/2025/2025-12-12-sea-reptiles-tooth-shows-that-mosasaurs-could-live-in-freshwater
2. Makádi et al. 2012 on Pannoniasaurus, PLoS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC3526648
3. Campbell et al. 2021 on Fluvionectes, PeerJ: https://pmc.ncbi.nlm.nih.gov/articles/PMC7882142
