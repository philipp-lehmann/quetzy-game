# A forest floor of its own

Under trees the ground looks different: darker, covered with fallen leaves and small branches, with patches of moss. In dense forest, fallen trees lie across it.

**Status:** open. Asked for by Philipp on 26 December 2026.

## How it works today

- **Colour:** the ground already turns darker green where trees grow, but it is still green, as if something grew there. The line is `can` in `GROUND` (`src/20-render.js`). It reads the forest map (`bio`, red channel).
- **Undergrowth:** ferns stand everywhere, tall ferns in the shade of the woods, bushes at the edge. They are entries in `carpets` in `src/30-life.js`.
- **Missing:** nothing lies on the ground between them. There is one kind of log, a bare grey trunk, and it is rare: about one spot in 200 where trees can grow. There is no moss at all.

## Science check

- **Supported here:** woods with large trees. Petrified trunks and stumps still rooted in their old soil are known from this valley, and termites lived in the wood [1]. So dead wood lay about and rotted.
- **Supported elsewhere:** moss. A moss from the Late Cretaceous of northern Alaska grew in a region of leafy forests [2]. I found none from this valley, so moss here is a guess, and a safe one.
- **Guess:** how thick the leaves and twigs lay. In a warm place with termites they may have rotted quickly.
- **Where moss fits:** in shade, close to water, on logs, stones and the foot of trunks. Not on open, dry ground: this valley also had dry times.

## In the game

- **Ground:** brown and dark under the trees, with a soft, patchy edge towards the meadow. Lighter spots where the crowns leave gaps.
- **Twigs and leaves:** small branches, some forked, some with dry leaves, lying flat. Thicker under dense trees, a few at the edge.
- **Moss patches:** bright, soft green cushions in the shade, on the north side of trunks, on logs and on stones by the small streams and waterfalls.
- **Fallen trees, asked for by Philipp the same day:** only where the forest is dense. Whole trunks with a root plate at one end and broken branches at the other, some fresh with brown leaves, some old, sunken and mossy. Some lean on a neighbour. Often a small gap in the crowns above, with more light and more fern.
- **What they are good for:** a place to hide behind from a hunter, a home for snails, lizards and small mammals, and a perch to look around from. You can hop over the thin ones and have to walk around the thick ones.
- **By climate:** much moss in the wetlands, little in the drought, none in the drylands. In the ash years the ground is grey and moss is the first green to come back.
- **Small extras, only if cheap:** twigs crack quietly when you run over them, and small animals notice that. Creeping makes no sound. This gives hunting in the woods its own feel.

## Rules for building it

- Small prey, eggs, droppings and lizards must stay easy to see. Brown animals on brown ground are the risk: test it with a picture before and after.
- Fallen trees must never trap you or block a launch: always a gap to walk through, none on nest sites or roosts, and none where a life begins.
- It must not cost frame rate. Measure at every graphics level. On Low the colour alone has to do the job.
- Keep the Dancing Bar, nest sites and river banks as they are.
- Colour, twigs and moss use the same forest map, so that they always agree.

## Technical note

- **First slice, the colour:** change `can` in `GROUND` from green to leaf litter, and add moss as a second noise pattern that needs shade and damp ground. No new triangles.
- **Second slice, the twigs:** one more entry in `carpets`, built like fern and scrub but lying flat, growing where `bb.r` is high. Add it at the end, because `src/56-finds.js` uses `carpets` by number. `growNear` already switches off a carpet with nothing to show.
- **Third slice, moss on things:** tint the lower part of trunks, logs and stones in the shader where the forest map is high.
- **Fourth slice, fallen trees:** the trees are planted in the loop over `cells` in `src/30-life.js`, and `log` is already one of the `TYPES`. Add one or two better models and plant them where the forest value `f` is high. Decide it with a random number of its own, or every other tree in the valley moves.
- **Solid:** `trunksNear` only looks at the first five types, so nobody bumps into logs today. A thick trunk needs a long shape to push against, not a circle. Large animals must find a way around, or simply step over.
- The map colours stay as they are.

## Sources

Read as an overview page and an abstract, not full papers.

1. National Park Service, Ancient environments and fossil plants of Big Bend: https://www.nps.gov/articles/000/ancient-environments-and-fossil-plants-of-big-bend.htm
2. A moss from the Late Cretaceous of Alaska, *Cynodontium luthii*, American Journal of Botany: https://www.pubmed.gov/33650114/
