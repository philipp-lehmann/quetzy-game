# A picture-book look

Try the whole valley in calm, flat colours, in the spirit of Untitled Goose Game.

**Status:** open. Asked for by Philipp on 25 December 2026 as a stylistic exploration on a branch: `idea/picture-book-look`. It is not merged unless Philipp chooses it. The branch does not exist yet.

## How it works today

- The game aims for a natural look: noise and fine patterns on ground and skin, soft haze, film-like colours, reflections on water, light that changes with the hour.
- All of it is made by code in `src/20-render.js`, `src/30-life.js` and `src/40-creatures.js`. There are no image files to repaint, which makes a trial cheap.

## Science check

Nothing to check. Colours were a guess before and stay one.

## What makes that look

Players who took it apart describe flat colours, colour set on the surface itself with hard borders, and very faint shadows [1]. A review points out that characters are nicely shaded but have few features, and that there is no display over the picture [2].

- Few colours per object, with a clear edge between them.
- Shape tells you what a thing is, not its surface.
- Muted, friendly greens and warm neutrals, and one strong colour for what matters. Here that would be your crest.

## In the game

- **First slice, a look and nothing else:** a switch "Look: natural / picture book" on the branch. Flat ground colours by zone, no noise, two or three tones on the animals, paler shadows, simple water, clear sky bands.
- **Deliver pictures first:** the same six views in both looks, by day, at dusk, in the air, with a tyrannosaur, at the nest and in the ash years. Then a copy to try.
- **Second slice, only if Philipp likes it:** rounder shapes, simpler trees, faces with fewer features, matching title screen and panels.
- **Maybe more than colour:** that game is also funny. A bit of mischief, such as stealing a fish from a rival, would fit, but is an idea of its own.

## Rules for building it

- Our own style, only inspired by it: no copied models, colours by the number, logo, music or lettering.
- You must read the valley as well as before: water depth, thermals, distance and hunters in cover. If flat colours hide a hunter, it needs a stronger outline or colour.
- All climates and hours must work, also night and ash.
- It must be at least as fast as now.
- Do this **before** [Better animal models](better-models.md): if the look changes, fine skin and scales would be wasted work.

## Technical note

- One value for the whole shader (`uFlat`, 0 to 1) that turns down noise and patterns and steps the light is enough for a first picture. Then replace the colours in one table, as the climates already do with `swap`.
- The far mountains, the plants and your own skin have separate shaders. All of them need the switch, or the picture falls apart.
- [Hide the display](hide-hud.md) helps to judge it.

## Sources

1. Discussion among game artists: https://forums.polycount.com/t/untitled-goose-game-rendering/165211
2. Game Developer on its unified theme: https://gamedeveloper.com/design/untitled-goose-game-the-importance-of-having-a-unified-theme
