# Your largest on the title screen

A fully grown Quetzalcoatlus and the largest one you ever raised, side by side at the same scale.

**Status:** done on 24 December 2026, in `src/59-portraits.js`. Asked for by Philipp on 24 December 2026 as "Overview shows fully grown quetz + your largest quetz". "Overview" is read here as the title screen, because it already compares the two as lines.

## How it was before

- One fully grown animal flies over the river. Above it are two lines at the same scale: the scientific estimate, and "Your best" with the metres still to go.
- Only the best wingspan is kept, as a number (`quetzal-best-1`). Which animal it was is not stored.

## Science check

- **Supported:** estimates of the full wingspan sit around 10 to 12 m. In the game each animal has its own full size from 10 to 12.5 m, and the grown one on the title has the average of 11.25 m.

## In the game

- Both animals are in view together, fully grown and yours, at true scale. Yours has its own sex, crest and body colour.
- They fly in loose formation, close enough to compare and never overlapping.
- The two lines were removed the same day at Philipp's request. The labels under the animals carry the sizes.
- No life lived yet: only the grown one, as today.
- Yours is fully grown too: both the same size, and the text says "Full size reached".

## Rules for building it

- Store the look (sex, crest, body, generation) together with the record, so it survives when the life is deleted.
- For records from before, use the look of the largest saved life. For a later generation those are the family's colours, not surely the record holder's.
- The record only ever goes up.
- The title and buttons stay readable, on phones too.
- Watch the frame rate: two full models on the first screen.

## Technical note

- `keepBest`, `showBest` and `stepTitle` are in `src/60-main.js`. `keepBest` counts any life past the first generation as full size, so its look must come from the grown parent, not from the small heir.
