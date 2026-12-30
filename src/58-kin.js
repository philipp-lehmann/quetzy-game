/* ───────── Hunted by your own kind ─────────
   In the first drought large Quetzalcoatlus roam the valley and hunt small ones, from the air and on foot. They are not the owners of a bank, not suitors and not your mate.
   You always know first: a deep call, a shadow on the ground, circles above you. Then one lands and walks up, or follows you through the air, and only then it attacks.
   Trees, an overhanging rock, deep water, a roost or a crouch in high ferns hide you. Up to wingspan small they hunt, later they leave you alone.
   first: seconds lived in this generation before the first hunt. wait: seconds between two, awake and by day. home: metres around where you hatch where nobody hunts: there one only flies over, and Cimi dives. from: metres at which it sets out. high: metres it circles above you, wide: radius.
   signs: seconds it circles at least, and the first time. land: metres from you. walk: metres per second. warn: seconds on foot before it may attack. rush: metres per second, and how long. reach. hurt: damage on foot, dive: in the air, each for a flapling and a grown one.
   chase: speed behind you, seconds of it before a dive, metres kept. swoop: speed, seconds, and how sharply it can turn. tries: attacks in one hunt. lose: seconds in hiding until it gives up. max: seconds a hunt lasts. */
const KIN = { small: 6, first: 260, wait: [150, 260], home: 95, from: 290, high: 25, wide: 48, signs: [9, 15], land: 21, walk: 3.3, warn: 3.2, rush: [5.9, 3.8], reach: 3.2, hurt: [25, 15], chase: [18.5, 6, 26], swoop: [26, 3.2, .5], dive: [18, 12], tries: 2, lose: 3.5, max: 75 };
const prowlers = [], PROWL_ARROW = { circle: 'warn', drop: 'warn', walk: 'warn', chase: 'warn', rush: 'rush', swoop: 'rush' }; let kinWait = 60;
const kinHunt = () => prowlers.find(q => q.hunt), isAloft = () => P.mode === 'air' && P.agl > 5;
function calmKin() { kinWait = rand(40, 110); for (const q of prowlers) q.hunt = ''; if (prowlers.length) roamAgain(); }
function roamAgain() { prowlers.forEach((q, i) => { const t = thermals[(5 + i * 7) % thermals.length]; q.th = t; q.hunt = ''; q.mode = 'air'; q.t = rand(40, 90); q.pos.set(t.x, 200 + i * 45, t.z); q.v = 18; q.vy = 0; q.m.air = 1; }); }
function countKin() {
  const want = rung().kin; while (prowlers.length > want) { const q = prowlers.pop(); q.m.dispose(); q.shade.geometry.dispose(); scene.remove(q.shade); }
  while (prowlers.length < want) { const i = prowlers.length, sex = i % 2 ? 'f' : 'm', q = { prowl: 1, hunt: '', m: new Quetz({ sex, crest: i % 2 ? '#c9b48a' : '#8a2b2b', body: i % 2 ? '#4a4038' : '#3b3d44', marks: marksFrom(VALLEY, 'large', i) }), k: rand(1.06, 1.14), sex, pos: V3(), yaw: rand(TAU), bank: 0, vy: 0, v: 18, mode: 'air', site: 'prowl', t: 60, coy: 1e9, call: rand(20), spot: null, shade: kinShade() }; prowlers.push(q); const t = thermals[(5 + i * 7) % thermals.length]; q.th = t; q.pos.set(t.x, 200 + i * 45, t.z); q.m.air = 1; }
}
/* ── the shadow ── wing-shaped, following the ground, where the sun throws it. The real one is only drawn close by, and not at all on low graphics */
const SHADE = { n: 14, half: 4.9, dark: .42 };
function kinShade() {
  const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SHADE.n + 1) * 6), 3)); for (let i = 0; i < SHADE.n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#0d0a14', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.frustumCulled = false; m.visible = false; m.renderOrder = 1; scene.add(m); return m;
}
function castShade(q) {
  const up = q.pos.y - max(heightAt(q.pos.x, q.pos.z), 0), o = SHADE.dark * light * smooth(150, 25, up) * smooth(1.5, 6, up) * (1 - .7 * weather.storm), m = q.shade; m.visible = o > .02 && camera.position.distanceTo(q.pos) < 420; if (!m.visible) return; m.material.opacity = o;
  const D = T3.copy(sun.position).sub(sun.target.position).normalize(), far = up / max(D.y, .3), ox = -D.x * far, oz = -D.z * far, a = m.geometry.attributes.position, c = cos(q.yaw), s = sin(q.yaw); for (let i = 0; i <= SHADE.n; i++) { const u = i / SHADE.n * 2 - 1, b = abs(u), x = u * SHADE.half * q.k, front = b < .12 ? lerp(3.1, 1.1, b / .12) : lerp(1.1, .1, (b - .12) / .88), back = b < .12 ? -1.5 : lerp(-.9, -.35, (b - .12) / .88); for (const [j, z0] of [[0, front], [1, back]]) { const z = z0 * q.k, X = q.pos.x + ox + x * c + z * s, Z = q.pos.z + oz - x * s + z * c; a.setXYZ(i * 2 + j, X, max(heightAt(X, Z), 0) + .16, Z); } } a.needsUpdate = true;
}
/* where it cannot get at you. A crouch in the ferns only helps while it is still in the air */
let kinSafeT = 0, kinSafeNow = '', crouched = 0; // crouched: seconds you still count as hidden after stalking
function kinSafe(q) {
  const x = P.pos.x, z = P.pos.z, up = q.mode === 'air'; if (hypot(x - PLACES.start.x, z - PLACES.start.z) < KIN.home || siteSafe(x, z)) return 'home'; if (isAloft()) return P.agl < 13 && bioAt(x, z, 0) > .45 ? 'trees' : '';
  if (P.swim) return 'water'; if (roostAt(P.pos)) return 'roost'; let n = 0; trunksNear(x, z, 8, () => n++); if (n > 1 || shadeAt() > .5) return 'trees'; if (shelterAt(x, z, 0)) return 'rock'; return up && q.hunt !== 'come' && crouched > 0 && P.gs < 1.6 && coverAt(x, z) > .55 ? 'ferns' : '';
}
const mayKin = () => rung().kin && span() < KIN.small && mode === 'play' && P.hp > 40 && light > .5 && weather.storm < .6 && P.flags.launched && !(P.invul > 0) && !nest && !brood && !dance && !P.fight && !P.catch && !raptors.length && !raiders.length && !heave.on && !grounds.some(G => G.mood) && !rexes.some(r => r.mode !== 'roam') && !P.swim && (P.stats.lived?.[P.gen - 1] || 0) > KIN.first;
function startKin(how = 'come') {
  countKin(); const q = prowlers.reduce((a, b) => !a || b.pos.distanceTo(P.pos) < a.pos.distanceTo(P.pos) ? b : a, null); if (!q) return false; const d = q.pos.distanceTo(P.pos);
  if (d > KIN.from + 60 || d < 120 || staged) { const a = camYaw + PI + rand(-.8, .8), D = staged ? 170 : KIN.from, x = P.pos.x + sin(a) * D, z = P.pos.z + cos(a) * D; q.pos.set(x, max(heightAt(x, z), heightAt(P.pos.x, P.pos.z), 0) + (isAloft() ? P.agl + 25 : 75), z); q.yaw = a + PI; }
  Object.assign(q, { hunt: how, mode: 'air', t: 0, age: 0, near: 0, tries: 0, lost: 0, signs: 0, sound: 0, stab: null, bluff: 0, over: null, v: 19, vy: 0, first: !P.flags['new-kin'] }); q.m.air = 1; return true;
}
function endKin(q, msg) { if (!q.hunt) return; q.hunt = ''; q.stab = null; q.m.reach = 0; q.th = thermals.reduce((a, b) => abs(hypot(b.x - q.pos.x, b.z - q.pos.z) - 700) < abs(hypot(a.x - q.pos.x, a.z - q.pos.z) - 700) ? b : a); if (q.mode === 'ground') { q.up = 4.5; q.vy = 7; q.v = 9; q.mode = 'air'; snd.flap(.7); } q.t = rand(60, 110); kinWait = rand(...KIN.wait) * ease().raid / max(.05, test.hunt.prowl); if (msg && mode === 'play') popup(msg); }
function stepKin(dt) {
  if (prowlers.length !== rung().kin) countKin(); if (!prowlers.length) return; const h = kinHunt();
  if (!h && test.hunt.prowl > 0 && !staged && mayKin()) { if ((kinWait -= dt) < 0) { const s = kinSafe({ mode: 'air' }); if (s && s !== 'home' || !startKin(s ? 'pass' : 'come')) kinWait = 6; } }
  for (const q of prowlers) { stepPeer(q, dt); castShade(q); }
}
/* flies towards a point. turn: the sharpest curve, radians per second */
function kinFly(q, dt, tx, ty, tz, v, turn = .5, climb = 5) {
  const p = q.pos, m = q.m, w = clamp(angDiff(q.yaw, atan2(tx - p.x, tz - p.z)) * 1.4, -turn, turn); q.mode = 'air'; q.up = max(0, (q.up || 0) - dt); q.yaw += w * dt; q.bank = damp(q.bank, -w * 1.7, 2.5, dt); q.v = damp(q.v, v, 1, dt); const low = max(heightAt(p.x + sin(q.yaw) * 30, p.z + cos(q.yaw) * 30), heightAt(p.x, p.z), 0) + 2.2 * q.k; q.vy = damp(q.vy, q.up > 0 ? 5 : clamp((max(ty, low) - p.y) * .6, -9, climb), 2, dt);
  p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y = max(p.y + q.vy * dt, max(heightAt(p.x, p.z), 0) + 1.6 * q.k); m.air = damp(m.air, 1, 7, dt); m.stoop = damp(m.stoop, 0, 4, dt); m.spread = damp(m.spread, 0, 4, dt); m.hp = damp(m.hp, 0, 4, dt); m.famp = damp(m.famp, q.up > 0 || q.vy > .8 || q.flap ? .75 : 0, 3, dt); m.fph += dt * TAU * 1.5; q.flare = 0;
}
/* its body, wherever it is. Always moved from here, never by the usual life of the others */
function prowlMoves(q, dt) {
  const p = q.pos, m = q.m, g0 = max(heightAt(P.pos.x, P.pos.z), 0); q.flap = 0; m.tuck = damp(m.tuck, 0, 3, dt); m.reach = q.stab ? m.reach : damp(m.reach || 0, 0, 9, dt); q.call = max(q.call, 5);
  if (!q.hunt) { if (q.t < 0) { q.t = rand(60, 130); q.th = pick(thermals); } const t = q.th, a = atan2(p.z - t.z, p.x - t.x) + .55; kinFly(q, dt, t.x + cos(a) * 150, max(heightAt(p.x, p.z), 0) + 170, t.z + sin(a) * 150, 18, .4, 3); return true; }
  const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz) || 1, dir = atan2(dx, dz), air = isAloft(); q.age += dt; q.near += dt;
  // what ends it
  if (P.hp <= 0 || mode === 'title' || mode === 'dying') { endKin(q); return true; } if (nest || dance || light < .3 || heave.on || rexes.some(r => r.mode === 'charge')) { endKin(q, 'It flies away'); return true; } if (span() >= KIN.small) { endKin(q, 'You are too large for it now'); return true; }
  crouched = P.stalk > .4 ? 5 : crouched - dt; if ((kinSafeT -= dt) < 0) { kinSafeT = .3; kinSafeNow = kinSafe(q); } const busy = q.hunt === 'swoop' || q.hunt === 'rush' && q.stab; q.lost = kinSafeNow ? q.lost + dt : max(0, q.lost - dt * 2);
  if (q.hunt === 'pass') { // over you and on
    if ((q.sound -= dt) < 0 && d < 200) { q.sound = 5; q.show = 1.6; snd.boom(clamp(1.1 - d / 300, .3, 1), .82); if (!q.signs++) hint('kinpass', 'A large one flies over. It hunts small ones, but not here', 90); }
    if (d < 22) q.over = q.yaw; if (q.over != null) kinFly(q, dt, p.x + sin(q.over) * 90, g0 + 40, p.z + cos(q.over) * 90, 19, .5); else kinFly(q, dt, P.pos.x, g0 + 24, P.pos.z, 19, .7); if (q.over != null && d > 150 || q.age > 45) endKin(q); return true; }
  if (!busy && (q.lost > (q.hunt === 'come' ? 8 : KIN.lose))) { endKin(q, kinSafeNow === 'home' ? 'It does not follow you here' : { trees: 'It cannot get at you between the trees', rock: 'It cannot get at you under the rock', water: 'It does not follow you into the water', ferns: 'It has lost sight of you' }[kinSafeNow] || 'It gives up'); return true; }
  if (!busy && (q.age > KIN.max || d > 420 && q.age > 25)) { endKin(q, 'It gives up'); return true; }
  if (mode === 'sleep' && d < 150 && !kinSafeNow) { wake('A shadow passes over you'); P.invul = 0; }
  if ((q.sound -= dt) < 0 && d < 260 && !busy) { q.sound = q.signs ? rand(4, 7) : 3; q.signs++; q.show = 1.6; snd.boom(clamp(1.1 - d / 300, .3, 1), .82); if (q.signs === 1 && !firstTime('kin', 'A large one is hunting you', 'It is one of your own kind. Go under trees or a rock, or launch and turn sharply. Once your wings span 6 m, they leave you alone.', 10)) hint('kin', 'A deep call. A large one is hunting', 40); note('prowl'); }
  if (q.hunt === 'come') { kinFly(q, dt, P.pos.x, air ? P.pos.y + 6 : g0 + KIN.high + min(45, d * .2), P.pos.z, 19.5, .7); if (d < (air ? 60 : KIN.wide + 14)) { q.hunt = air ? 'chase' : 'circle'; q.near = 0; q.need = KIN.signs[q.first ? 1 : 0]; } return true; }
  if (air && (q.hunt === 'circle' || q.hunt === 'walk' || q.hunt === 'rush' && !q.stab)) { if (q.mode === 'ground') { q.up = 3; q.vy = 5; q.v = 8; snd.flap(.8); } q.hunt = 'chase'; q.near = 0; m.jawA = 0; }
  if (!air && P.mode === 'ground' && (q.hunt === 'chase' || q.hunt === 'swoop')) { q.hunt = 'circle'; q.near = 3; q.need = KIN.signs[0]; }
  if (q.hunt === 'circle') {
    const a = atan2(p.z - P.pos.z, p.x - P.pos.x) + .6; kinFly(q, dt, P.pos.x + cos(a) * KIN.wide, g0 + KIN.high, P.pos.z + sin(a) * KIN.wide, 15, .75); if (q.near < q.need || P.mode !== 'ground' || kinSafeNow) return true;
    let best = null, top = -1e9; for (let i = 0; i < 16; i++) { const b = i / 16 * TAU, x = P.pos.x + sin(b) * KIN.land, z = P.pos.z + cos(b) * KIN.land, h = heightAt(x, z); if (h < -.3 || abs(h - g0) > 5) continue; let s = -hypot(x - p.x, z - p.z) * .1 - abs(h - g0) * 2; trunksNear(x, z, 5, () => { s -= 30; }); if (s > top) { top = s; best = [x, z]; } }
    if (!best || top < -40) { if (q.near > q.need + 14) endKin(q, 'It finds no place to land'); return true; } const l = hypot(best[0] - p.x, best[1] - p.z); Object.assign(q, { hunt: 'drop', from: p.clone(), to: best, T: clamp(l / 12, 2.2, 5), near: 0 }); snd.whoosh(.6); return true;
  }
  if (q.hunt === 'drop') {
    const u = clamp(q.near / q.T), e = u * (2 - u), x = lerp(q.from.x, q.to[0], e), z = lerp(q.from.z, q.to[1], e), g = max(heightAt(x, z), -.4) + m.hs * q.k, y = lerp(q.from.y, g, smooth(0, .95, u)), v = hypot(x - p.x, z - p.z) / max(dt, .001), down = u > .92; q.yaw += angDiff(q.yaw, v > 1.5 && u < .8 ? atan2(x - p.x, z - p.z) : dir) * (1 - exp(-6 * dt)); q.vy = (y - p.y) / max(dt, .001); p.set(x, max(y, g), z); q.v = min(v, 19); q.bank = damp(q.bank, 0, 4, dt); q.mode = down ? 'ground' : 'air'; q.flare = smooth(.45, .85, u); m.air = damp(m.air, down ? 0 : 1, 7, dt); m.famp = damp(m.famp, down ? 0 : u > .5 ? .8 : .2, 5, dt); m.fph += dt * TAU * 1.5;
    if (u >= 1) { q.hunt = 'walk'; q.near = 0; q.tall = 0; q.mode = 'ground'; q.flare = 0; snd.thud(.5); snd.clatter(.8, .8); dust.puff(p.x, g - m.hs * q.k + .1, p.z, 12, { spread: 1.4, v: 2.6, up: 1.4, size: 1.2 }); hint('kinland', 'It has landed. Run for the trees, or launch', 30); } return true;
  }
  if (q.hunt === 'chase') { // behind you, a little higher
    const back = d > KIN.chase[2] + 14 ? 0 : KIN.chase[2]; kinFly(q, dt, P.pos.x - sin(P.yaw) * back, P.pos.y + 5, P.pos.z - cos(P.yaw) * back, d > 55 ? 22 : d < KIN.chase[2] - 6 ? 14 : KIN.chase[0], .75, 7); q.flap = d > 45; if (d > 75) q.near = min(q.near, 3); hint('kinair', 'It is behind you. Turn sharply when it dives', 40);
    if (q.near > KIN.chase[1] && d < 48 && abs(P.pos.y - p.y) < 22 && abs(angDiff(q.yaw, dir)) < .6) { q.hunt = 'swoop'; q.near = 0; q.hit = 0; snd.hiss(1); snd.whoosh(.9); rumble(.3, .3, 200); } return true; }
  if (q.hunt === 'swoop') {
    const D3 = p.distanceTo(P.pos), lead = min(1, D3 / 30); kinFly(q, dt, P.pos.x + P.vel.x * lead * .5, P.pos.y + P.vel.y * lead * .5, P.pos.z + P.vel.z * lead * .5, KIN.swoop[0], KIN.swoop[2], 9); m.jawA = .7; if (D3 < 2.1 * q.k + 1.2 * kOf() && !q.hit && !(P.invul > 0)) { q.hit = 1; hurt(lerp(...KIN.dive, P.grow), 'A large Quetzalcoatlus struck you in the air'); P.invul = max(P.invul, 1.5); snd.peck(); if (P.agl > 35) P.vel.y -= 2; }
    if (q.near > KIN.swoop[1] || q.hit && q.near > .8 || abs(angDiff(q.yaw, dir)) > 1.7) { m.jawA = 0; if (!q.hit) popup('It misses you'); q.tries++; if (q.tries >= KIN.tries || P.hp < 45) endKin(q, 'It gives up'); else { q.hunt = 'chase'; q.near = 0; } } return true; }
  // on foot
  const s = q.stab; if (s) { s.t += dt; m.reach = stabCurve(s.t); const X = (s.x - p.x) / q.k, Z = (s.z - p.z) / q.k, c = cos(q.yaw), n = sin(q.yaw); m.goal.set(X * c - Z * n, (s.y - (p.y - m.hs * q.k)) / q.k, X * n + Z * c); }
  const rush = q.hunt === 'rush', keep = 3.6 * q.k + 2.4 * kOf(), near = d < keep + 5; let want = 0;
  if (rush) {
    want = KIN.rush[0]; if (q.wind > 0) { q.wind -= dt; want = 0; } else q.left -= dt; const R = KIN.reach * q.k + .5 * kOf(); if (d < R && !s && q.wind <= 0 && abs(angDiff(q.yaw, dir)) < .7) { q.stab = { t: 0, x: P.pos.x, z: P.pos.z, y: P.pos.y - .2 * kOf() }; snd.whoosh(.7); }
    if (s) { want = .8; if (s.t > .2 && !s.done) { s.done = 1; if (d < R + .5 && P.mode === 'ground' && P.invul <= 0) stabbed(q, dx / d, dz / d, KIN.hurt, 'A large Quetzalcoatlus stabbed you'); } }
    if (s?.t > .6 || !s && q.left < 0) { q.stab = null; m.reach = 0; m.jawA = 0; q.tries++; q.hunt = 'walk'; q.tall = -2.6; if (q.tries >= KIN.tries || P.hp < 45) { endKin(q, 'It lets you go'); return true; } }
  } else {
    want = q.pause > 0 ? 0 : d > keep + 1 ? KIN.walk : 0; q.pause = max(0, (q.pause || 0) - dt); if (q.near > 1.2) q.tall += dt * (near ? 1 : .25); if (d > 60) q.lost += dt * 3; q.clat = (q.clat ?? 1) - dt; if (q.clat < 0) { q.clat = rand(2.2, 3.4); snd.clatter(clamp(1 - d / 60, .2, .8), .85); }
    if (near && q.tall > KIN.warn && !(q.pause > 0) && !kinSafeNow && P.invul <= 0) { q.hunt = 'rush'; q.wind = .65; q.left = KIN.rush[1]; snd.hiss(1); rumble(.3, .3, 200); hint('kinrush', 'It attacks. Run, or launch', 15); }
  }
  const a = angDiff(q.yaw, dir); q.yaw += clamp(a, -1, 1) * (rush ? 2.6 : 2.2) * dt; if (abs(a) > 1) want *= .3; const nx = p.x + sin(q.yaw) * 1.4, nz = p.z + cos(q.yaw) * 1.4; let tree = 0; trunksNear(nx, nz, 2.2, () => tree++); if (heightAt(nx, nz) < -1.1 * q.k || tree) want = 0;
  q.v = damp(q.v, want, rush ? 4 : 3, dt); p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y = damp(p.y, max(heightAt(p.x, p.z), -1.1 * q.k) + m.hs * q.k, 9, dt); q.mode = 'ground'; q.bank = damp(q.bank, 0, 5, dt); q.vy = 0; q.flare = 0;
  const tall = !rush && near ? 1 : 0; m.air = damp(m.air, 0, 6, dt); m.famp = damp(m.famp, 0, 6, dt); m.sleep = damp(m.sleep, 0, 4, dt); m.stoop = damp(m.stoop, rush ? .45 : .15, 6, dt); m.spread = damp(m.spread, tall ? .85 : rush ? .35 : .1, 5, dt); m.hp = damp(m.hp, tall ? .8 : rush ? -.1 : .1, 7, dt); m.hy = damp(m.hy, 0, 5, dt); m.throat = damp(m.throat, tall, 5, dt); m.jawA = rush ? .7 : tall && q.clat > 2 ? .3 + .3 * sin(m.tm * 40) : 0; return true;
}
/* your scare call makes it stop once, for a few seconds */
function scareKin(R) { const q = kinHunt(); if (!q || q.hunt !== 'walk' || q.bluff || q.pos.distanceTo(P.pos) > R + 8) return false; q.bluff = 1; q.pause = 3.5; q.tall = min(q.tall, 1.5); return true; }
test.hunt.prowl = 1; TESTS['Hunters, how often'].push(factor(test.hunt, 'prowl', 'Large Quetzalcoatlus, level 3'));
NOTES.prowl = ['Danger from your own kind', 'Many large birds and reptiles eat smaller ones of their own kind when they can. Herons and storks do it at the nest, and crocodilians hunt young ones all their lives. No fossil shows that Quetzalcoatlus did it. That it could swallow a flapling whole is likely, the hunt itself is invented.'];
NOTE_HINT.prowl = 'Stay small in the first drought, and listen.';
