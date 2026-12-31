# Other Quetzalcoatlus defend their grounds

The best fishing and hunting places belong to someone. While you are small they drive you off. Once you are large, you drive them off.

**Status:** part done, first part on 26 December 2026, in `src/58-grounds.js`: three banks, call, posture and attack on small ones, and a scare call that drives the owner off from 6 m on. Open: the contest of posture for 5 to 8 m, someone coming to try you on a bank you took, small side streams as a refuge, and hunting them. Added since: five banks with an owner in generations 3 and 4, owners that only threaten in generation 1, a catch you can rob from an owner, and in endless play a bank to hold for five days.

## How it differs from the rivals

[Rivals and nest sites](rivals-and-nest-sites.md) is about courtship: a grown male claims the dance ground, and nothing there may cost health. This is about food, it concerns every size and both sexes, and it can hurt. The contest of posture built there (`src/51-rival.js`) can be used again here.

## How it worked before

- Six others live in the valley, three of each sex, all grown. They fly from thermal to thermal and rest at the dance ground, the palms, the lake or Needle.
- They ignore you while you are young. They never hunt, eat or mind what you do. You can fish right beside them.
- The scare call makes them clatter back, nothing more.

## Science check

- **Suggested by the finds:** the giant species living alone. Researchers from Texas think it hunted alone in rivers and streams, like herons today, while its smaller relative gathered in groups at lakes [1].
- **Supported in living birds:** herons that hunt alone defend feeding grounds against others. They walk up with the head thrown back, wings spread and beak to the sky [2]. That is close to the contest of posture the game already has.
- **Guess:** territories, and any attack, in Quetzalcoatlus. No fossil shows it, and the field note must say so.
- **Guess:** killing or eating one another.

## In the game

**Their grounds**
- Three or four of the six hold a stretch each: a bend of the river, a lake shore, a clearing. These are the richest places. Everything between them is free.
- You see whose it is: the owner stands or fishes there, there are droppings on a favourite rock, and a call when you come in. After you have met the owner, the map shows the ground faintly.
- **Passing through is fine.** Fishing and hunting there is what brings them. Each catch makes them come sooner.

**When you are small (up to about 5 m)**
- The owner calls, comes over and stands tall. Leave, and that is all.
- Stay or catch something, and it runs at you and stabs. A hit costs health and makes you drop what you carry.
- On your side: you are quicker to launch, fit between ferns and into shallow side streams, and can steal a fish while it is busy elsewhere.

**In the middle (5 to 8 m)**
- They take you seriously: longer chases, also a short way through the air. You can answer with the contest of posture. Win and you may fish there that day. Lose and you leave tired.

**When you are grown**
- The tables turn. A scare call or a contest drives them off, and the place is yours for some days: richer fishing, and the young ones of others keep away.
- Then someone comes to try you. Holding one good place is worthwhile, holding all is not possible.
- **Hunting them:** pressing on after they flee leads to a real fight. That belongs to [Fight back](fight-back.md) and comes with it. A dead owner leaves an empty ground, and after some days another takes it.

## Rules for building it

- **Always announced:** call, then posture, then attack, with time to leave at each step. They give up at the border.
- **The start stays kind:** no territory within reach of the place where a life begins, and the first meals never depend on one. Enough free water in every climate, also in the drylands.
- One attacker at a time, and never together with a tyrannosaur or raptors.
- On Normal two or three hits don't kill a healthy animal. Easy and Invincible use the usual factors, [Hard](harder-mode.md) makes them quicker to anger.
- **Courtship stays as it is.** The dance ground belongs to nobody, and nobody attacks a grown animal that comes to dance. An owner you chased can still become a mate or a rival there. Your mate and your young are never attackers.
- First slice: grounds, warning and attack on small ones. Second: contest and taking over a ground when grown. Third: hunting them.

## Technical note

- `peers` and `stepPeer` in `src/50-game.js` hold the six. They need a home ground, a mood, and hunting as something to be seen doing. The attack can use the strike pose you have.
- Leave out peers that are mated, dancing or on their way to a dance. `dance` and `rivalFor` pick from the same six animals.
- Grounds must be found in each generated valley: the banks with the most prey, as `src/54-turtles.js` does for its basking places. Save who holds what with the life.
- Damage goes through `hurt`, so limp and strained wing work at once.
- They need to walk and run on the ground without passing through others: see [solid animals](solid-animals.md).
- [Individuals](individuals.md) would give each owner a face and a temper.

## Sources

Read as a press release and a species page, not full papers.

1. University of Texas, December 2021: https://www.jsg.utexas.edu/news/2021/12/worlds-largest-pterosaur-leaped-aloft-to-fly/
2. Cornell Lab on the great blue heron: https://www.allaboutbirds.org/guide/Great_Blue_Heron/food
