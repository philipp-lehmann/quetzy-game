/* ───────── Sauropods that fight back ─────────
   An adult Alamosaurus that loses patience warns first: the head comes up, it turns to you and stamps. Stay, and it comes for you.
   Taking a hatchling skips the warning. Only one attacks at a time. Slow and wide: what kills is the foot, and its shadow shows where.
   Behind it the tail sweeps low over the ground. That throws you over. A fan on the ground shows how far it reaches. */
const GIANT = { near: 10, patience: 4, warn: 2.8, leave: 13, time: 15, far: 40, speed: 4.2, reach: 7.5, wind: 1.5, rest: 2, full: 130, edge: 50, r0: 1.6, r1: 3.2, calm: 25, see: 60 }; // metres, seconds and damage
const TAIL = { reach: 13, behind: 2.1, half: .95, wind: 1.8, sweep: .5, hurt: 38, push: 11, clear: 1.2 }; // behind, half: angles in radians. clear: metres above the ground at which it passes under you
let bull = null, herdCalm = 0; // the one that is after you, and the pause after it
const footMark = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#1c1014', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); footMark.add(new THREE.Mesh(new THREE.RingGeometry(.93, 1.07, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#f6dfae', transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))); footMark.renderOrder = 2; footMark.children[0].renderOrder = 3; footMark.visible = false; scene.add(footMark);
/* the fan behind it lies on the ground, so its corners follow the terrain */
const fanGeo = n => { const g = new THREE.BufferGeometry(), ix = []; for (let j = 0; j < n; j++) for (let i = 0; i < 24; i++) { const o = j * 25 + i; ix.push(o, o + 1, o + 25, o + 1, o + 26, o + 25); } g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * 75), 3)); g.setIndex(ix); return g; };
const fanMat = () => new THREE.MeshBasicMaterial({ color: '#f6dfae', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const tailMark = [6, 1].map(n => { const m = new THREE.Mesh(fanGeo(n), fanMat()); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); return m; });
function layFan(r, R) { tailMark.forEach((m, q) => { const a = m.geometry.attributes.position, n = q ? 1 : 6; for (let j = 0; j <= n; j++) for (let i = 0; i <= 24; i++) { const l = q ? R - .22 + j * .22 : lerp(2.8 * r.k, R - .22, j / n), b = r.yaw + PI + (i / 12 - 1) * TAIL.half, x = r.pos.x + sin(b) * l, z = r.pos.z + cos(b) * l; a.setXYZ(j * 25 + i, x, max(heightAt(x, z), 0) + .1, z); } a.needsUpdate = true; m.visible = true; }); }
const hideFan = () => { for (const m of tailMark) m.visible = false; };
/* thrown aside: slides you along the ground for a moment */
const shove = { x: 0, z: 0 };
function stepShove(dt) { const l = hypot(shove.x, shove.z); if (l < .3 || P.mode !== 'ground') { shove.x = shove.z = 0; return; } const x = P.pos.x + shove.x * dt, z = P.pos.z + shove.z * dt; if (heightAt(x, z) - heightAt(P.pos.x, P.pos.z) < l * dt * 1.2) { P.pos.x = x; P.pos.z = z; } const k = exp(-2.6 * dt); shove.x *= k; shove.z *= k; }
const grownAlamo = r => r.k > .7, giants = () => alamos.filter(grownAlamo).sort((a, b) => hypot(a.pos.x - P.pos.x, a.pos.z - P.pos.z) - hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z));
function calmHerd(rest = 0) { for (const r of alamos) { r.mood = ''; r.temper = 0; r.drawn = 0; r.rear = 0; } bull = null; herdCalm = rest; footMark.visible = false; hideFan(); }
/* something annoys the nearest one: a call beside it, a peck at its leg */
function irk(R, much) { const r = giants()[0]; if (r && !bull && herdCalm <= 0 && P.mode === 'ground' && hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) < R) r.temper = (r.temper || 0) + much; }
function enrage(r) { bull = r; r.mood = 'angry'; r.left = GIANT.time * ease().sight; r.wait = 1; r.up = 0; r.from = hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z); snd.growl(1); rumble(.4, .5, 400); hint('alamoc', 'It comes for you. Get out from under its feet, or fly.', 8); }
/* a hatchling was taken: the nearest adult comes at once, the others close in */
function robbed() { const [r, ...rest] = giants().filter(o => hypot(o.pos.x - P.pos.x, o.pos.z - P.pos.z) < GIANT.see); if (!r || bull && bull.mood === 'angry') return; if (bull) bull.mood = ''; enrage(r); for (const o of rest) o.drawn = 8; }
/* moves an annoyed adult. False while it minds its own business */
function alamoMood(r, dt, d) {
  r.pd = d; if (!grownAlamo(r)) return false; const p = r.pos, ground = P.mode === 'ground' && P.hp > 0, a = atan2(P.pos.x - p.x, P.pos.z - p.z), off = angDiff(r.yaw, a);
  if (r.mood && r !== bull) r.mood = ''; r.rear = r.mood === 'stamp' ? r.rear : damp(r.rear || 0, 0, 14, dt); if (r.mood !== 'tail' && (r.swipe || r.low)) { r.swipe = abs(r.swipe) < .01 ? 0 : damp(r.swipe, 0, 2.5, dt); r.low = r.low < .01 ? 0 : damp(r.low, 0, 2.5, dt); }
  if (!r.mood) {
    if (r.drawn > 0) { r.drawn -= dt; if (d > 17) { r.walk(dt, P.pos.x, P.pos.z, 2.2, .4); r.np = damp(r.np, .4, 2, dt); return true; } }
    const bold = !r.asleep && ground && mode === 'play' && !dance && herdCalm <= 0 && d < GIANT.near; r.temper = bold ? (r.temper || 0) + dt * (P.noise > 1 ? 2.5 : 1) : max(0, (r.temper || 0) - dt * .7);
    if (r.temper < GIANT.patience || bull || !ground || d > 16) return false; bull = r; r.mood = 'warn'; r.left = GIANT.warn; r.stamped = 0; snd.growl(.6); note('alamo'); hint('alamow', 'Alamosaurus. Step back.', 1);
  }
  r.left -= dt; r.ny = clamp(off, -1, 1) * .35;
  if (r.mood === 'warn') {
    r.v = damp(r.v, 0, 3, dt); r.yaw += clamp(off, -.6, .6) * dt; r.np = damp(r.np, .8, 4, dt); if (!r.stamped && r.left < GIANT.warn * .55) { r.stamped = 1; r.rear = .35; snd.step(1); snd.thud(.5); rumble(.6, .3, 200); shake = max(shake, .3); const f = [p.x + sin(r.yaw) * 2.5, p.z + cos(r.yaw) * 2.5]; dust.puff(f[0], heightAt(...f) + .1, f[1], 10, { spread: 1, v: 2.5, up: 1, size: 1.1 }); }
    if (!ground || d > GIANT.leave) { calmHerd(3); return true; } if (r.left < 0) enrage(r); return true;
  }
  if (P.hp <= 0) { calmHerd(GIANT.calm); return true; } r.aloft = ground ? 0 : (r.aloft || 0) + dt;
  if (r.mood === 'tail') { tailSweep(r, dt, a, d, ground); return true; }
  if (r.mood === 'angry') {
    r.np = damp(r.np, .1, 3, dt); r.wait -= dt; if (d > 5) r.walk(dt, P.pos.x, P.pos.z, GIANT.speed, .7); else { r.v = damp(r.v, 0, 3, dt); r.yaw += clamp(off, -.7, .7) * dt; }
    if (r.left < 0 || d > max(GIANT.far, r.from + 12) || r.aloft > 3) { calmHerd(GIANT.calm); popup('It lets you go'); find('e-chased'); return true; }
    if (ground && d < TAIL.reach * r.k && abs(off) > TAIL.behind && r.wait <= 0) { r.mood = 'tail'; r.up = 0; r.side = angDiff(r.yaw + PI, a) > 0 ? 1 : -1; layFan(r, TAIL.reach * r.k + .4 * kOf()); snd.growl(.7); hint('alamot', 'The tail. Run out of the fan, or launch', 6); return true; }
    if (ground && d < GIANT.reach && abs(off) < .95 && r.wait <= 0) { r.mood = 'stamp'; r.up = 0; r.hit = [P.pos.x, P.pos.z]; r.puff = 0; const [x, z] = r.hit, [gx, gz] = gradAt(x, z, 2); footMark.position.set(x, heightAt(x, z) + .06, z); footMark.quaternion.setFromUnitVectors(T0.set(0, 1, 0), T1.set(-gx, 1, -gz).normalize()); footMark.visible = true; snd.growl(.7); hint('alamos', 'Get out of the ring', 6); }
    return true;
  }
  // the stamp: it rears, a shadow and a ring of dust grow where the foot will land
  r.up += dt; const u = clamp(r.up / GIANT.wind), [x, z] = r.hit; r.v = damp(r.v, 0, 5, dt); r.np = damp(r.np, .7, 5, dt); r.rear = smooth(0, .75, u) * (1 - smooth(.9, 1, u)); { const k = kOf(), m = lerp(.7, GIANT.r0 + .4 * k, u), R = GIANT.r1 + .4 * k; footMark.scale.setScalar(m); footMark.children[0].scale.setScalar(R / m); footMark.material.opacity = .35 + .35 * u; footMark.children[0].material.opacity = (.35 + .5 * u) * lerp(.35, 1, light); }
  if ((r.puff -= dt) < 0) { r.puff = .16; for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + r.up * 2, X = x + cos(b) * GIANT.r1, Z = z + sin(b) * GIANT.r1; dust.puff(X, heightAt(X, Z) + .1, Z, 1, { spread: .2, v: .5, up: .8, size: 1, a: .6, life: .8 }); } }
  if (u < 1) return true;
  footMark.visible = false; r.mood = 'angry'; r.wait = GIANT.rest; r.rear = 0; snd.thud(1); snd.step(1); rumble(1, .6, 350); shake = max(shake, .7); dust.puff(x, heightAt(x, z) + .1, z, 26, { spread: 1.4, v: 4, up: 1.8, size: 1.4 }); crush(x, z, GIANT.r1, CRASH.force.stamp, r);
  const k = kOf(), l = hypot(P.pos.x - x, P.pos.z - z); if (P.pos.y - max(heightAt(x, z), 0) < 2.2 + me.hs * k && l < GIANT.r1 + .4 * k) { hurt(l < GIANT.r0 + .4 * k ? GIANT.full : GIANT.edge, 'An Alamosaurus stamped on you'); P.gs = 0; } return true;
}
/* the tail: it swings out to one side, then low across everything behind the animal */
function tailSweep(r, dt, a, d, ground) {
  const from = r.side * (TAIL.half + .2), was = r.swipe || 0; r.up += dt; r.v = damp(r.v, 0, 5, dt); r.np = damp(r.np, .3, 3, dt);
  if (r.up < TAIL.wind) { const u = r.up / TAIL.wind; r.swipe = from * smooth(0, .8, u); r.low = smooth(.2, .9, u); const l = lerp(.35, 1, light); tailMark[0].material.opacity = (.1 + .25 * u) * l; tailMark[1].material.opacity = (.35 + .5 * u) * l; return; }
  const u = clamp((r.up - TAIL.wind) / TAIL.sweep); if (!r.swept) { r.swept = 1; hideFan(); snd.whoosh(1); rumble(.5, .5, 300); } r.low = 1; r.swipe = lerp(from, -from, smooth(0, 1, u));
  if (u > .5 && was * from > 0) swept(r); // halfway across
  const b = r.yaw + PI - r.swipe, l = TAIL.reach * r.k * .85; if (Math.random() < dt * 40) { const x = r.pos.x + sin(b) * l, z = r.pos.z + cos(b) * l; dust.puff(x, heightAt(x, z) + .1, z, 3, { spread: .6, v: 2, up: 1, size: 1 }); }
  const at = -angDiff(r.yaw + PI, a), k = kOf(); if (!r.caught && ground && d < TAIL.reach * r.k + .4 * k && (at - was) * (at - r.swipe) <= 0 && P.pos.y - max(heightAt(P.pos.x, P.pos.z), 0) < TAIL.clear + STAND * k) {
    r.caught = 1; const s = r.side, x = cos(a) * s * .8 + sin(a) * .6, z = -sin(a) * s * .8 + cos(a) * .6; Object.assign(shove, { x: x * TAIL.push, z: z * TAIL.push }); hurt(TAIL.hurt, 'An Alamosaurus struck you with its tail'); P.gs = 0; P.busy = max(P.busy || 0, .8); snd.thud(.9); shake = max(shake, .6); popup('The tail throws you over'); dust.puff(P.pos.x, P.pos.y, P.pos.z, 14, { spread: .6, v: 2.5, up: 1.2, size: .9 }); }
  if (u >= 1) { r.mood = 'angry'; r.wait = GIANT.rest; r.swept = r.caught = 0; }
}

