# Better walking and running for dinosaurs

Every dinosaur should move with weight, and run differently from how it walks. Quetzalcoatlus is fine as it is.

**Status:** done 2026-12-25, for all groups at once. Asked for by Philipp on 24 December 2026.

## How it was before

- All dinosaurs share one walk in `pose` in `src/40-creatures.js`. Only stride length and leg positions differ.
- Running is the same movement, faster. A foot is on the ground at least half of the time, so there is never a moment in the air.
- Feet stay flat, hips do not sway or roll, and the body barely reacts to a step. The tail swings, but not in time with the legs on purpose.

## Science check

- **Supported by a model:** in a simulation of the small theropod Coelophysis, the tail swings to the side of the leg that moves back, and running without a tail costs more effort [1].
- **Supported by a model:** a slow stroll for Tyrannosaurus, about 1.3 m/s, taken from how its tail would swing [2]. Its top speed was a fast walk rather than a run, see [A better T. rex](better-t-rex.md).
- **Guess:** most details for every single species.

## In the game

- **Feet:** heel lifts first, toes push off and curl in the air, then the foot lands and takes the weight.
- **Body:** hips sink a little on the loaded leg and roll with the step. Shoulders and head balance it, the head stays calm.
- **Tail:** swings with the legs as in the model, and lags behind in turns.
- **Run:** the small ones, troodontids, raptors and pachycephalosaurs, have a moment in the air, lean forward and hold the tail stiff.
- **Tyrannosaur:** long, heavy steps without a moment in the air, each one felt through the ground.
- **Four legs:** Torosaurus trots when it charges. Alamosaurus always keeps three feet down and moves slowly.
- **Starting, stopping, turning:** lean into turns, brake with short steps, shift weight while standing.

## As built

- **Planted feet:** `foot` in `src/40-creatures.js` keeps a foot at its place in the world while it carries weight. Knee and ankle follow by inverse kinematics, also uphill and in turns. In the air the foot swings to where the body will need it.
- **Driven by real movement:** the legs follow the distance the body really covered. An animal that is blocked no longer walks on the spot.
- **Slide of a planted foot:** 0 to 5% of the way, for every kind, walking, running and turning. The 5% is Alamosaurus at its fastest.
- **Stride** grows with speed as in living animals (Alexander 1976), as far as the legs reach. So the steps are longer and slower than before.
- **Gait:** `gait` in `SPEC` says how long a foot stays down. Troodontids, raptors and pachycephalosaurs leave the ground when they run, Tyrannosaurus never does. Torosaurus walks one leg after the other and trots when it charges. Alamosaurus keeps three feet down.
- **Cost:** the same time per frame as the old walk, measured with 23 animals.
- **Left out:** leaning into turns. The footsteps of the tyrannosaur that you feel through the ground came the same day with [A better T. rex](better-t-rex.md).

## Rules it was built by

- Feet must not slide. Check the distance a planted foot moves, for each species, walking and running.
- Speeds and attacks stay as they are. This changes the look, not the balance.
- One group per run: first troodontid and raptor, then tyrannosaur, then the horned and domed ones, then Alamosaurus.
- Compare before and after from the side with the same camera. Watch the frame rate with a herd in view.
- Build it before the smaller tyrannosaur, so that one gets the new walk too.

## Sources

Read as press reports and abstracts.

1. AAAS on Bishop et al. 2021, Science Advances: https://www.aaas.org/news/some-bipedal-dinosaurs-may-have-wagged-their-tails
2. Van Bijlert et al. 2021, Royal Society Open Science: https://pmc.ncbi.nlm.nih.gov/articles/PMC8059583
