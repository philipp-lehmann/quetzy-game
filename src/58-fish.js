/* ───────── More fish ─────────
   A bowfin lies in the mud of the shallows. Only its bubbles show, and now and then it comes up for a gulp of air. Strike at the bubbles. It is slippery: it may wriggle free once and dig in again close by.
   A big one patrols the wading depth of lakes and river, its long fin in the air. Strike it and it fights: pull against the way it swims until it is tired. It can slap you, tow a light animal along and call crocodilians by its splashing, but never kills.
   mud, lake: metres of water they live in. n: how many at once. clear: metres from where a life begins. slips: how often a bowfin gets away the first time. bubbles, air: seconds between two of them. dig: seconds of a dash before it digs in.
   rest: seconds until another big one comes after a meal. strong: metres of wingspan needed for each unit of food. tire: seconds of pulling the right way, for the smallest and the largest. slip: seconds of doing nothing until it is gone.
   turn: seconds between two turns. think: seconds to react to a turn. cost: stamina per second, standing still gives 13 back. slap: health. tow: metres per second for a flapling. shoal: small fish within this many metres of a strike burst apart (near), this many seconds after it began (at), at this speed (v), for so many seconds (gone). */
const FISHES = { bowfin: { n: 4, mud: [.14, .5], clear: 60, slips: .55, bubbles: [1.2, 3.2], air: [12, 26], dig: [.9, 1.7] }, big: { lake: [.5, 1.15], clear: 170, rest: 240, strong: 1 / 3.4 }, fight: { tire: [2.6, 4.4], slip: 2.4, turn: [.9, 1.7], think: .45, cost: 20, slap: 2, tow: .8 }, shoal: { near: 4, at: .12, v: 5.2, gone: [2.2, 3.4] } };
{
  const olive = C3('#5b5a35'), dark = C3('#2c2d1e'), belly = C3('#c9c39a'), fin = C3('#4c5230'), net = (u, a, s, k) => k.copy(belly).lerp(olive, smooth(-.5, .05, a)).lerp(dark, smooth(.25, .8, sin(u * 44 + s * 6) * cos(a * 5 + u * 9)) * smooth(-.2, .3, a) * .8);
  const make = (h, jaw) => bake([{ pts: [[0, 0, -.5, .004, .03], [0, 0, -.45, .008, .075], [0, 0, -.38, .012, .062], [0, 0, -.3, .028, .05], [0, 0, -.1, .055 * h, .068 * h], [0, 0, .12, .063 * h, .073 * h], [0, .002, .27, .055 * h, .06 * h], [0, 0, .38, .044 * jaw, .042 * jaw], [0, -.004, .45, .022 * jaw, .02 * jaw], [0, -.004, .465, .004]], n: 30, m: 12, col: net },
    { pts: [[0, .03, -.36, .003, .02], [0, .06, -.28, .004, .035], [0, .068 * h, -.08, .004, .045], [0, .07 * h, .08, .004, .04], [0, .06 * h, .15, .002, .008]], n: 16, m: 6, col: (u, a, s, k) => k.copy(fin).lerp(dark, smooth(.2, .8, sin(u * 70)) * .5) }, // the fin runs along most of the back
    ...[-1, 1].flatMap(s => [{ at: [s * .062 * h, -.03, .2], r: [.035, .006, .045], rot: [0, s * .5, s * -.5], col: fin, m: 8, n: 5 }, { at: [s * .035, -.05, -.12], r: [.022, .005, .03], rot: [0, s * .5, s * -.6], col: fin, m: 8, n: 5 }]), { at: [.011, .03, -.42], r: [.004, .014, .014], col: dark, m: 8, n: 6 }, { at: [-.011, .03, -.42], r: [.004, .014, .014], col: dark, m: 8, n: 6 }, ...eye(.036 * jaw, .018, .385, .009, '#c9a04a')]);
  Object.assign(small, { bowfin: make(.85, .95), melv: make(1.12, 1.25) });
}
KIND.bowfin = { n: 'Bowfin', f: [7, 13], v: 3.2, w: 3.4, hide: 0, s: [.9, 1.35], wet: 1, own: stepBowfin };
KIND.melv = { n: 'Big bowfin', f: [18, 34], v: 4.4, w: 4.5, hide: 0, s: [1.7, 2.6], wet: 1, own: stepBig };
const tooStrong = c => c.kind === 'melv' && c.food * FISHES.big.strong > span();
const waterAt = (x, z, [lo, hi]) => { const h = -heightAt(x, z); return h > lo && h < hi; }, rings = (c, n = 3) => dust.puff(c.pos.x, .03, c.pos.z, n, { water: 1, spread: .12 * c.s, v: .5, up: .5, size: .22 * c.s, a: .7 });
/* swims on, turns where the water is too shallow or too deep for it */
function swimOn(c, v, dt, range) {
  const p = c.pos; c.v = damp(c.v, v, 5, dt); const x = p.x + sin(c.yaw) * c.v * dt, z = p.z + cos(c.yaw) * c.v * dt, l = .3 + c.s * .4; if (waterAt(x + sin(c.yaw) * l, z + cos(c.yaw) * l, range)) { p.x = x; p.z = z; } else c.yaw += (c.side ||= pick([-1, 1])) * 3.4 * dt;
}
const showFish = (c, dive = 0) => { c.m.position.copy(c.pos); c.m.rotation.set(dive, c.yaw + sin(c.ph) * .16 * min(1, .3 + c.v * .5), 0); };

