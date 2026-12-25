# Geckos on the trees

Small geckos climb up and down the trunks, and you can pick them off.

**Status:** built on 25 December 2026 in `src/58-small.js`, on the branch `idea/new-animals`. Left: letting go of the trunk when frightened. Asked for by Philipp on 25 December 2026.

## How it is today

- Lizards run on the ground and hide when you scare them. Nothing lives on the trees.
- Every tree already has a trunk with a known place and radius, so an animal can sit on it.

## Science check

- **Supported elsewhere:** climbing geckos are older than this valley. Cretaceogekko from Burmese amber is about 100 million years old and already had sticky pads under its toes [1]. A gecko hand in amber of similar age is built like that of climbing geckos today [2].
- **Not known here:** no gecko has been described from these beds. That they lived here is a guess, and the field note must say so.
- **Also a guess:** that a Quetzalcoatlus picked animals off tree trunks. It had the height for it.

## In the game

- **On the trunk:** one or two on some trees, head up or head down. They dash a short way, stop, and dash again. When you come close they slip round to the far side of the trunk.
- **The hunt:** walk round slowly, or wait until it comes back into view, then strike. A quick snack, worth about as much as a small lizard.
- **Height is the trick:** a small quetz only reaches those near the ground. The larger you are, the higher you can pick.
- **Dusk and night:** most active then, when other small animals are harder to find. Their call gives them away.
- **Drop:** a frightened one may let go, fall into the ferns and run.

## Rules for building it

- Must not beat hunting on the ground as food.
- Only on trees near you, a handful at a time, so the frame rate stays the same.
- They must be visible: light ones on dark bark, and a rustle as they move.
- First slice: geckos that climb, hide behind the trunk and can be eaten. Second: the call at night and the drop.

## Technical note

- `trunksNear` in `src/30-life.js` gives the place, size and radius of each trunk. A gecko needs a tree, an angle round the trunk and a height.
- New kind in `KIND` in `src/50-game.js`, with its own step like the ones that stay still, plus the finds and the test menu.
- The strike looks for prey on the ground. It must also aim higher up.

## Sources

Read as abstracts and press releases, not full papers.

1. Arnold and Poinar 2008, Zootaxa: https://www.mapress.com/zootaxa/2008/f/z01847p068f.pdf and https://www.sciencedaily.com/releases/2008/09/080902163920.htm
2. Fontanarrosa et al. 2018 on a gecko hand in amber: https://par.nsf.gov/biblio/10092690
