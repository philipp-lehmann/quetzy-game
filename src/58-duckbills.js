/* ───────── The herd of duckbills ─────────
   One large herd of three kinds walks up and down the valley beside the river, all ages together. Where it is follows from the day and the hour, so nothing
   has to be saved. Calm animals let you walk among them, and hunters lose sight of a young one between the big bodies. Frighten them, and all of
   them run. The nearest few are full models, the others are drawn from a set of finished poses.
   n: how many. body: how many full models at once, within `near` metres of the camera. pace: metres per second on the march. walk: hours in which they march.
   run: speed in a stampede, warn: seconds of raised heads before it, bolt: how long they run. calm: seconds until something small can frighten them again.
   land, buzz, rush: how close you frighten them by landing, flying low, or running at them when you are big. rex: how close a tyrannosaur may come.
   mix: how the kinds share the herd. Each keeps to its own part of it, so you can tell them apart from the air.
   hurt: damage to a flapling and to a full-grown animal. hide: up to here you count as standing among them. */
const DUCKS = { n: 56, body: 10, near: 60, pace: 1.22, walk: [[6.5, 11.5], [15, 19.5]], run: 7.4, warn: 1.1, bolt: [7, 10], calm: 45, land: 15, buzz: 12, rush: 9, rex: 24, hurt: [34, 14], hide: 16, flush: [7, 14], mix: { krito: .5, solo: .27, lamb: .23 } };
{
  const hide = C3('#8a6a45'), belly = C3('#d8c39a'), dark = C3('#4b3626'), rust = C3('#a9502f'), bill = C3('#4d463c');
  SPEC.krito = { len: 9, gait: [.74, .46, 1], heel: .8, pitch: -.42, graze: -1.12, biped: .24,
    sp: [[-5.3, 1.75, .02, .06], [-3.9, 2.0, .12, .34], [-2.3, 2.2, .25, .56], [-.95, 2.34, .52, .78], [.2, 2.28, .7, .93], [1.2, 2.05, .62, .8], [1.95, 2.0, .42, .56], [2.5, 2.25, .29, .42], [2.92, 2.62, .23, .34], [3.2, 2.93, .2, .27]].map(q => tubeRow(...q)), tail: 3, neck: 6, piv: [1.75, 2.0],
    legs: [{ x: .36, y: 2.1, z: -.72, l: [.95, .95, .46], r: [.33, .5, .2, .125, .2], fz: .12 }, { x: .36, y: 1.6, z: 1.35, l: [.76, .7, .22], r: [.19, .27, .11, .085, .12], fz: .05, fore: 1 }], stride: .95, head: [3.2, 2.93], bite: 1,
    col: cshade(hide, belly, (t, u, a, s, k) => { if (t === 0) k.lerp(dark, smooth(.25, .8, sin(u * 46 + s * 1.5)) * smooth(-.1, .6, a) * .55).lerp(rust, smooth(.72, .95, u) * smooth(.1, .8, a) * .5); else k.lerp(dark, smooth(.45, .95, u) * .5); }),
    // a long face with a high arched nose, and a broad bill
    skull: () => { const g = bake([{ pts: [[0, 0, -.24, .13, .17], [0, .02, 0, .175, .23], [0, .02, .28, .14, .235], [0, -.02, .52, .1, .19], [0, -.1, .74, .1, .1], [0, -.15, .92, .15, .055], [0, -.18, 1.02, .1, .03]], n: 26, m: 12, col: (u, a, s, k) => k.copy(belly).lerp(hide, smooth(-.4, .15, a)).lerp(rust, smooth(.35, .8, a) * smooth(.34, .5, u) * (1 - smooth(.66, .78, u)) * .85).lerp(bill, smooth(.74, .82, u)) },
      { at: [0, .17, .4], r: [.055, .1, .19], rot: [.25, 0, 0], m: 10, n: 7, col: C3('#b4552f') }, { pts: [[0, -.16, -.02, .12, .07], [0, -.2, .4, .08, .05], [0, -.215, .9, .1, .025]], n: 12, m: 8, col: (u, a, s, k) => k.copy(belly).lerp(bill, smooth(.7, .85, u)) }, ...eye(.15, .1, .12, .036, '#7a5524')]); g.scale(1.22, 1.22, 1.22); return [g, null]; } };
  /* two more kinds on the same frame: another coat, another build, another head */
  const face = (top, low, mark, crest) => () => { const g = bake([{ pts: [[0, 0, -.24, .13, .17], [0, .03, 0, .17, .22], [0, .01, .28, .13, .18], [0, -.05, .54, .09, .12], [0, -.11, .76, .1, .08], [0, -.15, .92, .145, .055], [0, -.18, 1.02, .1, .03]], n: 24, m: 12, col: (u, a, s, k) => k.copy(low).lerp(top, smooth(-.4, .15, a)).lerp(mark, smooth(.1, .5, a) * smooth(.12, .24, u) * (1 - smooth(.4, .55, u)) * .6).lerp(bill, smooth(.72, .82, u)) },
    { pts: [[0, -.16, -.02, .12, .07], [0, -.2, .4, .08, .05], [0, -.215, .9, .1, .025]], n: 12, m: 8, col: (u, a, s, k) => k.copy(low).lerp(bill, smooth(.7, .85, u)) }, ...crest, ...eye(.148, .1, .12, .036, '#7a5524')]); g.scale(1.22, 1.22, 1.22); return [g, null]; };
  const slate = C3('#5c6a5c'), cream = C3('#d9d2b4'), ink = C3('#2c352f'), ochre = C3('#d99a35');
  SPEC.solo = { ...SPEC.krito, sp: SPEC.krito.sp.map((q, i) => i < 2 || i > 6 ? q : { ...q, rx: q.rx * .9 }),
    col: cshade(slate, cream, (t, u, a, s, k) => { if (t === 0) k.lerp(ink, smooth(.35, .75, sin(u * 30 + 1)) * smooth(-.2, .5, a) * .6).lerp(ochre, smooth(.8, .97, u) * smooth(.2, .8, a) * .55); else k.lerp(ink, smooth(.4, .95, u) * .55); }),
    skull: face(slate, cream, ochre, [{ pts: [[0, .08, .34, .05, .05], [0, .17, .1, .08, .075], [0, .22, -.14, .07, .065], [0, .28, -.38, .055, .052], [0, .36, -.58, .045, .045], [0, .42, -.7, .012, .015]], n: 16, m: 9, col: (u, a, s, k) => k.copy(slate).lerp(ochre, smooth(.15, .4, u)).lerp(ink, smooth(.86, .98, u) * .8) }]) }; // a solid rod that points up and back
  const clay = C3('#74402f'), sand = C3('#dcbf94'), night = C3('#33211d'), blue = C3('#4f7f92');
  SPEC.lamb = { ...SPEC.krito, sp: SPEC.krito.sp.map((q, i) => i < 1 || i > 6 ? q : { ...q, y: q.y + [0, .06, .12, .15, .14, .08, .03][i], ry: q.ry * [1, 1.2, 1.24, 1.2, 1.15, 1.08, 1.03][i] }),
    col: cshade(clay, sand, (t, u, a, s, k) => { if (t === 0) k.lerp(sand, smooth(.62, .9, sin(u * 62)) * smooth(-.3, .3, a) * (1 - smooth(.75, .95, a)) * .55).lerp(night, smooth(.55, .95, a) * .75); else k.lerp(night, smooth(.35, .9, u) * .65); }),
    skull: face(clay, sand, blue, [{ pts: [[0, .02, .52, .045, .07], [0, .12, .38, .066, .19], [0, .2, .2, .076, .29], [0, .24, 0, .08, .335], [0, .22, -.18, .072, .29], [0, .16, -.32, .05, .18], [0, .1, -.39, .012, .04]], n: 22, m: 14, col: (u, a, s, k) => k.copy(clay).lerp(blue, smooth(-.1, .35, a) * smooth(.08, .3, u)).lerp(night, smooth(.7, .95, a) * .75) }]) }; // a high round crest, hollow inside: it makes the call deeper
}
const ducks = { list: [], pool: [], way: [], L: 0, s: 0, off: 0, going: false, cool: 0, wild: 0, swap: 0, flush: 4, among: 0, wasAir: false, thunder: 0, look: 0 };