/* ── in the mud ── */
function stepBowfin(c, d, dt) {
  const p = c.pos, F = FISHES.bowfin, h = heightAt(p.x, p.z); c.t -= dt; c.air = (c.air ?? rand(...F.air)) - dt; c.ph += dt * (c.fleeing ? 17 : 4);
  if (c.fleeing > 0) { c.fleeing = max(0, c.fleeing - dt); c.yaw += sin(c.ph * .3) * 1.6 * dt; swimOn(c, KIND.bowfin.v, dt, F.mud); p.y = -.09; if (Math.random() < dt * 9) rings(c, 1); if (!c.fleeing) { c.aware = 0; c.v = 0; c.t = rand(...F.bubbles); muddy(c, 5); } c.off = false; c.m.visible = true; showFish(c); return; }
  if (jumpy(c, d, dt)) { dash(c); return; }
  const up = c.air < 1.2 ? sin(PI * clamp((1.2 - c.air) / 1.2)) : 0; if (c.air < .6 && !c.gulped) { c.gulped = 1; rings(c, 6); if (d < 30) snd.plop(.5 * (1 - d / 30)); } if (c.air < 0) { c.air = rand(...F.air); c.gulped = 0; }
  if (c.t < 0) { c.t = rand(...F.bubbles); rings(c, 2); }
  c.v = 0; p.y = lerp(h - .02, -.05, up); c.m.visible = up > .05; if (c.m.visible) showFish(c, -.6 * up); if (d < 9 && P.mode === 'ground' && !knows('bowfin')) hint('mud', 'Bubbles in the mud. Something lies there. Stalk up and strike.', 90);
}
const muddy = (c, n) => dust.puff(c.pos.x, .02, c.pos.z, n, { dry: 1, col: C3('#6b5638'), spread: .3 * c.s, v: .7, up: .5, size: .45, a: .5, life: 1.4 });
function dash(c) { c.fleeing = rand(...FISHES.bowfin.dig); c.aware = 0; c.yaw = atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z) + rand(-.9, .9); muddy(c, 9); if (c.pos.distanceTo(P.pos) < 25) snd.splash(.2); }

