# The ending: a new light in the sky

The last of your line sees a new light in the sky. It grows, the strike comes, and what follows is a short, harsh chapter in the ash. The end titles show what is left of you 66 million years later: a fossil.

**Status:** part done, everything but the museum wall: the eruption, falling ash that hurts, and shelter (28 December 2026), and the star behind the ash (29 December 2026). The strike, the choice to stay or go, and the end titles with the fossil followed on 29 December 2026, the wasteland on 30 December 2026. Since then **the story really ends in generation 5**. The museum wall is Claude's suggestion and waits for Philipp's answer. Asked for by Philipp on 26 December 2026: sudden death by the strike and surviving in the wastelands as the last of your kind, an eruption of the volcano, and end titles that reflect your life as a fossil. Comes after [A valley that connects](connected-valley.md), because the wasteland only becomes interesting once those tricks keep you alive. It takes the place of step 6, "Apocalypse", in [A valley that changes](changing-valley.md).

**Decided by Philipp, 26 December 2026:**
- The story has five generations. The last one is the ash years with the erupting volcano, and the impact comes in the same life, right when you have found your partner. The separate short sixth life, decided earlier the same day, is dropped.
- In the last life you find a partner, then the impact happens. You die together, or you abandon your partner and live on alone.
- Endless play is a play mode of its own, see [Endless play](endless-play.md).

## How it works today

- The climate ladder has five steps, from wetlands to ash years, and the story ends in the fifth. Endless play has no end.
- Smoking Hill smokes. In the ash years it erupts all the time since 28 December 2026 (`src/53-ash.js`, `src/19-lava.js`): a column of ash lit red from below, lightning in it, glowing streaks on the slopes, thrown blocks and a deep, quiet rumble. A stronger rumble comes every one to two and a half minutes.
- Every three to five minutes of play the mountain heaves (`src/53-ashfall.js`). Half a minute later hot ash falls on a circle of 430 m radius for about half a minute. Staying in the open the whole time cost 26 to 31 % of your health on Normal and 37 to 52 % on Hard in tests, depending on how long it lasts. The first fall has 40 % of that strength, comes after four minutes of life at the earliest, and waits up to seven minutes for you to be within 110 m of shelter.
- **Shelter** is read from the land: a gully or the foot of a rock wall that hides 30 % of the sky, where the side the ash comes from counts more, one of the ledges, or behind a waterfall. In deep water you duck under. In the air there is none, but you can fly out against the wind.
- **Small animals show the way:** they run to the closest shelter, or against the wind if there is none. The bird colony is empty in the ash years, so small fliers rise from near you instead.
- **Enough shelter?** Measured in twelve ash valleys on 28 December 2026, from random dry places: half of them lie within about 180 to 240 m of shelter or deep water, a good tenth have none within 600 m. Around the start it is always there within 170 m. Without water, on the flat land, rock is far: half the places are more than 300 to 420 m away. So the edge of the fall is always placed so that you can walk or fly out in time.
- When the eggs hatch, you live on as a descendant many thousands of years later. When you die, you go back to your last rest, except on the day of the strike.

## Science check

- **Supported:** pterosaurs were still there at the end. Finds from Morocco show several groups in the last million years of the Cretaceous [1].
- **Avoid as a fact:** Quetzalcoatlus itself at the strike. The rocks of this valley are about 3 million years older. So the jump in time lies between generation 4 and 5, about 3 million years instead of thousands. One sentence when you hatch can say so.
- **Avoid:** a light that grows over generations. Thousands of years pass between two lives here. In the best case, for a comet-like body, the object was visible to the naked eye for about a month, at first as a faint, almost still star. In its last two nights it outshone Venus. A dark one was seen only hours before [2]. So the light belongs to the last life alone.
- **Supported:** what came first. Close to the crater the heat killed within seconds, hot debris fell after about eight minutes, then came near darkness [3].
- **Our own estimate:** this valley lies about 1,650 km from the crater. The ground would shake after roughly five minutes, and the sound would arrive after about 80. The first flash stands at the horizon in the south-east.
- **Supported:** a heat pulse from debris falling back, fires, then dust and sulphur that left perhaps a fifth of the sunlight, for months to years [4].
- **Guess:** anyone of your kind living through the first day. Shelter in water, in a gully or behind a ridge would have helped against the heat. In the end all pterosaurs died out.
- **Guess:** a large eruption of Smoking Hill. Ash beds in the rocks here support volcanoes. The date is free.

## In the game

