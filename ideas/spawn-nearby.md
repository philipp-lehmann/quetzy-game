# Test menu: place animals nearby

Pick an animal in the test menu and it appears close to you, so you don't have to look for it.

**Status:** open. Asked for by Philipp on 25 December 2026. Small, fits into one run.

## How it works today

- The test menu (Shift+T) sets how many large animals there are and how often small ones appear. New ones start at the home of their herd, which can be kilometres away.
- Raptors and troodontids only come when their own rules allow it.

## Science check

Nothing to check: it is a tool, not part of the game.

## In the game

- A new group "Place nearby" with one button for each animal: tyrannosaur, Torosaurus, Alamosaurus, pachycephalosaur, crocodilian, raptor, troodontid, rival, and every small animal and fish.
- It appears in front of you, 25 m away for small animals and 60 m for large ones, turned sideways so you see it. Water animals go to the nearest water that suits them. If there is none, the menu says so.
- **Mood:** calm or angry, for animals that can be both. That makes a charge quick to test.
- "Bring the nearest one" moves an animal that exists instead of adding one.
- "Remove placed animals" takes them all away again.

## Rules for building it

- Placed animals are gone after a reload and are never saved.
- Every new animal gets its button without extra work: read the list from `HERDS` and `SMALL`.
- Never place one on top of another animal, inside a tree, or in deep water if it can't swim.

## Technical note

- `src/57-test.js`: each entry in `HERDS` has a `make(home)`. It needs a second way in, with a place instead of a home. Herd animals still need a herd to belong to, or they walk back home at once.
- The builds profit too: `tools/playtest.py` could use the same function to set up a scene.
