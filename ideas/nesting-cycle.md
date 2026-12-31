# A fuller nesting cycle

Between the dance and the hatching there is more to do together: choose a place, gather for the nest, look after the eggs, and greet each other.

**Status:** done on 27 December 2026, except for the same free choice of place for a female. Asked for by Philipp on 25 December 2026. The greeting is in since 26 December 2026, the male's choice of place since 27 December. Looking after the eggs and gathering are in since the same night.

## What is built

- **Greeting** (`src/58-greet.js`): your mate pumps its head up and down, half opens its wings and clatters when you meet again after more than seven seconds apart, at the nest or anywhere else. It also does so before it flies off to hunt, and when you take off beside it.
- **Any call answers it.** Nothing else hears that call. You get some breath and health back, and a mate on watch gets a fifth of a meal's worth of patience. At most every 25 seconds.
- It never holds you up, and an alarm ends it. A mate that was about to leave then stays.

- **A male nests anywhere** (`judge`, `noNest` and `tryHere` in `src/53-sites.js`): stand still on open ground and press E to scrape it. After four seconds the offer changes back to resting. Too wet, too steep, under trees or at the dance: it says so.
- **The ground decides.** Height makes the eggs slow and raids rare, warm sand and the warm ground of the volcano make them quick, a pack or a wood close by brings more raids, water all around makes raiders swim, and the distance to water sets how long your mate hunts. The two that matter most are said in one line.
- **Your mate has a look.** It nods, or shakes its head at really poor ground, about one place in eight. You may stay all the same.
- **Checked:** 42 random places in two valleys, a green one and one in the ash years. A raider reached the eggs at every one of them, up to 215 m high.
- The three named places are there for both sexes now, with the same test. The next life begins at the named place most like yours, because the valley is a new one.
- Accomplishment "Your own choice", scene "Nest wherever you like".

- **Looking after the eggs** (`src/53-tend.js`): the eggs lie under loose ground. Hold E at the nest for three seconds to uncover, feel and cover them again. The game picks the right amount: more in the cold, in rain and high up, less at a hot midday. It is only offered when the cover is clearly off.
- **What it does:** eggs that are just right come along up to 22% faster. A full cover costs a raider 2.2 seconds more. Your mate does it too on its watch, about three quarters as well.
- **Gathering:** twigs, fern leaves and sand lie 9 to 19 m from the nest. E picks one up, E lays it on the rim, strike drops it. Twigs slow a raider by 1.3 seconds, ferns keep the cover longer, sand holds part of it in place. Your mate brings one from every hunt.
- **Checked:** a nest nobody touches hatches after 148 seconds on Egg Island, as before. With care it was 134 to 140.
- An alarm hides the offer, and nothing here is needed. Turning the eggs was left out on purpose, see the science check.

## How it worked before

- **The place:** a female picks one of three: Egg Island, West Shore or High Shelf. She scrapes the ground, hears the strengths and weaknesses, and lays. A male always nests on Egg Island. (Changed: he nests where he likes.)
- **The nest** is there at once. Twigs and leaves appear on its rim by themselves during the watch.
- **The eggs** need two and a half minutes on Egg Island, less on the West Shore, more on High Shelf. You and your mate take turns: one guards, one hunts. Nobody touches the eggs.
- **Your mate** arrives and leaves without a sign, apart from a short clatter when it comes back with food. If you are the one who flies off, it takes no notice. (Changed with the greeting.)

## Science check

- **Supported in another pterosaur:** Hamipterus buried its eggs in moist sand on a shore [1]. So covering the eggs fits better than sitting on them.
- **Known from living birds:** megapodes bury their eggs and let sun, warm ground or rotting plants do the warming. Mostly the male looks after the place. He puts his head into the mound to check how warm it is [2].
- **Known from living birds:** in white storks both build, and the male tends to bring more of the material. When the pair meets again at the nest, they pump their heads up and down with spread wings and clatter their bills [3].
- **Turning the eggs is doubtful.** Many birds that sit on their eggs turn them. Eggs that lie buried usually stay as they are, and turning can harm those of some reptiles. Check a source for this before writing a field note. The game can offer the look of it without the claim: uncover, check with the beak, cover again.
- **Guess:** all of it for Quetzalcoatlus. No nest or egg of it has been found.

