# Turtles worth the risk

A turtle is a good meal behind a shut shell. Opening one takes time, and crocodilians live where the turtles do.

**Status:** open. Asked for by Philipp on 24 December 2026.

## How it works today

- A turtle gives 15 food, more than almost anything else a young animal can catch. It hardly moves, and one strike swallows it, shell and all.
- Turtles appear at random at the edge of any water around you, two at most.
- There are few crocodilians. The first valley tries seven fixed spots, and in a test five animals came up for about 2 km² of water. From a random spot on the bank the nearest one was 670 m away, and only one bank spot in twenty had one within 100 m.
- They hit a young animal hard (up to 58), but a grown one only lightly (13). Once you are nearly grown they ignore you beyond nine metres.

## Science check

- **Supported here:** crocodilians and turtles both lived in this valley, see [More predators](more-predators.md). The only turtle on the species list is an unnamed softshell [1]. Softshells have a leathery rim, so a hard, domed shell is a stretch. Say so in the field note.
- **Supported elsewhere in Texas:** crocodile relatives ate turtles. At a site in Arlington, about 95 million years old, 17 of 29 shell pieces examined had tooth marks [2].
- **Supported in living birds:** eagles and bearded vultures drop turtles on rocks, and ravens turn them over and get in near the hind legs [3].
- **Guess:** that Quetzalcoatlus opened turtles at all.

## In the game

**Opening a turtle**
- Strike picks it up, shut. It stays in the beak like a mussel.
- **Hold strike** to work it open: about four seconds for a young animal, two for a grown one. Let go and you keep what you have done so far.
- It rocks in the beak, the shell creaks, and a small ring shows how far you are. Your head is down, you can't run, and the noise carries.
- **The quick way:** take it up and drop it on rock, as with a mussel.
- A short strike throws it down. On soft ground it walks off again.

**Crocodilians where the turtles are**
- Turtles gather at fixed basking places: a dozen sandy banks and logs, always the same ones in a valley, shown by several turtles in a row.
- At each of them live one or two crocodilians. That makes about three times as many as now, and they are where you want to be.
- They notice the noise of a cracking shell and creep closer. Ripples and turtles sliding into the water warn you.
- They catch turtles too. A place where the turtles have all gone is a warning.
- **A threat for the grown as well:** about 25 damage instead of 13, and they no longer lose interest in you while you hold a turtle.
- **The safe way:** catch it, carry it away from the water, open it there.

## Controls

- On a controller strike is X, so "hold X" and "hold strike" are the same. Click or F on the keyboard, the strike button on touch.
- This does not clash with [Carry food](carry-food.md) if one rule holds everywhere. While you catch something that can be swallowed, holding strike keeps it in the beak. A shut animal, mussel or turtle, always stays in the beak. With a shut animal in the beak, holding strike opens it.
- E stays free for drinking, feeding and swallowing.

## Rules for building it

- The start stays kind: no crocodilian within 170 m of Heron Bend, as now, and side streams stay free of them.
- Never two crocodilians attacking at once. Every attack shows ripples first.
- Drinking must stay possible at quiet banks. Most of the shore stays free.
- Check the numbers in all climates. In the drylands little water is left, so fewer there.
- First slice: more crocodilians, at fixed turtle places, and their damage. Second: opening a turtle by holding strike.
- Build the holding together with, or before, [Carry food](carry-food.md), so both use the same code.

## Technical note

- Crocodilians are placed in `populate` and moved in `stepCroc` in `src/50-game.js`. Turtles come from `spawnCritter`.
- Holding, throwing and dropping a shut animal is `P.shell` in `src/54-shells.js`. Strike is only a single press so far, `beginStrike`. A held one needs its own state in `src/55-gamepad.js` and `src/60-main.js`.
- `P.din` already makes the crack of a mussel carry. Let crocodilians hear it.

## Sources

Read as overviews and press reports, not full papers.

1. Species list on Wikipedia: https://en.wikipedia.org/wiki/Javelina_Formation
2. National Geographic on the Arlington crocodile: https://www.nationalgeographic.com/science/article/the-nutcracker-croc-of-cretaceous-texas
3. Biology Insights on birds that eat turtles: https://biologyinsights.com/do-birds-eat-turtles-from-eggs-to-adults/
