/* ───────── A bird colony ─────────
   Small birds nest on one open sandbar in every valley. They share one mood: they sit, or the whole colony is up. Each bird only has its own
   place, delay and circle. They rise when something comes close, so the cloud also warns you of hunters. In the ash years the nests are empty. */
const BIRDS = { R: 17, nests: 84, loose: 56, eggs: 26, food: 2, empty: 4, miss: .5, out: .16, near: 17, calm: 13, back: 16, heard: 260, clear: [260, 1500] }; // R: size of the bar in metres. loose: birds without a nest. eggs: nests with an egg to take. empty: days until a robbed nest has one again. miss: how often a strike at an egg goes wrong while they swoop at you. out: share of birds always under way by day. near: up to here they have a finer body. calm: seconds without danger until they return, back: seconds for all to land. heard: how far a hunter hears the uproar. clear: least and most metres from where everyone begins
KIND.egg = { n: 'Bird egg', f: BIRDS.food, v: 0, w: 0, hide: 0, s: 1, still: 1 };
/* one body in two poses with the same corners: wings open, and folded on the ground. aW is the way out along the wing, -1 to 1 */
function birdGeo(fine) {
  const P0 = [], S0 = [], Q0 = [], T0s = [], C = [], W = [], X = [], c = C3(0), back = C3('#5a4a3f'), pale = C3('#efe5d2'), cap = C3('#2c2523'), rust = C3('#b4683a'), lean = -.42, v = V3();
  const add = (p, s, n, m, col, w = 0) => { P0.push(...p); S0.push(...s); Q0.push(...n); T0s.push(...m); C.push(col.r, col.g, col.b); W.push(w); }, tip = (x, y, z) => { v.set(x, y, z).applyAxisAngle(V3(1, 0, 0), lean); return [v.x, v.y + .1, v.z]; };
  const body = (parts, legs) => { const g = bake(parts), b = W.length, p = g.attributes.position.array, n = g.attributes.normal.array, q = g.attributes.color.array; for (let i = 0; i < p.length; i += 3) { const at = [p[i], p[i + 1], p[i + 2]], up = [n[i], n[i + 1], n[i + 2]], m = legs ? up : (v.set(...up).applyAxisAngle(V3(1, 0, 0), lean), [v.x, v.y, v.z]); add(legs ? [0, 0, -.05] : at, legs ? at : tip(...at), up, m, c.setRGB(q[i], q[i + 1], q[i + 2])); } for (const i of g.index.array) X.push(i + b); g.dispose(); };
  const n = fine ? 14 : 6, m = fine ? 9 : 5, coat = (u, a, s, k) => { k.copy(pale).lerp(back, smooth(-.25, .25, a)); if (u > .7) k.lerp(cap, smooth(.1, .4, a)); if (u > .92) k.set('#8a6248'); };
  body([{ pts: [[0, .01, -.17, .008], [0, .004, -.11, .032, .03], [0, 0, -.01, .052, .055], [0, .008, .07, .044, .046], [0, .03, .115, .027, .029], [0, .045, .15, .03, .031], [0, .04, .185, .016, .015], [0, .032, .215, .005]], n, m, col: coat }, ...(fine ? eye(.026, .053, .163, .006, '#120c0a') : [])]);
  if (fine) { body([-1, 1].map(s => ({ pts: [[s * .02, 0, .035, .004], [s * .022, .035, .0, .004], [s * .02, .07, .02, .008]], n: 4, m: 4, col: C3('#8f6a4a') })), 1); }
  const sheet = (nu, nv, f, col, w) => { const b = W.length; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [p, s, q] = f(i / nu, j / nv); add(p, s, [0, 1, 0], q, col(i / nu, j / nv), w ? w * i / nu : 0); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j; X.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); } };
  for (const s of [-1, 1]) sheet(fine ? 6 : 3, fine ? 2 : 1, (u, t) => { // the wing: a broad hand with a round tip, folded along the side
    const ch = .125 * (1 - .15 * u) * sqrt(max(.03, 1 - Math.pow(u, 5))), z = .075 + .03 * sin(u * PI) - .07 * u * u; return [[s * (.035 + u * .34), .018, z - ch * t], tip(s * (.052 - .03 * u * u + .008 * (1 - t)), .038 - t * .05 * (1 - .8 * u), .075 - u * .235 - t * .03), [s * .85, .5, 0]];
  }, (u, t) => c.copy(back).lerp(rust, .55 * smooth(.2, .5, t) * (1 - smooth(.45, .7, u))).lerp(cap, smooth(.6, .95, u)).lerp(pale, t > .9 && u < .75 ? .5 : 0), s);
  for (const s of [-1, 1]) sheet(fine ? 3 : 1, 1, (u, t) => { const x = s * (.006 + u * .02) + (t - .5) * (.012 + (u > .9 ? .016 : 0)), z = -.14 - u * .2; return [[x, .012, z], tip(x, .012 - .01 * u, z), [0, 1, 0]]; }, u => c.copy(cap).lerp(rust, u), 0); // two long tail feathers instead of a fan
  const g = new THREE.InstancedBufferGeometry(), at = (k, a, l) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, l)); at('position', P0, 3); at('normal', Q0, 3); at('aSit', S0, 3); at('aSitN', T0s, 3); at('color', C, 3); at('aW', W, 1); g.setIndex(X); return g;
}
const birdMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'bird', { '#include <common>': '#include <common>\nattribute vec3 aSit;attribute vec3 aSitN;attribute float aW;attribute vec3 aB;',
  '#include <beginnormal_vertex>': 'vec3 objectNormal=normalize(mix(normal,aSitN,aB.x));', '#include <begin_vertex>': 'float bw=abs(aW),bt=aB.z*sin(aB.y-bw*.9);vec3 bp=position;bp.y+=bw*.34*(.12+.85*bt);bp.x*=1.-.22*bw*abs(bt);bp.z-=bw*.03*bt;vec3 transformed=mix(bp,aSit,aB.x);' }); // aB: folded, beat, strength of the beat
