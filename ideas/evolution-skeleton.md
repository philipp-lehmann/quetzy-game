# The evolution tree as a fossil skeleton

Show the inherited steps on the animal itself: a skeleton pressed into stone, whose bones grow longer or thicker with every step.

**Status:** open. The end titles have such a skeleton since 29 December 2026 (`src/58-fossil-bones.js`), which could serve here too. Asked for by Philipp on 24 December 2026.

## How it works today

The evolution screen (`drawTree` in `src/58-evolve.js`) shows five branches of three steps as diamonds with labels, half filled for half a step. It is clear, but abstract: nothing shows what a step does to the body.

## Science check

- **Supported:** the parts that change, as places on the skeleton. The humerus of Quetzalcoatlus carries large crests where the flight muscles attached [1].
- **Supported:** how the body was put together, mostly from the smaller species. The giant one is known only from a few wing bones [2]. A complete giant skeleton in one slab would be invented.
- **Guess:** the steps themselves. Such changes take many thousands of years, which fits the time that passes between two lives in the game.

## In the game

- **The picture:** a flattened skeleton seen from the side, one wing spread, dark bones on pale stone, slightly cracked. Drawn as a schematic, not as a photo.
- **Each branch has its place:**

| Branch | What changes on the skeleton |
| --- | --- |
| Wings | The wing finger gets longer |
| Chest | The breastbone gets deeper, the crest on the humerus larger |
| Eyes | The eye socket gets larger |
| Legs | Thigh and shin get longer and thicker |
| Hunger | No bone shows it. Suggested: the outline of the belly as a stain in the stone |

- **Before and after:** choosing a step shows the new bone solid and the old one as a thin outline behind it.
- **Inherited steps** keep a coloured bone. Steps still to come are only scratched in.
- **Later** (built on 29 December 2026, see [The ending](the-ending.md)): the finished skeleton of a line could close its story, as the picture for "what stays after the end" in [A valley that changes](changing-valley.md).

## Rules for building it

- The tree stays readable: names, order and what a step does must not get lost. The skeleton replaces the diamonds only if it is at least as clear. Otherwise it stands beside them.
- Differences are exaggerated so that one step is visible at a glance.
- Works with keyboard, touch and controller, and fits a phone.
- First slice: the skeleton as a picture next to the tree, reacting to the chosen step. Second: choosing directly on the bones.

## Technical note

- Draw it as SVG from a list of joints and bone widths, so length and thickness are plain numbers per level of `trait(k)`.
- The body in the game does not change with the steps today. If the skeleton shows longer wings, the animal should get them too. That touches `src/40-creatures.js` and fits [Better animal models](better-models.md).

## Sources

Read as search excerpts, not full papers.

1. UC Berkeley on the 2021 Quetzalcoatlus papers: https://news.berkeley.edu/2021/12/07/fleshing-out-the-bones-of-quetzalcoatlus-earths-largest-flier-ever
2. Padian et al. 2021, Functional morphology of Quetzalcoatlus: https://doi.org/10.1080/02724634.2020.1780247
