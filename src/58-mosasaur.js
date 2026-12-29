/* ───────── The river mosasaur ─────────
   One lives in a large stretch of deep water, well away from where a life begins. A second only in the wetlands, none where the rains have failed. Its back rolls at the surface now and then: do not swim there.
   Swim in its water and a wake comes towards you. You have some seconds to reach water you can stand in, or to launch. It never comes into the shallows, and never while you drink.
   deep: metres of water it calls its own. min: depth it can still swim in. cells: smallest pool, in squares of 20 m. clear: metres from the start of a life and from the nests.
   from: how near you must be for it to notice, and how far off a hunt has to begin. wait: seconds in the water before it notices. time: seconds the wake needs to reach you. speed: slowest and fastest in m/s.
   hurt: damage to a flapling and to a full-grown animal, never your last breath if you came in healthy. wing: seconds of a strained wing. rest: seconds until it hunts again. roll: seconds between two rolls. */
const MOSA = { deep: 1.9, min: 1.15, cells: 50, clear: 600, nests: 160, from: [100, 30], wait: 4, time: 7.5, speed: [2.8, 7], hurt: [64, 42], wing: 14, rest: [50, 90], roll: [14, 34] };
const mosas = [];
class Mosasaur {
  constructor(pool) {
    const top = C3('#26343a'), low = C3('#c3c7b4'), spot = C3('#141d22'); this.pool = pool; this.g = new THREE.Group(); this.g.rotation.order = 'YXZ';
    this.f = new Flesh([[44, 14]], (t, u, a, s, k) => { k.copy(low).lerp(top, smooth(-.45, .05, a)).lerp(spot, smooth(.3, .8, sin(u * 52 + s * 2)) * smooth(-.1, .5, a) * .65); });
    this.z = [-3.35, -2.95, -2.5, -1.9, -1.2, -.45, .3, .95, 1.45, 1.8]; this.rx = [.015, .035, .06, .12, .25, .39, .43, .36, .26, .21]; this.ry = [.1, .36, .27, .17, .27, .38, .42, .37, .28, .21]; this.P = this.z.map(z => V3(0, 0, z));
    const skin = (u, a, s, k) => k.copy(low).lerp(top, smooth(-.35, 0, a)), teeth = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) teeth.push([[s * (.15 - i * .011), -.045, .14 + i * .085, .015], [s * (.148 - i * .011), -.115, .13 + i * .085, .003]]);
    this.head = new THREE.Group(); this.head.add(new THREE.Mesh(bake([{ pts: [[0, 0, -.22, .2, .19], [0, .03, .02, .225, .175], [0, .02, .3, .17, .12], [0, .005, .62, .115, .08], [0, -.01, .9, .07, .055], [0, -.015, 1.0, .02, .02]], n: 22, m: 12, col: skin }, ...eye(.185, .09, .14, .034, '#c98f2a'), ...spikes(teeth, C3('#efe6cf'), 4)]), skinMat));
    this.jaw = new THREE.Mesh(bake([{ pts: [[0, 0, -.1, .17, .06], [0, -.02, .2, .15, .055], [0, 0, .6, .09, .042], [0, .01, .92, .03, .02]], n: 14, m: 9, col: (u, a, s, k) => k.copy(low).lerp(C3('#8e4a4a'), smooth(.5, .9, a)) }]), skinMat); this.jaw.position.set(0, -.1, .02); this.head.add(this.jaw);
    const fin = l => bake([{ pts: [[0, 0, 0, .05, .1], [l * .45, -.05, -.1, .035, .16], [l * .85, -.1, -.28, .02, .12], [l, -.12, -.38, .006, .03]], n: 10, m: 8, col: (u, a, s, k) => k.copy(top) }]); this.fins = [[.36, .85, .75], [.24, -1.1, .55]].flatMap(([x, z, l]) => [-1, 1].map(s => { const m = new THREE.Mesh(fin(l), skinMat); m.scale.x = s; m.position.set(s * x, -.16, z); m.userData = [s, z]; return m; }));
    this.g.add(new THREE.Mesh(this.f.geo, skinMat), this.head, ...this.fins); this.g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } }); scene.add(this.g);
    this.pos = V3(); this.yaw = rand(TAU); this.v = 0; this.ph = rand(9); this.dep = 1.2; this.want = 1.2; this.turn = 0; this.gape = 0; this.pitch = 0; this.mode = 'roam'; this.t = 0; this.roll = rand(5, 15); this.cool = 5; this.tgt = pick(pool); this.pos.set(this.tgt[0], -1.2, this.tgt[1]); this.pose(.016);
  }
  pose(dt) { // the wave runs from the shoulders to the tail
    this.ph += dt * (1.6 + this.v * 1.35); const A = .1 + min(.42, this.v * .09); this.z.forEach((z, i) => { const b = clamp((1.4 - z) / 4.7); this.P[i].set(sin(this.ph - b * 5) * A * b * (.4 + b) + this.turn * b * b * 1.1, 0, z); }); this.f.tube(0, this.P, this.rx, this.ry); this.f.done(); this.f.geo.boundingSphere ||= new THREE.Sphere(V3(), 4);
    this.head.position.copy(this.P[9]); this.head.rotation.set(-this.gape * .18, -this.turn * .4, 0); this.jaw.rotation.x = .03 + this.gape * .6; for (const m of this.fins) { const [s, z] = m.userData; m.rotation.set(.1, 0, s * (.25 + .22 * sin(this.ph * .5 + z))); }
  }
  /* swims to a point, never into shallow water. Returns the distance, or -1 if the way is barred */
  swim(dt, x, z, speed, turn) {
    const p = this.pos, e = angDiff(this.yaw, atan2(x - p.x, z - p.z)), w = clamp(e, -1, 1) * turn; this.turn = damp(this.turn, -w * .8, 3, dt); this.yaw += w * dt; this.v = damp(this.v, speed * (abs(e) > 1.3 ? .4 : 1), 1.6, dt);
    const X = p.x + sin(this.yaw) * this.v * dt, Z = p.z + cos(this.yaw) * this.v * dt, ok = heightAt(X + sin(this.yaw) * 1.6, Z + cos(this.yaw) * 1.6) < -MOSA.min; if (ok) { p.x = X; p.z = Z; } else { this.v *= .9; this.yaw += 1.1 * dt; } return ok ? hypot(x - p.x, z - p.z) : -1;
  }
}
/* large stretches of deep water, the nearest first */
function deepPools() {
  const S = 20, m = new Map(), out = []; for (let x = -PLAY + 60; x < PLAY - 60; x += S) for (let z = -PLAY + 60; z < PLAY - 60; z += S) if (heightAt(x, z) < -MOSA.deep && hypot(x - PLACES.start.x, z - PLACES.start.z) > MOSA.clear && !Object.values(NESTS).some(n => hypot(x - n.x, z - n.z) < MOSA.nests)) m.set(x * 1e4 + z, [x, z]);
  while (m.size) { const [k, p] = m.entries().next().value, q = [p], g = []; m.delete(k); while (q.length) { const c = q.pop(); g.push(c); for (const [a, b] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const n = (c[0] + a) * 1e4 + c[1] + b, o = m.get(n); if (o) { q.push(o); m.delete(n); } } } if (g.length >= MOSA.cells) out.push(g); }
  const far = g => min(...g.map(c => hypot(c[0] - PLACES.start.x, c[1] - PLACES.start.z))); return out.sort((a, b) => far(a) - far(b)); // the nearest that is large enough, so that you meet it one day
}
function addMosas() { for (const pool of deepPools().slice(0, CLIMATE_ID === 'wet' ? 2 : 1)) mosas.push(new Mosasaur(pool)); }
const calmMosas = () => { for (const r of mosas) { r.mode = 'roam'; r.cool = 20; r.tgt = pick(r.pool); r.gape = 0; } };
let inDeep = 0;
function stepMosas(dt) {
  if (!mosas.length) return; const off = !test.hunt.mosa; inDeep = P.swim && P.hp > 0 && mode === 'play' && !dance ? inDeep + dt : 0;
  for (const r of mosas) {
    const p = r.pos, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz); r.pd = d; r.g.visible = !off && d < 420; if (off) { r.mode = 'roam'; continue; } if (d > 900) continue;
    r.cool = max(0, r.cool - dt * test.hunt.mosa); r.t -= dt; const prey = inDeep > MOSA.wait && P.invul <= 0 && !impact.on && P.depth > MOSA.min + .1;
    if (r.mode === 'wake') { // a wake with a dark back in it
      r.want = d < 9 ? .12 : .24; const l = r.swim(dt, P.pos.x + FLOW.x, P.pos.z + FLOW.z, clamp(d / max(.6, r.left), MOSA.speed[0], MOSA.speed[1] * (r.left < 1 ? 1.15 : 1)), 1.5); r.left -= dt; r.gape = damp(r.gape, d < 6 ? 1 : 0, 6, dt); hint('wake', 'A wake is coming. Get to water you can stand in, or launch.', 8);
      for (const s of [-1, 1]) if (Math.random() < dt * 14) dust.puff(p.x + sin(r.yaw) * 1.4 + cos(r.yaw) * s * .6, .04, p.z + cos(r.yaw) * 1.4 - sin(r.yaw) * s * .6, 1, { water: 1, spread: .25, v: .8, up: .9, size: .5, a: .7 }); if (Math.random() < dt * 2.5) snd.splash(.3 * clamp(1 - d / 90));
      for (const c of crocs) if (c.mode === 'creep' || c.mode === 'lunge') { c.mode = 'back'; c.t = 5; c.cool = 10; } // one hunter at a time
      if (P.swim && d < 1.5 + .7 * kOf() && P.hp > 0) mosaBite(r); else if (!P.swim || P.hp <= 0) { r.mode = 'off'; r.t = 6; r.cool = rand(...MOSA.rest); if (P.hp > 0 && mode === 'play') { popup(P.mode === 'air' ? 'It snaps at the air' : 'It turns away'); find('e-mosa'); } if (d < 25) { snd.splash(.9); snd.chomp(); dust.puff(p.x, .1, p.z, 18, { water: 1, spread: 1, v: 3, up: 3, size: .8 }); } }
      else if (l < 0 && r.left < -6 || r.left < -14) { r.mode = 'off'; r.t = 5; r.cool = rand(25, 40); }
    } else if (r.mode === 'off') { r.want = 1.5; r.gape = damp(r.gape, 0, 4, dt); r.swim(dt, ...r.tgt, 3.2, 1.1); if (r.t < 0) r.mode = 'roam'; }
    else { // slow rounds through the dark
      if (r.t < 0 || hypot(r.tgt[0] - p.x, r.tgt[1] - p.z) < 8) { r.t = rand(20, 50); let q = pick(r.pool); if (d < 600) for (let i = 0; i < 12; i++) { const o = pick(r.pool), a = hypot(o[0] - P.pos.x, o[1] - P.pos.z); if (a > 45 && a < 130) { q = o; break; } } r.tgt = q; }
      r.swim(dt, ...r.tgt, prey && d < MOSA.from[1] ? 3 : 1.5, .7); r.gape = damp(r.gape, 0, 4, dt); r.roll -= dt; r.want = r.roll < 2.6 ? -.08 + .5 * abs(r.roll - 1.3) : 1.3; // the back comes up, then it is gone
      if (r.roll < 2.6 && r.roll > .3 && Math.random() < dt * 9) dust.puff(p.x + rand(-1, 1), .04, p.z + rand(-1, 1), 1, { water: 1, spread: .4, v: .6, up: .7, size: .5, a: .6 }); if (r.roll < 0) { r.roll = rand(...MOSA.roll); snd.splash(.6 * clamp(1 - d / 150)); }
      if (r.roll < 1.8 && d < 170 && mode === 'play') { if (frustum.containsPoint(T0.set(p.x, 0, p.z))) { note('mosa'); if (d < 120) find('mosa'); if (P.mode === 'ground') hint('roll', 'Something large rolled over out there. Better not swim.', 60); } }
      if (prey && r.cool <= 0 && d < MOSA.from[0] && d > MOSA.from[1]) { r.mode = 'wake'; r.left = MOSA.time * lerp(1.25, 1, P.grow); note('mosa'); snd.splash(.5); }
    }
    r.dep = damp(r.dep, r.want, 1.8, dt); const bed = heightAt(p.x, p.z); r.pitch = damp(r.pitch, clamp((r.want - r.dep) * .5, -.35, .35), 3, dt); p.y = max(-r.dep, bed + .4); if (d < 420) { r.g.position.copy(p); r.g.rotation.set(r.pitch, r.yaw, 0); if (d < 180) r.pose(dt); }
  }
}
function mosaBite(r) {
  const fit = P.hp > 50, q = ease().hurt, dmg = lerp(...MOSA.hurt, P.grow); r.mode = 'off'; r.t = 7; r.cool = rand(...MOSA.rest) * 1.5; r.tgt = pick(r.pool); snd.chomp(); snd.splash(1.1); rumble(1, .7, 500); shake = max(shake, .7); P.hop = null; dust.puff(P.pos.x, .1, P.pos.z, 30, { water: 1, spread: 1.4, v: 4, up: 4, size: 1 });
  hurt(fit && q ? min(dmg, (P.hp - 8) / (q * (test.use.hurt || 1))) : dmg, 'A mosasaur pulled you under', 'caught'); P.invul = max(P.invul, 2); P.gs = 0; P.busy = max(P.busy || 0, .9); if (P.hp > 0 && q) { const t = MOSA.wing * (ease().wing || 0); if (t && !(P.wing > t)) { P.wing = P.wingT = t; P.told = 0; } say('Bitten', 'It let go. Swim to the shallows before it comes back.', 5); }
}
/* its place in the lists */
NOTES.mosa = ['Far from the sea', 'Mosasaurs were giant lizards of the sea. A tooth from river deposits in North Dakota, about 66 million years old, carries the chemical mark of fresh water, so some lived in rivers at the very end. None is known from this valley, and the sea was far away: this one is borrowed from there.', 'mosa'];
LINK.mosa = ['Uppsala University on the freshwater mosasaur', 'https://www.uu.se/en/press/press-releases/2025/2025-12-12-sea-reptiles-tooth-shows-that-mosasaurs-could-live-in-freshwater'];
const mosaArt = o => () => { const r = new Mosasaur([[0, 0]]); r.pos.set(0, 0, 0); r.yaw = 0; r.g.position.set(0, 0, 0); r.v = 2; r.gape = o; r.turn = .25; r.ph = 1; r.pose(.016); return [r.g, () => { scene.remove(r.g); r.f.geo.dispose(); }]; };
{ const at = FINDS.Animals.findIndex(f => f[0] === 'croc'); FINDS.Animals.splice(at + 1, 0, FIND.mosa = ['mosa', 'River mosasaur', 'Rolls at the surface of the deepest water. Watch it from the bank.', mosaArt(.1)]); FINDS.Events.push(FIND['e-mosa'] = ['e-mosa', 'Out of its reach', 'Leave the water before the wake reaches you.', mosaArt(1)]); }