/* the way: along the river on one side, round the nests and the place where a life begins, over open ground */
function layWay() {
  const du = 40, dv = 20, U0 = -1760, n = 84, V = 60, side = [1, -1].map(sg => { // the cheapest line from one end to the other
    const node = (u, off) => { const v = riverV(u) + sg * off, [x, z] = toXZ(u, v), h = heightAt(x, z), [gx, gz] = gradAt(x, z, 10), away = hypot(x - PLACES.start.x, z - PLACES.start.z); return { x, z, c: (h < -1 ? 60 : h < -.25 ? 6 : h < .15 ? 3 : 0) + max(0, h - 30) * .2 + max(0, hypot(gx, gz) - .22) * 60 + abs(off - 130) / 70 + bioAt(x, z, 0) * 5 + (away < 150 ? 300 : 0) + (siteSafe(x, z) ? 300 : 0) + (abs(x) > PLAY - 100 || abs(z) > PLAY - 100 ? 200 : 0) }; };
    const g = Array.from({ length: n }, (_, i) => Array.from({ length: V }, (_, j) => node(U0 + i * du, 40 + j * dv))); let sum = g[0].map(q => q.c); const from = [];
    for (let i = 1; i < n; i++) { const now = [], f = []; for (let j = 0; j < V; j++) { let b = 1e9, w = j; for (let q = max(0, j - 2); q <= min(V - 1, j + 2); q++) { const s = sum[q] + abs(q - j) * .8; if (s < b) { b = s; w = q; } } now.push(b + g[i][j].c); f.push(w); } sum = now; from.push(f); }
    let j = sum.indexOf(min(...sum)); const cost = sum[j], line = []; for (let i = n - 1; i >= 0; i--) { line.push([g[i][j].x, g[i][j].z]); if (i) j = from[i - 1][j]; } return { cost, line: line.reverse() };
  }).sort((a, b) => a.cost - b.cost)[0].line;
  let w = side; for (let r = 0; r < 3; r++) w = w.map((p, i) => i && i < w.length - 1 ? [0, 1].map(k => (w[i - 1][k] + 2 * p[k] + w[i + 1][k]) / 4) : p);
  const out = [w[0]]; let left = 10; for (let i = 1; i < w.length; i++) { let [ax, az] = w[i - 1]; const [bx, bz] = w[i]; let d = hypot(bx - ax, bz - az); while (d >= left) { ax += (bx - ax) / d * left; az += (bz - az) / d * left; out.push([ax, az]); d -= left; left = 10; } left -= d; } // a point every ten metres
  ducks.way = out; ducks.L = (out.length - 1) * 10; let best = 1e9; out.forEach(([x, z], i) => { const d = hypot(x - PLACES.start.x, z - PLACES.start.z); if (d < best) { best = d; ducks.off = i * 10; } });
}
function wayAt(s, side, o) { // a point beside the way, and the direction there
  const W = ducks.way, f = clamp(s / 10, 0, W.length - 1.001), i = floor(f), t = f - i, a = W[i], b = W[i + 1], p = W[max(0, i - 3)], q = W[min(W.length - 1, i + 4)], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l; o.x = lerp(a[0], b[0], t) + z * side; o.z = lerp(a[1], b[1], t) - x * side; o.dx = x; o.dz = z; return o;
}
const marched = h => DUCKS.walk.reduce((s, [a, b]) => s + clamp(h - a, 0, b - a), 0), marchHour = () => DUCKS.walk.some(([a, b]) => P.hour > a && P.hour < b);
/* how far along the way the herd is by now, there and back again. On the first day of a life it comes past the place where you hatched */
function due() { const rate = DUCKS.pace * 3600 / 84.7, lo = 90, span1 = ducks.L - 180, t = ((ducks.off - 300 - lo + (((P.day || 1) - 1) * marched(24) + marched(P.hour || 7)) * rate) / span1 % 2 + 2) % 2; ducks.dir = t < 1 ? 1 : -1; return lo + (t < 1 ? t : 2 - t) * span1; }

