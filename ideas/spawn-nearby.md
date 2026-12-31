# Test menu: place animals nearby

Pick an animal in the test menu and it appears close to you, so you don't have to look for it.

**Status:** done on 26 December 2026. Asked for by Philipp on 25 December 2026.

## How it worked before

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

## As built

- The tab "Place" in the test menu, `src/59-place.js`. Checked against the game of 26 December: still fits.
- **Distance:** small animals stand about 11 m away, because at 25 m you can't make out a lizard. Large ones stand 20 to 60 m away, by length. Angry ones stand 22 m away, or a charge would end before it reaches you.
- **Water animals** go to the nearest water within 190 m, small ones within 110 m. A crocodilian can be too far off to come for you: stand at the bank first.
- Raptors leave at night and near roosts, as always. The menu says so.
- Finds and field notes from placed animals count for the life you are in.
- A placed animal that you kill is not replaced.

## Technical note

- `src/57-test.js`: each entry in `HERDS` has a `make(home)`. It needs a second way in, with a place instead of a home. Herd animals still need a herd to belong to, or they walk back home at once.
- The builds profit too: `tools/playtest.py` could use the same function to set up a scene.
