# Your animal in the saved lives

Pick a slot and see the animal that lives in it, standing in the valley on the right.

**Status:** done on 24 December 2026, in `src/59-portraits.js`. Asked for by Philipp on 24 December 2026.

## How it was before

- **Saved lives** is a sheet on the left with four slots as text: day, generation, wingspan, nearest place, time saved. The 3D valley is visible to the right of it.
- Each save already holds what a portrait needs: `sex`, `crest`, `body` and `grow`. Nothing new has to be stored.

## Science check

- Nothing new. It uses the model from the game, so it improves along with it.

## In the game

- The slot you hover, touch or select shows its animal on the right, in 3D: right sex, colours and size.
- It stands in a calm pose, breathes, looks around, and turns slowly.
- Size must be readable. Keep the camera distance the same for all slots, so a hatchling looks small beside a grown one.
- Changing slots swaps the animal with a short, soft change. An empty slot shows only the valley.
- When the page opens, the life played last is shown.

## Rules for building it

- One model at a time. Dispose of the old one, so that switching does not eat memory.
- Looking at a slot must not change the paused life or its save.
- On narrow screens the sheet covers the view. Show a small still picture in the slot instead, made with `shoot` in `src/56-finds.js`.
- Works with keyboard and controller focus, not only with a mouse.

## Technical note

- Slots are drawn in `drawLives` in `src/58-lives.js`. The view already slides beside the sheet through `setViewOffset` in `src/60-main.js`.
- Build it before or together with [Your largest on the title screen](largest-on-title.md). Both need a second animal made from saved looks.
