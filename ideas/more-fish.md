# More fish

Several kinds of fish instead of one, from tiny swarms to big ones that fight back.

**Status:** done on 25 December 2026, on `idea/new-animals`. Shoals and gar came first, now the bowfin in the mud, the big bowfin, its fight, and shoals that burst apart when you strike. Left out: glints on the water and better fishing at dawn and dusk.

## How it works today

- Small fish swim in shoals close to the bank and scatter together. The gar swims alone and comes in sizes. A very large one is too big for a young animal.
- Water animals have the flag `wet` in `KIND`. Sizes are a pair of values for food and scale.
- A strike makes the whole shoal burst apart. You get one small fish at most. Taking up to three at once was tried and was too easy.
- **Bowfin:** lies in the mud of the shallows and in side streams. You see bubbles, and now and then the fish itself when it gulps air. About every second one wriggles free the first time and digs in again close by.
- **Big bowfin:** patrols the wading depth of lakes and river with its long fin in the air, one at a time, away from where a life begins. After you ate one, the next takes four minutes.
- **The fight:** only the direction counts, so one hand is enough on touch. The line at the bottom says which way it pulls, you pull the other way for three to six seconds. E lets go. Holding E as well was dropped, because it needs a second hand.
- Numbers to tune: `FISHES` in `src/58-fish.js`.

## Science check

- **Supported here:** gar and bowfin. A park service inventory reports many gar scales from the Javelina and Black Peaks formations, and gar, bowfin, catfish, pirate perch and sucker from Big Bend as a whole [1]. The excerpt does not say which of the last three are as old as this valley. Check that before naming one.
- **Supported further north:** small fish dominated the bony fishes of the Hell Creek Formation in Montana, with larger ones among them [2]. Small swarms are therefore a fair guess here.
- **Supported further north:** sturgeons and paddlefish a metre or more long, from North Dakota [3]. Nothing found shows them in Texas.
- **Supported further north:** Melvius, a large relative of the bowfin, lived until the end of the Cretaceous [4]. Whether it lived in this valley is unknown.
- **Avoid as a fact:** true eels in a river. The oldest eels come from the sea, in Late Cretaceous Lebanon [5]. The oldest one known from fresh water, Anguilla ignota, is much younger, from the Eocene lake at Messel [6].
- **Eel-like instead:** a long, slim fish that hides in the mud. Bowfins are already long and slim and suit this. Call it a bowfin, not an eel.
- **Unlikely:** that Quetzalcoatlus lived mainly on fish. The game treats it as a hunter on land, so fish stay a side dish. It also never fishes while flying, see the field note "No fishing on the wing".

## In the game

| Fish | Where | Food | How it plays |
| --- | --- | --- | --- |
| Small swarm (unnamed) | sunny shallows | 2 to 3 each | Flashes and bursts apart. Strike into the middle for one to three at once |
| Gar (as today) | still water near reeds | 14 | Hangs motionless. Patient stalking pays off |
| Long bowfin, the "eel" | mud, side channels | 10 | Hides in the mud, shows only bubbles. Wriggles loose if you wait too long |
| Big bowfin or Melvius (guess) | river pools, deeper water | 30 to 35 | Fights back |

**The fight**
- After the strike it pulls. Hold E and pull against the direction it swims. On a controller, use the left stick. On touch, drag the other way.
- It takes three to six seconds and costs stamina. If you let go, it gets away and you lose nothing else.
- It can slap you (a little health) or drag a young animal a few steps into deeper water. It never kills.
- Splashing attracts crocodilians. That is the real risk.
- Hatchlings cannot hold a big one. Say so before they try: "Too big for you".

**Life in the water**
- Swarms scatter from your shadow, from crocodilians and from each other's panic, then gather again.
- Rings on the surface and glints show where to look. Early morning and evening are best.

## Rules for building it

- Fun first: the easy first catch at Heron Bend stays easy. Add the big fish away from it.
- The fight must work with one hand on touch and with rebound controller buttons.
- A swarm is one instanced mesh moved in the shader or with a few simple rules, at most about 60 fish near the player.
- Add a field note that names what was found in Texas, what comes from Montana or North Dakota, and what is invented. Explain there why the "eel" is a bowfin.

## Technical note

- Prey lives in `KIND`, `spawnCritter`, `stepCritters` and `stepCatch` in `src/50-game.js`. The gar model is `small.fish` in `src/40-creatures.js`. New water animals need the `wet` flag, sizes come from the pairs in `f` and `s`.
- Fits well with [Swimming in deeper water](deep-water-swimming.md) and [Small streams](small-streams.md). Neither has to come first.

## Sources

Read as abstracts, excerpts and overviews, not full papers.

1. Inventory of fossil fish from US national parks: https://npshistory.com/publications/paleontology/nmmnhs-34-63.pdf
2. Hell Creek fish diversity, GSA Special Paper 503, 2014: https://www.researchgate.net/publication/286399960
3. Hilton et al. 2022, sturgeons from the Tanis site: https://doi.org/10.1017/jpa.2022.81
4. Freshwater fish across the extinction, Palaeontologia Electronica: https://palaeo-electronica.org/content/pdfs/1559.pdf
5. Overview of eels: https://en.wikipedia.org/wiki/Eel
6. Overview of freshwater eels: https://en.wikipedia.org/wiki/Anguillidae
