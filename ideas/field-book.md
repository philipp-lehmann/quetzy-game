# One field book with tabs

Field notes and accomplishments in one window, with tabs to turn through: Events, Animals, Plants, Places, Notes.

**Status:** done on 26 December 2026. Tabs, notes and hints are in `src/57-book.js`, the test menu in `src/57-test.js`. Placing animals nearby is a page of its own.

## How it worked before

- Field notes and accomplishments are two windows, `#notes` and `#finds` in `src/index.html`. The notes have a button that leads to the accomplishments.
- **Field notes** list every note. The ones you have not found say "Not yet seen", some with a hint such as "Get close to the herd". The list gets longer with every new animal.
- **Accomplishments** are one long page with four parts: Animals, Plants, Places, Events. Each part counts "3 of 17".
- Notes belong to a life. Accomplishments also remember other lives: colour for this one, grey for another, an outline for never.

## Science check

Nothing to check.

## In the game

- **Five tabs** in this order: Events, Animals, Plants, Places, Notes. Each has its own count.
- **Notes show only what you have discovered,** the newest first. At the end stands "12 of 38 discovered".
- **The hints of the missing notes would be lost.** Keep one of them under the count, a different one each time you open the book. So you still know what to look for next.
- **Turning pages:** left and right arrow keys, left stick or D-pad to the side on a controller, a swipe on touch. A click on a tab works too. Up and down scroll.
- The book opens where you left it. If something new was found since then, that tab has a small dot.
- J and the button on the screen open it on Notes, K and the Accomplishments buttons on Events. The same key closes it.

## The same tabs in the test menu

Asked for by Philipp on 25 December 2026. The test menu (Shift+T) is one long list of sliders today.

| Tab | What is on it |
| --- | --- |
| Valley | Day and time, the climates |
| You | Your condition, how fast it changes |
| Small animals | How often each kind appears |
| Large animals | How many of each, how often hunters come |

- It opens on the tab you used last. "Animals and speeds back to normal" still works for all tabs at once, not only the open one.
- [Placing animals nearby](spawn-nearby.md) gets its place on the two animal tabs.
- **Sliders need the left and right arrow keys themselves.** While a slider has the focus, arrows move the slider. They turn the page once the focus is on the tabs. On a controller the same rule holds for the stick and D-pad, and the shoulder buttons LB and RB always turn the page, here and in the field book.

## Rules for building it

- Build the tabs once and use them for both windows, so that they look and work alike.

- From the title screen there may be no life yet. The tabs with pictures still show what earlier lives saw, and Notes says that they belong to a life.
- Links in the notes must stay reachable with the controller: up and down move between them, left and right turn the page.
- Tabs must fit on a narrow phone, without a row that has to be pushed sideways.
- Screen readers get real tabs: `role="tablist"`, and the focus moves with the arrow keys.
- Draw only the pictures of the open tab. That also makes it open faster.

## Technical note

- `drawNotes` is in `src/60-main.js`, `drawFinds` and `openFinds` in `src/56-finds.js`, the controller in menus is `padMenu` in `src/55-gamepad.js`. In menus, sideways and up and down do the same there so far: both move the focus.
- The newest note first works already for the life you are in, because `notes` keeps the order in which they were found.
- The hints sit in `drawNotes`. Animals added later have none, so write the missing ones.
