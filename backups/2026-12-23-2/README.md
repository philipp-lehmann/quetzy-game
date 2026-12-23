# Quetzy game

Open world survival as Quetzalcoatlus. Open `index.html` in a browser. It needs no server and no internet.

Play with keyboard and mouse, touch, or an Xbox controller. The title screen lists the controls for whichever you last used.

The game code is in `src/`. Files are joined in name order, so they share one scope. After a change, rebuild `index.html` with Node 18 or newer:

    node build.mjs

| File | Contents |
| --- | --- |
| `src/index.html` | Page, styles, title screen, HUD, panels |
| `src/10-core.js` | Maths, noise, valley terrain |
| `src/20-render.js` | Renderer, light, ground, water, clouds |
| `src/30-life.js` | Plants, thermals, weather, particles |
| `src/40-creatures.js` | Animal bodies and poses |
| `src/50-game.js` | Flight, walking, prey, predators, goals, field notes |
| `src/52-raptors.js` | Raptors that shadow you by day |
| `src/55-gamepad.js` | Controller input, menu navigation, rumble |
| `src/58-lives.js` | Save slots |
| `src/60-main.js` | Sound, input, HUD, camera, saving, main loop |

`python3 tools/playtest.py` runs a quick automatic play-test. It needs Python with Playwright, and Chrome or Chromium.

Progress is saved in the browser, in four slots. `vendor/` holds three.js 0.170.0 (MIT) and the fonts Anybody and Instrument Sans (OFL) with their licences.

Ideas for what comes next, each with a science check, are in [`ideas/`](ideas/README.md). What changed when is in [`CHANGELOG.md`](CHANGELOG.md).