/* ───────── The nursery ─────────
   Hatchlings live around a herd and keep up with it. One that is left behind, or runs far off, makes room for another.
   n: how many at once. from: metres from the middle of the herd where they appear. stay: they turn back from here. lost: given up, once out of sight. see: metres to you. */
const NURSERY = { n: 5, from: [7, 26], stay: 15, lost: 85, see: 320, pace: 1.7 };
const nurseries = []; // { x, z, kind, k, n } and robbed() if the herd has its own answer
const hatchlingsOf = h => critters.filter(c => c.src === h && !c.gone);
function newHatchling(h, at) { // on dry ground or in the shallows, out of sight if there is such a place
  let best = at || null, low = 1e9; for (let i = 0; !at && i < 16; i++) { const a = rand(TAU), d = rand(...NURSERY.from), x = h.x + cos(a) * d, z = h.z + sin(a) * d, g = heightAt(x, z); if (g < -.18) continue; const off = (frustum.containsPoint(T0.set(x, g + .4, z)) ? max(0, 90 - hypot(x - P.pos.x, z - P.pos.z)) : 0) + (g < .1 ? 8 : 0) + rand(4); if (off < low) { low = off; best = [x, z]; } }
  if (!best) return; const D = put(new Dino(h.kind, h.k * rand(.9, 1.15)), ...best); D.yaw = rand(TAU); const c = { kind: 'hatchling', dino: D, src: h, pos: D.pos.clone(), yaw: D.yaw, aware: 0, t: 1, v: 0, s: 1, ph: 0, stay: rand(.6, 1.3) * NURSERY.stay }; critters.push(c); return c;
}
function keepUp(c, v, dt) { // walks after the herd
  const u = hatchlingNight(c, v, dt); if (u !== null) return u;
  const x = c.src.x - c.pos.x, z = c.src.z - c.pos.z, l = hypot(x, z); if (l > NURSERY.lost && !frustum.containsPoint(c.pos)) c.gone = 1; if (c.detour > 0) { c.detour -= dt; return .8; }
  if (l < c.stay) return v; c.yaw += clamp(angDiff(c.yaw, atan2(x, z)), -1, 1) * 2.2 * dt; c.t = max(c.t, 1); return min(NURSERY.pace, .7 + (l - c.stay) * .06);
}
function stepNursery(dt) {
  if (!nurseries.includes(alamos[0].herd)) nurseries.push(Object.assign(alamos[0].herd, { kind: 'alamo', k: .062 }));
  const few = rung().young; for (const h of nurseries) { const most = (h.n || NURSERY.n) * preyOf('hatchling') * few; if (h.bare === P.day) continue; if (hypot(h.x - P.pos.x, h.z - P.pos.z) < NURSERY.see && Math.random() < dt * preyOf('hatchling') * few && hatchlingsOf(h).length < most) newHatchling(h); }
}
