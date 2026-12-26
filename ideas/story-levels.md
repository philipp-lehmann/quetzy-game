# Five levels, five problems

Every generation is a level. Growing up from the start again and again gets repetitive, so each valley sets one problem of its own, and you grow a little faster in each.

**Status:** open, to be built on the branch `idea/storyline`. On 26 December 2026 Philipp had the same thought: growing up again and again could feel repetitive. The same evening Philipp put levels 5 and 6 together. The problems and numbers are Claude's suggestions. Belongs to [A valley that changes](changing-valley.md), [A valley that connects](connected-valley.md), [Lifestyles](evolution-by-lifestyle.md) and [The ending](the-ending.md).

## How it works today

- The climate changes with each generation, but the goals stay the same: drink, hunt, launch, grow, dance, nest.
- To become adult at 8 m, an average hatchling has to eat about 275 food (`GROWTH` in `src/50-game.js`), about a fifth more than before growth was slowed on 26 December 2026. That is some 24 good catches. The young grow fastest.
- The eggs take 150 seconds at Egg Island, 120 at the West Shore and 195 at High Shelf.
- Nobody has timed a whole life yet. Rough estimate with today's growth: 35 to 45 minutes for each generation, 20 to 25 of them until you are adult.

## The problems

One each. The usual goals stay, but in later generations they are only mentioned if you get stuck.

| Generation | Valley | The problem | What solves it | New skill |
| --- | --- | --- | --- | --- |
| 1 | Wetlands | **Get across.** The dancing place and the nest island lie behind wide water, and warm air is weak above it | Hop from islet to islet, and use the two steady thermals | Flying |
| 2 | Green valley | **Somebody was here first.** The good banks are taken, and packs watch your nest | Grow past the owner, or steal and get away. Lay bait for the pack | Bait and scare calls |
| 3 | First drought, later Ferns | **One water for all.** Few pools are left, with crocodilians in them and hunters in the cover | Send someone else in first, feed the crocodilian, come when the herd drinks | Reading other animals |
| 4 | Drylands | **Long ways.** Food and water are far apart, and the days are hot | Plan flights by the warm air, carry food, take a kill from the tyrannosaur with a trick | Carrying and tricking the big ones |
| 5 | Ash years, then the impact | **The mountain, and then: stay or go.** Little food, dim light, and a volcano that never stops. Ash and glowing pieces fall now and then. You find a partner, and the impact comes | Watch the animals and find shelter in time. For the second part there is no solution | Shelter, and letting go |

## Each problem, four ways

So that the problems fit every [lifestyle](evolution-by-lifestyle.md) and a second line plays differently from the first:

| Generation | River hunter | Hill explorer | Scavenger | Puzzle solver |
| --- | --- | --- | --- | --- |
| 1 Get across | Wade and swim along the shallows, eating on the way | Find the steady thermal and glide over | Follow the birds to the next bank | Use the islets with the wind |
| 2 Somebody was here first | Drive the owner off, or outgrow it | Nest high up, where no pack comes | Steal while the owner sleeps | Bait for the pack |
| 3 One water for all | Take the fish trapped in the last pools | Find water nobody else reaches, high in the gullies | Wait for what dies at the edge | Send the herd in first |
| 4 Long ways | Live at the deepest pool that is left | Ride the strong warm air from water to water | Go from kill to kill | Lead the tyrannosaur into the Torosaurus |
| 5 The mountain | Shelter behind a waterfall | A ledge on the far side of the ridge | Follow the animals that flee | Read the signs a day earlier |
| 5 Stay or go | There is only one question, and it is the same for all | | | |

## Growing faster

- Suggested growth compared with today: 1 ×, 1.15 ×, 1.3 ×, 1.5 ×, and 1.7 × in the last life.
- Estimate with it: 35 to 45 minutes for the first, 28 to 35 for the next three, and 40 to 55 for the last: about 25 to grow up under the eruption, then the partner, the impact and 10 to 20 minutes in the wasteland. Whoever stays with the partner is done sooner. In all roughly 2.5 to 3.5 hours. If that is too long, raise the growth factors, not the base.
- The first generation stays as it is: there, growing up is the story.
- In [Endless play](endless-play.md) growth stays as it is today.

## Rules for building it

- The problem shows itself in the valley: a wide water, a taken bank, a crowd at the last pool. One sentence at the start, no quest list.
- **Always a second way.** Whoever ignores the trick needs more time or patience, but gets through.
- Each problem prepares the next one, and the volcano prepares the strike in the same life.
- A scene in the test menu for each of the five.
- First slice: measure. Count the time played in every generation (`P.stats`), show it with the saves, and set the growth from real lives instead of guesses. Second: faster growth. Third: one problem at a time, starting with the second valley, after the bait of the connected valley is built.
