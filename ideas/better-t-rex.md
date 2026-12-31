# A better T. rex

Three tyrannosaurs already roam the valley. They should feel like animals, not alarms.

**Status:** part done, first part built on 25 December 2026: ambush, smell, naps, tells and a young one. Open: a hunt on the herd to watch, driving off a rival, marking a territory. Includes the smaller tyrannosaur from [More predators](more-predators.md), because both pages describe the same faster, lighter animal.

## Science check

- **Adjust:** speed. The one in the game charges at 8.8 m/s. A 2017 study found that running would have overloaded its leg bones, limiting it to a fast walk [1], reported as about 7.7 m/s at most [2]. Lower the charge to around 7.5 m/s.
- **Supported:** smell. It had large smell centres in the brain, even for a meat-eater [3].
- **Supported in a relative:** young and old ate differently. A young Gorgosaurus was found with two small dinosaurs in its stomach, while adults hunted large plant-eaters [4].
- **Supported with a question mark:** its presence. Remains from this valley are only tentatively assigned to Tyrannosaurus.
- **Guess:** how it hunted a pterosaur, or whether it bothered.

## In the game

- **Ambush instead of chase:** it uses trees and hills, waits for you to lower your head, and gives up quickly in the open.
- **Smell:** it notices you from downwind. Watch the wind arrow before you land. Fresh kills carry further.
- **Young ones:** smaller and faster, hunting animals your size. The adult mostly ignores a hatchling and goes for Torosaurus.
- **Daily life:** drinking, sleeping, marking a territory, driving off a rival, feeding on a kill for a day.
- **Tells:** birds leaving the trees, sudden quiet, heavy steps. The red arrow could then go.
- **Rare event:** a hunt on the herd that you can watch from above.

## What was built

- **Speed:** it charges at 7.5 m/s instead of 8.8, but from closer, and half as long in the open.
- **Ambush:** it goes to a wood or behind a hill near you, waits, and creeps while your head is down. It freezes while you look at it. Look at it for about 3 seconds in the open and it gives up.
- **Smell:** up to 150 m downwind, further with fresh food on your beak. It then walks along the scent to where you were.
- **Daily life:** it naps in the heat and at night, and drinks. Asleep, only running or coming very close wakes it.
- **Hatchlings** below 4 m of wingspan are noticed from half as far, and not by smell.
- **The young one:** half the size, striped, 9.6 m/s, gives up after 5 seconds, a good half of the damage. It leaves large animals alone unless they are hurt, and a threat call from a half-grown animal drives it off.
- **Tells:** small fliers leave the trees, the valley goes quiet, each heavy step is heard. The red arrow now comes only with the charge or a warning at the kill. On Easy and Invincible it still shows the hunt too.
- **Guess:** everything about how it hunts, and that staring helps. That is borrowed from living big cats.
- **Added since:** one of them walks after the duckbill herd, and a Torosaurus or the stamp of an Alamosaurus can bring one down, see [A valley that connects](connected-valley.md). It does not hunt the herd yet.
- **Numbers to tune:** `REX` in `src/52-rex.js`.

## Sources

1. Sellers et al. 2017, PeerJ: https://doi.org/10.7717/peerj.3420
2. Newsweek on the same study: https://newsweek.com/t-rex-couldnt-run-break-legs-638094
3. University of Calgary on Zelenitsky & Therrien: https://ucalgary.ca/news/dinosaurs-smell
4. Therrien et al. 2023, Science Advances: https://pmc.ncbi.nlm.nih.gov/articles/PMC10846869