**1. The volcano, all through the last life.** Decided by Philipp on 26 December 2026: it erupts continuously in the background. From the day you hatch a column of ash stands above Smoking Hill, lit red from below, with lightning in it. At night glowing streaks run down the slopes. It is the picture of this level, seen from everywhere in the valley.

- **It comes closer now and then** (Claude's suggestion): every few minutes of play the mountain heaves. The ground trembles, animals run, birds fly up. Half a minute later thick ash and glowing pieces fall in one part of the valley. Under a ledge, in a gully or behind a waterfall you are safe. In the open you lose health, and the wind tells you which side is spared.
- The first one is weak and near a good shelter. So you learn early that shelter saves you, and practise it until the impact. Dying here is an ordinary death, back to your last rest.

**2. The star behind the ash** (the project's suggestion). On some nights the wind tears a gap into the ash cloud. There, for a minute, stands a new star. The next time it is brighter. Nobody says anything about it, and against the glow of the mountain it is easy to miss. The field note only asks a question.

- At least two gaps before the strike. If you have not seen the star by the time you are adult, a gap opens on the evening when you first reach the Dancing Bar.
- **Built on 29 December 2026** (`src/58-star.js`), in story play and generation 5 only. A gap opens between about 19:15 and 22:00 and lasts 62 seconds. It comes on a bit more than half of the nights, and never fails twice in a row. In five scripted lives of about a week there were 4 or 5 gaps each. The star has five steps of brightness.
- It stands in the south-east, about 17 degrees up, so you see it without looking up much. A night you sleep through does not count, and in danger, under falling ash or right at the mountain the gap waits.
- If you have not seen it when you are grown, a gap opens on the evening you first come to the Dancing Bar. The field note comes once you have had the star in view for two seconds.
- **The turn:** everyone watches the mountain, and the danger comes from the other side of the sky. The real cause of the end is not the volcano.

**3. The strike, right when you have found your partner.** You dance, you are a pair, you greet each other. No eggs any more. Then a white flash at the horizon, silence. After some minutes the ground shakes. Then the sky turns red and hot.
- **In the open:** the end, quickly and without gore. Your line stops here.
- **In shelter** (deep gully, ledge, waterfall, under water): you live. The game never says where to go. Whoever took shelter from the volcano knows.

**Built on 29 December 2026** (`src/58-impact.js`), in real lives since 30 December 2026. Two scenes in the test menu under "Places", in an ash valley: "The strike" from the flash on, and "The sky turns red" from the shaking on.

- **Older lives are asked first** (30 December 2026). A save from before there was an ending gets one question in generation 5 or later: stay in the story, or change to endless play (`askEnding()` in `src/58-endless.js`). The strike waits for the answer, and for two more minutes after it.
- **The one switch** for the whole ending is `ENDING = { live: 1 }` in `src/49-difficulty.js`. At 0 only the scenes show it. `src/58-parting.js` starts the strike once you have found your partner and there were two gaps with the star.
- **The times,** shortened for play: the ground shakes 75 seconds after the flash instead of about five minutes. The sky reddens from second 84, the heat begins at 106 and is full at 124, and from 158 to 186 it fades and grows dark. So from the first shaking you have about half a minute to reach shelter.
- **In the open** the health is gone about 20 seconds after the heat begins, on every difficulty except Invincible. Flying does not help.
- **Shelter** is the test of the ash falls: rock or gully, ledge, waterfall, deep water. All four were tried in four valleys, and the animal lived in each. Hunters let go of you while it lasts.
- **The hints:** Cimi is gone six seconds before the ground shakes, and the small animals run to shelter as they do before the ash.
- **Reduced motion:** no flash and no shaking of the picture, but a slow glow at the horizon.
- **Not built:** trees that burn before your eyes, and what happens to the other animals meanwhile. After the dark they are gone.

**Your partner: stay or go.** You have just found each other when the strike comes. Your partner can't leave: it is hurt when the ground shakes, and can't launch (Claude's suggestion). You decide by what you do. No menu, no question on the screen.
- **You stay.** Lie down beside your partner. It leans against you, you greet each other once more, and the light comes. This is a full ending, not a defeat. The end titles follow at once.
- **You leave.** Your partner calls after you, once. Then you are alone, and the wasteland begins. Later you can come back to the place. You can greet it. Nothing answers.
- There is enough time to understand the choice: the partner stays where it is, looks at you and calls, while the sky turns red.

**Built on 29 December 2026** (`src/58-parting.js`), in real lives since 30 December 2026. Three scenes in the test menu under "Stay or go", in an ash valley: "After the dance", "Staying" and "Leaving".

- **One switch:** `ENDING.live` in `src/49-difficulty.js` turns on the strike, the choice, the fossil and "no nest in the last life" together. It has been on since 30 December 2026.
- **How it begins:** after the dance your partner stays with you. By day, on open ground with shelter 30 to 165 m away, once you stand still and nothing hunts you, you greet each other, and the flash follows. If your partner is elsewhere it comes to you. The Dancing Bar fits: 72 to 152 m to deep water in ten measured valleys.
- **Sleeping through it** (30 December 2026). Whole lines played by script showed that a player who sleeps every night never got a gap, and so no end. With a partner, a night without one now counts too, in the morning (`dawnStar()`).
- **No partner, no strike.** You may play on without one for as long as you like. If you have a partner but have not had two gaps with the star yet, every night has one, so it takes two nights at most.
- **Your partner is hurt** when the ground shakes. It tries to launch twice, 5 and 10 seconds later, and falls back. Then come the only words: "Your partner is hurt. The wing is broken. It will not fly again." It turns to you and calls every 6 to 9 seconds.
- **Time to understand:** the sky waits 40 seconds longer than in the strike alone. From the shaking to the heat it is a bit more than 70 seconds, and close to 60 from the words on. The daylight nearly stands still meanwhile.
- **Staying:** E or the Act button within 11 m, "Lie down beside your partner". You can get up again. Whoever just stands within 11 m when the heat comes lies down by itself and has stayed as well. No health is lost, the picture grows light, and the fossil with two skeletons follows.
- **Leaving:** at 27 m it calls after you, once, and then no more. In shelter you live, and that sets "left". It says "You are alone", it grows dark, and the first morning in the wasteland follows.
- **Dying in the open, away from your partner:** you die alone, on the same day (Claude's choice). It counts as "left": one skeleton, another "some way off", and the last line says "The day of the strike". You left, and the stone does not know why. There is no way back to the last rest.
- **Saves:** the life is saved right before the strike and not again until the end is certain. A reload in the middle goes back to just before the greeting. The end is written at once, so a reload while dying opens the fossil. An ended line shows "Look at the fossil" in the saves and on the title screen instead of "Continue". It can still be copied and deleted.
- **Older saves:** whoever has a mate in generation 5 or later gets the strike with that mate and can no longer nest. A nest is never part of a save, so none is lost. Lines that are already past generation 5 end the same way. Endless play is left alone.
- **The evolution screen** after generation 4 says that this step is the last one for your line, and later steps are "Not reached".
- **Reduced motion:** a slow glow instead of the flash, no shaking, and a softer light at the end.

**4. The wasteland.** Grey light, cold, burnt trees, hardly any food, no thermals, no call that is answered. Carcasses at first, then hatchlings, turtles and fish in deep water. The tricks from the connected valley now decide over each day. You can't win. The only question is how many days.
- **You are the last one.** You can still call, and nobody answers. Once, perhaps, an echo.
- **Cimi looks out.** One morning the burrow opens, and the small mammal you know is there. It stays a while. Why it lived through the strike stays open. See [Cimi, the neighbour in the burrow](burrow-neighbour.md).
- The end comes quietly: you lie down, and the picture stays.

**Built on 30 December 2026** (`src/58-waste.js`). Four scenes in the test menu under "The wasteland", in an ash valley: "The first morning", "Someone looks out", "Back at your partner" and "The last evening".

- **What is left in you** is counted in days, never shown: 6.6 at the start. Hunger and cold use it up faster, food and warmth slow it down until about day 10. It is the same on every difficulty, so Invincible gets to the end as well.
- **How long:** in about 30 scripted lives 5 to 9 days, 10 to 21 minutes. Five days for whoever only stands or only flies, 7 to 9 for whoever eats, drinks and sleeps out of the wind. A whole day awake is about two and a half minutes.
- **Nothing kills you.** Whoever is brought down gets up once more and has lost a day.
- **Food:** up to six bodies lie around you until the third day. Then hatchlings without a herd, turtles, and fish, fewer every day. A few troodontids with a catch still come by, food you drop still draws hunters, and now and then something follows you at night.
- **Shelter:** a rock, a ledge or a waterfall is best. As they are far apart, a bank or a thick trunk helps too (Claude's choice).
- **Alone:** all large animals and all others of your kind are gone, except half of the crocodilians. A call gets no answer, once there is an echo.
- **Your partner** lies where you left it. You can greet it.
- **The last evening** comes when nothing is left, never before the fifth day and not before the burrow has opened, up to day 8. You choose where to lie down, and can get up again in the first five seconds. Whoever does nothing lies down after a minute and a half. If the small one ever looked out, it is there as well.
- **Saves:** it is saved from the first morning on, and a reload goes on from there. The pose of the fossil is at rest or curled up.

**5. The end titles.** Snow of ash covers you. Layers settle, the sea comes and goes, the camera rises through the rock while the years run by. Then a dry hillside, wind and a shower that lay a bone bare. The fossil tells your life:
- your wingspan, from the bones of this line,
- healed fractures for hard crashes, tooth marks for bites,
- the last meal as remains beside the ribs,
- **your choice:** two skeletons side by side, necks crossed, or one alone, far from the other,
- a tiny skeleton curled up in its burrow, right under yours: [Cimi](burrow-neighbour.md). The label takes it for chance,
- the inherited steps, as in [The evolution tree as a fossil skeleton](evolution-skeleton.md),
- your name on the label, with the generations of the line and the days after the strike.

The label states what the scientists can know, and quietly gets some of it wrong. Only you know the rest.

**Built on 29 December 2026** (`src/58-fossil.js`, `src/58-fossil-bones.js`, `src/58-fossil-label.js`). Five scenes in the test menu under "The end titles": alone, as a pair, the last of a long line, a small one from an old save, and your own life so far.

- **In real lives since 30 December 2026,** with the same switch, `ENDING.live` in `src/49-difficulty.js`. It also brings the field note into the book.
- **Decided by Philipp on 29 December 2026:** no human hand and no brush in the animation, a shorter outro, different poses and an incomplete skeleton.
- **The way there** takes 30 seconds instead of 57: ash 7, layers and sea 12, hillside 4.5, wind and rain 6.5. The last look along the slab takes 8 seconds instead of 9. After 1.5 seconds any key, a tap or a button on the controller goes straight to the slab. The rock is a block of ground cut open in front, with the coloured beds of the valley.
- **The sea** stands for the last inland sea of North America, which reached the Dakotas after the strike. That it reached this valley is a guess.
- **The skeleton** is worked out from the joints of the body in the game, lying dead, so it has your size, sex and proportions. Inherited steps make the wing finger, the breastbone, the eye socket or the legs larger and a little redder. Hunger shows as a stain where the belly was.
- **The pose:** six for one animal: neck bent back, curled up, one wing folded under, stretched out, at rest, and the one from the game. Pairs lie in three ways, always with crossed necks. The body in the ash lies the same way as the bones. If you die on the day of the strike, a fall from the air gives stretched out or one wing under, the heat on the ground gives curled up or neck bent back. Otherwise the life itself picks one, and the same life always gets the same pose.
- **What is missing:** two or three large pieces, such as a wing finger, a lower leg, the skull, the hips or part of the neck, and several small ones. Others have moved, and up to three are cracked. In 600 made-up lives between 52 and 88 % of the bones were left, most often about 70 %. Bones with a healed break or tooth marks always stay, and so does what an inherited step or a cracked shell needs. The label counts the bones, names the larger gaps and speaks only of bones that are there.
- **What a life keeps for it,** quietly in `P.stats` (`src/58-marks.js`): `breaks`, up to four crashes that strained a wing, `bites`, one for each kind of hunter and day, up to six, and `meal`, the last thing eaten. A break that has not healed is left out. Goring, kicks and trampling leave no tooth marks.
- **Old saves** have none of this. Then only what they do know is shown. If a wing was ever strained, there is one healed break, without saying which bone.
- **Lifestyle:** the strongest of the four, if it has at least 6 points and more than 40 % of all. River hunter: fish scales. Hill explorer: found high up. Scavenger: gnawed foreign bones. Puzzle solver: a cracked shell in the bill.
- **Two versions** hang on one value, `P.flags.choice`: `'stayed'` gives two skeletons with crossed necks, `'left'` one alone, with another "some way off". Without it there is one alone. `P.flags.after` can hold the days after the strike, `P.flags.mateBones` the size and look of the partner. The choice sets them.
- **The label is wrong about:** who made the tooth marks when, whether it could fly again, how the two came to lie together, and that you and Cimi never met. The line at the bottom says what only you know: which generation, and how many days.
- **Different from the plan:** Cimi is drawn a good deal larger than it was, otherwise it could not be seen beside a ten-metre animal. If you ate it, the burrow is there and empty.
- **Reduced motion:** five still pictures with slow fades, 27.5 seconds. No drifting ash, no rain, no moving camera.
- **Speed,** measured on the Mac mini before the shower was added, at 1280 × 720: 0.7 to 1.9 ms for one picture on low graphics, 0.9 to 2.0 ms on high. Not measured on a phone.

**6. The museum wall** (Claude's suggestion, not yet confirmed by Philipp). Every life leaves a fossil, not only the last one. A finished line hangs side by side: five slabs, each from its own rock, red, green-grey, pale, ash. Small at first, richer with every generation, and the last one with one skeleton or two. The wall can be opened from the title screen, and older lines stay on it. While a line is still going, the free places stay bare stone.

## Rules for building it

- **Sad, not cruel.** No gore, no mocking, no score that calls a short chapter a failure.
- **Never by surprise for the save:** a line that has ended stays in the saves with its fossil and can be looked at again.
- **No nest in the last life.** The evolution screen after generation 4 must not promise another choice.
- **Fair:** the light, the animals and the volcano before it give three hints. No text says "seek shelter".
- **Short:** the wasteland is 10 to 20 minutes. It must not become a grind.
- **No right answer.** Neither choice is praised or punished, and neither ending is shorter on care. Whoever stays misses the wasteland, and can see it in another line.
- The partner can't be saved, and that must be clear, so that nobody searches for a third way.
- The deaths are quiet: no close-up, no struggle to watch.
- **Kind to those who don't want it:** [Endless play](endless-play.md) has no strike.
- Reduced motion: no white flash, a slow glow instead.
- Real bones rarely come this complete. The end titles may dream, but the field note says that the giant one is known only from a few wing bones.

## What a constant eruption costs

**Measured** on 28 December 2026 on the Mac mini (M4, 1920 × 1080, time for one picture with the column and without it):

| Place | High, without | High, with | Low, without | Low, with |
| --- | --- | --- | --- | --- |
| At the start | 5.8 to 6.1 ms | 6.6 to 7.3 ms | 2.9 to 3.0 ms | 3.3 to 3.4 ms |
| 950 m from the crater | 4.1 ms | 5.3 ms | 2.7 ms | 3.2 ms |
| 420 m from the crater | 2.9 to 3.2 ms | 5.3 ms | 2.1 ms | 3.0 ms |

**A fall,** measured the same day on the same machine at the start, by day: 6.1 to 6.7 ms before and after it, 6.0 ms inside it, 6.3 ms with the cloud ahead on high graphics, and 3.6 to 3.7 ms in every case on low. Slower single pictures, up to 11 ms, came with and without it.

Not measured on a phone yet, neither the column nor a fall. The plan before building, read from the code:

- **The column** can use what is there. Smoke and clouds share one set of 1,500 soft puffs, drawn in one go, and the ash years already use 60 of them for the steam. Some 200 to 250 for a real column are hardly more work for the processor.
- **The risk is close up:** large see-through puffs drawn over each other cost time on phones. So few and large ones far away, and no column in the way when you fly past the crater.
- **Glow, streaks on the slope and thrown blocks:** the glow above the crater exists as one picture. The streaks belong into the colouring of the ground there, and the blocks into one shared object. Two or three more things to draw in all.
- **Falling ash** exists as well (1,800 flakes around the camera). A heavy fall needs perhaps double, for half a minute.
- **No light source of its own.** A real light would touch the whole valley. The red shine comes through the colour of the sky and the haze.
- Low graphics: half the puffs, no blocks. Measure on a phone before the second part is built.
- **Sound:** a deep, very quiet rumble, fading with distance. Philipp wants sounds quiet.

## Order of work

1. The volcano erupts continuously in the ash years, first as a picture, then with falling ash and shelter (both done 28 December 2026). It stands alone and is useful without the rest.
2. The fossil as end titles (done 29 December 2026).
3. The light, the strike, and stay or go (done 29 December 2026).
4. The wasteland (done 30 December 2026, and the whole ending switched on).

## Sources

Read as excerpts and summaries, not full papers.

1. University of Texas, Pterodactyls at dusk: https://www.jsg.utexas.edu/news/2018/03/pterodactyls-at-dusk/
2. Big Think, How long before the strike it could be seen: https://bigthink.com/starts-with-a-bang/could-spot-extinction-level-asteroid/
3. National Geographic, What happened on the day: https://www.nationalgeographic.com/animals/article/what-happened-day-dinosaurs-died-chicxulub-drilling-asteroid-science
4. Vellekoop et al. 2014, Rapid short-term cooling after the Chicxulub impact: https://pmc.ncbi.nlm.nih.gov/articles/PMC4040585
