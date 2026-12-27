/* ───────── 16d. Looking after the eggs, and gathering for the nest ─────────
   The eggs lie in a bowl under loose ground, as those of Hamipterus did and those of megapodes do. Hold E at the nest: you uncover them, feel them with your beak and cover them again, just as much as the weather asks for. Then they hatch sooner, and a raider has to dig.
   Three things lie about near the nest. Lay them on its rim, or let your mate bring them. Nothing here is a duty: a nest nobody looks after hatches as it always did.
   start: cover right after laying, 0 bare to 1 buried. rest: what wind and feet leave of it. fade: seconds in which it sinks. due: how far off it must be until looking after them is offered. time: seconds of holding E. quick: how much faster eggs hatch that are just right.
   dig: seconds more a raider needs under a full cover, twigs: the same for twigs on the rim. mate: seconds between two looks of your mate, and how well it does it. near: metres, and more for your size. ring: metres from the nest at which things lie. */
const CARE = { start: .3, rest: .15, fade: 110, due: .16, time: 3, quick: .22, dig: 2.2, twigs: 1.3, mate: [24, .75], near: [3.6, 2.6], reach: [2.4, 2.2], ring: [9, 19] };
const LOADS = { twigs: ['twigs', 'They slow down whoever digs for the eggs.'], fern: ['fern leaves', 'They keep the eggs warm for longer.'], sand: ['sand', 'It holds the cover in place.'] };
const careLook = (() => {
  const wood = C3('#7c6a57'), pale = C3('#93806a'), leaf = C3('#a59a4c'), dry = C3('#c9ad68'), sand = C3('#d2b684'), dark = C3('#b2925f'), r = rng(31), one = g => { const m = new THREE.Mesh(g, skinMat); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; };
  const twigs = Array.from({ length: 9 }, (_, i) => { const a = (r() - .5) * .7, y = .05 + (i % 3) * .05, x = (i - 4) * .05, L = .45 + r() * .3; return { pts: [[x - sin(a) * L, y, -cos(a) * L, .012], [x, y + .03, 0, .024], [x + sin(a) * L, y + .01, cos(a) * L, .008]], n: 7, m: 5, col: i % 2 ? wood : pale }; });
  const ferns = Array.from({ length: 8 }, (_, i) => { const a = (i - 3.5) * .16, L = .85 + r() * .25; return { pts: [[0, .03, -.35, .01, .006], [sin(a) * L * .3, .16 + i * .012, L * .1, .07, .008], [sin(a) * L * .65, .2, L * .5, .06, .007], [sin(a) * L, .06, L, .004, .003]], n: 10, m: 6, col: (u, b, s, k) => k.copy(leaf).lerp(dry, .5 * smooth(.2, .9, sin(u * 46)) + (i % 3) * .12) }; });
  const speck = (x, y, z, k) => k.copy(sand).lerp(dark, .6 * smooth(.2, .9, sin(x * 17 + z * 9) * sin(z * 21 - x * 5)));
  const cover = Object.fromEntries(Object.entries(EARTH).map(([k, [a, b]]) => [k, bake([{ at: [0, 0, 0], r: [.88, .2, .88], m: 26, n: 12, col: (x, y, z, c) => c.set(a).lerp(C3(b), .7 * smooth(.1, .8, sin(x * 11 + z * 6) * sin(z * 13 - x * 4))).lerp(leaf, .45 * smooth(.75, .95, sin(x * 23) * sin(z * 19 + x * 7))) }])]));
  return { cover, dome: one(cover.isle), twigs: one(bake(twigs)), fern: one(bake(ferns)), sand: one(bake([{ at: [0, .03, 0], r: [.55, .13, .45], m: 16, n: 8, col: speck }, { at: [.3, .02, .25], r: [.25, .08, .2], m: 9, n: 5, col: speck }])) };
})();
/* how much cover the eggs want right now */
function coverWanted() {
  const h = P.hour, cold = clamp((1 - light) * .7 * CLIMATE.night + weather.rain * .5 + smooth(45, 150, heightAt(nest.x, nest.z)) * .4), hot = smooth(10.5, 12.5, h) * (1 - smooth(15, 16.5, h)) * clamp((CLIMATE.sun - .7) * 2) * (1 - weather.storm); return clamp(.6 + .4 * cold - .35 * hot);
}
const coverOff = () => nest.cover - coverWanted(), careFit = () => clamp(1 - max(0, abs(coverOff()) - (nest.loads.fern ? .08 : 0)) * 1.8);
/* how fast the eggs come along. Never slower than without any care */
const careSpeed = () => 1 + CARE.quick * smooth(.6, .92, careFit()), digTime = () => 2.4 + CARE.dig * nest.cover + (nest.loads.twigs ? CARE.twigs : 0);
const careWords = () => { const o = coverOff(); return o < -.32 ? 'The eggs lie almost bare.' : o < -CARE.due ? 'The eggs are only half covered.' : o > CARE.due ? 'The eggs are too warm under all that.' : ''; };
const raidNear = () => raiders.some(r => hypot(r.pos.x - nest.x, r.pos.z - nest.z) < 45) || !!lizardRaider();
let bring = null, tendA = 0; // what you carry for the nest, and how far you have got with the eggs, 0 to 1

