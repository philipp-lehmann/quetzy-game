# Wing patterns

Every Quetzalcoatlus carries its own pattern on its wings, for life, and its young take after it.

**Status:** done on 30 December 2026, on the branch `idea/storyline`. Asked for by Philipp on 30 December 2026: "add individual wings patterns. I like the noise structure but it could be distinct for each live."

## How it works

- **The noise stays.** The fine grain and the soft clouds on the membrane are the same as before. The marks lie on top.
- **Five kinds of marks:** blotches, bars, spots, rings and streaks. They differ in size, direction, density and strength, and are darker or paler than the wing. Many animals have dark tips or a dark rear edge.
- **Eight wing colours** that blend into each other, from umber and rust to sand, khaki and slate. The colour all wings had before is one of them.
- **Left and right** carry the same marks, each side bent a little in its own way.
- **Always the same.** A pattern is a row of twelve numbers in the save (`P.marks`). It does not change with age, reloads or evolution steps. The saves, the family tree and the title show it too. A life from before gets its pattern from its name, generation and crest colour, so it always gets the same one.
- **Heredity.** The young take each number from one parent or from between the two, plus a little of their own. About one in eight times the kind of marks is new.
- **The others** have patterns as well: the six neighbours, the owners of the banks and the large ones on level 3. They belong to the valley and stay the same after a reload.
- **Crest and body** still show who is male or female. The patterns only touch the wings.
- **The upper side is lit from above now.** All wing triangles faced the wrong way, so the side you see in flight was lit like an underside.

In `src/41-wings.js`. The ranges are Claude's suggestions.

## Try it

Test menu, "Scenes", "Wing patterns":

- **Twelve side by side:** tap one to fly with its wings, or draw twelve new ones.
- **Parents and young:** two parents and four of their young.
- **A new pattern in the air:** each call brings another one.

Your own life keeps its pattern.

## Science check

- **Unknown:** the colours of Quetzalcoatlus wings. All patterns here are invented, and so are their colours and the way they are inherited.
- **Supported for a relative:** a skull of Tupandactylus has pigment bodies of different shapes in its skin and in different kinds of feathers. The authors take that as a sign that such colours served as signals ([Cincotta and others, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9046085)). It says nothing about wing membranes, and the shape alone does not tell the colour.
- **Likely in general:** individuals of one species differ, and related ones look more alike.

## Open

- Philipp's opinion on how strong the marks should be.
- On the ground the wings are folded, so little of the pattern shows there.
