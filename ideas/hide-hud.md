# Hide the display

One key hides everything that is drawn over the valley, so you can just look.

**Status:** open. Asked for by Philipp on 25 December 2026. Small, fits into one run.

## How it works today

- Photo mode (P) hides the display, but it also stops the game.
- `#hud` in `src/index.html` holds everything: goals, compass, clock, wind, bars, hints, warnings, the prompt for what you can do, and the touch buttons. The class `off` hides all of it.

## Science check

Nothing to check.

## In the game

- **H** switches it off and on while you play. The choice is also in the settings and is remembered.
- **Three steps:** everything, only what matters now, nothing. "What matters now" shows a bar only when it is low, and prompts and warnings only when they apply. This may turn out to be the nicest way to play.
- The first time, a short line says how to get it back.

## Rules for building it

- The touch buttons and the pause button never disappear, or phones could not be played or brought back.
- With "nothing", warnings must still be there to hear and see in the world: calls, footmarks, the red edge of the screen when you are hurt. Fair fights stay fair.
- The text of a choice you have to make, such as a call or the dance, stays visible in every step.
- Panels, the map and the title screen are not affected.
- The controller gets it too. The key is free: H is not used so far.

## Technical note

- Photo mode, dying and the title screen also switch the class `off` on `#hud`. Use a class of its own, so that leaving photo mode does not bring back a hidden display.
- Add the key to the list of keys in the game and in the README.