## In the game

**A male chooses the place**
- With a mate you can nest **anywhere on the map** where the ground allows it: dry, fairly flat, not in a forest. Scraping with E tests the spot, as it does for a female.
- The place decides, not a list: height makes it cold, sand makes it warm, water around it keeps raiders away, distance to food decides how long a hunt takes. One short line names the two things that matter most.
- The female follows, looks at it and answers. If the spot is really bad she shakes her head once. You may insist.
- The three named places stay as good suggestions on map and compass. A saved nest on Egg Island goes on as before.
- For a female it can work the same way later. First the male, because he has no choice at all today.

**Gathering**
- The nest starts as a bare bowl. Twigs, ferns and soft sand lie or grow nearby. Pick them up with the beak and lay them on the rim.
- **Three loads are enough,** and your mate brings some too, so that you see it carrying. Each load does something: ferns keep the eggs warm, twigs slow a raider down, sand helps to cover them.
- You can lay the eggs without any of this. The nest is then only a little weaker.

**Looking after the eggs**
- At the nest: **hold E to look after the eggs.** You uncover them, check them with the tip of your beak and cover them again.
- Cold nights and rain ask for more cover, hot middays for less. A glance at the nest shows it: covered, half covered or bare. No extra bar.
- Good care makes them hatch a little earlier. Covered eggs are also harder to steal: a raider has to dig first.
- Your mate does it on its watch.

**Greeting**
- When one of you lands at the nest, and before one flies off, you greet: heads up and down, a little spread of the wings, a clatter of bills.
- Your mate begins. **Answer with any call** and the greeting becomes longer. It costs nothing if you ignore it, and it never holds you up: launching ends it.
- A greeting you answered gives both a little strength back, and the mate watches better for a while.
- The same short greeting fits when you meet your mate anywhere in the valley.

## Rules for building it

- **Fun first:** no more than a minute added to the whole cycle, and nothing of it is a duty. A nest nobody looks after must hatch about as well as today.
- Never keep the player busy at the nest while raiders come. An alarm ends every action at once.
- Works with one hand on touch and with rebound controller buttons.
- A free nest site must be reachable for raiders and give them a fair way in, with no place that is perfectly safe. Test it with random spots all over generated valleys.
- The surroundings from [A nicer nesting spot](nicer-nest.md) are made for three places. A free site gets only the bowl and a few loose things around it.

## Technical note

- `NESTS` and `nestChoice` in `src/53-sites.js` hold the three places. `nest.site` is a key into that table and is read by raids, the mate, the look of the nest and by where the heir begins (`bornAt`, `bornSpot`). A free site needs an entry of its own, saved with the life.
- `raidFrom` already looks for ground a raider can walk or swim from.
- Carrying is shared with [Carry food](carry-food.md): build that first, or build gathering on `P.shell` in the same way.
- The nest look is in `src/53-nest.js`, the watch in `src/53-family.js`. Clattering and the raised head exist already in the calls and the dance.

**Order:** greeting first, it is small and stands alone. Then the male's choice of place. Then looking after the eggs. Then gathering, once things can be carried.

## Sources

Read as overviews, not as studies.

1. Smithsonian Magazine on Hamipterus: https://www.smithsonianmag.com/science-nature/found-fossilized-flying-reptiles-plus-eggs-180951661/
2. Animal Diversity Web on megapodes: https://animaldiversity.org/accounts/Megapodiidae/
3. Animal Diversity Web on the white stork: https://animaldiversity.org/accounts/Ciconia_ciconia/
