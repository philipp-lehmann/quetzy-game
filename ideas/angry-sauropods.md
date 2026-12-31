# Large sauropods fight back

An adult Alamosaurus should not only step on you by accident. Come too close, or take a hatchling, and it comes for you.

**Status:** done 2026-12-24 (`src/52-sauropods.js`). Asked for by Philipp on 24 December 2026. It is the other half of hunting young sauropods.

**Decided while building, 2026-12-24:**
- Patience runs out after about four seconds within ten metres, sooner if you run or call. From 13 metres on it calms down again.
- A pale ring shows how far the stamp reaches, and a dark shadow where it kills. It lands after 1.5 seconds. In the tests, walking out of it was enough at every size.
- On Easy a full stamp costs 65 of 100 health, so a healthy animal survives one but not two in a row.
- The half-grown one in the herd never attacks. After an attack the herd stays calm for 25 seconds.
- **The tail** only comes from an animal that is already angry, when you are behind it. A fan on the ground shows its reach for 1.8 seconds, about 13 metres. It costs 38 health on Normal and throws you about four metres.
- Ways out in the tests: launching worked at every size. Running straight away worked too, except for a hatchling that starts right behind the body.

## How it worked before

- Six Alamosaurus walk a fixed loop. One hurts you (26) only when it happens to walk into you. Standing right beside one, or swallowing a hatchling at its feet, has no consequences.
- An attack was begun but never connected: `stepAlamo` in `src/50-game.js` walks towards you while `r.angry` is above zero, and nothing ever sets it.
- Hatchlings (34 food, from a wingspan of six metres) follow the herd, so the reward is already in the right place.

## Science check

- **Supported here:** Alamosaurus lived in this valley, and three young ones were found buried together in Big Bend, without adults. The authors take it as a sign that the young kept to themselves and adults lived apart [1].
- **So a guess, and a stretch:** a mixed herd with hatchlings, and adults defending them. The game already has this herd. Sauropods are usually thought to have left their eggs [2]. The field note must say so.
- **Safer reason to attack:** a giant that defends its space. Large plant eaters today do that, with or without young. Also a guess for Alamosaurus.
- **Supported in distant relatives:** tails as weapons. A 2022 model has diplodocid tails swinging at up to 33 m/s, perhaps in defence or fights [3]. Alamosaurus was a titanosaur, not a diplodocid, so give it a heavy push and no whip crack.

## In the game

- **It warns first:** the head comes up and turns to you, then a stamp you hear and feel. Step back now and nothing happens.
- **It attacks if you:** stay close on foot for several seconds, run or call right beside it, strike at it, or take a hatchling. Taking one angers the nearest adult at once, and its neighbours come closer.
- **Two attacks:** in front it walks at you and stamps. Behind it the tail sweeps low across the ground. A ring of dust shows where the foot comes down.
- **Slow but long:** it does not run. You get away on foot if you leave in time, and in the air you are safe. Swallowing takes a moment, and that is the danger.
- **Damage:** a full stamp kills, even a fully grown animal in good health. If the foot only catches you at the edge, it costs about half your health and leaves a limp. The tail throws you over and hurts, and can finish off a weakened animal. Philipp wants grown animals to be able to die here (24 December 2026).
- **It gives up** after about 15 seconds or 40 metres, and the herd walks on.

## Rules for building it

- Never without the warning, except after taking a hatchling.
- Standing at a distance to watch the herd stays safe, for new players too.
- Not a second Torosaurus: that one charges fast and briefly. This one is slow, wide and hard to get around.
- Because it can kill at any size, the ring of dust must show early enough to walk out of it.
- The difficulty levels apply as with every other attack: half the damage on Easy, none on Invincible.
- One attacker at a time. Two of them at once would leave no way out.
- Add "Chased off by an Alamosaurus" to `FINDS`, and change the field note.
- First slice: warning, stamp and the reaction to a taken hatchling. Second: the tail.

## Technical note

- Set `r.angry` in `stepAlamo` and where a hatchling is swallowed in `stepCatch`. The walking part exists, but its speed (4.2 m/s) needs comparing with yours at every size.
- The arrow for danger in `hud` (`src/60-main.js`) knows only tyrannosaurs and raptors. Add the angry Alamosaurus.
- Fits together with hatching days in [Scavenge nests](scavenge-nests.md), where an approaching herd is the main threat.

## Sources

Read as overviews and press reports, not full papers.

1. Smithsonian Magazine on the young Alamosaurus from Big Bend: https://www.smithsonianmag.com/science-nature/the-sauropod-kids-table-40497410/
2. IFLScience on dinosaur parents: https://www.iflscience.com/what-kind-of-parents-were-dinosaurs-81859
3. Conti et al. 2022, Scientific Reports: https://www.nature.com/articles/s41598-022-21633-2
