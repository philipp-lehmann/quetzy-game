# A calmer display on phones

Small screens get crowded. Icons instead of words, the bars at the top, and only one place where messages appear.

**Status:** done on 27 December 2026, on the branch `idea/mobile-display`. Asked for by Philipp the same day.

## What was built

- **Narrow layout** (class `compact` on the page): on touch screens, and in windows up to 760 pixels wide or 480 high. Not with a controller on a large screen.
- **Icons** for Map, Field book and Pause, 44 × 44 pixels. The words stay for screen readers.
- **Health, food and water** at the top left with a heart, a fish and a drop. Wing, rest and cold appear beside them when they matter. Day and wind are at the top right.
- **Controls** moved down into the corners, about 90 pixels, since nothing stands below them any more.
- **One place for messages** (`src/57-message.js`), on large screens too. In this order: a dance or a fight, what was just said, warnings about your state, finds, then the goal. Larger news stays at least 2.2 seconds, unless something hunts you, and comes back after a short line.
- **The goal** stays on large screens. On phones it goes away after 12 seconds and stands in the pause menu. A nest always stays.
- **The Act button** shows what it does, with "hold Act" below when you have to hold it.
- **Checked** at 320 × 568, 390 × 844, 740 × 360 and 1280 × 720, in a simulated browser, not on a real phone yet.

## What Philipp asked for

- Icons for Map, Field book and Pause.
- Health, food and water at the top.
- Only one position for messages. Today the same text sometimes stands at the top left and in the middle at once.

## How it was before

Measured on 27 December 2026 at 390 × 844 (upright) and 740 × 360 (sideways), in `#hud` in `src/index.html`.

- **Buttons:** "Map", "Field book" and "Pause" are words. Together they take 228 pixels, more than half the width of an upright phone. They are 36 pixels high, a little small for a thumb.
- **Bars:** bottom left, below the stick, where the left thumb covers them. The prompt stands right beside them.
- **Messages in four places:** the goal or the scene's text at the top left (`#goal`), large text in the middle (`#say`), a first-time find (`#found`), and prompts and hints at the bottom (`#ask`). The name of what you look at (`#tag`) is a fifth, but belongs to the animal.
- **Said twice:** a scene shows its title and text at the top left and in the middle. On an upright phone the two together cover the upper third.

## In the game

- **Top row on phones:** bars on the left, day and wind small in the middle, three icon buttons on the right. The bars get a small sign each (heart, fish, drop) instead of a word.
- **Icons:** a folded map, a book, two bars for Pause. At least 44 × 44 pixels to touch, with the word kept for screen readers.
- **One place for messages:** under the top row. One message at a time, the most urgent first: danger, then prompts, then goals and scenes, then finds and field notes. The others wait their turn or are dropped if they are out of date.
- **The goal** shows for a few seconds when it changes, then goes away. It can be read again in the pause menu.
- **The prompt for what Act does** could move onto the Act button itself ("Drink", "Rest"). Then it needs no line of its own.
- **On a computer:** the double text goes too. Icons and the new top row are for small screens first.

## Rules for building it

- Test upright and sideways, with a notch, and with a gamepad connected.
- A warning must never wait behind a find.
- The three steps of [Hide the display](hide-hud.md) keep working. "Only what matters now" stays the calmest one that still warns.
- The middle of the picture stays free. [Effects you feel](screen-effects.md) needs that too.
- First slice: icons, bars at the top and no double text. Second: one queue for all messages. Third: the prompt on the Act button.

## Science check

Nothing to check.
