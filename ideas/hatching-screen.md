# A loading screen for hatching

When you hatch into a new valley, you see the inside of the egg opening, not the loading bar from the start of the game.

**Status:** done on 26 December 2026, and replaced the same day: the 3D valley now stands behind the words, like on the title screen. A new generation circles the nest, a new game flies over the valley. Since 29 December 2026 the flights in are about half as long, as Philipp asked. See `src/58-flights.js` and `src/09-land.js`. The page below describes the first version, the inside of an egg.

## How it worked before

- The land is worked out once while the page loads. Moving to another valley saves, reloads the page and lives on there: `travel` and `arrive` in `src/58-valleys.js`.
- During the trip the title screen comes back with its loading bar. Only the line under it changes: "Many thousands of years pass" or "Back to your valley".
- The same bar shows when the game starts, when you hatch, when you load a saved life in another valley and when you change the climate in the test menu.

## Science check

- **Supported in other pterosaurs:** an egg from the Yixian Formation in China is so well preserved that its shell seems to have been soft and leathery [1]. So the shell tears and folds, it does not crack into pieces like a hen's egg.
- **Unknown:** colour and pattern of the eggs of Quetzalcoatlus. None has been found.

## In the game

- **Hatching:** warm dark light through a shell. The light grows, the animal inside moves, a tear opens as loading goes on. At the end the shell gives way and you see the valley from the nest.
- **A few words on the way:** the generation, the trait you passed on, and what the valley is like now. Nothing that has to be read in a hurry.
- **Back to a saved life:** a calm picture of its own, for example the outline of the valley with the name of the last place. No egg, because nobody hatches.
- **Starting the game:** stays as it is, with the title and the bar.

## Rules for building it

- The new screen has to be there from the first moment after the reload. The title must not flash up before it: decide by the note about the trip in `sessionStorage`, before the first picture is drawn.
- The tear follows the real progress (`progress` in the code), so it never lies about how long it takes.
- Loading must not get slower. Draw it with styles or a small canvas, not with the 3D scene, which is not ready yet.
- With "reduce motion" switched on, the light grows and nothing shakes.
- If loading fails, the usual message must still appear.

## Technical note

- The bar is `#loading` in `src/index.html`, inside `#title`. `travel` also shows it for a moment before the reload: both sides need the same picture, so that it looks like one screen.
- Fits well with [First escape from the nest](first-escape.md), which would begin where this screen ends.

## Sources

Read as an abstract, not the full paper.

1. Ji et al. 2004, Pterosaur egg with a leathery shell, Nature 432: https://doi.org/10.1038/432572a