/* ── the big one ── */
function stepBig(c, d, dt) {
  const p = c.pos, B = FISHES.big; if (c.fight) return; c.t -= dt; c.ph += dt * (c.fleeing ? 13 : 3.2);
  if (c.fleeing > 0) { c.fleeing = max(0, c.fleeing - dt); if (!c.fleeing) c.aware = 0; if (Math.random() < dt * 8) rings(c, 1); swimOn(c, KIND.melv.v, dt, B.lake); }
  else { if (jumpy(c, d, dt)) { c.fleeing = rand(2.5, 4); c.yaw = atan2(p.x - P.pos.x, p.z - P.pos.z) + rand(-.6, .6); if (d < 30) snd.splash(.35); rings(c, 8); } if (c.t < 0) { c.t = rand(3, 9); c.bend = rand(-.35, .35); c.side = c.bend < 0 ? -1 : 1; c.go = rand(.25, .7); } c.yaw += (c.bend || 0) * dt; swimOn(c, c.go || .4, dt, B.lake); if (Math.random() < dt * .5) rings(c, 1); }
  p.y = -.085 * c.s + .02 * sin(c.ph * .3); showFish(c); if (d < 16 && P.mode === 'ground') { note('melv'); if (!knows('melv')) hint('melv', tooStrong(c) ? 'A long fin in the water. That one is too strong for you yet.' : 'A long fin in the water. Stalk up and strike. It will fight.', 120); }
}
/* a strike on one of them */
function struckFish(c) {
  if (tooBig(c)) { popup(c.kind === 'melv' ? 'Too strong for you yet' : 'Too big for you yet'); if (c.kind === 'melv') { c.aware = 2; } else dash(c); return; }
  if (Math.random() < (c.fleeing > 0 ? .5 : .04)) { popup('Missed'); c.aware = 2; return; }
  if (c.kind === 'melv') { startFight(c); return; }
  if (!c.slipped && Math.random() < FISHES.bowfin.slips) { c.slipped = 1; dash(c); popup('It wriggles free. Watch where it digs in'); return; }
  c.m.visible = true; P.catch = { c, t: 0 }; c.caught = 1; snd.splash(.3);
}

/* ── the fight ──
   dir: 1 it pulls to your left, -1 to your right, 0 away from you, as you look at it. tired and grip run from 0 to 1 */
