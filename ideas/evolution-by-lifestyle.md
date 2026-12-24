# Evolution by lifestyle

How you live decides what your line becomes. Fly a lot, nest high up, wade all day, and your young lean that way.

**Status:** on hold, for later (Philipp, 24 December 2026). One decision is open, see below. Asked for by Philipp on 24 December 2026 as an alternative to choosing on the tree.

## How it works today

After hatching you pick one free step on the evolution tree. How you lived makes no difference.

## Science check

- **Avoid:** passing on what a parent trained. A parent that flies a lot does not hatch young with longer wings.
- **Supported in general:** selection. In a line that lives high up, those who cope with it raise more young, over thousands of years. Many thousands of years pass between two lives here, so the game can say "your line lived in the heights", not "you flew a lot".

## In the game

| Lifestyle | Branch |
| --- | --- |
| Long glides and thermals | Wings |
| Much flapping, launches, cold high nest sites | Chest |
| Finding hidden or distant prey | Eyes |
| Walking, running, stalking on foot | Legs |
| Long times with little food or water | Hunger |

- **Nest site counts:** Egg Island, West Shore and High Shelf each push a branch. It is one clear choice per life, so it should weigh the most.
- **You can see it coming:** the evolution screen shows during the life which way it leans.

## The decision

1. **Suggested: lifestyle shapes the offer.** After hatching you choose between three steps, and your life decides which three. You keep the choice, and every life plays into it.
2. **Lifestyle decides alone.** Closest to the idea, but five steps per line are few, and an unwanted one feels like a punishment.
3. **Lifestyle as a bonus.** The tree stays as it is, and the strongest lean adds half a step. Simple, but adds numbers.

## Rules for building it

- No grinding: flapping in circles must not pay. Count what succeeded (prey caught, distance covered, nights survived), with a limit per day.
- Never a trap: the branch that helps in the next climate is always within reach.
- Hunger must not reward starving yourself on purpose.
- First slice: count silently and show the lean on the evolution screen, without any effect. Then see whether it matches how a life felt.

## Technical note

Needs counters in the save, set back at hatching. The nest site is already known. Offers go through `openTraits` in `src/58-evolve.js`. The steps can be shown on [the fossil skeleton](evolution-skeleton.md) either way.
