# Better animal models

Make the animals look closer to real ones, at close range and in photo mode.

**Status:** part done. In since 26 December 2026: rounded hips and shoulders on all dinosaurs, the crocodilians and the lizard, and a new outline for Alamosaurus. Since 30 December 2026 the wings are lit from the right side and carry [patterns](wing-patterns.md). Everything else is open. One animal per night, in this order: Quetzalcoatlus, T. rex, troodontid, Torosaurus, Alamosaurus, crocodilian, small prey, trees seen from afar.

First see how the trial of [a picture-book look](picture-book-look.md) turns out: if Philipp chooses it, fine skin and scales are not needed.

## What looks weak now

- **All:** bodies are smooth tubes. Joints, muscles, toes and skin folds are missing, and skin is blurry colour without scales or fuzz.
- **Quetzalcoatlus:** the hand ends in one spike instead of three small fingers, feet have no toes, and the folded wing finger looks like a stick.
- **T. rex:** thick, plain head, teeth always showing, no brow or jaw muscles.
- **Troodontid:** short stubs for arms, no feathers.
- **Crocodilian:** no armour plates on the back, teeth float beside the jaw.
- **Far trees:** dark blobs that change shape as you come closer.

## Science check

- **Supported:** a covering of hair-like fibres on pterosaurs, walking on a three-fingered hand with the wing finger folded up, and flat feet [1].
- **Debated:** where the wing attached. The game stretches it to the ankle. The 2021 study argues that it did not reach the leg, which would make the wing narrower [2]. Decide before reshaping the wing, because it changes the silhouette and the flight.
- **Supported, still disputed by some:** lips. A 2023 study found that the teeth of T. rex were most likely covered when the mouth was closed [3]. Other researchers disagree [4].
- **Supported:** scales on T. rex. Skin patches from the neck, hips and tail are scaly [5]. Feathers elsewhere on the body are not ruled out [6].
- **Guess:** all colours and patterns, and most of the giant Quetzalcoatlus itself. It is known only from a few wing bones [7], so its body is scaled up from its smaller relative.

## In the game

- **Shape first:** better outlines at the shoulder, hip, knee and jaw do more than extra detail.
- **Hands and feet:** three fingers with claws on the hand, four toes on the foot, planted flat.
- **Skin:** scales for dinosaurs and crocodilians, short fuzz for you, fine lines in the wing. Drawn by the shader, so it costs no geometry.
- **Faces:** eyelids that blink, nostrils, a throat that moves when swallowing or calling.
- **Movement:** weight shifts, toes that lift, tails and necks that follow with a delay.
- **Growing up:** a young animal should have different proportions from an adult, not only a different size. Exact proportions are a guess.

## Technical note

- Animals are built in `src/40-creatures.js` from tubes that follow the joints. Keep that system and extend it: more control points, oval cross-sections, extra small parts. Animations, growth and saved lives then keep working.
- Use the detailed version only near the camera. Stay under about 12,000 triangles for the player and 8,000 for each other large animal.
- Compare before and after with the same camera: side, front, from behind, in flight and at dusk.
- If this system hits its limit, sculpted models would be the next step. That is a decision for Philipp, not for the nightly task.

## Sources

1. Overview on Wikipedia: https://en.wikipedia.org/wiki/Pterosaur
2. Padian et al. 2021, J. Vertebrate Paleontology: https://doi.org/10.1080/02724634.2020.1780247
3. Cullen et al. 2023, Science: https://doi.org/10.1126/science.abo7877
4. Science News, with a dissenting view: https://www.sciencenews.org/article/trex-lips-modern-lizards-dinosaur
5. Bell et al. 2017, Biology Letters: https://doi.org/10.1098/rsbl.2017.0092
6. Scientific American on the same study: https://www.scientificamerican.com/blog/laelaps/long-live-the-fuzzy-t-rex/
7. UC Berkeley on the 2021 monograph: https://news.berkeley.edu/2021/12/07/fleshing-out-the-bones-of-quetzalcoatlus-earths-largest-flier-ever
