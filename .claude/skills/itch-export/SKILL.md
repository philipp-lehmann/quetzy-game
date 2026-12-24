---
name: itch-export
description: Export everything needed for the itch.io page of Quetzal's Quest - tested game zip, cover (title image), banner, icon, screenshots and description. Use when asked to export, package or refresh the itch.io assets, or to prepare a web release.
---

# Export for itch.io

Makes a complete upload folder in `export/itch/`. It only writes files. It never uploads or publishes anything.

## Steps

1. Compare `page.html` and `page.md` (next to this file) with `CHANGELOG.md` and the README. Update them if a feature was added, changed or removed. Describe only what is in the game today, nothing from `ideas/`.
2. Run the export from the project root. It takes about a minute.

   ```bash
   node .claude/skills/itch-export/export.mjs
   ```

   To retake only some parts: `node .claude/skills/itch-export/export.mjs cover icon` (parts: `zip`, `cover`, `banner`, `icon`, `shots`).
3. **Look at every picture** in `export/itch/`. The script finds page errors, not ugly pictures. Check that the animal is fully visible, the title is readable, no menu or message is in the way, and the icon still works at 32 pixels.
4. If a picture is weak, change its scene: `scenes.mjs` for cover, banner, icon and the climate shots, `tools/screenshots.py` for the scenes shared with the README.
5. Report what was made, the result of the zip test, and what is left for the user: uploading, price, the question about AI use, and publishing.

## What comes out

| File | For |
| --- | --- |
| `quetzals-quest.zip` | The game. `index.html` at the top level, plus the licences |
| `cover.png` | Cover image, 630 × 500. `cover@2x.png` is the same at double size |
| `banner.png` | Optional banner for the top of the page, 1920 × 480 |
| `icon.png` | Icon, 512 × 512, also as `icon-128.png` and `icon-32.png` |
| `screenshots/` | 1920 × 1080, numbered in the order to upload |
| `description.html` | Text of the page. Paste it in the HTML view of the itch.io editor |
| `page.md` | Title, short text, tags and settings for the form |

## Good to know

- Needs Node 22 or newer, Google Chrome and `zip`. Nothing is installed.
- The zip is tested before it counts: unpacked, served to an iframe from another port as on itch.io, a life started, and checked for errors and for requests to the internet.
- `export/` ignores itself in git.
- itch.io rules, read on 24 December 2026: https://itch.io/docs/creators/html5 and https://itch.io/docs/creators/getting-started. At most 1,000 files and 500 MB unpacked, cover in the ratio 315:250, three to five screenshots recommended.
