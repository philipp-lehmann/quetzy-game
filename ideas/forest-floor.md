# A forest floor of its own

Under trees the ground looks different: darker, covered with fallen leaves and small branches, with patches of moss.

**Status:** open. Asked for by Philipp on 26 December 2026.

## How it works today

- **Colour:** the ground already turns darker green where trees grow, but it is still green, as if something grew there. The line is `can` in `GROUND` (`src/20-render.js`). It reads the forest map (`bio`, red channel).
- **Undergrowth:** ferns stand everywhere, tall ferns in the shade of the woods, bushes at the edge. They are entries in `carpets` in `src/30-life.js`.
- **Missing:** nothing lies on the ground between them. Logs are single large ones, and there is no moss at all.

## Science check

- **Supported here:** woods with large trees. Petrified trunks and stumps still rooted in their old soil are known from this valley, and termites lived in the wood [1]. So dead wood lay about and rotted.
- **Supported elsewhere:** moss. A moss from the Late Cretaceous of northern Alaska grew in a region of leafy forests [2]. I found none from this valley, so moss here is a guess, and a safe one.
- **Guess:** how thick the leaves and twigs lay. In a warm place with termites they may have rotted quickly.
- **Where moss fits:** in shade, close to water, on logs, stones and the foot of trunks. Not on open, dry ground: this valley also had dry times.

## In the game

- **Ground:** brown and dark under the trees, with a soft, patchy edge towards the meadow. Lighter spots where the crowns leave gaps.
- **Twigs and leaves:** small branches, some forked, some with dry leaves, lying flat. Thicker under dense trees, a few at the edge.
- **Moss patches:** bright, soft green cushions in the shade, on the north side of trunks, on logs and on stones by the small streams and waterfalls.
- **By climate:** much moss in the wetlands, little in the drought, none in the drylands. In the ash years the ground is grey and moss is the first green to come back.
- **Small extras, only if cheap:** twigs crack quietly when you run over them, and small animals notice that. Creeping makes no sound. This gives hunting in the woods its own feel.

## Rules for building it

- Small prey, eggs, droppings and lizards must stay easy to see. Brown animals on brown ground are the risk: test it with a picture before and after.
- It must not cost frame rate. Measure at every graphics level. On Low the colour alone has to do the job.
- Keep the Dancing Bar, nest sites and river banks as they are.
- Colour, twigs and moss use the same forest map, so that they always agree.

## Technical note

- **First slice, the colour:** change `can` in `GROUND` from green to leaf litter, and add moss as a second noise pattern that needs shade and damp ground. No new triangles.
- **Second slice, the twigs:** one more entry in `carpets`, built like fern and scrub but lying flat, growing where `bb.r` is high. Add it at the end, because `src/56-finds.js` uses `carpets` by number. `growNear` already switches off a carpet with nothing to show.
- **Third slice, moss on things:** tint the lower part of trunks, logs and stones in the shader where the forest map is high.
- The map colours stay as they are.

## Sources

Read as an overview page and an abstract, not full papers.

1. National Park Service, Ancient environments and fossil plants of Big Bend: https://www.nps.gov/articles/000/ancient-environments-and-fossil-plants-of-big-bend.htm
2. A moss from the Late Cretaceous of Alaska, *Cynodontium luthii*, American Journal of Botany: https://www.pubmed.gov/33650114/
