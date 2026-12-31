# Effects you feel

Rain on the lens, a jolt when you crash, spray and dust: the picture itself shows what happens to you.

**Status:** open: nothing of the list below is built yet. The plain shake is older than this page. Asked for by Philipp on 26 December 2026 ("raindrops on screen, camera shake when crashing, other such effects"). The other effects in the list are Claude's suggestions.

## How it works today

- The camera already shakes on hard landings, bites, heavy steps, roars and eruptions (`shake` in `src/50-game.js`). It is a short, even tremble. A crash feels hardly different from a rough landing.
- In fast flight the view already widens (`fovX` in `src/60-main.js`), and lightning brightens the sky.
- When you are hurt, the edge of the screen turns red. A controller rumbles.
- Rain falls as lines around you, but nothing of it reaches the lens. Diving into water splashes, and the picture stays dry.
- At night the picture is nearly grey, bright close to you and dark further away (`qFade` in `src/20-render.js`).

## Science check

Nothing to check. The effects belong to the camera, not to the animal.

## In the game

- **Rain on the lens:** drops land, bend the picture a little, run down and dry. More in a storm, streaming backwards in fast flight, none under dense trees.
- **Water:** after swimming, a splash or a waterfall, a sheet of water runs off and a few drops stay.
- **Crash:** one hard jolt in the direction of the impact, then it swings out. Dust or mud on the lens, a short moment of blur, and muffled sound. Its strength follows the damage.
- **Speed:** in a steep dive the view widens a little (it does so already) and the edges blur.
- **Wind and storm:** gusts push the camera softly. Lightning blinds for a blink.
- **Cold and heat:** a little frost at the edge when you are badly chilled, shimmering air over hot ground at noon.
- **Near death:** colours fade and the heartbeat is heard, in addition to the red edge.

## Rules for building it

- **You must still see.** The middle of the picture stays clear, and no effect hides a warning, a hunter or the place where you land.
- **Short and rare.** An effect that is always there is soon only in the way.
- **A setting:** full, less, off. With "reduce motion" switched on, no shaking, no widening and no blur from the start.
- The display (bars, map, menus) stays sharp and still.
- Photo mode shows drops only if you want them.
- First slice: drops on the lens and the jolt of a crash. Second: water, dust and speed. Third: the rest, one at a time.

## Technical note

- So far the picture is drawn straight to the screen. Bending it needs one extra pass over the finished picture, which costs time on phones. Try drops as a light layer over the canvas first, and use the extra pass only on high graphics.
- `shake` is one number for everything. The jolt needs a direction and a spring of its own, so that steps and roars keep the shake they have.
- `weather.rain` says how hard it rains, `touchDown` in `src/50-game.js` knows the speed of an impact.
- Measure the frame rate with and without, in a storm over the forest.