/* with a new nest: the three things nearby */
function beginCare() {
  bring = null; tendA = 0; Object.assign(nest, { cover: CARE.start, loads: {}, piles: {}, mateT: CARE.mate[0] * .6, fetch: '' }); careLook.dome.geometry = careLook.cover[NESTS[nest.site].soil || nest.site]; careLook.dome.quaternion.copy(nestG.quaternion);
  const turn = rand(TAU); Object.keys(LOADS).forEach((k, i) => { let best = null, low = 1e9; for (let j = 0; j < 24; j++) { const a = turn + i * 2.1 + rand(-.8, .8), R = rand(...CARE.ring), x = nest.x + sin(a) * R, z = nest.z + cos(a) * R, h = heightAt(x, z); let off = hypot(...gradAt(x, z, 2)) + (h < .2 ? 9 : 0) + abs(h - heightAt(nest.x, nest.z)) * .1; trunksNear(x, z, 2, () => { off += 5; }); if (off < low) { low = off; best = [x, z]; } } nest.piles[k] = best; layPile(k); });
}
function layPile(k) { const m = careLook[k], [x, z] = nest.piles[k], [gx, gz] = gradAt(x, z, 1.5); m.position.set(x, heightAt(x, z), z); m.quaternion.setFromUnitVectors(T0.set(0, 1, 0), T1.set(-gx, 1, -gz).normalize()); m.rotateY(x * 3); m.scale.setScalar(1.6); /* large enough to be seen between the ferns */ m.visible = true; }
function takePile(k) { bring = k; delete nest.piles[k]; snd.rustle(.5); popup(`Bring the ${LOADS[k][0]} to the nest`); P.busy = .3; }
function dropPile() { nest.piles[bring] = [P.pos.x, P.pos.z]; layPile(bring); bring = null; }
function addLoad(k, mate) { nest.loads[k] = 1; careLook[k].visible = false; if (bring === k) bring = null; delete nest.piles[k]; snd.rustle(.8); dust.puff(nest.x, heightAt(nest.x, nest.z) + .3, nest.z, 8, { spread: 1.2, v: .8, up: .7, size: .4 }); if (k === 'sand') nest.cover = min(1, nest.cover + .2); popup(`${mate ? 'Your mate brought' : 'You added'} ${LOADS[k][0]}. ${LOADS[k][1]}`); if (Object.keys(nest.loads).length === 3 && !mate) find('e-build'); }
/* what E does near the nest */
function careAct() {
  if (!nest?.piles || greet || loaded()) return null; const k = kOf(), d = hypot(P.pos.x - nest.x, P.pos.z - nest.z), at = CARE.near[0] + CARE.near[1] * k;
  if (bring) return d < at + 1 ? [`Lay the ${LOADS[bring][0]} on the rim`, 'tap', () => addLoad(bring)] : null;
  if (d < at && !raidNear() && !(nest.fed < .3 && nest.role === 'guard') && (abs(coverOff()) > CARE.due || P.hold === 'tend')) return ['Look after the eggs', 'hold', 'tend'];
  if (P.gs < 3) for (const p in nest.piles) if (hypot(P.pos.x - nest.piles[p][0], P.pos.z - nest.piles[p][1]) < CARE.reach[0] + CARE.reach[1] * k) return [`Pick up the ${LOADS[p][0]}`, 'tap', () => takePile(p)]; return null;
}
/* while you hold E */
function tendEggs(dt) {
  const was = tendA; tendA = min(1, tendA + dt / CARE.time); nest.fuss = .3; if (floor(was * 7) !== floor(tendA * 7)) { snd.rustle(.4); dust.puff(nest.x + rand(-.5, .5), heightAt(nest.x, nest.z) + .3, nest.z + rand(-.5, .5), 3, { spread: .4, v: .7, up: .6, size: .3 }); }
  if (was < .5 && tendA >= .5) snd.clack(.8); if (tendA >= 1) { tendA = 0; P.hold = null; P.busy = .4; nest.cover = coverWanted(); popup(weather.rain > .3 || light < .3 ? 'Warm enough. You cover them well for the cold' : 'They feel right. You cover them again'); note('care'); find('e-care'); }
}
function stepCare(dt) {
  const L = careLook; if (!nest?.piles) { if (L.dome.visible || bring) { bring = null; for (const m of [L.dome, L.twigs, L.fern, L.sand]) m.visible = false; } return; }
  if (P.hold !== 'tend') tendA = max(0, tendA - dt * .5); nest.fuss = max(0, (nest.fuss || 0) - dt); const n = nest, low = n.loads.sand ? .4 : CARE.rest; if (n.cover > low) n.cover = max(low, n.cover - dt / CARE.fade * (n.loads.fern ? .55 : 1) * (1 + weather.storm));
  const q = P.mateQ; if (n.role === 'guard' && q && matesNear()) { // your mate looks after them too, a little less well
    if (n.fetch) { const k = n.fetch; n.fetch = ''; if (!n.loads[k] && bring !== k) addLoad(k, 1); }
    if (n.lean > 0) { n.lean -= dt; if (n.lean <= 0) n.cover = lerp(n.cover, coverWanted(), CARE.mate[1]); } else if ((n.mateT -= dt) < 0) { n.mateT = CARE.mate[0]; if (abs(coverOff()) > CARE.due && !raidNear() && !n.fuss && hypot(q.pos.x - n.x, q.pos.z - n.z) < 5) { n.lean = 2.6; if (q.pos.distanceTo(P.pos) < 40) snd.rustle(.4); } }
  } else n.lean = 0;
  if (n.role === 'hunt' && n.back && !n.fetch) { n.fetch = Object.keys(n.piles)[0] || ''; if (n.fetch) delete n.piles[n.fetch]; }
  const show = tendA > 0 ? n.cover * (1 - smooth(0, .35, tendA)) + coverWanted() * smooth(.65, 1, tendA) : n.lean > 0 ? n.cover * (.35 + .65 * abs(n.lean / 1.3 - 1)) : n.cover; n.seen = damp(n.seen ?? show, show, 6, dt);
  L.dome.visible = n.seen > .02 && n.eggs > 0; L.dome.position.copy(nestG.position); L.dome.position.y += lerp(-.14, .16, n.seen);
  if (bring) { if (P.strike || P.catch || P.swim || loaded() || P.hp <= 0) dropPile(); else inBeak(L[bring], me); } if (n.fetch && n.role === 'hunt' && q) inBeak(L[n.fetch], q.m);
}
function inBeak(m, who) { who.tipWorld(m.position); m.rotation.set(0, (who === me ? P.yaw : P.mateQ.yaw) + PI / 2, 0); m.position.y -= .1; m.scale.setScalar(.75); m.visible = true; }
/* its place in the book */
NOTES.care = ['Buried, not brooded', 'Hamipterus, a pterosaur from China, seems to have buried its eggs in moist ground by a lake. So this one covers its eggs instead of sitting on them. Living megapodes do that too: sun, warm ground or rotting plants keep the eggs warm, and the male puts his beak into the mound to check it. That Quetzalcoatlus looked after its eggs at all is a guess.', 'hami', 'mega'];
LINK.mega = ['Animal Diversity Web on megapodes', 'https://animaldiversity.org/accounts/Megapodiidae/'];
