# A valley that connects

Animals react to each other, to food and to noise, not only to you. Then the valley itself sets the puzzles, and you solve them with what you already know.

**Status:** done on 27 December 2026, all four rules are in: food draws troodontids and crocodilians, big animals hit others, alarm spreads, and hunters are feared. Left open: the two puzzles at the ledges and in dry years, and for food: raptors, the lizard and the tyrannosaur, and open carcasses. On 26 December 2026 Philipp said the game has reached a certain amount of content and suggested connecting its mechanics and adding puzzles. No separate puzzle level: the valley is the puzzle. The examples are Claude's suggestions. Comes before new animals.

## What is built

- **Food draws** (`src/58-bait.js`, table `DRAWS`): what you let go of is noticed up to 27 m away by troodontids and 34 m by crocodilians, further downwind, less upwind. They lift their heads, look, go and eat. A bigger catch keeps them longer.
- **At the nest:** a raider that has eaten enough gives up the raid. One that is already digging stays.
- **At the water:** a crocodilian eats for 7 to 18 seconds and rests after that. Come right beside its jaws and it snaps.
- **A pack behind you:** drop what you carry and they eat instead of testing you. Not while they are angry because you struck one, and not beside a grown Quetzalcoatlus.
- Field note "Bait", accomplishments "Not my problem any more" and "A safe drink", scenes "Bait for the raiders", "Drink beside a crocodilian" and "Shake off a pack".
- **Big ones clear their space** (`src/58-horns.js`, table `CRASH`): a charge, the stamp and tail of Alamosaurus and a stampede hit whoever stands in the way. Small hunters die of it or limp off, dome-heads are dazed.
- **Torosaurus takes on a tyrannosaur** that hunts within 27 m of it. The first hit makes it stagger and give you up for over a minute. A second hit while it staggers kills it, so it matters how close the herd stands.
- **Free meal:** what others kill can be eaten. A new hunter moves in a day later, as after your own kills. It does not count as your kill.
- Only within 150 m of you, so the valley does not run empty.
- Field note "Horns against teeth", accomplishments "Someone else's fight" and "A free meal", scenes "Lead it to the horns" and "Let the giant do it".
- **Alarm spreads** (`src/58-uproar.js`, table `UPROAR`): five kinds of noise, each with its own reach for each group of animals. Sleeping herds get up and face it, duckbills stampede, the colony rises, packs wake. A stampede or a charging tyrannosaur scatters packs.
- **A woken Torosaurus** looks for a small hunter within 32 m for 14 seconds and charges it. Once it has hit one, the rest run.
- **A distracted hunter** stands for about 3.6 seconds and looks towards the noise. After that a raptor only follows you for 12 seconds. The same animal can be distracted again after 25 seconds.
- Field note "Listening to others", accomplishments "Wake-up call" and "What was that?", scenes "Wake-up call" and "Birds against a raptor".
- **Checked:** five times out of five, pecking the turtle made the herd kill one of the pack within six seconds. The herd charges past you, so you can be hurt as well. Four times out of four, the rising birds stopped the raptor and you gained about 20 m.
- **Hunters are feared** (`src/58-fear.js`, table `DREAD`): lizards and small mammals run from a hunter and stay away from it. Up to twice per hunt, one breaks cover between you and a hunter that creeps up on you.
- **Herds watch hunters:** Torosaurus and pachycephalosaurs stop grazing and turn to a tyrannosaur within 74 m, a young one within 42 m, a raptor within 34 m. Young animals and dome-heads back away. After 22 seconds they graze again, unless it is closer than half.
- Field note "Everyone keeps an eye out", accomplishments "They saw it first" and "Driven your way", scenes "The herd sees it first" and "Food on the run".
- **Checked:** in the scene, the herd looks past you at once, and the tyrannosaur charges about nine seconds later. The number of small animals around you stays the same (6.0 on average, with and without the rule).
- **Checked:** without bait, two raiders took two eggs within 40 seconds. With one fish dropped on their way they took none.
- The four rules did not need a shared list of events yet. Food lies in the world already, so the animals look for it themselves.

