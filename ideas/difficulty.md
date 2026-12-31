# Difficulty: Normal, Easy, Invincible

Three levels, so the valley can be a challenge, a relaxed life or a place to just fly.

**Status:** done on 24 December 2026. All factors are in one table in `src/49-difficulty.js`. Levels chosen by Philipp on 24 December 2026. A fourth level, [Hard](harder-mode.md), followed on 26 December 2026. In a story each generation also has a row of its own that is multiplied by the level, see [Five levels, five problems](story-levels.md).

## How it was before

- There is one difficulty. Damage from animals, falls and trees goes through `hurt` in `src/50-game.js`. Hunger and thirst take health directly in `survive` in `src/60-main.js`.

## Science check

- Nothing to check. The animals and the valley stay the same on every level.

## In the game

| | Normal | Easy | Invincible |
| --- | --- | --- | --- |
| Damage | as today | about half | none |
| Hunger and thirst | as today | about a third slower | still shown, never harm you |
| Stamina, tiredness, cold | as today | milder | as on Easy |
| Predators | as today | notice you later, give up sooner | still chase and knock you about |
| Nest | as today | fewer raids | as on Easy, eggs can still be lost |
| Death | yes | yes | no |

The numbers for Easy and the details of Invincible are a first guess, to be tuned by playing.

- **Choosing:** when a life begins, next to male or female. Normal is preselected, with one plain line for each level.
- **Changing:** any time in the pause menu. No penalty and no comment.
- **Saved lives:** the slot shows the level if it is not Normal.

## Rules for building it

- The level belongs to the life and is saved with it. Lives from before load as Normal.
- Normal must play exactly as it does today.
- Keep all factors in one small table, so they can be tuned in one place.
- On Invincible health never reaches zero, whatever the cause, including hunger, thirst, water and falls.
- Fits keyboard, touch and controller.
- Growth, accomplishments and the largest wingspan count on every level, unless Philipp wants it otherwise.
