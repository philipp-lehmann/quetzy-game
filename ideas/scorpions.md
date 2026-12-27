# Deadly scorpions

Small, slow and easy to miss. They sit under stones by day and come out at night, and one sting can end the life of a small quetz.

**Status:** built on 27 December 2026 on the branch `idea/new-animals`, in `src/58-scorpion.js`. Asked for by Philipp on 26 December 2026 ("deadly scorpions"). How they behave in the game is Claude's suggestion. Open: turning stones over, together with the salamanders.

## As built

- **Up to seven in a valley,** each under a flat stone of its own, in the Mauve Badlands and in all open dry country when the valley is dry or full of ash. None within 380 m of where you hatch or 170 m of the nests and the dance, and always with water within about 260 m.
- **By day** one stays under its stone. Stand still beside it for two and a half seconds and it comes out with its tail up. "Something rustles" shows in the hint for resting, too.
- **The warning** lasts 1.2 seconds, with a rustle. Stepping back ends it. If you lie down beside one while you are small, it wakes you first and leaves you 2.8 seconds.
- **At night** they walk within 8 m of their stone, shining blue. They hear your steps and turn to face you, unless you stalk.
- **The peck:** from behind it is 14 food. From the front it swings its tail, and if the tail is already up it stings.
- **The sting:** below 4 m of wingspan the venom kills after about a minute. Wading, swimming or drinking takes away three quarters of it and saves your life, and sleep then clears the rest quickly. Sleep alone does not help. From 4 to 6 m it stops at 12 health and also takes your breath. From 6 m on it only hurts for a moment.
- **Easy** stops at 12 health, **Invincible** ignores it.
- **Larger than life:** about 40 cm instead of 15, like the other small animals here, so that it can be seen on a phone.
- **Two scenes:** "A scorpion at night" and "Stung by a scorpion".

## How it works today

- The only venom is that of the lizard in the Mauve Badlands. It takes stamina for a while and never kills (`P.venom` in `src/58-lizard.js`).
- Small animals are all prey. None of them is a danger to you, so you can peck at anything small without looking.
- Stones lie in the streams and on the slopes, but you can't turn them over. That is an open part of [Frogs and newts](stream-amphibians.md).

## Science check

- **Supported:** scorpions at that time. Many kinds are known from amber about 135 to 90 million years old, mostly from Myanmar. Two of them are placed in the Buthidae, the family that holds the most dangerous scorpions of today [1].
- **Supported:** a sting. Fossil scorpions have the same bulb and spine at the end of the tail, and every living one has venom [1].
- **Guess:** scorpions in this valley. The review names none from the Cretaceous of North America [1], and none is known from here. In warm, dry country with stones it is a likely guest.
- **Guess:** that the venom killed a pterosaur. No fossil can show it, and strong venom may have come later. Even today only a few kinds are dangerous to people.
- **Supported today:** they shine blue under ultraviolet light, and the moon holds enough of it for them to notice. On bright moonlit nights they move less, unless they are hungry [2]. Whether you could see the glow by moonlight alone is not clear.
- **Avoid:** giant ones. The metre-long scorpions lived hundreds of millions of years earlier. Ten to fifteen centimetres is large.

## In the game

- **By day** they sit under flat stones and in dry gullies of the Mauve Badlands, the drylands and the ash years. None by the river where a life begins.
- **At night** they walk about slowly in the same places. A faint blue shine gives them away, a sight worth a night walk. That it is visible is a small liberty.
- **How you meet one:** you stand still next to it, lie down to sleep there, or peck it from the front. First it raises its tail and rustles, for about a second. Step back and nothing happens.
- **The sting:** up to about 4 m of wingspan it kills within a minute, unless you reach water and rest. Up to 6 m it hurts badly and takes your breath. Fully grown it is only painful.
- **As food:** a quick peck from behind, at the tail, makes it a safe and rich bite. So it is a small test of skill: the risk is yours to take.
- **Sleep:** a glance around before lying down in the badlands pays off. The hint for resting says "Something rustles here" when one is close.

## Rules for building it

- **Always warned.** Tail up, a rustle, and time to step back. Never a sting out of nowhere, and never one from grass you can't see into.
- **Deadly, but not a lottery.** There is always a way out: step back, or reach water after the sting.
- **None near the start, the nests and the dance.** The first day stays kind.
- Resting stays possible everywhere. The hint is a warning, not a ban.
- Easy: the sting never kills. Invincible: it does nothing.
- Few: a handful in one valley. They are something you remember, not something you watch for all the time.
- It must be readable on a phone: a clear outline, tail up, and larger in the picture than in life if needed.

## Technical note

- One more entry in `SMALL` and `KIND`, drawn like the crab, with a tail that bends. It then appears in the Place tab on its own.
- The sting can share `P.venom` with the lizard, but needs a kind and a strength, since that one never kills.
- A scene of its own in `src/59-scenes.js`: a small quetz beside a stone at night.
- Turning stones would suit both this and the salamanders. Build it once, for both.
- A field note about amber and the family that is dangerous today, and the accomplishment "Mind the tail".

## Sources

1. Lourenço 2023, Scorpions trapped in amber: https://pmc.ncbi.nlm.nih.gov/articles/PMC10430024/
2. Live Science, Why the full moon makes scorpions glow in the dark: https://livescience.com/14155-full-moon-scorpions-glow-dark.html