## How it works today

- Many animals look only at you. Exceptions, besides what is built above: the tyrannosaur that follows the duckbills and sets off their stampede, small fish and turtles that flee from crocodilians, and other Quetzalcoatlus that send troodontids away from their nest.
- You can carry food, drop it, and crack turtles on rock. Dropped food attracts troodontids and crocodilians, nobody else.
- Raptors notice food in your bill, but not on the ground. The lizard and the tyrannosaur don't go for food on the ground either.
- Running is only heard by whoever hunts you. Cracking shells, the scare call and the noise of others are heard by all. Noise makes hunters look, but does not draw them to a place.
- The tyrannosaur smells you downwind, with blood on your beak from further away.

## Science check

- **Supported:** animals that respond to carcasses, to alarm and to each other. It holds for almost all living birds and reptiles, so the general idea is safe.
- **Supported in part:** a Triceratops horn bitten off by a tyrannosaur had healed, so horned dinosaurs and tyrannosaurs did fight (Smithsonian, on work by John Happ).
- **Supported for living animals:** marine iguanas, which make no sound themselves, watch out when mockingbirds sound their alarm (Vitousek et al. 2007, Biology Letters).
- **Supported for living animals:** when wolves returned to Yellowstone, elk mothers looked up far more often (Laundré et al. 2001, Canadian Journal of Zoology).
- **Guess:** every single reaction here. No fossil shows a Quetzalcoatlus luring anyone. Herons that put bait on the water to catch fish are a living example of the skill. Source in the field note: Davis and Zickefoose, Bird Observer 26, on bait-fishing birds.

## Four rules everything shares

A few general rules instead of many special cases. Each animal gets a short line in one table.

| Rule | Who follows it |
| --- | --- |
| **Food draws.** Dropped food and open carcasses attract whoever eats it, from downwind further | Troodontids, raptors, crocodilians, lizard, tyrannosaur |
| **Hunters are feared.** Prey and herds keep away from a hunter that is near or charging | Small animals, herds, colony |
| **Alarm spreads.** Flight, squeals and a stampede wake and scatter others | Herds, colony, sleepers |
| **Big ones clear their space.** A charge hits whoever stands in the way, not only you | Torosaurus, sauropods, tyrannosaur, stampede |

## Puzzles that follow from them

- **Bait:** drop a catch upwind of the nest, and the troodontids turn aside before they reach the eggs.
- **Free kill:** let the tyrannosaur chase you into the Torosaurus, then return to its carcass.
- **Wake-up call:** crack a turtle or call beside a sleeping herd, and the pack that follows you has other worries.
- **Crossing:** throw a fish to the crocodilian and drink on the other side.
- **Colony:** scare the birds up, and the raptor below is distracted. The eggs are free for a moment.
- **A nest you can't reach directly:** wind and ledges as steps, rest on each one. Fits the male's own choice of nest site.
- **Dry years:** everyone meets at the last water, so all rules apply in one place.

## Rules for building it

- **Never the only way.** Flying off, waiting or fighting still works. The trick is quicker or brings more.
- **You must be able to read it.** An animal that has noticed something lifts its head and looks there before it goes.
- **Same cause, same effect.** A trick that worked once works again, or the reason it failed can be seen.
- No arrows and no quest list. The first time a trick works, there is a field note and an accomplishment, such as "Not my problem any more".
- The valley must not run empty while you are elsewhere. Animals out of your sight do not hunt each other.
- First slice: food draws, for troodontids and the crocodilian, with the bait at the nest. Second: big ones hit others, with the free kill. Third: alarm. Fourth: fear of hunters.
- A scene in the test menu for every puzzle.

## Technical note

- One list of events (`food`, `noise`, `alarm`, `hunter`) with place, strength and age. Animals ask it a few times a second, not every frame.
- Range as a table next to `HERDS` and `KIND`, so that a new animal needs one line.
- Dropped food already has a place and lies still (`c.lies` in `src/54-carry.js`), and the wind is known (`wind`).
- `src/57-solid.js` already keeps animals apart. A charge that hits another one can start there.
