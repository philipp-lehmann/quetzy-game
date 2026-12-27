/* ───────── Food draws ─────────
   What you let go of on the ground (c.lies, see 54-carry.js) attracts whoever eats it. The animal lifts its head and looks there first, then it goes, eats, and has had enough for a while. So a catch can buy you time: at the nest, at the water, or with a pack behind you.
   A new hunter needs a line in DRAWS and a call to `lured` in its step.
   nose: metres at which it notices food, times `wind` straight downwind of it and `up` straight upwind. look: seconds it looks first. pace: metres per second on the way. bite: seconds for each point of food. eat: shortest and longest meal. full: food from which it leaves you or the eggs alone afterwards. */
const DRAWS = {
  troo: { nose: 27, wind: 1.8, up: .6, look: .9, pace: 5, turn: 4, bite: .7, eat: [4, 14], full: 4, reach: .75, high: 1e9 },
  croc: { nose: 34, wind: 1.3, up: .8, look: 1.1, pace: 3, turn: 1.7, bite: 1, eat: [7, 18], full: 3, reach: 1.7, high: 1.1, rest: 25, guard: 1.1 },
};
/* the best piece of food within reach of its nose */
function smelled(r) {
  const D = DRAWS[r.kind]; let best = null, top = 0;
  for (const c of critters) {
    if (!c.lies || c.gone || c.caught || c === r.spurned) continue; const x = r.pos.x - c.pos.x, z = r.pos.z - c.pos.z, d = hypot(x, z), w = wind.x * x + wind.z * z, s = d * hypot(wind.x, wind.z) || 1, reach = D.nose * (w > 0 ? lerp(1, D.wind, w / s) : lerp(1, D.up, -w / s)); if (d > reach || heightAt(c.pos.x, c.pos.z) > D.high) continue;
    if (D.guard && crocs.some(o => o !== r && o.bait === c)) continue; const v = (1 - d / reach + .1) * (4 + c.food); if (v > top) { top = v; best = c; }
  } return best;
}
/* moves the animal and returns true while food has its attention. done(c): it has eaten it. foe: it was after you or your eggs */
function lured(r, dt, foe, done) {
  const D = DRAWS[r.kind], p = r.pos; let c = r.bait;
  if (c?.gone && r.meal > 0 && c.food >= D.full * 2) { r.bait = null; r.np = r.gape = r.meal = 0; done?.(c, true); return true; } // enough for everyone who ate
  if (c && (c.gone || c.caught || !critters.includes(c))) { r.bait = c = null; r.np = 0; }
  if (!c) { if ((r.nosing = (r.nosing ?? rand(.4)) - dt) > 0) return false; r.nosing = .4; c = smelled(r); if (!c) return false; Object.assign(r, { bait: c, baitT: D.look, meal: 0, tries: 0, near: 1e9 }); r.lured = foe ? 1 : 0; if (foe) hint('lured', r.kind === 'croc' ? 'The crocodilian has noticed the food' : 'They have smelled the food', 20); }
  const dx = c.pos.x - p.x, dz = c.pos.z - p.z, l = hypot(dx, dz), dir = atan2(dx, dz), reach = D.reach * r.k + .15;
  if (r.baitT > 0) { r.baitT -= dt; r.v = damp(r.v, 0, 7, dt); r.yaw += clamp(angDiff(r.yaw, dir), -1, 1) * D.turn * dt; r.np = damp(r.np, .35, 8, dt); r.ny = 0; return true; } // head up, looking there
  if (!r.meal && l > reach) { r.np = damp(r.np, -.1, 4, dt); r.ny = 0; r.walk(dt, c.pos.x, c.pos.z, l < reach + 1.5 ? min(D.pace, 1.6) : D.pace, D.turn); if (l < r.near - .1) { r.near = l; r.tries = 0; } if ((r.tries += dt) > 4) { /* it can't get there */ r.spurned = c; r.bait = null; return false; } return true; }
  if (!r.meal) r.meal = clamp(c.food * D.bite, ...D.eat);
  r.v = damp(r.v, 0, 8, dt); r.yaw += clamp(angDiff(r.yaw, dir), -1, 1) * 3 * dt; r.ny = 0; const gulp = sin(r.tm * 5); r.np = damp(r.np, r.kind === 'croc' ? .05 + .15 * gulp : -1.2 + .22 * gulp, 9, dt); r.gape = gulp > 0 ? .7 : .1;
  if (r.lured) { find('e-bait'); note('bait'); }
  if ((r.meal -= dt) <= 0) { c.gone = 1; r.bait = null; r.np = 0; r.gape = 0; snd.gulp(); done?.(c, c.food >= D.full); } return true;
}
/* raiders at the nest, and the hunters that circle you at night */
const raiderLured = (r, dt) => !r.egg && !((r.grab || 0) > .3) && lured(r, dt, 1, (c, full) => { r.grab = 0; if (full) { r.flee = nest ? 20 : 12; r.t = 20; } else r.t = max(r.t, 3); });
/* a pack in the valley. Angry animals don't care about food, and nobody eats with a grown one standing beside it */
function packLured(r, g, dt, near) {
  if (g.angry > 0 || r.doze > .3 || near) { r.bait = null; return false; } const hungry = r.mode === 'dash' || r.mode === 'look'; if (!lured(r, dt, hungry, (c, full) => { g.wait = max(g.wait, full ? PACK.again * 2 : 12); r.mode = 'forage'; r.t = 4; r.tgt = [r.pos.x, r.pos.z]; })) return false; if (hungry || g.up > 0) alarm(g, 5); r.mode = 'bait'; return true;
}
/* a crocodilian comes for it as far as it comes for you. While it eats, the water is free, but not right beside its jaws */
function crocLured(r, dt) {
  if (r.mode === 'lunge') { r.bait = null; return false; } const p = r.pos, px = p.x, pz = p.z, h = heightAt(px, pz), after = r.mode === 'creep' || P.mode === 'ground' && hypot(P.pos.x - px, P.pos.z - pz) < 34;
  if (!lured(r, dt, after, () => { r.mode = 'back'; r.t = 8; r.tgt = r.home; r.cool = DRAWS.croc.rest; })) { if (r.mode === 'bait') { r.mode = 'back'; r.t = 3; } return false; }
  if (r.mode !== 'bait') { r.mode = 'bait'; note('croc'); } r.sink = damp(r.sink || 0, r.meal ? 0 : .04, 3, dt); r.jawA = damp(r.jawA, r.gape || 0, 11, dt); r.gape = 0; r.cool = max(r.cool, 2);
  const nh = heightAt(p.x, p.z); if (nh > DRAWS.croc.high + .1 && nh > h) { p.x = px; p.z = pz; r.tries += dt * 3; }
  if (r.meal > 0) { const d = hypot(P.pos.x - p.x, P.pos.z - p.z); if (d < DRAWS.croc.guard + 1.75 * r.k && P.mode === 'ground' && P.hp > 0 && P.invul <= 0 && !(r.snap > 0)) { r.snap = FIGHT.snap[1]; snd.hiss(.8); } if (P.hold === 'drink' && d < 32) find('e-sip'); if (nh < 0 && Math.random() < dt * 5) dust.puff(p.x + sin(r.yaw) * 1.4, .05, p.z + cos(r.yaw) * 1.4, 2, { water: 1, v: 1, up: 1.4, size: .4 }); }
  r.step(dt); return true;
}
NOTES.bait = ['Bait', 'Some herons drop bread, insects or feathers on the water and catch the fish that come to look. It is one of the few cases where a bird uses something like a tool. Meat-eaters of today find food by its smell and give up a hunt for an easy meal. Whether a pterosaur ever laid out bait is not known, so this is a guess.', 'heron'];
LINK.heron = ['Bird Observer on bait-fishing birds', 'https://sora.unm.edu/sites/default/files/BirdObserver26.3_Page139-143_Bait-fishing%20by%20Birds%20-%20A%20Fascinating%20Example%20of%20Tool%20Use_William%20E.%20Davis,%20Jr.,%20Julie%20Zickefoose.pdf'];
FIND['e-bait'] = ['e-bait', 'Not my problem any more', 'Drop food so that a hunter goes for it instead of you or your eggs.', group([animal('troo', { np: -1.1 }), 0, 0, 0, 1.2])]; FINDS.Events.push(FIND['e-bait']);
FIND['e-sip'] = ['e-sip', 'A safe drink', 'Drink while a crocodilian eats what you dropped.', animal('croc', { jaw: .7 })]; FINDS.Events.push(FIND['e-sip']);
