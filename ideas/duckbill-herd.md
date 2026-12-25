# A large herd of duckbills

Sixty or more duck-billed dinosaurs move through the valley, and everything else reacts to them.

**Status:** open. Asked for by Philipp on 25 December 2026 as "large herd of Maiasaura and other duckbills". Bigger feature: build it on the branch `idea/duckbill-herd`.

## How it works today

- Herds are small: six Alamosaurus, two groups of four Torosaurus, a few pachycephalosaurs. There are no duckbills.
- Animals of a herd still walk through each other. Build [Animals that don't cut through each other](solid-animals.md) first, or a large herd becomes one tangle.

## Science check

- **Adjust: not Maiasaura.** It lived in Montana and Alberta, more than 70 million years ago [1]. The valley is several million years younger and far to the south.
- **Supported here:** duckbills in general. Three kinds are described from these beds: a Kritosaurus low down, an unnamed one with a solid crest, and a species first called Gryposaurus alsatei, with a question mark, from a bone bed at the very top [2]. Suggested for the game: Kritosaurus as the common one. Which of them met the giant Quetzalcoatlus is to be checked when building.
- **Against it here:** duckbills are rare in these rocks [2]. Alamosaurus was the common giant.
- **Supported elsewhere:** big herds with all ages together. Tracks in Alaska, about 70 million years old, show young and adults side by side [3]. Bone beds suggest enormous herds of Maiasaura, up to 10,000 [1].
- **So:** one large herd passing through is a guess, but a fair one. The field note must say that they were rare here.

## In the game

- **An event, not scenery:** the herd crosses the valley every few days along the river. You hear it and see the dust before you see it.
- **It changes the valley while it is there:** tyrannosaurs follow it and leave you alone, plants are eaten down, small animals flee from its feet and are easy to catch.
- **Shelter:** a young quetz between the big bodies is hidden from hunters, as long as it keeps up and isn't stepped on.
- **Stampede:** land in the middle, call or bring a tyrannosaur, and they run. You can use it to shake off a hunter. Warned by raised heads and a call.
- **Food:** newborns at the edge, as with the Alamosaurus hatchlings, and droppings and insects behind the herd.
- **Several kinds:** a few of a second duckbill with a crest walk with them.

## Rules for building it

- Calm unless frightened. They never hunt you, and a stampede can always be escaped by launching.
- The herd never crosses the nest site or the place where a life begins.
- Frame rate first: if sixty cost too much, use thirty.
- First slice: one herd of one kind that walks, drinks, grazes and reacts to you. Second: the stampede and following tyrannosaurs. Third: newborns and a second kind.

## Technical note

- Each large animal now has its own mesh that is rebuilt every frame. That is fine for 45 animals spread over the valley, not for 60 in one view. Rebuild the nearest ten, and draw the others from a few shared walking poses as instances.
- The herd is one path with places in it, like the Alamosaurus `herd` and `off` in `src/50-game.js`. Hunters pick a target from the edge.
- New entries in `SPEC`, `HERDS`, the finds and the test menu. They walk on four legs and run on two: that is new for the walk in `src/40-creatures.js`.
- [A better T. rex](better-t-rex.md) still has hunting on the herd open. The two belong together.

## Sources

Read as abstracts, excerpts and press releases, not full papers.

1. Maiasaura: https://en.wikipedia.org/wiki/Maiasaura
2. Lehman et al. 2016, Journal of Paleontology, on the duckbills of these beds: https://www.cambridge.org/core/journals/journal-of-paleontology/article/abs/hadrosaurian-dinosaurs-from-the-maastrichtian-javelina-formation-big-bend-national-park-texas/14710C0F3D1C00A67A53200513152CD7
3. Tracks in Denali: https://www.sciencenews.org/?p=16365 and https://sciencedaily.com/releases/2014/07/140707092657.htm