const spot = { x: 0, z: 0, dx: 0, dz: 1 };
function placeOf(m) { // its own place in the herd, closer to the way where the ground is bad
  if (m.stay) { [spot.x, spot.z, spot.dx, spot.dz] = m.stay; return spot; } // placed from the test menu: it stays there
  wayAt(ducks.s + m.ds, m.dw * m.in, spot); if ((m.look -= 1) < 0) { m.look = 40 + floor(rand(40)); const h = heightAt(spot.x, spot.z), [gx, gz] = gradAt(spot.x, spot.z, 5); m.in = clamp(m.in + (h < -.5 || hypot(gx, gz) > .45 ? -.25 : .1), 0, 1); } return spot;
}
const lacking = () => { let best = 'krito', top = -9; for (const k in DUCKS.mix) { const s = DUCKS.mix[k] * (ducks.list.length + 1) - ducks.list.filter(m => m.kind === k).length; if (s > top) { top = s; best = k; } } return best; };
const PART = { krito: 0, solo: 46, lamb: -46 }; // metres ahead of the middle of the herd
function makeDuck(q = Math.random(), kind = lacking()) {
  let ds = 0, dw = 0, best = -1; const k = q < .58 ? rand(.9, 1.06) : q < .82 ? rand(.52, .8) : rand(.28, .44);
  for (let i = 0; i < 40; i++) { const a = rand(TAU), r = sqrt(rand()), x = kind === 'krito' ? cos(a) * r * 60 : PART[kind] + cos(a) * r * 34, y = sin(a) * r * 25; let d = 99; for (const o of ducks.list) d = min(d, hypot(o.ds - x, (o.dw - y) * 1.15) - 4 * (o.k + k - 2)); if (d > best) { best = d; ds = x; dw = y; } if (d > 9) break; }
  const m = { kind, c: SPEC[kind], k, ds, dw, in: 1, look: floor(rand(60)), pos: V3(), yaw: 0, v: 0, np: 0, ny: 0, ph: rand(), tm: rand(99), t: rand(20), jx: 0, jz: 0, mode: 'graze', bip: 0, drag: 1, wait: 0, body: null, tilt: 0, walkTo: Dino.prototype.walk }; settle(m); return m;
}
function settle(m) { const o = placeOf(m); m.pos.set(o.x, heightAt(o.x, o.z), o.z); m.yaw = atan2(o.dx, o.dz) * 1 + (ducks.dir < 0 ? PI : 0) + rand(-.5, .5); m.v = 0; m.mode = 'graze'; m.bip = 0; if (m.body) m.body.fresh = 1; }
function resetFlock() { if (!ducks.way.length) return; ducks.s = due(); ducks.cool = ducks.wild = 0; ducks.among = 0; for (const m of ducks.list) settle(m); }
function addDucks() { layWay(); ducks.s = due(); const n = round(DUCKS.n * CLIMATE.herds); for (let i = 0; i < n; i++) ducks.list.push(makeDuck((i * .618 + .5) % 1)); for (const k in DUCKS.mix) bakeDucks(k); }

