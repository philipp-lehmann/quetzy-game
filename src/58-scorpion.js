/* ───────── Deadly scorpions ─────────
   A handful in one valley, each under a flat stone of its own, in the Mauve Badlands and wherever a valley is dry or full of ash. By day they stay under it, at night they walk about close by, with a faint blue shine.
   Stand still beside the stone, lie down there or come at one from the front, and it raises its tail and rustles. Step back and nothing happens. From behind it is a rich bite.
   n: stones at most. clear: metres from where you hatch, from nests and from the other places. water: metres to the nearest water at most, so that there is always a way out. seen: metres from which one is there at all. roam: metres it walks from its stone.
   edge: metres from the middle of the stone to its rim. pace: metres per second. turn: radians per second. still: seconds beside the stone until it comes out. warn: seconds with its tail up, longer for a sleeper. reach: metres it stings, for a flapling and for each unit of your size. back: more than this angle off its front is safe, in radians. gone: days until another one moves in.
   hit: health lost at once. sting: [wingspan below which it counts, health per second, seconds, health it always leaves you]. wet: what is left of the pain once you have reached water. sleep: how much faster it wears off while you sleep. */
const SCORP = { n: 7, clear: [380, 170, 110], water: 260, seen: 110, roam: 8, edge: 1, pace: .3, turn: 1, still: 2.5, warn: [1.2, 2.8], reach: [.95, 1.1], back: 1.75, gone: 2, food: 14, hit: 6, sting: [[4, 1.6, 120, 0], [6, 1, 38, 12], [99, .3, 14, 25]], wet: .25, sleep: 8 };
{
  const dark = C3('#33241c'), mid = C3('#6b4426'), tan = C3('#b98548'), rock = C3('#a08c7e'), shade = C3('#6e5f58'), rings = (u, n) => smooth(.35, .9, sin(u * n)), legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = .07 - i * .045, f = .07 - i * .055; legs.push([[s * .04, .045, z, .011], [s * .1, .085, z + f * .5, .009], [s * .165, .05, z + f, .007], [s * .185, 0, z + f * 1.35, .004]]); }
  const arms = [-1, 1].map(s => [[s * .035, .045, .1, .014], [s * .1, .06, .13, .016], [s * .115, .06, .2, .018]]), claws = [-1, 1].flatMap(s => [[[s * .115, .06, .2, .02], [s * .125, .062, .245, .03], [s * .12, .06, .29, .012], [s * .095, .06, .325, .004]], [[s * .1, .055, .24, .014], [s * .075, .055, .28, .009], [s * .082, .055, .315, .003]]]);
  const body = [{ pts: [[0, .045, -.15, .02, .016], [0, .048, -.12, .04, .026], [0, .05, -.04, .062, .034], [0, .05, .04, .06, .034], [0, .048, .1, .046, .028], [0, .045, .125, .02, .012]], n: 26, m: 11, col: (u, a, s, k) => k.copy(tan).lerp(dark, smooth(-.35, .1, a)).lerp(mid, rings(u, 62) * smooth(0, .4, a) * .7) }, ...spikes(legs, tan, 5), ...spikes(arms, mid, 6), ...spikes(claws, dark, 7), ...eye(.012, .083, .06, .008, '#111111')];
  /* the tail hangs on the end of the body: straight up in the model, turned by stepScorp */
  const tail = [{ pts: [[0, 0, .01, .02, .016], [0, .02, -.04, .024, .02], [0, .075, -.085, .021, .019], [0, .14, -.095, .02, .018], [0, .2, -.07, .019, .017], [0, .235, -.02, .017, .016]], n: 30, m: 9, col: (u, a, s, k) => k.copy(mid).lerp(dark, rings(u, 34)) }, { pts: [[0, .233, -.03, .01], [0, .238, .005, .026], [0, .225, .035, .02], [0, .195, .06, .006], [0, .175, .06, .001]], n: 14, m: 8, col: (u, a, s, k) => k.copy(tan).lerp(dark, smooth(.55, .8, u)) }];
  Object.assign(small, { scorpBody: bake(body), scorpTail: bake(tail), scorpStone: bake([{ at: [0, .07, 0], r: [.62, .1, .5], m: 11, n: 6, col: (u, a, s, k) => k.copy(shade).lerp(rock, smooth(-.3, .5, a) * (.75 + .25 * sin(s * 9))) }, { at: [.3, .05, .3], r: [.3, .08, .24], m: 8, n: 5, col: rock }, { at: [-.42, .04, -.3], r: [.2, .07, .22], m: 8, n: 5, col: shade }]),
    scorp: bake([...body, ...tail.map(t => ({ ...t, pts: t.pts.map(([x, y, z, ...r]) => [x, y + .045, z - .14, ...r]) }))]) });
}
KIND.scorp = { n: 'Scorpion', f: SCORP.food, v: SCORP.pace, w: 0, hide: 0, s: 1.35, own: stepScorp };
const scorpGlow = new THREE.MeshBasicMaterial({ color: '#2a8cff', blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const scorpHalo = new THREE.SpriteMaterial({ map: shineMapOf(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 });
function shineMapOf() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#6fb4ffcc'); r.addColorStop(.35, '#2a7cff55'); r.addColorStop(1, '#2a7cff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); } // a soft blue spot
const dens = []; // one stone each: { x, z, m, c: the scorpion that is out, till: day on which another one moves in }

/* dry ground with stones: the badlands everywhere, all open country in dry and in ash years */
const scorpLand = (x, z) => bioAt(x, z, 1) < .22 && bioAt(x, z, 0) < .5 && (bioAt(x, z, 3) > .35 || CLIMATE.drop > .9 || !!CLIMATE.ash);
const waterBy = (x, z, R) => { for (let r = 20; r <= R; r += 14) for (let a = 0; a < TAU; a += 14 / r) if (heightAt(x + sin(a) * r, z + cos(a) * r) < -.15) return [x + sin(a) * r, z + cos(a) * r]; return null; };
function denFits(x, z) {
  const far = (o, d) => hypot(o.x - x, o.z - z) > d, [start, nests, rest] = SCORP.clear;
  return scorpLand(x, z) && hypot(...gradAt(x, z, 2)) < .4 && far(PLACES.start, start) && far(PLACES.dance, nests) && Object.values(NESTS).every(n => far(n, nests)) && Object.values(PLACES).every(p => far(p, rest) || p === PLACES.bad) && dens.every(d => far(d, 80)) && !!waterBy(x, z, SCORP.water);
}
function addDen(x, z) { const m = new THREE.Mesh(small.scorpStone, skinMat); m.position.set(x, heightAt(x, z) - .02, z); m.rotation.y = rand(TAU); m.scale.setScalar(rand(1, 1.3)); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); const d = { x, z, m, c: null, till: 0 }; dens.push(d); return d; }
function addScorpions() { for (let i = 0; i < 6000 && dens.length < SCORP.n; i++) { const b = i % 2 ? PLACES.bad : { x: 0, z: 0 }, R = i % 2 ? 1000 : PLAY * .75, a = rand(TAU), l = sqrt(rand()) * R, x = b.x + sin(a) * l, z = b.z + cos(a) * l; if (heightAt(x, z) > .8 && heightAt(x, z) < 110 && abs(x) < PLAY && abs(z) < PLAY && denFits(x, z)) addDen(x, z); } }
/* with another life: all of them at home, and nothing in your blood */
function clearScorpions() { P.bane = null; for (const d of dens) { d.c = null; d.till = 0; } }

function dressScorp(c) { // its tail moves by itself, and both parts shine at night
  c.m.geometry = small.scorpBody; c.tail = new THREE.Mesh(small.scorpTail, skinMat); c.tail.position.set(0, .045, -.14); c.tail.castShadow = true; c.m.add(c.tail); c.shine = [new THREE.Mesh(small.scorpBody, scorpGlow), new THREE.Mesh(small.scorpTail, scorpGlow)]; c.m.add(c.shine[0]); c.tail.add(c.shine[1]); c.halo = new THREE.Sprite(scorpHalo); c.halo.position.y = .12; c.halo.renderOrder = 5; c.m.add(c.halo); c.up = 0; c.warn = 0; c.cool = 0; c.wait = 0; c.den ||= { x: c.pos.x, z: c.pos.z }; c.tgt = [c.pos.x, c.pos.z];
}
const scorpNight = () => light < .3;
function stepScorp(c, d, dt) {
  if (!c.tail) dressScorp(c); const p = c.pos, k = kOf(), dir = atan2(P.pos.x - p.x, P.pos.z - p.z), reach = SCORP.reach[0] + SCORP.reach[1] * k, asleep = mode === 'sleep', near = P.mode === 'ground' && P.hp > 0 && !P.swim && !dance && (mode === 'play' || asleep) && abs(P.pos.y - me.hs * k - p.y) < 2.5 + k, home = hypot(p.x - c.den.x, p.z - c.den.z), under = c.den.m && !scorpNight() && !(c.warn > 0) && !(c.cool > 0);
  if (c.out && c.den.m && home < SCORP.edge * .8) { const a = d < 6 ? dir : c.ph; p.x = c.den.x + sin(a) * SCORP.edge; p.z = c.den.z + cos(a) * SCORP.edge; c.yaw = a; } // out from under the rim, on your side
  c.t -= dt; c.cool = max(0, c.cool - dt); let v = 0, up = .15; const still = P.gs < .3 || asleep;
  if (c.warn > 0) { // tail up, turning after you, and time to step back
    up = 1; c.warn -= dt; c.yaw += clamp(angDiff(c.yaw, dir), -2.4 * dt, 2.4 * dt); if ((c.rus = (c.rus || 0) - dt) < 0) { c.rus = .24; snd.rustle(.5); snd.tock(.3); }
    if (!near || d > reach + .7) { c.warn = 0; c.cool = 3; } else { if (d > reach - .15) v = .9; if (c.warn <= 0) { c.warn = 0; if (d < reach) scorpSting(c); else c.cool = 1.5; } }
  } else if (c.fling > 0) { c.fling -= dt; up = 1.7; }
  else {
    const front = abs(angDiff(c.yaw, dir)) < SCORP.back; if (near && d < reach + .3 && c.cool <= 0 && (c.out ? front && !(P.stalk > .5 && P.gs > .2) : still)) { c.wait += dt; if (c.wait > (c.out ? .15 : asleep ? .4 : SCORP.still) && !(asleep && (span() >= SCORP.sting[1][0] || P.lay < 1.1))) alarmScorp(c, asleep); } else c.wait = max(0, c.wait - dt);
    if (near && still && !asleep && d < 5 + 2 * k && !c.out) hint('scorp', 'Something rustles under the stone', 25);
    if (under) { if (home > SCORP.edge + .1) { c.tgt = [c.den.x, c.den.z]; v = SCORP.pace * 1.6; } else { c.out = 0; p.x = c.den.x; p.z = c.den.z; } }
    else { c.out = 1; if (c.t < 0) { c.t = rand(3, 9); if (Math.random() < .7) { const a = rand(TAU), l = rand(SCORP.edge + .3, SCORP.roam); c.tgt = [c.den.x + sin(a) * l, c.den.z + cos(a) * l]; } else c.tgt = [p.x, p.z]; } if (hypot(c.tgt[0] - p.x, c.tgt[1] - p.z) > .25 && !(near && d < 4 && !(P.stalk > .5))) v = SCORP.pace; if (near && d < 3.2 && !(P.stalk > .5)) { c.yaw += clamp(angDiff(c.yaw, dir), -SCORP.turn * dt, SCORP.turn * dt); up = .45; } } // it hears your steps and turns to face you, unless you stalk
    if (v) c.yaw += clamp(angDiff(c.yaw, atan2(c.tgt[0] - p.x, c.tgt[1] - p.z)), -2 * dt, 2 * dt);
  }
  c.v = damp(c.v, v, 6, dt); const x = p.x + sin(c.yaw) * c.v * dt, z = p.z + cos(c.yaw) * c.v * dt; if (heightAt(x, z) > .12 && !(c.out && c.den.m && hypot(x - c.den.x, z - c.den.z) < min(home, SCORP.edge) - .001)) { p.x = x; p.z = z; } else if (c.out && c.den.m && home < SCORP.edge + .3) c.t = -1; else c.tgt = [c.den.x, c.den.z];
  if (c.out && scorpNight()) c.halo.scale.setScalar(max(.9, camera.position.distanceTo(p) * .045) / c.s); c.off = !c.out; c.m.visible = !!c.out; c.up = damp(c.up, up, c.fling > 0 ? 30 : 7, dt); sitOn(c); if (c.v > .1) c.m.rotateY(sin(G.uTime.value * 16 + c.ph) * .05); c.tail.rotation.set(lerp(-1.05, .1, c.up) + (c.warn > 0 ? sin(G.uTime.value * 34) * .05 : 0), 0, (c.warn > 0 ? .05 : .12) * sin(G.uTime.value * 1.3 + c.ph)); c.aware = c.warn > 0 ? 1 : 0;
  if (c.out && d < 16 && near) { note('scorp'); if (scorpNight()) hint('scorp2', 'A scorpion. Keep off its front', 90); }
}
function alarmScorp(c, asleep) { c.out = 1; c.wait = 0; c.fling = 0; c.warn = SCORP.warn[asleep ? 1 : 0]; if (asleep) { wake('Something rustles beside you'); P.invul = 0; } hint('scorp3', 'It raises its tail. Step back!', 4); snd.hiss(.35); }
const scorpLabel = c => c.kind === 'scorp' ? `Scorpion, ${c.warn > 0 ? 'tail up, step back' : abs(angDiff(c.yaw, atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z))) > SCORP.back ? 'back turned' : 'facing you'}` : null;
/* you strike at it. true: it is not caught */
function pokeScorp(c) {
  if (abs(angDiff(c.yaw, atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z))) > SCORP.back) { find('e-tail'); popup('Got it by the tail'); return false; }
  if (c.warn > 0) { c.warn = 0; scorpSting(c); } else { alarmScorp(c); c.warn = .7; popup('It swings its tail at you. Come from behind'); } return true;
}
function scorpSting(c) {
  c.fling = .5; c.cool = 20; snd.peck(); if (P.invul > 0 || !ease().hurt) return; const S = SCORP.sting, i = S.findIndex(s => span() < s[0]), kill = i === 0 && P.level !== 'easy' && !rung().calm; hurt(SCORP.hit, 'A scorpion stung you'); P.invul = max(P.invul, 1); note('scorp');
  P.bane = { i, t: S[i][2], hps: S[i][1], least: kill ? 0 : max(S[i][3], 12), wet: 0 }; if (i === 1) P.venom = max(P.venom || 0, 20);
  if (i < 2) say('Stung', kill ? 'The venom will kill you within a minute. Reach water, then rest.' : 'It burns badly. Reach water, then rest.', 7); else popup('It stung you. That hurts');
}
/* the venom in your blood. Water takes the worst of it, and then sleep takes the rest */
function stepBane(dt) {
  const B = P.bane; if (!B || P.hp <= 0) return; const asleep = mode === 'sleep', lv = ease();
  if (!B.wet && (P.swim || P.mode === 'ground' && P.depth > .06 || P.hold === 'drink')) { B.wet = 1; B.t = min(B.t, 45); B.least = max(B.least, 8); P.venom = min(P.venom || 0, 6); if (B.i < 2) say('The water helps', 'The worst is over. Now rest, and it wears off.', 5); }
  const loss = B.hps * lv.hurt * test.use.hurt * (B.wet ? SCORP.wet : 1) + (asleep && !B.wet ? P.safe ? 5 : 2 : 0); // dry sleep does not heal it
  if (P.hp > B.least) { P.hp = max(B.least, P.hp - loss * dt); P.cause = 'The venom of a scorpion killed you'; P.how = 'weak'; if ((B.beat = (B.beat || 0) - dt) < 0) { B.beat = B.wet ? 5 : lerp(.9, 2.2, clamp(P.hp / 80)); if (!asleep) P.hurtT = max(P.hurtT || 0, B.wet ? .2 : .45); } }
  if (!B.wet && B.i < 2) hint('bane', asleep ? 'Sleep does not help yet. Reach water first' : 'The venom burns. Reach water', 9);
  B.t -= dt * (asleep && B.wet ? SCORP.sleep : 1); if (B.t <= 0) { P.bane = null; if (B.i < 2) popup('The venom has worn off'); } if (P.hp <= 0) die();
}
/* the stones close to you are there, each with its scorpion */
let denT = 0;
function stepScorpions(dt) {
  stepBane(dt); scorpHalo.opacity = scorpGlow.opacity = .34 * smooth(.3, .1, light) * (1 - .6 * weather.storm); if ((denT -= dt) > 0) return; denT = .4; const most = SCORP.n * test.prey.scorp;
  dens.forEach((d, i) => { const l = hypot(d.x - P.pos.x, d.z - P.pos.z); d.m.visible = l < 170; if (d.c && (d.c.gone || !critters.includes(d.c))) { if (d.c.gone && P.hp > 0) d.till = P.day + SCORP.gone; d.c = null; } if (mode === 'title' || d.c || i >= most || l > SCORP.seen || P.day < d.till) return; const c = addCritter('scorp', d.x, d.z); c.den = d; d.c = c; c.out = scorpNight() ? 1 : 0; c.m.visible = !!c.out; });
}
/* close to where you would lie down */
const rustling = () => critters.some(c => c.kind === 'scorp' && !c.gone && !c.caught && !c.lies && hypot(c.pos.x - P.pos.x, c.pos.z - P.pos.z) < 3.5 + 2 * kOf());
/* its place in the lists */
SMALL.scorp = 'Scorpions'; test.prey.scorp = 1;
NOTES.scorp = ['Older than the dinosaurs', 'Amber from Myanmar, about 100 million years old, holds many kinds of scorpion. Two of them are placed in the family with the most dangerous ones of today. None is known from this valley, and that their venom could kill a pterosaur is a guess. Living scorpions really do shine blue under ultraviolet light. The moon holds a little of it, but seeing it with your own eyes is a liberty taken here.', 'amb'];
LINK.amb = ['Lourenço 2023 on scorpions in amber', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10430024/']; NOTE_HINT.scorp = 'Look for a blue shine in dry country at night.';
{ const at = FINDS.Animals.findIndex(f => f[0] === 'mon'); FINDS.Animals.splice(at + 1, 0, FIND.scorp = ['scorp', 'Scorpion', 'Hides under flat stones in dry country. Out at night.', critter('scorp')]); FINDS.Events.push(FIND['e-tail'] = ['e-tail', 'Mind the tail', 'Catch a scorpion from behind.', critter('scorp')]); }