const PULLS = { 1: 'It pulls left. Pull right!', '-1': 'It pulls right. Pull left!', 0: 'It pulls away. Pull back!' };
function startFight(c) { P.fight = { c, t: 0, dir: pick([1, -1]), next: rand(1.2, 1.9), since: 0, tired: 0, grip: 1, yaw: P.yaw, swing: 0, need: lerp(...FISHES.fight.tire, clamp((c.food - KIND.melv.f[0]) / (KIND.melv.f[1] - KIND.melv.f[0]))) }; c.fight = 1; c.fleeing = 0; c.aware = 0; snd.splash(.8); rumble(.5, .5, 200); rings(c, 14); heardBy(c.pos); }
function endFight(won) {
  const f = P.fight, c = f.c; P.fight = null; c.fight = 0; P.busy = 0; if (won) { P.catch = { c, t: 0 }; c.caught = 1; bigRest = FISHES.big.rest; snd.splash(.6); return; }
  c.pos.y = -.1; c.fleeing = 5; c.aware = 0; c.yaw = P.yaw + rand(-.5, .5); snd.splash(.7); rings(c, 14);
}
const fightAsk = () => PULLS[P.fight.dir], fishLabel = c => c.fight ? (P.fight.grip < .45 ? 'Slipping away!' : `Big bowfin, ${round(P.fight.tired * 100)} % tired`) : c.kind === 'bowfin' && !(c.fleeing > 0) && !c.m.visible ? c.aware > WARY ? 'Bubbles, hold still' : 'Bubbles' : undefined;
function stepFight(dt) {
  const f = P.fight; if (!f) return; const c = f.c, F = FISHES.fight, k = kOf(); if (c.gone || mode !== 'play' || P.mode !== 'ground' || P.hp <= 0 || dance) { P.fight = null; c.fight = 0; return; }
  f.t += dt; f.since += dt; P.busy = max(P.busy, .12); P.near = c; const x = (down('KeyA', 'ArrowLeft') ? 1 : 0) - (down('KeyD', 'ArrowRight') ? 1 : 0) - stick.x, z = (down('KeyW', 'ArrowUp') ? 1 : 0) - (down('KeyS', 'ArrowDown') ? 1 : 0) + stick.y, l = hypot(x, z);
  if ((f.next -= dt) < 0) { const was = f.dir; f.dir = pick([1, -1, 0].filter(d => d !== was)); f.next = rand(...F.turn) * lerp(1.35, 1, f.tired); f.since = 0; snd.splash(.45); rumble(.3, .4, 90); c.pos.y = 0; rings(c, 6); if (f.wrong > .5 && P.hp > 25) { hurt(F.slap, 'A fish hit you'); P.hurtT = .4; } }
  const pull = l > .3 ? -(f.dir ? x * f.dir : z) / max(l, 1) : 0, calm = f.since < F.think; f.wrong = damp(f.wrong || 0, pull < -.3 ? 1 : 0, 3, dt); // 1: straight against it
  if (pull > .3) { f.tired += dt * pull / f.need; f.grip = min(1, f.grip + dt * .5); P.stam -= F.cost * dt * ease().tire * test.use.stam; } else if (!calm) f.grip -= dt / F.slip * (pull < -.3 ? 1.5 : 1); if (P.tired) f.grip -= dt * .3;
  const a = camYaw + f.dir * PI / 2; f.swing = damp(f.swing, sin(angDiff(f.yaw, a)), 5, dt); f.out = damp(f.out || 0, f.dir ? 0 : 1, 5, dt); P.yaw = f.yaw + f.swing * .22; // it tows a light animal along, even off its feet
  const tow = F.tow * (1 - P.grow) * (1 - max(0, pull)) * dt, X = P.pos.x + sin(a) * tow, Z = P.pos.z + cos(a) * tow; if (heightAt(X, Z) > -FISHES.big.lake[1]) { P.pos.x = X; P.pos.z = Z; }
  f.ph = (f.ph || 0) + dt * lerp(24, 11, f.tired); if (Math.random() < dt * 14) dust.puff(c.pos.x, .04, c.pos.z, 1, { water: 1, spread: .5 * c.s, v: 1.4, up: 1.8, size: .4 }); if ((f.loud = (f.loud || 0) - dt) < 0) { f.loud = 1.2; heardBy(c.pos); snd.splash(.3); }
  if (P.hurtT > .9) f.grip = 0; if (f.tired >= 1) endFight(1); else if (f.grip <= 0) { endFight(0); popup('It got away'); }
}
/* where the beak has to be */
function fightAt(o) { const f = P.fight, k = kOf(), y = f.yaw; return o.set(P.pos.x + sin(y) * (2.5 + .5 * f.out) * k + cos(y) * f.swing * .9 * k, .02 + .1 * abs(sin(f.ph * .3)), P.pos.z + cos(y) * (2.5 + .5 * f.out) * k - sin(y) * f.swing * .9 * k); }
function holdFish() { // the beak has it behind the head, the rest thrashes
  const f = P.fight; if (!f) return; const c = f.c, m = c.m; me.g.updateMatrixWorld(true); me.tipWorld(c.pos); c.yaw = camYaw + f.dir * PI / 2; m.rotation.set(sin(f.ph * .7) * .16, f.turned = (f.turned ?? c.yaw) + angDiff(f.turned ?? c.yaw, c.yaw) * .15, sin(f.ph) * .4); m.position.copy(c.pos); m.position.x += sin(m.rotation.y + sin(f.ph) * .3) * .12 * c.s; m.position.z += cos(m.rotation.y + sin(f.ph) * .3) * .12 * c.s;
}