/* finished poses: one animal walks and runs on flat ground, and is cast at even steps of its stride */
const casts = {}; // kind and gait: { m: instanced meshes, one for each pose, stride: metres for a full round }
function bakeDucks(kind) {
  const d = new Dino(kind), head = d.head.children[0].geometry, CAP = 90; d.afloat = true; d.pos.set(0, 0, 0); d.yaw = 0; scene.remove(d.g);
  const cast = () => { const f = d.f.geo, g = new THREE.BufferGeometry(), M = d.head.matrix, N1 = new THREE.Matrix3().getNormalMatrix(M), hp = head.attributes.position.clone().applyMatrix4(M), hn = head.attributes.normal.clone().applyNormalMatrix(N1), both = (a, b, n) => { const o = new Float32Array(a.length + b.length); o.set(a); o.set(b, a.length); return new THREE.BufferAttribute(o, n); }, n = f.attributes.position.count;
    g.setAttribute('position', both(f.attributes.position.array, hp.array, 3)); g.setAttribute('normal', both(f.attributes.normal.array, hn.array, 3)); g.setAttribute('color', both(f.attributes.color.array, head.attributes.color.array, 3)); g.setAttribute('aS', both(f.attributes.aS.array, head.attributes.aS.array, 2)); g.setIndex([...f.index.array, ...[...head.index.array].map(i => i + n)]);
    const m = new THREE.InstancedMesh(g, skinMat, CAP); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); return m; };
  const go = (name, v, n, set = {}) => { Object.assign(d, set); d.feet = null; d.was = null; for (let i = 0; i < 90; i++) { d.v = v; d.pos.z += v / 30; d.pose(1 / 30); } const out = [], w0 = d.wph, z0 = d.pos.z; for (let i = Math.ceil(d.wph * n), end = i + n; i < end;) { d.pos.z += v / 120; d.pose(1 / 120); if (d.wph * n >= i) out[i++ % n] = cast(); } casts[kind + name] = { m: out, stride: (d.pos.z - z0) / (d.wph - w0) }; };
  const still = (name, nps, set = {}) => { d.v = 0; casts[kind + name] = { m: nps.map(np => { Object.assign(d, set, { np, feet: null, was: null }); for (let i = 0; i < 40; i++) d.pose(1 / 30); return cast(); }), stride: 1 }; };
  go('walk', DUCKS.pace, 12, { np: -.12, bip: 0 }); go('run', DUCKS.run, 10, { np: .05, bip: 1 }); still('graze', [-1.12, -1.02, -.6], { bip: 0 }); still('up', [.22]); d.f.geo.dispose();
}
const duckM = new THREE.Matrix4(), duckQ = new THREE.Quaternion(), duckE = new THREE.Euler(0, 0, 0, 'YXZ');
function drawDucks(dt) {
  if ((ducks.swap -= dt) < 0) { ducks.swap = .25; // who gets a full model
    for (const m of ducks.list) m.far = m.pos.distanceTo(camera.position); const near = ducks.list.filter(m => m.far < DUCKS.near).sort((a, b) => a.far - b.far), want = near.slice(0, DUCKS.body), keep = near.slice(0, DUCKS.body + 3);
    for (const d of ducks.pool) if (d.of && (!keep.includes(d.of) || d.of.gone)) { d.of.ph = d.wph; d.of.body = null; d.of = null; d.g.visible = false; }
    for (const m of want) if (!m.body) { if (ducks.pool.reduce((n, o) => n + (o.of ? 1 : 0), 0) >= DUCKS.body) break; let d = ducks.pool.find(o => !o.of && o.kind === m.kind); if (!d) { d = new Dino(m.kind); ducks.pool.push(d); } d.of = m; m.body = d; d.g.visible = true; d.k = m.k; d.g.scale.setScalar(m.k); d.wph = m.ph; d.tm = m.tm; d.fresh = 1; } }
  for (const c in casts) for (const m of casts[c].m) m.count = 0;
  for (const m of ducks.list) {
    if (m.body) { const d = m.body; d.pos.copy(m.pos); d.yaw = m.yaw; d.v = m.v; d.np = m.np; d.ny = m.ny; d.bip = m.bip; if (d.fresh) { d.fresh = 0; d.feet = null; d.was = null; d.posed = 0; d.tilt = m.tilt; } d.step(dt); m.pos.y = d.pos.y; continue; }
    const p = m.pos, far = hypot(p.x - camera.position.x, p.z - camera.position.z); if (far > 1500) continue; const l = 5 * m.k; box.min.set(p.x - l, p.y - 1, p.z - l); box.max.set(p.x + l, p.y + l, p.z + l); const f = 1.8 * m.k, s = sin(m.yaw) * f, c = cos(m.yaw) * f; p.y = max(heightAt(p.x, p.z), -1.7 * m.k); m.ph += m.v * dt / m.k / casts[m.kind + (m.v > 3.2 ? 'run' : 'walk')].stride; if (far > 90 && !frustum.intersectsBox(box)) continue;
    m.tilt = atan2(heightAt(p.x + s, p.z + c) - heightAt(p.x - s, p.z - c), 2 * f) * .85; const how = m.v > 3.2 ? 'run' : m.v > .3 ? 'walk' : m.np > -.35 ? 'up' : 'graze', C = casts[m.kind + how], n = C.m.length, i = how === 'graze' ? m.np > -.8 ? 2 : sin(m.tm * 1.7) > 0 ? 0 : 1 : floor((m.ph % 1 + 1) % 1 * n) % n, M = C.m[i]; if (M.count >= 90) continue;
    duckM.compose(p, duckQ.setFromEuler(duckE.set(-m.tilt, m.yaw, 0)), T0.setScalar(m.k)); M.setMatrixAt(M.count++, duckM);
  }
  for (const c in casts) for (const m of casts[c].m) { m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = true; }
}

