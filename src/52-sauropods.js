/* ───────── Sauropods that fight back ─────────
   An adult Alamosaurus that loses patience warns first: the head comes up, it turns to you and stamps. Stay, and it comes for you.
   Taking a hatchling skips the warning. Only one attacks at a time. Slow and wide: what kills is the foot, and its shadow shows where. */
const GIANT = { near: 10, patience: 4, warn: 2.8, leave: 13, time: 15, far: 40, speed: 4.2, reach: 7.5, wind: 1.5, rest: 2, full: 130, edge: 50, r0: 1.6, r1: 3.2, calm: 25, see: 60 }; // metres, seconds and damage
let bull = null, herdCalm = 0; // the one that is after you, and the pause after it
const footMark = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#1c1014', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); footMark.add(new THREE.Mesh(new THREE.RingGeometry(.93, 1.07, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#f6dfae', transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))); footMark.renderOrder = 2; footMark.children[0].renderOrder = 3; footMark.visible = false; scene.add(footMark);
const grownAlamo = r => r.k > .7, giants = () => alamos.filter(grownAlamo).sort((a, b) => hypot(a.pos.x - P.pos.x, a.pos.z - P.pos.z) - hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z));
function calmHerd(rest = 0) { for (const r of alamos) { r.mood = ''; r.temper = 0; r.drawn = 0; r.rear = 0; } bull = null; herdCalm = rest; footMark.visible = false; }
/* something annoys the nearest one: a call beside it, a peck at its leg */
function irk(R, much) { const r = giants()[0]; if (r && !bull && herdCalm <= 0 && P.mode === 'ground' && hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) < R) r.temper = (r.temper || 0) + much; }
function enrage(r) { bull = r; r.mood = 'angry'; r.left = GIANT.time * ease().sight; r.wait = 1; r.up = 0; r.from = hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z); snd.growl(1); rumble(.4, .5, 400); hint('alamoc', 'It comes for you. Get out from under its feet, or fly.', 8); }
/* a hatchling was taken: the nearest adult comes at once, the others close in */
function robbed() { const [r, ...rest] = giants().filter(o => hypot(o.pos.x - P.pos.x, o.pos.z - P.pos.z) < GIANT.see); if (!r || bull && bull.mood === 'angry') return; if (bull) bull.mood = ''; enrage(r); for (const o of rest) o.drawn = 8; }
/* moves an annoyed adult. False while it minds its own business */
function alamoMood(r, dt, d) {
  r.pd = d; if (!grownAlamo(r)) return false; const p = r.pos, ground = P.mode === 'ground' && P.hp > 0, a = atan2(P.pos.x - p.x, P.pos.z - p.z), off = angDiff(r.yaw, a);
  if (r.mood && r !== bull) r.mood = ''; r.rear = r.mood === 'stamp' ? r.rear : damp(r.rear || 0, 0, 14, dt);
  if (!r.mood) {
    if (r.drawn > 0) { r.drawn -= dt; if (d > 17) { r.walk(dt, P.pos.x, P.pos.z, 2.2, .4); r.np = damp(r.np, .4, 2, dt); return true; } }
    const bold = ground && mode === 'play' && !dance && herdCalm <= 0 && d < GIANT.near; r.temper = bold ? (r.temper || 0) + dt * (P.noise > 1 ? 2.5 : 1) : max(0, (r.temper || 0) - dt * .7);
    if (r.temper < GIANT.patience || bull || !ground || d > 16) return false; bull = r; r.mood = 'warn'; r.left = GIANT.warn; r.stamped = 0; snd.growl(.6); note('alamo'); hint('alamow', 'Alamosaurus. Step back.', 1);
  }
  r.left -= dt; r.ny = clamp(off, -1, 1) * .35;
  if (r.mood === 'warn') {
    r.v = damp(r.v, 0, 3, dt); r.yaw += clamp(off, -.6, .6) * dt; r.np = damp(r.np, .8, 4, dt); if (!r.stamped && r.left < GIANT.warn * .55) { r.stamped = 1; r.rear = .35; snd.step(1); snd.thud(.5); rumble(.6, .3, 200); shake = max(shake, .3); const f = [p.x + sin(r.yaw) * 2.5, p.z + cos(r.yaw) * 2.5]; dust.puff(f[0], heightAt(...f) + .1, f[1], 10, { spread: 1, v: 2.5, up: 1, size: 1.1 }); }
    if (!ground || d > GIANT.leave) { calmHerd(3); return true; } if (r.left < 0) enrage(r); return true;
  }
  if (P.hp <= 0) { calmHerd(GIANT.calm); return true; } r.aloft = ground ? 0 : (r.aloft || 0) + dt;
  if (r.mood === 'angry') {
    r.np = damp(r.np, .1, 3, dt); r.wait -= dt; if (d > 5) r.walk(dt, P.pos.x, P.pos.z, GIANT.speed, .7); else { r.v = damp(r.v, 0, 3, dt); r.yaw += clamp(off, -.7, .7) * dt; }
    if (r.left < 0 || d > max(GIANT.far, r.from + 12) || r.aloft > 3) { calmHerd(GIANT.calm); popup('It lets you go'); find('e-chased'); return true; }
    if (ground && d < GIANT.reach && abs(off) < .95 && r.wait <= 0) { r.mood = 'stamp'; r.up = 0; r.hit = [P.pos.x, P.pos.z]; r.puff = 0; const [x, z] = r.hit, [gx, gz] = gradAt(x, z, 2); footMark.position.set(x, heightAt(x, z) + .06, z); footMark.quaternion.setFromUnitVectors(T0.set(0, 1, 0), T1.set(-gx, 1, -gz).normalize()); footMark.visible = true; snd.growl(.7); hint('alamos', 'Get out of the ring', 6); }
    return true;
  }
  // the stamp: it rears, a shadow and a ring of dust grow where the foot will land
  r.up += dt; const u = clamp(r.up / GIANT.wind), [x, z] = r.hit; r.v = damp(r.v, 0, 5, dt); r.np = damp(r.np, .7, 5, dt); r.rear = smooth(0, .75, u) * (1 - smooth(.9, 1, u)); { const k = kOf(), m = lerp(.7, GIANT.r0 + .4 * k, u), R = GIANT.r1 + .4 * k; footMark.scale.setScalar(m); footMark.children[0].scale.setScalar(R / m); footMark.material.opacity = .35 + .35 * u; footMark.children[0].material.opacity = (.35 + .5 * u) * lerp(.35, 1, light); }
  if ((r.puff -= dt) < 0) { r.puff = .16; for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + r.up * 2, X = x + cos(b) * GIANT.r1, Z = z + sin(b) * GIANT.r1; dust.puff(X, heightAt(X, Z) + .1, Z, 1, { spread: .2, v: .5, up: .8, size: 1, a: .6, life: .8 }); } }
  if (u < 1) return true;
  footMark.visible = false; r.mood = 'angry'; r.wait = GIANT.rest; r.rear = 0; snd.thud(1); snd.step(1); rumble(1, .6, 350); shake = max(shake, .7); dust.puff(x, heightAt(x, z) + .1, z, 26, { spread: 1.4, v: 4, up: 1.8, size: 1.4 });
  const k = kOf(), l = hypot(P.pos.x - x, P.pos.z - z); if (P.pos.y - max(heightAt(x, z), 0) < 2.2 + me.hs * k && l < GIANT.r1 + .4 * k) { hurt(l < GIANT.r0 + .4 * k ? GIANT.full : GIANT.edge, 'An Alamosaurus stamped on you'); P.gs = 0; } return true;
}