/* ── where they come from ── */
let fishT = 0, bigRest = 20, burst = 0;
function fishSpot(range, clear, R0, R1) { for (let i = 0; i < 30; i++) { const a = rand(TAU), d = rand(R0, R1), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d; if (waterAt(x, z, range) && hypot(x - PLACES.start.x, z - PLACES.start.z) > clear && Math.random() >= emptied(x, z)) return [x, z]; } return null; }
function addBowfin() { const q = fishSpot(FISHES.bowfin.mud, FISHES.bowfin.clear, 14, 58); return q && addCritter('bowfin', ...q); }
function addBig() { const q = fishSpot(FISHES.big.lake, FISHES.big.clear, 26, 75); return q && !inBrook(...q) ? addCritter('melv', ...q) : null; }
/* the beak hits the water: every small fish around it shoots away from there. You get the one you aimed at, or none */
function scatter(x, z, aim) {
  let n = 0; for (const o of critters) { if (o.kind !== 'minnow' || o === aim || o.caught || o.gone) continue; const X = o.pos.x - x, Z = o.pos.z - z; if (hypot(X, Z) > FISHES.shoal.near) continue; n++; o.yaw = atan2(X, Z) + rand(-.5, .5); o.fleeing = rand(...FISHES.shoal.gone); o.aware = 1; o.v = FISHES.shoal.v; if (Math.random() < .5) rings(o, 1); }
  if (n) snd.splash(.12);
}
function stepFish(dt) {
  stepFight(dt); if (P.agl > 90) return; bigRest -= dt;
  if (!P.strike) burst = 0; else if (!burst && P.strike.t > FISHES.shoal.at) { burst = 1; scatter(P.strike.g.x, P.strike.g.z, P.strike.c); }
  if ((fishT -= dt) > 0) return; fishT = .7;
  if (ofKind('bowfin').length < FISHES.bowfin.n * preyOf('bowfin')) addBowfin(); if (bigRest < 0 && preyOf('melv') > 0 && !ofKind('melv').length && Math.random() < .25) addBig();
  const feared = [...ofKind('melv'), ...crocs.filter(r => r.mode === 'creep' || r.mode === 'lunge')]; for (const r of feared) for (const o of critters) if (o.kind === 'minnow' && !o.fleeing && hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z) < 3) o.aware = 1.1; // small fish scatter in front of them
}
/* its place in the lists */
NOTES.bowfin = ['Not an eel', 'A long fish in the mud that gulps air: a bowfin. Its relatives turn up in the rocks of Big Bend, along with many gar scales. Bowfins today still come to the surface to breathe when the water is poor. Real eels were creatures of the sea back then. That it lay in the mud and slipped out of beaks here is made up.', 'fmbow', 'npsfish'];
NOTES.melv = ['The big one', 'Melvius was a very large relative of the bowfin and lived in rivers of North America until the end of the Cretaceous. Whether it reached this valley is unknown. The fight is invented, and fish were probably a side dish for Quetzalcoatlus, which hunted mostly on land.', 'melv'];
LINK.fmbow = ['Florida Museum on the bowfin', 'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/bowfin/'];
LINK.npsfish = ['Fossil fish in US national parks', 'https://npshistory.com/publications/paleontology/nmmnhs-34-63.pdf'];
LINK.melv = ['Overview of Melvius', 'https://en.wikipedia.org/wiki/Melvius'];
{ const at = FINDS.Animals.findIndex(f => f[0] === 'minnow'); FINDS.Animals.splice(at + 1, 0, FIND.bowfin = ['bowfin', 'Bowfin', 'Lies in the mud of the shallows. Look for bubbles.', critter('bowfin')], FIND.melv = ['melv', 'Big bowfin', 'Patrols deeper water with its fin in the air. Pull against it.', critter('melv')]); }
