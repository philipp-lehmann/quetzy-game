# Five levels, five problems

Every generation is a level. Growing up from the start again and again gets repetitive, so each valley sets one problem of its own, and you grow a little faster in each.

**Status:** part done on the branch `idea/storyline`: the time played in each generation is counted (28 December 2026). On 26 December 2026 Philipp had the same thought: growing up again and again could feel repetitive. The same evening Philipp put levels 5 and 6 together. On 27 December 2026 Philipp set the difficulty of each level. The problems and numbers are Claude's suggestions. Belongs to [A valley that changes](changing-valley.md), [A valley that connects](connected-valley.md), [Lifestyles](evolution-by-lifestyle.md) and [The ending](the-ending.md).

## How it works today

- The climate changes with each generation, but the goals stay the same: drink, hunt, launch, grow, dance, nest.
- To become adult at 8 m, an average hatchling has to eat about 275 food (`GROWTH` in `src/50-game.js`), about a fifth more than before growth was slowed on 26 December 2026. That is some 24 good catches. The young grow fastest.
- The eggs take 150 seconds at Egg Island, 120 at the West Shore and 195 at High Shelf.
- The seconds played in each generation are counted silently since 28 December 2026 (`P.stats.lived` in `src/58-tally.js`), in the valley or asleep, not in menus or scenes. They stand in the test menu under "You". Lives from before start at zero.
- Nobody has timed a whole life yet. Rough estimate with today's growth: 35 to 45 minutes for each generation, 20 to 25 of them until you are adult.

## The difficulty, level by level

Decided by Philipp on 27 December 2026:

| Generation | Valley | What it is like |
| --- | --- | --- |
| 1 | Wetlands | Plenty of food, easy. Learn, live and mate |
| 2 | Green valley | Thunderstorms, the first cold nights, and hunters that stalk you at night. Still plenty of food |
| 3 | First drought | Large Quetzalcoatlus hunt you. Less food, more rivalry, strong opponents for mating |
| 4 | Drylands | You have to survive actively: steal food from bigger animals, or find it in niches such as scorpions and small pterosaurs |
| 5 | Ash years | Hard, with the sad ending |

What that changes against the game as it is (read from the code on 27 December 2026):

| Generation | Today | To build |
| --- | --- | --- |
| 1 | Storms are more likely here than in the green valley (0.5 against 0.42). Packs and raptors hunt at night from the first life on. Three banks have an owner that attacks small animals | Rain without lightning. No night hunters that come for you, owners only threaten. Mild nights |
| 2 | Nights cool as in every normal valley, storms come and go | Storms with lightning as an event, nights cold enough to look for a roost or a sheltered place. Troodontids and raptors stalk you: signs first, then the attack |
| 3 | Owners never leave their bank. Only a male meets a rival at the dance, at most one, and always equally strong | One or two large ones that roam and hunt you while you are small, and give up at cover or once you are big. Less small prey, more banks with an owner. A stronger rival |
| 4 | Fish, minnows and lizards are more frequent than in the green valley (1.5 to 1.8 times) | Turn that round: little small prey. Food is at a tyrannosaur's kill, in other animals' bills, under the scorpions' stones and on the ledges of the small pterosaurs |
| 5 | About half the small prey, and fewer hunters | Eruption, ash fall and shelter, little food, then the ending |

- One table, a row for each generation, next to `HARD` in `src/49-difficulty.js`. The chosen difficulty multiplies it, so Easy stays easy in the ash years too.
- It counts for the generation, not the climate, so endless play and the test menu can stay calm.
- **Suggested by Claude:** a female meets a strong rival female in generation 3, so that the level is the same for both.
- Every new danger warns before it hurts, the first time more clearly.

## The problems

One each, fitted to Philipp's levels. The usual goals stay, but in later generations they are only mentioned if you get stuck.

| Generation | Valley | The problem | What solves it | New skill |
| --- | --- | --- | --- | --- |
| 1 | Wetlands | **Get across.** The dancing place and the nest island lie behind wide water, and warm air is weak above it. No danger, only a way to find | Hop from islet to islet, and use the two steady thermals | Flying |
| 2 | Green valley | **Get through the night.** Cold, storms, and something follows you in the dark | Reach a roost before dusk, stay low in a storm, lay bait for the pack or scare it off | Roosting, bait and scare calls |
| 3 | First drought | **Too many of your own kind.** Large ones hunt you, the last good water has an owner, and the partner has another admirer | Use cover while you are small, let the herd drink first, grow past the owner, outlast the rival | Reading others, and standing your ground |
| 4 | Drylands | **Nothing comes to you.** Hardly any small prey, long ways, hot days | Take a kill from the tyrannosaur with a trick, rob a loaded bill, turn to scorpions and ledge nests, carry food | Stealing, and the niches |
| 5 | Ash years, then the impact | **The mountain, and then: stay or go.** Little food, dim light, and a volcano that never stops. Ash and glowing pieces fall now and then. You find a partner, and the impact comes | Watch the animals and find shelter in time. For the second part there is no solution | Shelter, and letting go |

## Each problem, four ways

So that the problems fit every [lifestyle](evolution-by-lifestyle.md) and a second line plays differently from the first:

| Generation | River hunter | Hill explorer | Scavenger | Puzzle solver |
| --- | --- | --- | --- | --- |
| 1 Get across | Wade and swim along the shallows, eating on the way | Find the steady thermal and glide over | Follow the birds to the next bank | Use the islets with the wind |
| 2 Through the night | Sleep on an islet, where no pack comes | A high roost, reached before dusk | Eat what the pack left, at first light | Bait for the pack |
| 3 Too many of your own | Take the fish trapped in the last pools, before the owner is back | Water high in the gullies that nobody holds | Steal while the owner sleeps | Send the herd in first |
| 4 Nothing comes to you | Live at the deepest pool that is left | Rob the ledges, and ride warm air from water to water | Go from kill to kill | Lead the tyrannosaur into the Torosaurus |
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
- First slice: measure. Count the time played in every generation (`P.stats`), show it in the test menu (done, showing it with the saves is left), and set the growth from real lives instead of guesses. Second: faster growth. Third: one problem at a time, starting with the second valley.
