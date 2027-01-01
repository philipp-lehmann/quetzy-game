# Five levels, five problems

Every generation is a level. Growing up from the start again and again gets repetitive, so each valley sets one problem of its own, and you grow a little faster in each.

**Status:** part done: the time played in each generation is counted, and the difficulty of all five levels and faster growth are built (28 and 29 December 2026). The ending is in since 30 December 2026. The five problems and the goals that change with the generation are in since 1 January 2027, see [Built on 1 January 2027](#built-on-1-january-2027-the-goals). Each generation begins with a sentence of its own. Open: the time played shown with the saves. On 26 December 2026 Philipp had the same thought: growing up again and again could feel repetitive. The same evening Philipp put levels 5 and 6 together. On 27 December 2026 Philipp set the difficulty of each level. The problems and numbers are Claude's suggestions. Belongs to [A valley that changes](changing-valley.md), [A valley that connects](connected-valley.md), [Lifestyles](evolution-by-lifestyle.md) and [The ending](the-ending.md).

## How it works today

- Climate and difficulty change with each generation. The first life has the goals drink, hunt, launch, grow, dance, nest. An heir begins with the problem of its valley, then the usual goals follow quietly.
- To become adult at 8 m, an average hatchling has to eat about 275 food (`GROWTH` in `src/50-game.js`), about a fifth more than before growth was slowed on 26 December 2026. That is some 24 good catches. The young grow fastest.
- The eggs take 150 seconds at Egg Island, 120 at the West Shore and 195 at High Shelf.
- The seconds played in each generation are counted silently since 28 December 2026 (`P.stats.lived` in `src/58-tally.js`), in the valley or asleep, not in menus or scenes. They stand in the test menu under "You". Lives from before start at zero.
- Whole lines have been timed by script only, see [Growing faster](#growing-faster). No person has timed one yet.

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

| Generation | Before | To build |
| --- | --- | --- |
| 1, done | Storms are more likely here than in the green valley (0.5 against 0.42). Packs and raptors hunt at night from the first life on. Three banks have an owner that attacks small animals | Rain without lightning. No night hunters that come for you, owners only threaten. Mild nights |
| 2, done | Nights cool as in every normal valley, storms come and go | Storms with lightning as an event, nights cold enough to look for a roost or a sheltered place. Troodontids and raptors stalk you: signs first, then the attack |
| 3, done | Owners never leave their bank. Only a male meets a rival at the dance, at most one, and always equally strong | One or two large ones that roam and hunt you while you are small, and give up at cover or once you are big. Less small prey, more banks with an owner. A stronger rival |
| 4, done | Fish, minnows and lizards are more frequent than in the green valley (1.5 to 1.8 times) | Turn that round: little small prey. Food is at a tyrannosaur's kill, in other animals' bills, under the scorpions' stones and on the ledges of the small pterosaurs |
| 5, done | About half the small prey, and fewer hunters | Eruption, ash fall and shelter, little food, then the ending |

- Done: one table, a row for each generation, next to `HARD` in `src/49-difficulty.js`. The chosen difficulty multiplies it, so Easy stays easy in the ash years too.
- It counts for the generation, not the climate, so endless play and the test menu can stay calm.
- **Suggested by Claude, and built:** a female meets a strong rival female in generation 3, so that the level is the same for both.
- Every new danger warns before it hurts, the first time more clearly.

### Built on 28 December 2026: levels 1 and 2

The numbers are Claude's suggestions. They stand in `STORY` in `src/49-difficulty.js`. The hunters at night are in `src/58-stalk.js`.

- **Level 1:** 1.5 times the small prey, damage 0.7, night cooling 0.6, no lightning. At night no troodontids, packs or tyrannosaurs come for you. A tyrannosaur still notices you within 18 m. A scorpion's sting does not kill at once. Cimi has nothing to warn of at night and stays calm. It still warns by day.
- **Level 2:** 1.6 times the small prey, night cooling 2.2, storms 1.6 times as likely. The first change of weather is always the first storm. Up to two hunts a night, with 2 or 3 troodontids, or one raptor while you are small. They follow at about 40 m, then at 17 m, then attack. They give up after a scare call from close by, a strike, a few tries, or when you are at a roost, in the water or in the air.
- **Sleeping in the open** in level 2 is broken once a night at most, in about every second night. At a roost never.
- **Cold does not kill.** Health stops at 40, as before.
- Endless play, scenes and a climate picked in the test menu use the neutral row. The two scenes of the green valley use the row of level 2.

**Measured** on the Mac mini, with scripted animals:

| | Nights | Hunts | Nights with an attack | Died |
| --- | --- | --- | --- | --- |
| Level 1, standing, walking or asleep in the open | 108 | 0 | 0 | 0 |
| Level 2, standing still and doing nothing | 48 | 96 | 48 | 0, at most 42 of 100 health lost in a night |
| Level 2, walking on, never looking back | 36 | 55 | 23 | 0, at most 21 lost in a night |
| Level 2, using the scare call | 48 | 96 | 0 | 0 |
| Level 2, asleep in the open | 36 | 17 | 17 | 0 |
| Level 2, asleep at a roost | 36 | 0 | 0 | 0 |

- At least 17.8 seconds passed between the first sign and the first bite. In one of the 48 nights with the scare call a tyrannosaur caught the animal, which has nothing to do with the new hunters.
- Food by day, sixteen places in each of two valleys: about 9 % more for each hour than without the row in level 1, about 28 % more in level 2. The spread is wide. In level 1 there is less of a gain than the factor suggests, because the wetlands are rich already.
- Nobody has played it yet, so whether it feels right is open.

### Built on 29 December 2026: level 3

The hunters are in `src/58-kin.js`, the contest in `src/51-rival.js`. The numbers are Claude's suggestions.

- **Two large ones** roam the valley. By day, and only while your wings span less than 6 m, one of them hunts you every 150 to 260 seconds. The first hunt comes after 260 seconds in this generation at the earliest, and never within 95 m of where you hatched.
- **Signs first:** a deep call, the shadow, at least 9 seconds of circling, 15 the first time. On foot it stands tall for 3 seconds before it attacks. In the air it follows you for 6 seconds before it dives. After two attacks, or 75 seconds, it gives up.
- **What helps:** two trees or more close by, an overhanging rock, deep water, a roost, or stalking through ferns while it is still in the air. On foot you can outrun it, in the air you turn more sharply. A scare call stops it once, for a few seconds.
- **Prey** 0.85 of the valley as it was built, against 1.5 and 1.6 in levels 1 and 2. **Five banks** with an owner, if the valley has room for them. The two new owners are extra animals.
- **The rival** always comes, is 12 % larger than you, and the contest is harder. After a loss it is half as strong, after two it stays away. A female meets a female. In the other levels only males have a rival, as before.
- **Not on this page before:** the hunters at night of level 2 stay in level 3, because they warn you first and the old night raiders did not.

**Measured** with scripted animals of three small sizes, in one or two valleys:

| | Hunts | Hunts with a hit |
| --- | --- | --- |
| Standing still in the open | 48 | 45 |
| Running away when it comes on foot | 48 | 0 |
| Launching when it lands | 24 | 0 |
| Flying, and turning when it dives | 48 | 0 |
| Flying straight on | 24 | 11 |

- Nobody died. Standing still cost at most 50 of 100 health. The first hit came at least 19 seconds after the first call.
- Trees are often far away in the drought: many open places had none within 400 m. Running or launching always works, so they are the way out there.
- Food by day in one valley: about 24 for each hour, against 28 in level 2 and 26 in the first drought without the row.
- The contest, twelve tries each: a scripted player that answers in time won 9 as a male and 8 as a female, a slow one 5 and 3.
- Nobody has played it yet.

### Built on 29 December 2026: levels 4 and 5

Robbing is in `src/58-rob.js`, the numbers are in `STORY`. They are Claude's suggestions.

- **Level 4:** small prey 0.27 of the valley as it was built, and each small animal gives 0.64 of the usual food. What others have caught is worth 1.7 times that and more, up to what your bill can hold. Sauropod hatchlings are rare (0.15), a herd hides the rest until the next day once you took one, and its adults come for you as before. When you are short of food, troodontids with a catch pass three times as often. On Hard small prey is not reduced a second time. Hatchlings still find their first meals. Five banks with an owner, if the valley has room, and hunters that follow you at night as in level 2.
- **The niches** are in every dry valley looked at (four): 3 to 5 banks, 7 scorpion stones, 4 ledges with 5 eggs each, and a kill. The nearest bank was 550 to 970 m from where you hatch, the ledges 2 to 3 km, so you fly there. A kill further than 1.5 km from you is replaced by a closer one once a day, at least 400 m away.
- **Who can be robbed:** the owner of a bank, with a fish, and a lone troodontid that runs past every 50 to 90 seconds with a small animal. Crocodilians were left out, because a small animal would not survive the try.
- **How:** a strike from the side or from behind takes the catch, from the front it fails three times in four. A scare call makes the animal drop it.
- **The risk:** the owner attacks an animal below 6 m about 3.5 seconds later if it stays. The troodontid comes back for up to 11 seconds and bites for 6 health.
- **Level 5:** small prey 0.55 on top of the ash years' own half, damage 1.15, hunters notice you from 1.2 times as far. Fewer raids. Robbing works here too.

**Measured** with scripted animals over 2 to 8 days in four valleys. "Careful" uses the niches, sleeps at a roost and takes shelter. The script travels fast and catches well, so a person will find it harder.

| | Lives | Grew up | Alive at the end |
| --- | --- | --- | --- |
| Level 4, careful, Normal | 4 | 4 | 4, after 28 to 36 minutes, never below 28 food |
| Level 4, careless, Normal | 8 | 3 | 5, after 26 to 42 minutes, 3 starved after 20 to 24 |
| Level 4, careful, Hard | 4 | 3 | 3, the other starved on the second day |
| Level 5, careful, Normal | 4 | 4 | 4, after 24 to 32 minutes, one of them with 18 health in between |
| Level 5, careful, Easy | 3 | 3 | 3, never below 81 health |

- **Changed on the same day:** at first a careless animal, one that only searches on foot, lived as well in level 4 as a careful one, mostly on hatchlings. Now it is hungry and grows slowly, and some starve on the third day. It never reacts to hunger, a person would. The careful one that starved on Hard waited too long for the tyrannosaur to leave its kill, and three shortages multiplied: fewer animals, thin ones and faster hunger.
- The lines for level 5 were measured before this change. Afterwards two careful and two careless animals all lived for 30 to 32 minutes there.
- In separate runs that only measured growing up, crocodilians killed one careful animal in level 3 and one in level 4.
- Food from small prey by day, one valley, half grown: about 37 for each hour in level 1, 28 in level 2, 21 in level 3, 14 in level 4 and 19 in level 5.
- Nobody has played it yet.

## The problems

One each, fitted to Philipp's levels. The usual goals stay, but in later generations they are only mentioned if you get stuck.

| Generation | Valley | The problem | What solves it | New skill |
| --- | --- | --- | --- | --- |
| 1 | Wetlands | **Get across.** The dancing place and the nest island lie behind wide water, and warm air is weak above it. No danger, only a way to find | Hop from islet to islet, and use the two steady thermals | Flying |
| 2 | Green valley | **Get through the night.** Cold, storms, and something follows you in the dark | Reach a roost before dusk, stay low in a storm, lay bait for the pack or scare it off | Roosting, bait and scare calls |
| 3 | First drought | **Too many of your own kind.** Large ones hunt you, the last good water has an owner, and the partner has another admirer | Use cover while you are small, let the herd drink first, grow past the owner, outlast the rival | Reading others, and standing your ground |
| 4 | Drylands | **Nothing comes to you.** Hardly any small prey, long ways, hot days | Take a kill from the tyrannosaur with a trick, rob a loaded bill, turn to scorpions and ledge nests, carry food | Stealing, and the niches |
| 5 | Ash years, then the impact | **The mountain, and then: stay or go.** Little food, dim light, and a volcano that never stops. Ash and glowing pieces fall now and then. You find a partner, and the impact comes | Watch the animals and find shelter in time. For the second part there is no solution | Shelter, and letting go |

### Built on 1 January 2027: the goals

The code is in `src/58-levels.js`. The numbers are Claude's suggestions.

| Generation | What the goal says | Done when | The second way |
| --- | --- | --- | --- |
| 1 | Find a mate, beyond wide water | as before | Flap straight across, with breaks in the air |
| 2 | Get through the night | the first night is over | Any way of living through it counts |
| 3 | Too many of your own kind | your wings span 6 m, when they stop hunting you | The same: it only takes time |
| 4 | Where the others eat | 30 food from kills, other animals' catches, scorpions or eggs | Growing up on small prey |
| 5 | Under the mountain | you lived through the first ash fall | Growing up |

- **The usual goals step back** from the second generation on: 12 seconds when one is new, again after four minutes without getting any further, and always in the pause menu. What an heir has done already is skipped. "See the valley" is left out for heirs, they grow instead.
- **The water was there already:** in six wetland valleys 40 to 73 % of the straight way from the start to the Dancing Bar is water, up to 590 m in one piece. What was missing was that the game says so. Now it does once, at the first wide water, and the two places with steady warm air go on the map once found.
- **Measured** from the last dry ground before the widest water, with a scripted animal that could not be hurt, in five valleys: flapping straight on took 31 to 90 seconds. With breaks on islets it took 40 to 111 in four valleys. In the fifth the script landed in the water and never got out, which a person can.
- Level 1 is as easy as before. Nothing was made harder in any level.
- Nobody has played it yet.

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
- **Built on 29 December 2026**, for the story only.
- **Measured by script** (minutes of play to a wingspan of 8 m, careful animals, Normal, up to four valleys):

| Generation | Growth | Scripted | Average |
| --- | --- | --- | --- |
| 1 | 1 × | 18 to 24 | 20 |
| 2 | 1.15 × | 15 to 33 | 25 |
| 3 | 1.3 × | 17 to 25 | 21 |
| 4 | 1.5 × | 14 to 19 | 17 |
| 5 | 1.7 × | 12 to 20 | 18 |

- **Whole lines, measured on 30 December 2026** (minutes played, twelve lines by script from hatching to the fossil, both sexes, all ways of life, time lost by dying included):

| | 1 | 2 | 3 | 4 | 5 | All |
| --- | --- | --- | --- | --- | --- | --- |
| Easy, 3 lines | 40 | 35 | 33 | 30 | 50 | 188 |
| Normal, 5 lines | 38 | 34 | 36 | 37 | 56 | 201 |
| Hard, 4 lines | 45 | 40 | 48 | 49 | 49 | 230 |
| Shortest and longest | 27 to 51 | 27 to 50 | 25 to 56 | 26 to 59 | 38 to 65 | 150 to 253 |

- So a line takes about three and a half hours, at the upper end of the estimate. Generations 2 to 4 are a little longer than planned, mostly on Hard, where the script often died of thirst or hunger. A person looks for water better than it does. The growth stays as it is until somebody has played a line.
- The table before is only for growing up. The estimate above also has the partner and the nest in it. The script wastes little time, so a person will need longer.
- In [Endless play](endless-play.md) growth stays as it is today.

## Rules for building it

- The problem shows itself in the valley: a wide water, a taken bank, a crowd at the last pool. One sentence at the start, no quest list.
- **Always a second way.** Whoever ignores the trick needs more time or patience, but gets through.
- Each problem prepares the next one, and the volcano prepares the strike in the same life.
- A scene in the test menu for each of the five.
- First slice: measure. Count the time played in every generation (`P.stats`), show it in the test menu (done, showing it with the saves is left), and set the growth from real lives instead of guesses. Second: faster growth. Third: one problem at a time, starting with the second valley.
