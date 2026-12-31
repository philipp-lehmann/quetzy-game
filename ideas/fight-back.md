# Fight back: every dinosaur can be killed

Small hunters can be killed and eaten. Large ones too, in theory. A tyrannosaur should be the story you tell afterwards.

**Status:** part done 2026-12-26: troodontids, raptors, pachycephalosaurs and crocodilians (`src/58-fight.js`). Since 27 December 2026 other animals can kill for you, the tyrannosaur included. Open: bringing down a Torosaurus or an Alamosaurus, and weapons of your own against a tyrannosaur, such as stones dropped from high up. Asked for by Philipp on 25 December 2026: you should be able to kill troodontids and in effect all dinosaurs, although it is almost impossible for some, such as T. rex.

## What is built

- Courage and life are apart. A hurt troodontid or raptor still runs, but limps and is slower. It dies only if you follow it and strike again.
- Strength grows with your span: nothing below 4 m, full from 5 m, double from 8 m. A troodontid takes two strikes at 5 m and one at 8 m. A raptor takes four and two.
- After a leap a raptor needs a second to get up. A strike in that moment counts double.
- A pachycephalosaur can only be struck while it is dazed, for six seconds after it has run into a tree. It takes seven strikes at 5 m and four at 8 m. Badly hurt it runs from you.
- A crocodilian can be hurt on dry land, best at the head: eight strikes at 5 m, four at 8 m. Its back is armour. It walks for the water, and often snaps at whoever stands in front of its jaws. In the water nothing has changed.
- Both heal within two and a half minutes if you leave them alone.
- The body stays for five minutes and can be eaten: 26 food for a troodontid, 20 for a raptor, 60 for a pachycephalosaur, 45 for a crocodilian.
- A dead one is missing for a day: fewer troodontids circle you that night, no raptor follows you, and a pachycephalosaur or crocodilian moves in again while you are elsewhere. Raids on the nest stay as they were.
- Kills are counted in the saved life and named at its end. Four entries among the finds, one field note, one slider in the test menu.

- **Others as weapons** (`src/58-horns.js`, 27 December 2026): lead a tyrannosaur past a herd of Torosaurus. The first hit makes it stagger and limp, a second one while it staggers kills it. The stamp of an Alamosaurus kills it at once. The body gives 160 food, that of a young one 80.

**Left open:** the rest of the third slice below (Torosaurus, Alamosaurus, dropped stones, falls), bodies that draw other hunters, and kills in the family tree.

## How it worked before

- **Troodontids** flee for good after one hit, raptors after two. They run off and vanish. Nobody dies, and there is nothing to eat.
- **Crocodilians** let go and back off when struck.
- **Young pachycephalosaurs and Alamosaurus hatchlings** are the only dinosaurs you can eat. You swallow them whole.
- **Tyrannosaur, Torosaurus, Alamosaurus and grown pachycephalosaurs** can't be hurt at all. A strike does not even aim at the first three.

## Science check

- **Supported:** small animals, swallowed whole. A 2008 study sees animals like Quetzalcoatlus as stalkers of small prey on the ground, with jaws poorly suited to large, struggling animals [1].
- **Debated:** larger prey. A stocky giant relative from Romania, Hatzegopteryx, may have taken dinosaurs weighing tens of kilos. Its short, strong neck was built differently from that of the long-necked kinds [2].
- **So:** a troodontid is a fair fight for a grown animal. That is a guess.
- **Unlikely:** killing a Torosaurus or a tyrannosaur with the beak. If it happens in the game, then because of a fall, a stampede or another animal. The field note can say so.

## In the game

| Animal | How to kill it | How hard |
| --- | --- | --- |
| Troodontid | Two good strikes, one when you are fully grown | Doable from about 5 m wingspan |
| Raptor | Several strikes, best while it recovers from a leap | A real fight |
| Crocodilian | Strikes to the head, on land only | Hard, it never comes far from water |
| Pachycephalosaur | Let it ram a tree, then strike | Hard, needs a trick |
| Torosaurus | Wear it down over many strikes, or lure it over an edge | Very hard |
| Alamosaurus | Only an old, sick or fallen one | Nearly impossible |
| Tyrannosaur | See below | Nearly impossible, once or twice in many lives |

- **Killing a tyrannosaur** takes the valley, not the beak: heavy stones dropped from high up, a sauropod's stamp or tail, a Torosaurus charge, a fall from a cliff. Each costs it a lot of health, and it limps away to rest long before it dies. You have to follow it.
- **What you see:** limping, slower steps, marks on the skin, then a retreat. No health bars.
- **Afterwards:** a real body lies there. You eat small ones yourself. Large ones draw scavengers and a new hunter.
- **Reward:** the kill is written into the saved life and the family tree, and there is an entry among the finds.

## Rules for building it

- **Never needed.** Fleeing, hissing and launching stay the good answers, and every goal can be reached without a kill.
- **Hunters still give up.** An animal that is hurt usually runs. It dies only if you press on.
- **It must not empty the valley.** A dead troodontid is replaced after a day, a tyrannosaur after several, by another one with its own look.
- **Nest raids stay as they are balanced:** driving a raider off counts as much as killing it.
- **Young ones can't do it.** A hatchling's strike only startles.
- Fights are short. No standing still and pecking for minutes.
- No gore: the animal goes down, as in the [death animation](death-animation.md).
- First slice: troodontids and raptors can die, leave a body and can be eaten. Then [troodontids that live in the valley](roaming-troodontids.md), who wait for this. Second: crocodilians and pachycephalosaurs. Third: Torosaurus and the tyrannosaur, with stones and other animals as weapons.

## Technical note

- `beginStrike` in `src/50-game.js` picks a target from critters, raiders, raptors and crocodilians. Add the others, and one shared function that takes health from any `Dino`, so that stamps, tails, charges, falls and stones can use it too.
- Raiders have `hp: 1` and raptors `hp: 2`, but there it means courage. Keep courage and life apart.
- The carcass in `src/52-carcass.js` is a single one with a tyrannosaur beside it. Bodies need a small list. [Scavenge cadavers](scavenge-cadavers.md) needs the same later.
- Dropping things from the air exists for mussels in `src/54-shells.js` and can carry a heavier stone.
- The better tyrannosaur is in the game since 25 December 2026, so nothing stands in the way of the third slice.
- The test menu row for placing animals nearby ([here](spawn-nearby.md)) makes this much quicker to test.

## Sources

1. Witton & Naish 2008, PLoS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC2386974
2. The authors on Hatzegopteryx, Scientific American: https://blogs.scientificamerican.com/tetrapod-zoology/some-azhdarchid-pterosaurs-were-robust-necked-top-tier-predators/