let colony = null;
/* the same bar every time you come to this valley: open, flat, water on more than one side */
function findBar() {
  const r = rng((VALLEY || 0) * 13 + 211), keep = Object.values(PLACES).filter(p => p.flat); let best = null;
  for (let i = 0; i < 60000; i++) {
    const x = (r() * 2 - 1) * PLAY * .8, z = (r() * 2 - 1) * PLAY * .8, h = heightAt(x, z), d = hypot(x - PLACES.start.x, z - PLACES.start.z); if (h < .2 || h > 2 || d < BIRDS.clear[0] || d > BIRDS.clear[1] || siteSafe(x, z) || inBrook(x, z)) continue;
    let dry = 0, wet = 0, high = max(0, h - .9); for (let j = 0; j < 12; j++) { const a = j / 12 * TAU, q = heightAt(x + cos(a) * BIRDS.R * .9, z + sin(a) * BIRDS.R * .9), e = heightAt(x + cos(a) * BIRDS.R * .5, z + sin(a) * BIRDS.R * .5); dry += (q > .1 && q < 2.4) + (e > .12 && e < 2.4); high += (max(0, q - .9) + max(0, e - .9)) / 12; wet += heightAt(x + cos(a) * 34, z + sin(a) * 34) < -.15; }
    if (dry < 20 || wet < 2) continue; const s = dry / 24 + 1.6 * min(wet, 8) / 12 - .9 * high - .8 * bioAt(x, z, 0) - .2 * bioAt(x, z, 1) - abs(d - 480) / 650; if (best && s <= best.s || keep.some(p => hypot(x - p.x, z - p.z) < p.flat[0] + 60) || basks.some(b => hypot(x - b.x, z - b.z) < 55)) continue;
    let trees = 0; trunksNear(x, z, BIRDS.R + 5, () => { trees++; }); if (!trees) best = { x, z, s, wet };
  }
  return best;
}
/* nothing grows between the nests: too many feet, too many droppings */
function barren(x, z, R) {
  const c = HALF * 2 / NB, i0 = floor((x + HALF) / c), j0 = floor((z + HALF) / c), n = Math.ceil((R + 14) / c); for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) { if (i < 0 || j < 0 || i >= NB || j >= NB) continue; const k = smooth(R - 1, R + 11, hypot((i + .5) * c - HALF - x, (j + .5) * c - HALF - z)), o = (j * NB + i) * 4; bio[o] *= k; bio[o + 1] *= k; } G.uB.value.needsUpdate = true;
}
/* the pale crust of droppings, laid over the sand */
function crust(x, z, spots, R = BIRDS.R + 3) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), r = rng(31); g.fillStyle = '#fff';
  for (let i = 0; i < 1700; i++) { const q = spots[floor(r() * spots.length)], a = r() * TAU, d = r() * r() * 1.7; g.globalAlpha = .1 + r() * .32; g.beginPath(); g.ellipse(((q[0] - x + cos(a) * d) / R * .5 + .5) * S, ((q[1] - z + sin(a) * d) / R * .5 + .5) * S, .4 + r() * 1.9, .4 + r() * 1.2, r() * 3, 0, TAU); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; const n = 34, p = [], uv = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const X = x + (i / n * 2 - 1) * R, Z = z + (j / n * 2 - 1) * R; p.push(X, heightAt(X, Z) + .02, Z); uv.push(i / n, 1 - j / n); if (i < n && j < n && heightAt(X, Z) > .02) { const k = j * (n + 1) + i; ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } }
  const G1 = new THREE.BufferGeometry(); G1.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G1.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G1.setIndex(ix); G1.computeVertexNormals();
  const m = new THREE.Mesh(G1, new THREE.MeshLambertMaterial({ map: t, color: CLIMATE.ash ? '#b9b2ac' : '#f3eddf', transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; scene.add(m); return m;
}
function addColony() {
  const at = findBar(); if (!at) return; barren(at.x, at.z, BIRDS.R); G.uBar.value.set(at.x, at.z, BIRDS.R); const r = rng((VALLEY || 0) * 13 + 5), { x, z } = at, spots = [];
  for (let i = 0; i < 9000 && spots.length < BIRDS.nests + BIRDS.loose; i++) { const a = r() * TAU, d = sqrt(r()) * BIRDS.R, X = x + cos(a) * d, Z = z + sin(a) * d, gap = spots.length < BIRDS.nests ? 1.5 : .8; if (heightAt(X, Z) > .1 && !spots.some(q => hypot(q[0] - X, q[1] - Z) < gap)) spots.push([X, Z]); }
  const n = min(BIRDS.nests, spots.length), o = new THREE.Object3D(), ring = C3(CLIMATE.ash ? '#77706b' : '#8f7a58'), dip = C3(CLIMATE.ash ? '#5d5753' : '#6d5a40');
  const rim = bake([{ pts: Array.from({ length: 17 }, (_, i) => [cos(i / 16 * TAU) * .16, .012 + .008 * sin(i * 2.6), sin(i / 16 * TAU) * .16,   .024, .022]), n: 17, m: 4, col: (u, a, s, k) => k.copy(ring).lerp(C3('#cbbd9c'), .4 * smooth(.3, .9, sin(u * 70 + a * 3))) }, { at: [0, .004, 0], r: [.15, .012, .15], m: 10, n: 4, col: dip }]);
  const nests = new THREE.InstancedMesh(rim, skinMat, n); nests.receiveShadow = true; for (let i = 0; i < n; i++) { o.position.set(spots[i][0], heightAt(...spots[i]) + .03, spots[i][1]); o.rotation.set(0, r() * TAU, 0); o.scale.setScalar(.9 + r() * .3); o.updateMatrix(); nests.setMatrixAt(i, o.matrix); } nests.computeBoundingSphere(); scene.add(nests);
  small.egg = bake([{ at: [0, .035, 0], r: [.036, .052, .036], rot: [.25, 0, .15], m: 12, n: 9, col: (a, b, c, k) => k.set('#e9dcc0').lerp(C3('#7c5a3e'), .75 * smooth(.62, .8, sin(a * 11 + b * 7) * cos(c * 12 - b * 5))) }]); // stands half buried, as such eggs were found
  colony = { ...at, y: heightAt(x, z), n, spots, nests, crust: crust(x, z, spots), birds: [], eggs: [], fear: 0, up: 0, wave: 99, calm: 0, ox: x, oz: z, got: 0, chat: 0, drop: 0, t: 0 };
  if (CLIMATE.ash) return;
  for (let i = 0; i < min(BIRDS.eggs, n); i++) { const [X, Z] = spots[i * 3 % n]; colony.eggs.push({ i: i * 3 % n, x: X, z: Z, c: null }); }
  const eggs = new THREE.InstancedMesh(small.egg, skinMat, colony.eggs.length); eggs.frustumCulled = false; scene.add(eggs); colony.eggMesh = eggs;
  colony.birds = spots.map(([X, Z], i) => ({ x: X, z: Z, y: heightAt(X, Z), nest: i < n, pos: V3(X, heightAt(X, Z), Z), v: V3(), s: 0, fold: 1, yaw: r() * TAU, a: r() * TAU, R: 9 + 20 * r(), h: 7 + 20 * r() ** 1.4, w: i % 7 ? 1 : -1, lag: r(), ph: r() * 9, amp: 0, bank: 0, out: 0, k: .88 + r() * .26, look: r() * 9 }));
  colony.mesh = [1, 0].map(f => { const g = birdGeo(f), a = new THREE.InstancedBufferAttribute(new Float32Array(spots.length * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aB', a); const m = new THREE.InstancedMesh(g, birdMat, spots.length); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; scene.add(m); return m; });
}
/* eggs come back some days after they were taken. The list is kept with the life */
const eggDay = () => P.day + P.hour / 24, robbedNest = i => { const t = P.flags.eggs?.[i], d = eggDay(); return t !== undefined && d >= t && d - t < BIRDS.empty; };
/* everyone up, first those closest to what scared them */
function flush(x, z, why) {
  const c = colony; if (!c?.birds.length || c.up) { if (c) c.calm = 0; return; } c.up = 1; c.wave = 0; c.calm = 0; c.fear = 0; c.ox = x; c.oz = z; c.got = 0; c.drop = 5; const d = hypot(P.pos.x - c.x, P.pos.z - c.z); if (mode === 'title') return; uproar('colony', c.x, c.z);
  if (d < 320) { const v = (1 - d / 320) ** 1.5; for (let i = 0; i < 5; i++) setTimeout(() => snd.flutter(v * (1 - i * .15)), i * 130); }
  if (why === 'hunter' && d < 320 && P.hp > 0) hint('flushed', 'The birds go up. Something is close.', 60);
  if (why === 'you') for (const r of rexes) if (r.mode === 'roam' && !r.kill && hypot(r.pos.x - c.x, r.pos.z - c.z) < BIRDS.heard) { r.tgt = [c.x, c.z]; r.t = r.meal = r.pause = 0; hint('uproar', 'Hunters hear that uproar too', 60); }
}
function stepBirds(dt) {
  const c = colony; if (!c) return; const px = P.pos.x - c.x, pz = P.pos.z - c.z, d = hypot(px, pz), life = mode !== 'title' && P.hp > 0, foot = life && P.mode === 'ground', seen = camera.position.distanceTo(T0.set(c.x, c.y, c.z)); c.t += dt; c.crust.visible = c.nests.visible = seen < 700;
  if (!c.birds.length) { if (foot && d < BIRDS.R + 6) { P.flags.colony = 1; hint('colony', 'Old nests, all empty. The birds are gone.', 90); } return; }
  if (seen > 1800 && d > 400) { for (const m of c.mesh) m.visible = false; c.eggMesh.visible = false; if (c.up) { c.up = 0; c.wave = 99; for (const b of c.birds) perch(b); } return; } for (const m of c.mesh) m.visible = true;
  /* what they think of you, and of others */
  let threat = 0; const night = light < .25;
  if (foot) { const near = max(2.5, d - BIRDS.R * .75), k = min(1.6, 14 / near) ** 2 * (.6 + .4 * kOf()); if (P.strike && !P.strike.heard && d < BIRDS.R + 6) { P.strike.heard = 1; c.fear += .13; } c.fear += (P.noise || 0) * k * dt; if (P.noise > .3 && d < BIRDS.R + 9) threat = 1; }
  else if (life && P.mode === 'air' && P.agl < 32 && d < 48) c.fear += 2.2 * dt * (1 - d / 60); c.fear = clamp(c.fear - .14 * dt, 0, 2); if (c.fear > 1) { flush(P.pos.x, P.pos.z, 'you'); threat = 1; }
  if (foot && !c.up && d < BIRDS.R + 3 && c.fear > .55) hint('restless', 'They grow restless. Hold still.', 25);
  if ((c.look = (c.look || 0) - dt) < 0) { c.look = .4; c.foe = 0; for (const [l, R] of [[rexes, 58], [raptors, 24], [raiders, 20], [troos, 20], [alamos, 26], [toros, 24]]) for (const r of l) if (hypot(r.pos.x - c.x, r.pos.z - c.z) < R + (l === rexes ? 0 : BIRDS.R * .5)) { c.foe = 1; flush(r.pos.x, r.pos.z, l === rexes || l === raptors || l === raiders ? 'hunter' : 'big'); } if (P.call?.kind === 'scare' && d < 60) flush(P.pos.x, P.pos.z, 'you'); const storm = weather.storm > .5; if (storm && !c.storm) flush(c.x + wind.x, c.z + wind.z, 'storm'); c.storm = storm; }
  c.wave += dt; if (c.up) { c.calm = threat || c.foe ? 0 : c.calm + dt; if (c.calm > BIRDS.calm) { c.up = 0; c.wave = 0; c.fear = 0; } }
  /* the uproar carries, and it rains droppings */
  if (c.up && foot && d < BIRDS.R + 5) { P.noise = max(P.noise, .9); if ((c.drop -= dt) < 0) { c.drop = rand(1.4, 4); const X = P.pos.x + rand(-1.6, 1.6), Z = P.pos.z + rand(-1.6, 1.6); dust.puff(X, max(heightAt(X, Z), 0) + .05, Z, 5, { water: 1, spread: .08, v: .9, up: 1.2, size: .22, col: C3('#fbf8ee'), a: .95 }); snd.plop(.25); hint('pester', 'They pester you. It is only a mess.', 120); } }
  const reach = c.up ? 330 : 130; if (life && d < reach && (c.chat -= dt) < 0 && !(night && !c.up)) { const v = (1 - d / reach) ** 1.6; snd.chirp(v * (c.up ? 1 : .6), rand(.8, 1.35)); c.chat = c.up ? rand(.03, .16) : rand(.15, .9); }
  /* each bird */
  const all = c.wave * 24, near = c.mesh[0], far = c.mesh[1], ob = c.ob ||= (() => { const q = new THREE.Object3D(); q.rotation.order = 'YXZ'; return q; })(); let n0 = 0, n1 = 0, air = 0;
  for (const b of c.birds) {
    const p = b.pos, dx = P.pos.x - b.x, dz = P.pos.z - b.z, me2 = foot ? dx * dx + dz * dz : 1e9, own = 1.3 + 3.2 * kOf(); b.out -= dt;
    if (!b.s) { // sitting. It looks around, and slips away if you nearly step on it
      const go = c.up ? all > hypot(b.x - c.ox, b.z - c.oz) + b.lag * 14 : me2 < own * own; if (go || !night && c.storm !== true && Math.random() < dt * BIRDS.out / 26) { b.s = 1; b.out = go ? rand(7, 12) : rand(14, 38); b.v.set(-dx, 0, -dz).setLength(me2 < 400 ? 3 : 1).add(T1.set(rand(-1.5, 1.5), 4.2, rand(-1.5, 1.5))); if (me2 < 60) snd.flutter(.35); } else { if ((b.look -= dt) < 0) { b.look = rand(2, 9); b.turn = rand(-1.4, 1.4); } const t = clamp(b.turn || 0, -2 * dt, 2 * dt); b.yaw += t; b.turn = (b.turn || 0) - t; b.amp = 0; }
    } else {
      air++; if (b.s === 1 && !c.up && b.out < 0 && c.wave > b.lag * BIRDS.back && me2 > (own + 2) ** 2) b.s = 2; if (b.s === 2 && (c.up && all > b.lag * 14 || me2 < own * own)) { b.s = 1; b.out = rand(6, 10); }
      let X, Y, Z, top = 11; if (b.s === 1) { b.a += b.w * 8.5 / b.R * dt; const s = 1 + .25 * sin(c.t * .31 + b.lag * 5); X = c.x + cos(b.a) * b.R * s + 7 * sin(c.t * .17); Z = c.z + sin(b.a) * b.R * s + 7 * cos(c.t * .13); Y = c.y + b.h * (c.up ? 1 : .55) + 2 * sin(c.t * .9 + b.ph); } else { X = b.x; Z = b.z; const l = hypot(X - p.x, Z - p.z); Y = b.y + min(9, l * .32); top = clamp(l * .9 + .6, .7, 9); }
      const vx = X - p.x, vy = Y - p.y, vz = Z - p.z, l = max(.01, hypot(vx, vy, vz)), k = 1 - Math.exp(-(b.s === 2 ? 3.4 : 1.9) * dt), sp = min(top, l * 1.8), y0 = b.yaw; b.v.x += (vx / l * sp - b.v.x) * k; b.v.y += (vy / l * sp - b.v.y) * k; b.v.z += (vz / l * sp - b.v.z) * k; p.addScaledVector(b.v, dt); p.y = max(p.y, heightAt(p.x, p.z) + (b.s === 1 ? .1 : 0), .02);
      if (hypot(b.v.x, b.v.z) > .5) b.yaw += clamp(angDiff(b.yaw, atan2(b.v.x, b.v.z)), -7 * dt, 7 * dt); b.bank = damp(b.bank, clamp(-angDiff(y0, b.yaw) / max(dt, .001) * .35, -.9, .9), 5, dt); const work = b.v.y > .4 || b.s === 2 && l < 7 || p.y - b.y < 3 ? 1 : .25 + .75 * smooth(-.1, .5, sin(c.t * .8 + b.ph)); b.amp = damp(b.amp, work, 6, dt); b.ph += dt * (15 + 7 * work);
      if (b.s === 2 && l < .22) perch(b);
    }
    b.fold = damp(b.fold, b.s ? 0 : 1, b.s ? 14 : 7, dt); const q = camera.position.distanceTo(p); if (q > 900) continue; const fine = q < BIRDS.near, m = fine ? near : far, i = fine ? n0++ : n1++, a = m.geometry.attributes.aB.array;
    ob.position.copy(p); if (!b.s && b.nest) ob.position.y -= .045 * b.fold; ob.rotation.set(b.s ? clamp(-b.v.y * .09, -.6, .5) : 0, b.yaw, b.s ? b.bank : 0); ob.scale.setScalar(b.k * (1.25 + 2.4 * smooth(50, 420, q))); ob.updateMatrix(); m.setMatrixAt(i, ob.matrix); a[i * 3] = b.fold; a[i * 3 + 1] = b.ph; a[i * 3 + 2] = b.amp;
  }
  near.count = n0; far.count = n1; for (const m of c.mesh) if (m.count) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aB.needsUpdate = true; } c.air = air;
  /* eggs: one mesh for all, a real one for those in reach */
  if ((c.eggT = (c.eggT || 0) - dt) < 0) { c.eggT = .3; c.eggMesh.visible = seen < 90; if (c.eggMesh.visible) { c.eggs.forEach((e, i) => {
    if (e.c?.gone) { if (!e.c.m.visible) { (P.flags.eggs ||= {})[e.i] = eggDay(); c.got++; if (c.got >= 3 && !c.up) find('e-sneak'); } e.c = null; }
    const has = life && !robbedNest(e.i), close = has && foot && hypot(P.pos.x - e.x, P.pos.z - e.z) < 9 && c.birds[e.i].s > 0; if (close && !e.c) { e.c = addCritter('egg', e.x, e.z); e.c.m.scale.setScalar(1.25); } else if (!close && e.c && !e.c.caught) { scene.remove(e.c.m); critters.splice(critters.indexOf(e.c), 1); if (P.strike?.c === e.c) P.strike.c = null; e.c = null; }
    ob.position.set(e.x, heightAt(e.x, e.z), e.z); ob.rotation.set(0, e.i, 0); ob.scale.setScalar(has && !e.c ? 1.25 : 0); ob.updateMatrix(); c.eggMesh.setMatrixAt(i, ob.matrix); }); c.eggMesh.instanceMatrix.needsUpdate = true; } }
}
function perch(b) { b.s = 0; b.pos.set(b.x, b.y, b.z); b.v.set(0, 0, 0); b.bank = 0; b.look = rand(1, 6); }
const eggsOut = () => critters.reduce((n, c) => n + (c.kind === 'egg'), 0);
/* a bird as a picture for the accomplishments */
const birdArt = (fold, beat = 0) => () => { const g = birdGeo(1); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array([fold, beat, beat ? 1 : 0]), 3)); const m = new THREE.InstancedMesh(g, birdMat, 1); m.setMatrixAt(0, new THREE.Matrix4()); return [m, () => { g.dispose(); m.dispose(); }]; };
