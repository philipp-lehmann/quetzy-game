# Rivals and nest sites

What you do before the eggs depends on who you are: males defend their place on the dance ground, females choose where to nest. Requested by Philipp after his first hatched nest. He liked the dance, so keep it as it is.

**Status:** part done. Rivals for males are in (2026-12-24, `src/51-rival.js`). Male and female, and sharing the nest watch, are done (2026-12-23).

Nest sites for females are in (2026-12-24, `src/53-sites.js`).

Since 29 December 2026 a strong rival comes in generation 3, for a female too (`src/51-rival.js`).

**Open:** two males courting a female. Your mate picking the site when you are male is replaced: Philipp wants the male to choose, anywhere on the map. See [A fuller nesting cycle](nesting-cycle.md).

**Adjusted before building nest sites, 2026-12-24:**
- The river has no flat sandbank with room for a nest, apart from the Dancing Bar. The second place is now a low beach on the Long Shallows, the West Shore, about 570 m from Egg Island. Crocodilians already live nearby.
- The three places differ in how long the eggs take, how often raiders come, how many at once, and how long your mate needs to find food. All numbers are in one table.
- Scraping the ground with E names the strengths and weaknesses of a place. A second E lays the eggs.
- Your mate comes to the place you scrape. From far away it joins from behind you, because the real flight would take up to three minutes.
- The young start life where the clutch hatched.

**Adjusted before building, 2026-12-24:**
- The rival comes when you bow, before the first round, never in the middle of a dance. That leaves the dance itself untouched.
- "Never at the first try in a life" now means the first dance of a first life. From the second generation on he can come at the first bow, otherwise good dancers would never meet him.
- Winning takes one round off the dance (two instead of three).
- Science: "thin neck bones make blows risky" was too sure of itself. Struts stiffen the neck bones of a relative from Morocco, and blows with the neck have been suggested [2]. Threats only is now a choice of the game, and the field note says so.

Fights over food have [a page of their own](territories.md).

## Science check

- **Supported in a relative:** crests differ between the sexes. A Darwinopterus found with her egg had no crest and broad hips, others had a tall crest and narrow hips [1]. Crests are usually read as signals to mates or rivals.
- **Guess:** everything about how Quetzalcoatlus courted, fought or chose a place to nest. Its bones do not show the sexes. Say so in the field note.
- **Guess:** harmless contests of posture instead of real fights. Neck blows have been suggested for relatives [2], so this is a choice, not a finding.
- **Supported in other pterosaurs:** many eggs in one place, at a site of Hamipterus in China. Check a source before using this in a field note.

## In the game

**As a male: rivals**
- While you dance, or shortly before, another male may land and claim the spot. At most one per courtship, never at the first try in a life.
- The contest is about posture: stand tall, spread the wings, clatter the beak. Short rounds, readable at a glance, with the same controls as the dance. Suggestion: hold your pose longer than he does while your stamina runs down, and answer his bluff at the right moment.
- Size, stamina, health and a full stomach help. Losing costs time and a little stamina, not health, and the female may stay to watch.
- Winning makes the following dance one round shorter.
- The scare call can end it early, at the price of stamina.

**As a female: the nest site**
- After pairing you choose the place. Two or three candidates light up on the map, not only Egg Island.
- Each has clear strengths and weaknesses that you can see: dry ground, distance to food, warmth for the eggs, how easily raiders reach it. Examples: Egg Island (few ways in, food is far), a sandbank by the river (warm, food close, crocodilians), a ledge on High Shelf (almost no raiders, cold and windy).
- The male follows and comments with a call. Scraping the ground with E tests a spot and names its strengths in one short line.
- As a male, your mate picks one of these sites and leads you there.

**Both**
- Females can be courted by two males and pick one, by dancing with the better one.

## Rules for building it

- Fun first: no more than a minute added to courtship. Nothing here may end a life.
- Works on touch and with a controller, like the dance.
- `layEggs`, `stepNest` and the raiders assume Egg Island (`PLACES.isle`). Make the site a property of the nest. Raiders must be able to walk to it.
- Old saves with a mate keep working and default to Egg Island.
- First slice: rivals for males. Second: nest sites for females. Third: your mate picks when you are male.
- Add new events to `FINDS` in `src/56-finds.js`.

## Sources

1. University of Leicester, 2011: https://www.eurekalert.org/news-releases/476879
2. Popular Science, 2021, on the neck struts of azhdarchids: https://www.popsci.com/story/animals/ancient-flying-lizards-giraffe-like-necks/
