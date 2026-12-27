/* ───────── Hunters are feared ─────────
   Small animals run from a hunter, and herds look at it. So the valley tells you where something hides, and a hunter in the ferns drives food towards you.
   A new hunter needs a line in DREAD. small: metres at which small animals run from it and stay away. herd: metres at which herds lift their heads, 0 for never.
   burst: seconds between two small animals that break cover in front of a hunter that is after you. most: how many of them in one hunt. from, to: how far from you that happens.
   driven: seconds an animal counts as scared up by a hunter. look: seconds a herd watches, then it grazes for `bored` seconds, unless the hunter is closer than half. beside: metres from a watching herd at which its warning reaches you. */
const DREAD = { rex: { small: 20, herd: 74 }, rexy: { small: 15, herd: 42 }, sauro: { small: 11, herd: 34 }, troo: { small: 6, herd: 0 }, croc: { small: 7, herd: 0 } };
const FEAR = { every: .3, runs: ['lizard', 'mammal', 'multi'], burst: [3.5, 7], most: 2, from: 9, to: 62, driven: 12, look: 22, bored: 16, beside: 40, back: 2.6 };
let feared = [], fearT = 0;
/* is this place too close to a hunter for small animals to come out? */
const dreadful = (x, z) => feared.some(r => hypot(r.pos.x - x, r.pos.z - z) < DREAD[r.kind].small);
const unseen = r => r.mode === 'stalk' || r.mode === 'shadow' && !(r.flee > 0);
function scareUp(c, r) { c.fleeing = rand(2.8, 4.2); c.flushed = 1; c.aware = .3; c.driven = G.uTime.value + FEAR.driven; c.yaw = atan2(c.pos.x - r.pos.x, c.pos.z - r.pos.z) + rand(-.45, .45); const d = c.pos.distanceTo(P.pos); if (d < 34) snd.rustle(.45 * (1 - d / 40)); }
/* something small breaks cover between you and a hunter you have not seen yet */
function breakCover(r) {
  const d = hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z); if (!unseen(r)) { r.bursts = 0; return; } if (d < FEAR.from || d > FEAR.to || P.mode !== 'ground' || (r.burst = (r.burst ?? 1.5) - FEAR.every) > 0) return; r.burst = rand(...FEAR.burst);
  if ((r.bursts || 0) >= FEAR.most || critters.some(c => c.driven > G.uTime.value && !c.gone)) return; const kind = pick(FEAR.runs), a = atan2(P.pos.x - r.pos.x, P.pos.z - r.pos.z) + rand(-.5, .5), l = min(d * .5, rand(3, 6)), x = r.pos.x + sin(a) * l, z = r.pos.z + cos(a) * l;
  if (!r.placed && Math.random() > preyOf(kind) || heightAt(x, z) < .3) { r.burst = 1; return; } r.bursts = (r.bursts || 0) + 1; const c = addCritter(kind, x, z); scareUp(c, r); hint('driven', 'Something small runs from the ferns. What scared it?', 60);
}
function stepFear(dt) {
  if (mode === 'title' || (fearT -= dt) > 0) return; fearT = FEAR.every;
  feared = [...rexes.filter(r => !(r.nap > 0) && !(r.reel > 0)), ...raptors, ...raiders, ...troos.filter(r => !r.asleep && !(r.doze > 0)), ...crocs.filter(r => ashore(r) && r.mode !== 'bask')].filter(r => !r.dead && DREAD[r.kind] && hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) < 160);
  for (const c of critters) { if (c.fleeing > 0 || c.caught || c.lies || c.gone || c.src || c.herd || c.dino || !FEAR.runs.includes(c.kind)) continue; const r = feared.find(r => hypot(r.pos.x - c.pos.x, r.pos.z - c.pos.z) < DREAD[r.kind].small * .8); if (r) scareUp(c, r); }
  for (const r of [...rexes, ...raptors]) if (!r.dead) breakCover(r);
}
/* true while an animal of a herd looks at a hunter. Young ones and anyone with `shy` walk away from it */
function watches(r, dt, shy) {
  if ((r.spyT = (r.spyT || 0) - dt) < 0) { r.spyT = rand(.4, .8); let best = null, top = 1; for (const h of feared) { const D = DREAD[h.kind].herd, q = D ? hypot(h.pos.x - r.pos.x, h.pos.z - r.pos.z) / D : 9; if (q < top) { top = q; best = h; } } r.spy = best; r.spyNear = top; }
  const h = r.spy; if (!h || h.dead) { r.spyFor = max(0, (r.spyFor || 0) - dt); return false; } r.spyFor = (r.spyFor || 0) + dt; if (r.spyFor > FEAR.look + FEAR.bored) r.spyFor = 0; if (r.spyFor > FEAR.look && r.spyNear > .5) return false;
  const p = r.pos, a = atan2(h.pos.x - p.x, h.pos.z - p.z); r.ny = damp(r.ny || 0, 0, 4, dt);
  if ((shy || r.k <= .7) && r.spyNear < .7) { r.walk(dt, p.x - sin(a) * 12, p.z - cos(a) * 12, FEAR.back, 1.6); r.np = damp(r.np, .05, 3, dt); r.tgt = [p.x, p.z]; }
  else { r.v = damp(r.v, 0, 4, dt); r.yaw += clamp(angDiff(r.yaw, a), -1, 1) * 1.6 * dt; r.np = damp(r.np, .16, 4, dt); }
  if (r.spyFor > .8 && unseen(h) && P.mode === 'ground' && P.hp > 0 && hypot(P.pos.x - p.x, P.pos.z - p.z) < FEAR.beside) { hint('spy', 'The herd is watching something.', 45); note('fear'); find('e-warn'); }
  return true;
}
/* its place in the book */
NOTES.fear = ['Everyone keeps an eye out', 'Watch where a herd looks. When wolves returned to Yellowstone, elk mothers looked up far more often and spent less time eating. That dinosaurs watched their hunters is very likely. That small animals ran from a tyrannosaur is a guess: it may have been too big to care about them.', 'elk'];
LINK.elk = ['Laundré et al. 2001 on elk, bison and wolves', 'https://doi.org/10.1139/z01-094'];
FINDS.Events.push(FIND['e-warn'] = ['e-warn', 'They saw it first', 'Stand beside a herd that watches a hunter you have not noticed.', group([animal('toro', { np: .16 }), 0, 0, 0], [flier({ stoop: .3 }, {}, .6), 2.6, 0, .4, .2])], FIND['e-drive'] = ['e-drive', 'Driven your way', 'Catch something small that a hunter has scared up.', animal('sauro', { np: -.2, jaw: .2 })]);