/* something frightens them at x, z. Heads go up first, then the run spreads from there through the whole herd */
function startle(x, z, R, loud) {
  if (ducks.wild > 0 || ducks.cool > (loud ? DUCKS.calm - 12 : 0) || !ducks.list.some(m => hypot(m.pos.x - x, m.pos.z - z) < R)) return false;
  let cx = 0, cz = 0; for (const m of ducks.list) { cx += m.pos.x / ducks.list.length; cz += m.pos.z / ducks.list.length; } const a0 = atan2(cx - x, cz - z);
  for (const m of ducks.list) { const dx = m.pos.x - x, dz = m.pos.z - z, d = hypot(dx, dz), a = atan2(dx, dz); m.mode = 'alarm'; m.wait = DUCKS.warn + d / 30 + rand(.25); m.line = a0 + clamp(angDiff(a0, a), -1.3, 1.3) * (d < 30 ? 1 : .5) + rand(-.15, .15); }
  ducks.wild = 16; ducks.cool = DUCKS.calm; uproar('stampede', x, z); const d = nearDuck(P.pos); snd.honk(clamp(1.1 - d / 260)); if (d < 60 && P.mode === 'ground') hint('stampede', 'They are about to run. Launch, or get out of the way.', 12); return true;
}
const nearDuck = p => { let d = 1e9; for (const m of ducks.list) d = min(d, hypot(m.pos.x - p.x, m.pos.z - p.z)); return d; };
const badGround = (x, z) => heightAt(x, z) < -.9 || siteSafe(x, z) || hypot(x - PLACES.start.x, z - PLACES.start.z) < 45 || abs(x) > PLAY || abs(z) > PLAY;
function stepDuck(m, dt) {
  const p = m.pos, d = hypot(P.pos.x - p.x, P.pos.z - p.z), on = P.mode === 'ground' && P.hp > 0; m.tm += dt; m.t -= dt; m.pd = d;
  if (m.mode === 'alarm') { m.v = damp(m.v, 0, 3, dt); m.np = damp(m.np, .3, 6, dt); m.ny = damp(m.ny, 0, 3, dt); if ((m.wait -= dt) < 0) { m.mode = 'bolt'; m.t = rand(...DUCKS.bolt); } }
  else if (m.mode === 'bolt') {
    if (m.t > 2 && badGround(p.x + sin(m.line) * 16, p.z + cos(m.line) * 16)) m.line += (m.ds > 0 ? 1 : -1) * 2.6 * dt; const top = DUCKS.run * lerp(.82, 1, m.k) * clamp(m.t / 2, .35, 1);
    m.yaw += clamp(angDiff(m.yaw, m.line), -2.4 * dt, 2.4 * dt); m.v = damp(m.v, top, 1.9, dt); p.x += sin(m.yaw) * m.v * dt; p.z += cos(m.yaw) * m.v * dt; m.np = damp(m.np, .06, 3, dt); m.ny = 0; if (d < 160 && Math.random() < dt * 5) dust.puff(p.x, p.y + .1, p.z, 1, { size: 1.3 * m.k + .3, spread: .8, v: 1, up: 1.1, life: 1.5 });
    if (on && !P.swim && m.v > 3 && d < 1.2 * m.k + .5 * kOf() && P.invul <= 0 && mode !== 'title') { hurt(lerp(...DUCKS.hurt, P.grow) * lerp(.5, 1, m.k), 'The herd ran you down'); P.invul = max(P.invul, 1.1); P.gs = -2; snd.thud(1); }
    if (m.t < 0) { m.mode = 'graze'; m.t = rand(1, 5); }
  } else {
    const o = placeOf(m), D = ducks.dir, along = ((o.x - p.x) * o.dx + (o.z - p.z) * o.dz) * D, off = hypot(o.x - p.x, o.z - p.z), wary = on && !P.swim && mode === 'play' && d < 9 + 3 * kOf() && P.gs > 1.2 && !(P.stalk > .5);
    if (off > 26) { m.walkTo(dt, o.x, o.z, off > 60 ? 3 : 2.1, .9); m.np = damp(m.np, -.05, 1.5, dt); } // left behind, or on the way back
    else if (ducks.going && !m.stay && !(m.t > 24)) { if (m.t < 0) m.t = rand(12, 27); m.walkTo(dt, o.x + o.dx * D * 14, o.z + o.dz * D * 14, clamp(DUCKS.pace + along * .11, .25, 2.4), .6); m.np = damp(m.np, -.12, 1.2, dt); } // now and then one stops for a bite, then catches up
    else { if (m.t < 0) { m.t = rand(12, 34); m.jx = rand(-4, 4); m.jz = rand(-4, 4); } const l = hypot(o.x + m.jx - p.x, o.z + m.jz - p.z); if ((!ducks.going || m.stay) && l > 3 && m.t > 5) { m.walkTo(dt, o.x + m.jx, o.z + m.jz, .8, .6); m.np = damp(m.np, -.3, 1.2, dt); } else { m.v = damp(m.v, 0, 2, dt); m.np = damp(m.np, wary || sin(m.tm * .23) > .82 ? .2 : m.c.graze + .06 * sin(m.tm * 2.1), wary ? 4 : 1.4, dt); } }
    m.ny = damp(m.ny, wary ? clamp(angDiff(m.yaw, atan2(P.pos.x - p.x, P.pos.z - p.z)), -1, 1) : sin(m.tm * .4) * .2, 2, dt);
  }
  m.bip = damp(m.bip, m.mode === 'bolt' && m.v > 3.6 ? 1 : 0, 3, dt);
  if (d < 220) trunksNear(p.x, p.z, 2, (x, y, z, s, R) => { const X = p.x - x, Z = p.z - z, l = hypot(X, Z), q = R + .7 * m.k; if (l < q && l > .01) { p.x += X / l * (q - l); p.z += Z / l * (q - l); } });
}
const amongDucks = () => { if (P.mode !== 'ground' || P.swim || ducks.wild > 0) return false; let n = 0; for (const m of ducks.list) if (m.k > .5 && m.pd < DUCKS.hide) n++; return n > 2; };
function stepDucks(dt) {
  const F = ducks; if (!F.list.length) return; F.cool = max(0, F.cool - dt); F.wild = max(0, F.wild - dt); F.going = marchHour();
  const want = due(), lag = want - F.s; if (abs(lag) > 60 && (abs(lag) > 400 || nearDuck(P.pos) > 260 || mode === 'title')) resetFlock(); else if (!F.wild) F.s += clamp(lag, -DUCKS.pace * 1.6 * dt, DUCKS.pace * 1.6 * dt);
  const c = nearDuck(P.pos); if (c > 420) { F.acc = (F.acc || 0) + dt; if (F.acc > .15) { for (const m of F.list) stepDuck(m, F.acc); F.acc = 0; } } else for (const m of F.list) stepDuck(m, dt);
  drawDucks(dt); if (mode === 'title' || c > 400) return; const ground = P.mode === 'ground' && P.hp > 0, big = kOf();
  if (c < 130) note('krito'); if (c < 60 && ground) for (const k of ['solo', 'lamb']) if (!notes.has(k) && finds.has(k) && F.list.some(m => m.kind === k && m.pd < 45)) { note(k); break; } if (c < 45 && ground) hint('krito', 'A herd. Walk among them, and hunters lose sight of you.', 400);
  if (P.mode === 'air') { if (P.agl < 11 && (P.V || 0) > 9 && P.invul <= 0) startle(P.pos.x, P.pos.z, DUCKS.buzz); } else if (F.wasAir) startle(P.pos.x, P.pos.z, DUCKS.land * lerp(.5, 1, big)); F.wasAir = P.mode === 'air';
  if (ground && !P.swim && P.gs > 3.4 * (.66 + .34 * big) && big > .55 && mode === 'play') startle(P.pos.x, P.pos.z, DUCKS.rush * big);
  for (const r of rexes) if (r.d < 500 && !(r.nap > 0)) startle(r.pos.x, r.pos.z, r.mode === 'charge' ? DUCKS.rex * 1.4 : DUCKS.rex);
  /* a tyrannosaur walks after them */
  if ((F.look -= dt) < 0) { F.look = 25; const t = wayAt(F.s - F.dir * 165, 30, {}), r = rexes.filter(r => r.mode === 'roam' && !r.young && !r.kill && !(r.nap > 0) && hypot(r.pos.x - t.x, r.pos.z - t.z) < 700).sort((a, b) => hypot(a.pos.x - t.x, a.pos.z - t.z) - hypot(b.pos.x - t.x, b.pos.z - t.z))[0]; if (r && !badGround(t.x, t.z)) { r.tgt = [t.x, t.z]; r.after = ''; r.t = 6; } }
  const safe = P.grow < .5 && amongDucks(); // the big bodies hide a small one
  if (safe) {
    for (const r of rexes) if (r.mode === 'roam') r.cool = max(r.cool, 1); else if ((r.mode === 'stalk' || r.mode === 'sniff') && r.pd > 30) { r.mode = 'roam'; r.cool = 20; r.t = 0; r.after = ''; r.tgt = openSpot(...r.home); }
    for (const r of raptors) if (r.mode !== 'leave') quitRaptor(r); if (mode === 'play' && (F.among += dt) > 45) find('e-herd');
  }
  if (F.wild > 0) { // dust and bodies between you and a hunter
    let n = 0; for (const m of F.list) if (m.mode === 'bolt' && m.pd < 35) n++;
    if (n > 3) for (const r of rexes) if ((r.mode === 'charge' || r.mode === 'stalk') && r.pd > 7) { r.mode = 'roam'; r.cool = 25; r.t = 4; r.after = ''; r.tgt = openSpot(...r.home); hint('dust', 'It lost you in the dust', 10); find('e-stampede'); }
    if ((F.thunder -= dt) < 0) { F.thunder = rand(.09, .16); let q = 0; for (const m of F.list) if (m.mode === 'bolt') q += m.k * clamp(1 - m.pd / 180); q = min(1, q / 7); if (q > .03) { snd.step(q * .55); rumble(q * .5, .1, 110); shake = max(shake, .16 * q); } }
  } else if (F.going && c < 40 && Math.random() < dt * 2.2) snd.step(.16 * (1 - c / 40));
  if (light > .2 && c < 90 && !F.wild && Math.random() < dt * .05) { const m = pick(F.list); snd.honk(.35 * (1 - c / 110), rand(.9, 1.35) * (m.kind === 'lamb' ? .68 : m.kind === 'solo' ? 1.12 : 1)); }
  /* small animals run from their feet */
  if (ground && mode === 'play' && c < 30 && light > .25 && (F.flush -= dt) < 0) { F.flush = rand(...DUCKS.flush); const kind = pick(['lizard', 'mammal', 'multi']), m = pick(F.list.filter(m => m.pd < 34)); if (m && Math.random() < preyOf(kind) && critters.filter(q => q.herd === F && !q.gone).length < 3) { const a = m.yaw + rand(-1.5, 1.5), x = m.pos.x + sin(a) * 2.4, z = m.pos.z + cos(a) * 2.4; if (heightAt(x, z) > .3) { const q = addCritter(kind, x, z); q.herd = F; q.yaw = a; q.fleeing = rand(1.4, 2.4); q.flushed = 1; snd.rustle(.2); } } }
}
/* its place in the lists */
NOTES.krito = ['A herd on the move', 'Duckbills are rare in the rocks of this valley, and Alamosaurus was the common giant. Kritosaurus is known from the lower beds, so it may have lived here a little earlier than you. Tracks in Alaska show duckbills of all ages walking together. That a herd this large came past here is a guess.', 'krito'];
LINK.krito = ['Study of duckbills from these beds', 'https://www.cambridge.org/core/journals/journal-of-paleontology/article/abs/hadrosaurian-dinosaurs-from-the-maastrichtian-javelina-formation-big-bend-national-park-texas/14710C0F3D1C00A67A53200513152CD7'];
NOTES.solo = ['The one with the spike', 'An unnamed duckbill with a solid crest is described from these beds. Its crest may have looked like that of Saurolophus, a rod of bone that points up and back, so that is the model here. The colours are made up. That it walked with Kritosaurus is a guess.', 'solo'];
LINK.solo = LINK.krito;
NOTES.lamb = ['The one with the helmet', 'Part of a skeleton of a hollow-crested duckbill was found in New Mexico, in beds that also hold Alamosaurus, from the very end of the age of dinosaurs. Nobody has its crest. The round one here is borrowed from relatives such as Hypacrosaurus. The nose passage ran through the crest, which may have made the call deeper.', 'lamb'];
LINK.lamb = ['Study of the last dinosaurs of New Mexico', 'https://discovery.ucl.ac.uk/id/eprint/10216797/'];
DROPS.krito = ['plant', .7, 1500, 2.2, 'Duckbill', 'Finely ground leaves and bits of wood.'];
HERDS.krito = { n: 'Duckbills', max: 80, list: ducks.list, home: () => ducks, make: () => makeDuck(), drop: m => { m.gone = 1; if (m.body) { m.body.of = null; m.body.g.visible = false; m.body = null; } } };
FINDS.Animals.splice(5, 0, FIND.krito = ['krito', 'Kritosaurus', 'A large herd of duckbills walks up and down the river valley.', animal('krito', { np: .05 })], FIND.solo = ['solo', 'Spike-crested duckbill', 'A relative of Saurolophus. A few walk at one end of the herd.', animal('solo', { np: .05 })], FIND.lamb = ['lamb', 'Helmet-crested duckbill', 'A relative of Hypacrosaurus. A few walk at the other end of the herd.', animal('lamb', { np: .05 })]);
FINDS.Events.push(FIND['e-herd'] = ['e-herd', 'One of the herd', 'While small, stay among the duckbills for a while.', group([animal('solo', { np: -.2 }), 0, 0, 0], [flier({ stoop: .2 }, {}, .3), 2.6, 0, 1.4, .3])], FIND['e-stampede'] = ['e-stampede', 'Lost in the dust', 'Shake off a tyrannosaur in a stampede.', animal('krito', { np: .1, bip: 1 })]);
