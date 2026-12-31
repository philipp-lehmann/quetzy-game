/* ───────── Tyrannosaurs ─────────
   They nap, drink and wander until they smell or see you. Then they hunt from cover: they creep while your head is down, freeze while you
   look, and lose heart once you have stared at them in the open. How a tyrannosaur hunted is a guess. The nose is known, and so is that a
   grown one could hardly run.
   Metres, seconds, metres per second. nose: how far downwind it can smell you, `fresh` times that with blood on your beak. sniff: how long it
   tests the air. rush: distance at which it charges, busy: the same while your head is down, loud: while you run. nerve: how long you have to
   stare it down, beyond `sure`. tries: how long it hunts. chase: how long it charges, half that in the open. small: wingspan below which you are not worth the way. */
const REX = {
  stumble: 18, // metres at which even a calm one notices you at night, in the first level
  old: { creep: 2.7, crawl: 1.5, charge: 7.5, turn: 1.25, nose: 150, sniff: 3.2, rush: 34, busy: 50, loud: 62, nerve: 3.5, sure: 30, tries: 55, chase: 9, hurt: 1, rest: 30, small: 3.5 },
  young: { creep: 3.6, crawl: 2.1, charge: 9.6, turn: 2, nose: 90, sniff: 1.8, rush: 26, busy: 38, loud: 48, nerve: 2.2, sure: 20, tries: 32, chase: 5, hurt: .55, rest: 45, small: 0, big: 7.2 }, // big: wingspan from which it only dares when you are hurt
  fresh: 1.4, awake: 45,
};
const rexOf = r => r.young ? REX.young : REX.old;
SPEC.rexy = { ...SPEC.rex, sp: SPEC.rex.sp.map(q => ({ ...q, rx: q.rx * .82, ry: q.ry * .86 })), legs: [{ ...SPEC.rex.legs[0], r: SPEC.rex.legs[0].r.map(v => v * .84) }], gait: [.62, .42, 1], geo: null,
  col: cshade(C3('#6e5537'), C3('#cdb892'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#35271c'), smooth(.35, .8, sin(u * 52)) * smooth(-.35, .3, a) * .7); }) };
function addYoungRex() { let h = null, far = -1; for (const c of [[300, 1000, 500], [1300, 200, 500], [-900, -900, 500], [-700, 700, 500]]) { const d = min(hypot(c[0] - PLACES.start.x, c[1] - PLACES.start.z), ...rexes.map(r => hypot(c[0] - r.home[0], c[1] - r.home[1]) * 1.4)); if (d > far) { far = d; h = c; } } rexes.push(Object.assign(put(new Dino('rexy', rand(.5, .56)), ...openSpot(...h)), { young: 1, home: h, mode: 'roam', t: 0, cool: 20, tgt: openSpot(...h) })); }

/* small fliers leave the trees when one of them starts to hunt */
const startled = (() => {
  const N = 14, m = new THREE.InstancedMesh(flock.mesh.geometry, patch(new THREE.MeshLambertMaterial({ color: '#4a3a3c', side: THREE.DoubleSide }), 'startled', { '#include <common>': '#include <common>\nuniform float uTime;', '#include <begin_vertex>': 'vec3 transformed=position;transformed.y+=abs(position.x)*.55*sin(uTime*26.+float(gl_InstanceID)*1.7);' }), N), o = new THREE.Object3D(), b = []; m.frustumCulled = false; m.visible = false; scene.add(m); let t = 9;
  return { get on() { return t < 7; }, go(x, z, to) { if (t < 7 || waste.on) return; t = 0; m.visible = true; for (let i = 0; i < N; i++) { let a = rand(TAU); const X = x + rand(-9, 9), Z = z + rand(-9, 9); if (to !== undefined) a = to + rand(-.4, .4); b[i] = [X, heightAt(X, Z) + rand(3, 8), Z, a, rand(6, 10), rand(0, .8), rand(.55, .9)]; } snd.rustle(1); },
    step(dt) { if (t > 7) { m.visible = false; return; } t += dt; b.forEach(([x, y, z, a, v, w, s], i) => { const q = max(0, t - w), l = q * v; o.position.set(x + sin(a + q * .12) * l, y + q * 3.4 + 2 * sin(q * 1.3 + i), z + cos(a + q * .12) * l); o.rotation.set(-.3, a + q * .12, 0); o.scale.setScalar(q > 0 ? s : 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } };
})();
let hush = 0; // 0 to 1: how quiet the valley has become around you

const headDown = () => !!(P.hold || P.catch || P.strike || mode === 'sleep');
/* does a hill or a wood hide it from you? */
const hidden = (x, z, y = heightAt(x, z)) => { if (bioAt(x, z, 0) > .5) return true; for (let i = 1; i < 6; i++) { const t = i / 6; if (heightAt(lerp(P.pos.x, x, t), lerp(P.pos.z, z, t)) > lerp(P.pos.y + 1, y + 3, t)) return true; } return false; };
const watched = (r, d) => !headDown() && d < 130 && !hidden(r.pos.x, r.pos.z, r.pos.y) && abs(angDiff(atan2(r.pos.x - P.pos.x, r.pos.z - P.pos.z), camYaw)) < .6;
/* a hidden place to wait, not far from its way to you */
function lairNear(r) { let best = null, top = .9; const a0 = atan2(r.pos.x - P.pos.x, r.pos.z - P.pos.z); for (let i = 0; i < 14; i++) { const a = a0 + rand(-1.3, 1.3), R = rand(44, 66), x = P.pos.x + sin(a) * R, z = P.pos.z + cos(a) * R; if (heightAt(x, z) < .4 || !hidden(x, z)) continue; const s = 2 + bioAt(x, z, 0) - hypot(x - r.pos.x, z - r.pos.z) / 90 - .5 * max(0, cos(a - camYaw)); if (s > top) { top = s; best = [x, z]; } } return best; }
const downwind = (x, z) => { const w = hypot(wind.x, wind.z), d = hypot(x, z); return w < .5 || d < 1 ? 0 : (x * wind.x + z * wind.z) / (w * d); }; // 1: the wind blows from you straight to it

function roamOn(r) { // what next? A nap in the heat or at night, a drink, or somewhere else
  const h = P.hour, u = Math.random(); r.nap = r.sip = 0; if (r.after) { const a = r.after; r.after = ''; if (a === 'nap') { r.nap = rand(50, 100); return; } r.sip = rand(12, 20); return; }
  if (carcass.meat > 0 && !r.young && !rexes.some(o => o.kill) && u < .3 && fromKill(r.pos.x, r.pos.z) < 1500) { r.tgt = [carcass.d.pos.x + 6, carcass.d.pos.z]; r.t = rand(4, 14); return; }
  if (u < .55) { const w = bankSpot(r.pos.x, r.pos.z, 260); if (w) { r.tgt = w; r.after = 'sip'; r.t = rand(2, 5); return; } }
  if (u > ((h > 11 && h < 15.5) || light < .3 ? .55 : .9)) { r.after = 'nap'; r.t = rand(2, 5); r.tgt = openSpot(r.pos.x, r.pos.z, 70); return; } r.t = rand(4, 14); r.tgt = openSpot(...r.home);
}
function wander(r, dt) {
  if (r.nap > 0) { r.nap -= dt; r.v = damp(r.v, 0, 2, dt); r.ny = damp(r.ny, .25, 1, dt); r.np = damp(r.np, -.62 + .02 * sin(r.tm * .9), .8, dt); return; }
  if (r.sip > 0) { r.sip -= dt; r.v = damp(r.v, 0, 3, dt); r.ny = 0; const lift = sin(r.tm * .9) > .35; r.np = damp(r.np, lift ? .1 : -1.22, 2.4, dt); r.gape = lift ? .15 + .1 * sin(r.tm * 7) : .1; return; }
  if (r.walk(dt, r.tgt[0], r.tgt[1], 2.1, .5) < (r.after === 'sip' ? 3.5 : 8) || r.t < -90) { if (r.t < -90) r.after = ''; roamOn(r); }
  if (r.t > 0) r.v = damp(r.v, 0, 2, dt); r.np = damp(r.np, sin(r.tm * .3) * .12, 1, dt); r.ny = sin(r.tm * .4) * .4;
}
function charge(r) { r.mode = 'charge'; r.t = rexOf(r).chase * ease().sight * (r.kill && trickNow() ? TRICK.keen : 1); r.roar = r.young ? .7 : 1.1; snd.roar(r.young ? .55 : 1); rumble(.7, .7, 900); shake = max(shake, r.young ? .15 : .35); uproar('roar', r.pos.x, r.pos.z); hint('rexc', r.young ? 'A young tyrannosaur is charging. Launch now.' : 'A tyrannosaur is charging. Launch now.', 1); }
function hunt(r, d, dx, dz) { const X = rexOf(r); r.mode = 'stalk'; r.t = X.tries * ease().sight; r.seen = 0; r.wait = rand(5, 10); r.lair = d > 48 ? lairNear(r) : null; r.nap = r.sip = 0; r.after = ''; note('rex'); if (!r.kill) { startled.go(r.pos.x, r.pos.z); hint('hush', 'It has gone quiet. Look around.', 25); } snd.growl(.6 * clamp(1 - d / 140), dx, dz); }
function calmRex(r, cool) { r.mode = 'roam'; r.cool = cool; r.t = r.kill ? 0 : 5; r.after = ''; r.tgt = rexGoal(r); }

function stepRex(r, dt) {
  if (reeling(r, dt)) return;
  const p = r.pos, X = rexOf(r), dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), ground = P.mode === 'ground', reachable = P.pos.y - p.y < 9 && !P.swim && !(P.hp <= 0); r.cool = max(0, r.cool - dt); r.t -= dt; r.jawA = damp(r.jawA, r.gape || 0, 9, dt); r.gape = 0; const night = light < .3, cover = 1 - .35 * bioAt(P.pos.x, P.pos.z, 0), size = span(), behind = abs(angDiff(r.yaw, atan2(dx, dz))) > 2.1;
  const care = (P.wing > 0 ? .6 : 1) * ease().sight /* fair play: you cannot fly off */ * (size < X.small ? .5 : 1) * (X.big && size > X.big && P.hp > 45 && !(P.wing > 0) ? .3 : 1);
  let sight = (P.stalk > .5 ? 48 : P.noise > 1 ? 120 : P.gs > .5 ? 88 : 62) * cover * (night ? .8 : 1) * (mode === 'sleep' ? .5 : 1) * (behind ? .7 : 1) * care; r.sit = damp(r.sit || 0, r.mode === 'roam' && r.nap > 0 ? 1 : 0, r.nap > 0 ? .9 : 2.4, dt);
  if (r.kill && carcass.meat <= 0) { r.kill = r.meal = 0; r.tgt = openSpot(...r.home); }
  const free = ground && reachable && r.cool <= 0 && P.invul <= 0 && !(r.kill && fromKill(p.x, p.z) > KILL.leash - 20);
  if (r.mode === 'roam') { if (r.kill) guardKill(r, dt); else wander(r, dt);
    if (r.nap > 0) { sight = P.noise > 1 ? REX.awake * care : P.noise > .3 ? 13 : 5; if (ground && d < 75) hint('nap', 'It is asleep. Walk softly.', 40); }
    const calm = night && rung().calm && d > REX.stumble && !r.kill; // in the first level it does not come for you at night, but you can still walk into it
    if (free && !calm && d < sight) { r.meal = 0; r.nap = r.sip = 0; if (r.kill) r.tgt = rexGoal(r); if (r.kill && fromKill(p.x, p.z) < 60) { r.mode = 'warn'; r.t = KILL.warn; r.gape = 1; note('rex'); snd.roar(.45); rumble(.3, .4, 400); hint('kill', 'It guards its kill. Back away.', 12); } else hunt(r, d, dx, dz); }
    else if (free && !calm && !r.kill && !(r.nap > 0) && size >= X.small && d < X.nose * (P.joy > 0 ? REX.fresh : 1) * care && downwind(-dx, -dz) > .75 && Math.random() < dt * .3) { r.mode = 'sniff'; r.t = X.sniff; r.sip = 0; r.scent = [P.pos.x, P.pos.z]; hint('scent', 'The wind carries your scent to a tyrannosaur.', 40); snd.growl(.35 * clamp(1 - d / 200), dx, dz); } }
  else if (r.mode === 'sniff') { // head up, then along the scent to where you were
    r.ny = damp(r.ny, sin(r.tm * 2.2) * .3, 3, dt); if (r.t > 0) { r.v = damp(r.v, 0, 3, dt); r.yaw += clamp(angDiff(r.yaw, atan2(r.scent[0] - p.x, r.scent[1] - p.z)), -.8 * dt, .8 * dt); r.np = damp(r.np, .32 + .06 * sin(r.tm * 6), 4, dt); r.gape = .12; }
    else { r.np = damp(r.np, -.3 + .05 * sin(r.tm * 5), 2, dt); if (r.walk(dt, ...r.scent, 2.5, .7) < 9 || r.t < -70) calmRex(r, 20); }
    if (r.mode === 'sniff') { if (free && d < sight) hunt(r, d, dx, dz); else if (!ground && d < 60) calmRex(r, 12); } }
  else if (r.mode === 'warn') { r.v = damp(r.v, 0, 4, dt); r.yaw += clamp(angDiff(r.yaw, atan2(dx, dz)), -1.4 * dt, 1.4 * dt); r.ny = 0; r.np = damp(r.np, .16 + .08 * sin(r.tm * 3), 4, dt); r.gape = r.t > KILL.warn - 1.2 ? 1 : .35; if (!ground || !reachable || d > KILL.lose || r.t < -10) { r.mode = 'roam'; r.cool = 5; r.t = 0; } else if (d < KILL.close || fromKill(P.pos.x, P.pos.z) < KILL.near || (r.t < 0 && d < KILL.linger)) charge(r); }
  else if (r.mode === 'stalk') {
    const busy = headDown(), look = watched(r, d); r.ny = 0; r.seen = clamp(r.seen + (look ? dt : -.4 * dt), 0, 99); let go = 0, to = [P.pos.x, P.pos.z];
    if (r.lair) { to = r.lair; if (hypot(to[0] - p.x, to[1] - p.z) < 5) { r.wait -= dt; if (busy || r.wait < 0) r.lair = null; } else go = look ? X.crawl : X.creep * 1.3; if (hypot(to[0] - P.pos.x, to[1] - P.pos.z) > 95) r.lair = null; }
    else go = look && d > X.rush ? 0 : busy ? X.creep : d > 75 ? X.creep : X.crawl; // it freezes under your eyes
    if (go) r.walk(dt, ...to, go, .9); else { r.v = damp(r.v, 0, 4, dt); r.yaw += clamp(angDiff(r.yaw, atan2(dx, dz)), -.7 * dt, .7 * dt); } r.np = damp(r.np, go ? -.2 : -.3, 2, dt);
    if (!ground || !reachable || d > 170 || r.t < 0 || r.kill && fromKill(p.x, p.z) > KILL.leash) calmRex(r, 16);
    else if (r.seen > X.nerve && d > X.sure && !r.kill) { calmRex(r, X.rest); snd.growl(.4, dx, dz); popup('It knows that you have seen it'); P.flags.stared = 1; }
    else if (d < X.rush || busy && d < X.busy || P.noise > 1 && d < X.loud) charge(r); }
  else { if (r.roar > 0) { r.roar -= dt; r.gape = 1; r.np = damp(r.np, .3, 8, dt); r.walk(dt, P.pos.x, P.pos.z, 1.5, 1.4); } else { r.np = damp(r.np, -.06, 5, dt); r.walk(dt, P.pos.x, P.pos.z, X.charge, X.turn); if (bioAt(p.x, p.z, 0) < .35 && d > 14) r.t -= dt; r.gape = d < 9 ? .9 : .15; } const reach = 5 * r.k + 1.2 * kOf(); if (d < reach && P.pos.y - p.y < 6.5 * min(1, r.k * 1.3) && abs(angDiff(r.yaw, atan2(dx, dz))) < .8 && r.roar <= 0) { hurt(lerp(72, 46, P.grow) * X.hurt, r.young ? 'A young tyrannosaur caught you' : 'A tyrannosaur caught you', 'caught'); P.invul = max(P.invul, 1.4); if (P.mode === 'ground') P.gs = 3; r.roar = 1.3; r.t = max(r.t, 3); snd.chomp(); dust.puff(P.pos.x, P.pos.y, P.pos.z, 8, { col: C3('#8a4a3c'), size: .5 }); }
    if (P.pos.y - p.y > 11 || r.t < 0 || d > 170 || !reachable || r.kill && fromKill(p.x, p.z) > KILL.leash) { calmRex(r, r.kill ? 6 : X.rest); if (P.hp > 0 && d < 120) { P.flags.escaped = 1; } } }
  if (heightAt(p.x + sin(r.yaw) * 5, p.z + cos(r.yaw) * 5) < -1.4 && !r.meal && r.mode !== 'warn') { r.yaw += 1.5 * dt; r.lair = null; if (r.mode === 'roam') r.tgt = r.kill ? openSpot(p.x, p.z, 60) : openSpot(...r.home); else { r.v *= .9; } } r.step(dt); r.pd = d;
  // you hear and feel each foot come down. Creeping it is almost silent
  const beat = floor(r.wph * 2); if (beat !== r.beat) { r.beat = beat; const R = r.young ? 45 : 95, q = clamp(1 - r.d / R) * (r.mode === 'charge' ? 1 : r.mode === 'stalk' ? .22 : .5) * (r.young ? .5 : 1); if (r.v > .6 && q > .02) { snd.step(q); if (r.mode === 'charge') { rumble(.65 * q, .1, 110); shake = max(shake, .22 * q); } else if (q > .25 && !r.young) shake = max(shake, .05 * q); } }
}
function stepRexes(dt) { let near = 0; for (const r of rexes) { stepRex(r, dt); if (r.mode === 'stalk' && r.pd < 150) near = 1; } hush = damp(hush, near, 1.2, dt); startled.step(dt); }
