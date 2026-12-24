# Multiplayer

Up to four friends in one valley, each as their own Quetzalcoatlus. This page is the plan, nothing is built.

**Status:** plan ready, on hold until Philipp decides the three questions at the end. Not for the nightly task: it needs a server account and several evenings of work.

## Science check

- **Supported in a relative:** the smaller species, Quetzalcoatlus lawsoni, appears to have flocked at lakes. At least 30 individuals were found at one site [1].
- **Guess, leaning against:** the giant one in this game may have hunted alone, like a heron [1]. Meeting at the Dancing Bar and the nest fits it better than a permanent flock.

## What it should feel like

- You open your valley and get a short code. A friend types it in and lands near you.
- You see each other fly, hunt, sleep and call. The call wheel is the language: no chat, no names of strangers, nothing to moderate.
- Together you can circle in the same warm air, share a carcass, and scare off a raptor for each other. Two grown players can dance and share a nest.
- Playing alone stays exactly as it is, offline and without an account.

## What helps, and what is in the way

- **Helps:** the valley is built from fixed seeds, so every computer already has the same hills, rivers and trees. They never have to be sent.
- **Helps:** six others already live in the valley with their own body and flight. A friend can be drawn the same way (`peers` and `stepPeer` in `src/50-game.js`).
- **In the way:** the whole game knows one player, `P`. Every animal measures its distance to `P`, and `hurt` always means you. This is the largest piece of work.
- **In the way:** animals, weather and prey use `Math.random`, so two computers drift apart within seconds. One of them has to decide.
- **In the way:** menus stop time. In a shared valley they can't.

## How it would work

- **You own your body.** Your computer flies you, feeds you and takes your damage, so controls stay as direct as today. It sends your position and pose about 10 times a second, and friends see you a tenth of a second late and smoothed.
- **The host owns the valley.** The computer that opened it runs animals, prey, weather and the clock and sends the ones near each player.
- **A small relay passes messages on.** One room per code, no game logic. If the host leaves, the valley closes with a warning, and everyone keeps their life.
- **Your life stays yours.** It is saved in your own slot as today. Friends can never change your save.

### Which connection

| | Relay server | Direct between browsers (WebRTC) |
| --- | --- | --- |
| Works behind strict networks | Yes | Only with an extra relay as a fallback |
| Needs something hosted | A small relay | A meeting point, and usually that fallback |
| Speed | One extra hop | Shortest path |
| Effort | Low | Higher |

**Suggestion: the relay**, on Cloudflare Durable Objects. It is the simpler one, and this game does not need the last few milliseconds.

**Cost, estimated:** the free plan allows 100,000 requests and 13,000 GB-seconds a day, and 20 incoming messages count as one request [2]. Four players sending 10 messages a second make about 7,200 requests an hour, so roughly 13 hours of four-player time a day are free. Check the prices again before building.

## Steps

Each step can be played and is worth having alone.

1. **Proof (small).** Two browser windows, one relay, one friend's body moving smoothly. No menu. Also test whether it works when `index.html` is opened as a local file. If not, multiplayer needs a hosted copy of the game.
2. **Flying together (medium).** Codes, up to four players, calls, sleeping and eating visible, a mark on the compass and the map for each friend. Every computer still has its own animals. This is already fun and shows whether the rest is worth it.
3. **One player becomes several (large, not visible).** Animals look for the nearest player instead of `P`. Damage goes to the one who was caught. Alone, the game must play exactly as before.
4. **One valley (large).** The host sends animals, prey, eggs, carcass, weather and clock. Prey you catch is gone for everyone.
5. **Life together (medium).** Two players dance and share a nest: one guards, one hunts, as with the mate today. Rivals can be players too, if both agree.

## Rules for building it

- **Pause:** in a shared valley, menus do not stop time. While one is open, animals leave you alone, but only on the ground.
- **Sleep:** the night passes faster only when everyone sleeps.
- **Difficulty:** each player keeps their own level for damage and hunger. Raids on a nest follow the host's.
- **No harm between players.** Pecking a friend only makes them flinch.
- **Losing the connection** never costs a life. You carry on alone in your own valley.
- **Do not trust what arrives:** check size and range of every message, and never put it into the page as HTML. Codes are random and rooms close when empty.
- **Privacy:** send bodies and positions only. No names and no accounts. The relay stores nothing.
- **Test** with a slow line (200 ms, some loss), not only on one computer.

## Decisions for Philipp

1. **Who plays?** Suggestion: friends with a code. Open valleys with strangers would need moderation and protection against cheating.
2. **Is a small hosted service all right?** The game itself needs no server today. Playing alone would stay that way.
3. **How far?** Suggestion: build steps 1 and 2, play them, then decide about the rest.

## Sources

1. University of Texas on the Quetzalcoatlus papers, 2021: https://www.jsg.utexas.edu/news/2021/12/worlds-largest-pterosaur-leaped-aloft-to-fly/
2. Cloudflare Durable Objects pricing, read on 24 December 2026: https://developers.cloudflare.com/durable-objects/platform/pricing
