# Web game first, engine later

The web game is where the gameplay is tested. If it holds up, the game could be rebuilt in a game engine for better graphics.

**Status:** direction, on hold. Set by Philipp on 24 December 2026. Not for the nightly task.

## What this means now

- **The web version answers one question:** is it fun? Every idea is judged by how it plays first, and by how it looks second.
- **Graphics stay good enough:** clear and readable, with a mood of its own. Expensive looks that a rebuild would replace anyway can wait, such as the finest detail in [Better animal models](better-models.md).
- **It has to be played by others.** One link that opens in a browser is the big advantage of the web version. A short list of questions for test players helps more than another animal.

## When a rebuild makes sense

1. A line from the first to the last life is playable from start to end. (So it is since 30 December 2026, played through by script only so far.)
2. People who don't know the game come back to it by themselves.
3. The wish list is mostly about looks, size or platforms, not about how it plays.

Until then a rebuild would mean building everything twice.

## What carries over

- **Yes:** rules and numbers, the science pages, texts, the climate ladder, the evolution tree, the way valleys are made from a number, sounds as a description.
- **No:** drawing code, shaders, animals built from tubes, the menus.

**So already now:** keep numbers in tables such as `CLIMATES`, `TRAITS` and `HERDS` instead of spreading them through the code.

## Which engine

Open, and to be compared only when the time comes. Points that matter:

- A large landscape seen from high up, with good air, haze and water.
- Valleys generated while playing.
- Sculpted, animated animals. Who makes them is a bigger question than the engine.
- Whether it should still run in a browser.
- Cost and licence.

[Journey to the sea](journey-to-the-sea.md) already names Godot as a candidate. A first test would be one valley, one animal and the flight, nothing else.
