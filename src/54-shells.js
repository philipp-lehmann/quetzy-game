/* ───────── Shells and stones ─────────
   Snails and mussels hide among stones of the same size. A snail goes down whole. A mussel is shut: strike to pick it up,
   strike again to throw it down, and only hard ground cracks it. In the air the same strike lets it fall: a ring shows where it will land. How often you managed is kept in P.flags.snail and P.flags.mussel. */
const SHELL = { learn: 3, near: 5, stones: 10, seek: 1.5, spacing: 30 }; // learn: after this many you know the kind and one throw is enough. near: metres at which you can name it
const DROP = { high: 6, help: 2, mark: 90, stay: 60 }; // a fall of this many metres opens it at once. help: metres by which it may miss a flat stone. mark: height up to which the ring shows. stay: seconds the ring marks an opened one
const veteran = () => P.grow > .34 || P.gen > 1; // the grown and the well brought up need no lessons
const knows = kind => veteran() || (P.flags[kind] || 0) >= SHELL.learn;
Object.assign(small, {
  stone: bake([{ at: [0, .045, 0], r: [.085, .058, .1], m: 10, n: 7, col: (x, y, z, k) => k.set('#7d6a50').lerp(C3('#b9a27c'), smooth(.1, .9, y)).lerp(C3('#54483c'), .5 * smooth(.6, .95, sin(x * 5 + z * 9))) }]),
  pebble: bake([{ at: [0, .045, 0], r: [.06, .062, .115], m: 10, n: 7, col: (x, y, z, k) => k.set('#363d3b').lerp(C3('#6f6d55'), smooth(-.2, .9, y)) }]),
  open: bake([-1, 1].map(s => ({ at: [s * .07, .018, 0], r: [.062, .022, .115], m: 12, n: 8, col: (x, y, z, k) => k.set('#2f3a3a').lerp(C3('#d9dcd6'), smooth(.1, .5, y)) })).concat([{ at: [.05, .045, .01], r: [.042, .02, .075], col: C3('#e8b48c'), m: 8, n: 6 }])),
});
KIND.stone = { n: 'Stone', f: 0, v: 0, w: 0, hide: 0, s: 1.4, still: 1 };

/* large flat stones along every bank, always in the same spots */
const SLAB_N = 60, slabs = [], slabMesh = new THREE.InstancedMesh(bake([{ at: [0, 0, 0], r: [1, .16, 1], m: 11, n: 6, col: (x, y, z, k) => k.set('#8f8172').lerp(C3('#c9bba3'), smooth(.2, .95, y)).lerp(C3('#6d6156'), .4 * smooth(.5, .9, sin(x * 6 + z * 3))) }]), skinMat, SLAB_N);
const slabNear = (x, z, more = 0) => slabs.find(b => hypot(b.x - x, b.z - z) < b.r * .8 + more);
{
  const r = rng(41); slabMesh.count = 0; slabMesh.frustumCulled = false; slabMesh.receiveShadow = true; scene.add(slabMesh);
  const sow = (x0, z0, R, G1) => { for (let x = x0 - R; x < x0 + R; x += G1) for (let z = z0 - R; z < z0 + R; z += G1) for (let i = 0; i < 5; i++) { const X = x + r() * G1, Z = z + r() * G1, s = .9 + r() * .7, a = r() * TAU, h = heightAt(X, Z); if (h < .15 || h > .75) continue; const [gx, gz] = gradAt(X, Z, 2); if (hypot(gx, gz) > .2 || slabNear(X, Z, 7)) continue; slabs.push({ x: X, z: Z, r: s, a, y: h, gx, gz }); break; } };
  sow(PLACES.start.x, PLACES.start.z, 150, 13); sow(0, 0, PLAY, SHELL.spacing); // more of them where everyone begins
}
let slabT = 0;
function drawSlabs(dt) {
  slabT -= dt; if (slabT > 0) return; slabT = .7; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), t = new THREE.Quaternion(), n = V3(), up = V3(0, 1, 0), s = V3(), c = camera.position; let i = 0;
  for (const b of slabs.filter(b => abs(b.x - c.x) < 190 && abs(b.z - c.z) < 190).sort((a, b) => hypot(a.x - c.x, a.z - c.z) - hypot(b.x - c.x, b.z - c.z)).slice(0, SLAB_N)) { q.setFromUnitVectors(up, n.set(-b.gx, 1, -b.gz).normalize()).multiply(t.setFromAxisAngle(up, b.a)); slabMesh.setMatrixAt(i++, m.compose(V3(b.x, b.y, b.z), q, s.set(b.r, 1, b.r * .8))); }
  slabMesh.count = i; slabMesh.instanceMatrix.needsUpdate = true;
}
const bareRock = (x, z) => heightAt(x, z) > 3 && (bioAt(x, z, 3) > .55 || bioAt(x, z, 2) > .55 || rockAt(x, z) > .5);

/* what the label may say: undefined for other animals, '' for nothing */
function shellLabel(c, d = c.pos.distanceTo(P.pos)) {
  if (!KIND[c.kind].still) return undefined; if (c.open) return 'Open mussel, 4 food'; if (c.tried) return '';
  const close = d < SHELL.near * (1 + .5 * trait('eyes')) + 3 * kOf(); if (c.kind === 'cegg') return 'Pterosaur egg, ' + c.food + ' food'; if (c.kind === 'egg') return 'Bird egg, ' + c.food + ' food'; if (c.kind === 'stone') return close && knows('snail') && knows('mussel') ? '' : 'Something small';
  return close && knows(c.kind) ? KIND[c.kind].n + (c.kind === 'mussel' ? ', shut' : ', 2 food') : 'Something small';
}
/* stones lie wherever shells do */
const stoneCount = () => critters.reduce((n, c) => n + (c.kind === 'stone'), 0);
function addStone(x, z) { const c = addCritter('stone', x, z); if (c.pos.y < -.05) c.m.geometry = small.pebble; c.m.scale.set(c.s * rand(.85, 1.25), c.s * rand(.8, 1.2), c.s * rand(.85, 1.2)); c.tilt = rand(-.3, .3); return c; }
function strewStones(x, z) { for (let i = 0, n = 1 + (Math.random() * 3 | 0); i < n && stoneCount() < SHELL.stones; i++) { const a = rand(TAU), d = rand(.7, 3), X = x + cos(a) * d, Z = z + sin(a) * d, h = heightAt(X, Z); if (h > -.6 && h < .6) addStone(X, Z); } }
/* the tells: a snail leaves a trail in the wet sand, a mussel lets out a bubble */
const trailMat = new THREE.MeshLambertMaterial({ color: '#efe9d8', transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
function snailTrail(c) {
  const n = 12, p = [], ix = [], w0 = rand(-.5, .5); let x = c.pos.x, z = c.pos.z, a = c.yaw + PI; for (let i = 0; i <= n; i++) { const w = .045 * (1 - .6 * i / n); for (const s of [-1, 1]) { const X = x + cos(a) * w * s, Z = z - sin(a) * w * s; p.push(X, heightAt(X, Z) + .015, Z); } a += w0 * .3; x += sin(a) * .13; z += cos(a) * .13; if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); c.trail = new THREE.Mesh(g, trailMat); scene.add(c.trail);
}
function dropTrail(c) { if (c.trail) { scene.remove(c.trail); c.trail.geometry.dispose(); c.trail = null; } }
function stepStill(c, d, dt) {
  c.m.position.copy(c.pos); c.m.rotation.set(0, c.yaw, c.tilt ?? (c.kind === 'mussel' && !c.open ? .5 : 0));
  if (c.kind === 'snail') { if (!c.trail && c.pos.y > -.05) snailTrail(c); } else if (c.kind === 'mussel' && !c.open && d < 16) { c.t -= dt; if (c.t < 0) { c.t = rand(2.5, 6); if (c.pos.y < -.08) dust.puff(c.pos.x, .01, c.pos.z, 2, { water: 1, spread: .05, v: .15, up: .5, size: .22 }); } }
}
/* a strike on something that lies still. True if that was all */
function shellStruck(c) {
  if (c.kind === 'stone') { snd.clack(.55); P.busy = max(P.busy, .75); if (!c.tried) { c.tried = 1; P.flags.stones = (P.flags.stones || 0) + 1; if (P.flags.stones < 4) popup('Only a stone'); } return true; }
  if (c.kind !== 'mussel' || c.open) return false;
  P.shell = { c, t: 0 }; c.caught = 1; find('mussel'); snd.clatter(.25); if (!knows('mussel') && !P.flags.held) { P.flags.held = 1; popup('Shut tight. Strike again to throw it down'); } return true;
}
/* strike with a shell in the beak: head up, then down with it */
function throwShell() { const s = P.shell; if (s.load) { P.busy = max(P.busy, .35); letGo(); snd.thud(.08); return; } if (s.slam || s.fly) return; s.slam = .44; P.busy = max(P.busy, .7); }
function letGo() { const s = P.shell; if (!s) return; P.shell = null; const c = s.c; if (c.gone) return; if (P.mode === 'air') { P.shell = s; dropShell(); return; } c.caught = 0; const f = fwd(P.yaw, V3()); c.pos.set(P.pos.x + f.x * 1.2 * kOf(), 0, P.pos.z + f.z * 1.2 * kOf()); c.pos.y = heightAt(c.pos.x, c.pos.z); if (s.load) { if (c.pos.y < -.9) sunk(c); else layIt(c); } }
const sunk = c => { c.caught = 0; c.gone = 1; popup(shutIn(c) ? 'It swims away' : 'It sank'); };
function landShell(c, at, load) {
  if (load) { c.pos.copy(at.p); layIt(c); snd.thud(.15); dust.puff(at.p.x, at.p.y, at.p.z, 5, { spread: .2, v: .9, size: .35 }); if (!shutIn(c) || !at.hard || at.fall < DROP.high) return; c.open = 1; c.shut = 0; c.m.geometry = small.cracked; snd.clack(1.3); uproar('crack', at.p.x, at.p.z); note('turtle'); popup('The shell broke. Land and eat'); return; }
  c.pos.copy(at.p); c.caught = 0; const hard = at.hard; if (!hard) { snd.thud(.12); dust.puff(at.p.x, at.p.y, at.p.z, 4, { spread: .15, v: .7, size: .3 }); P.flags.soft = (P.flags.soft || 0) + 1; if (!knows('mussel')) popup(P.flags.soft === 2 ? 'Soft ground. Try a flat stone by the bank' : 'It just lies there'); return; }
  snd.clack(1.25); rumble(.1, .3, 70); P.din = .7; uproar('crack', at.p.x, at.p.z); c.hits = (c.hits || 0) + 1; const need = at.fall > DROP.high || knows('mussel') ? 1 : max(1, SHELL.learn - (P.flags.mussel || 0));
  if (c.hits < need) { dust.puff(at.p.x, at.p.y + .05, at.p.z, 3, { spread: .1, v: 1, size: .2 }); popup('A crack in the shell. Again'); return; }
  c.open = 1; c.m.geometry = small.open; P.flags.mussel = (P.flags.mussel || 0) + 1; dust.puff(at.p.x, at.p.y + .05, at.p.z, 7, { spread: .15, v: 1.6, up: 1.2, size: .22 }); find('e-crack'); note('probe'); if (at.fall > DROP.high) { find('e-drop'); popup('It cracked open. Land and eat'); } else if (P.flags.mussel <= SHELL.learn) popup('It is open. Strike to eat');
}
/* from the air: it keeps your speed and falls */
const falling = []; let marked = null;
const dropMark = new THREE.Mesh(new THREE.RingGeometry(.72, 1, 36).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false })); dropMark.renderOrder = 4; dropMark.visible = false; scene.add(dropMark);
function dropShell() { const s = P.shell; P.shell = null; if (s.c.gone) return; P.flags.dropped = 1; const p = s.c.m.position.clone(); falling.push({ c: s.c, load: s.load, p, v: P.vel.clone(), y0: p.y }); snd.whoosh(.25); }
/* where it comes down: ground, flat stone or water */
function landing(p, v) { const q = p.clone(), w = v.clone(); for (let i = 0; i < 160; i++) { w.y -= 9.8 * .05; q.addScaledVector(w, .05); if (q.y <= max(heightAt(q.x, q.z), 0)) break; } return touchdown(q); }
function touchdown(q) { const h = heightAt(q.x, q.z), b = h > -.1 && slabNear(q.x, q.z, DROP.help); if (b) { const d = hypot(q.x - b.x, q.z - b.z), m = min(1, b.r * .45 / max(d, .01)); q.x = b.x + (q.x - b.x) * m; q.z = b.z + (q.z - b.z) * m; } q.y = heightAt(q.x, q.z) + (b ? .14 : 0); return { p: q, hard: !!b || bareRock(q.x, q.z), wet: !b && h < -.02 }; }
function stepFalling(dt) {
  for (let i = falling.length - 1; i >= 0; i--) {
    const f = falling[i], c = f.c; if (c.gone) { falling.splice(i, 1); continue; } f.v.y -= 9.8 * dt; f.p.addScaledVector(f.v, dt); c.m.position.copy(f.p); c.m.rotation.x += 9 * dt; c.pos.copy(P.pos); if (f.p.y > max(heightAt(f.p.x, f.p.z), 0)) continue; falling.splice(i, 1); const at = touchdown(f.p); at.fall = f.y0 - at.p.y;
    if (at.wet) { c.pos.copy(at.p); c.caught = 0; dust.puff(at.p.x, .05, at.p.z, 8, { water: 1, spread: .2, v: 1.2, up: 2, size: .35 }); snd.splash(.25); if (f.load) { if (at.p.y < -.9) sunk(c); else layIt(c); continue; } popup(at.p.y < -.5 ? 'It sank' : 'It fell in the water'); if (at.p.y < -.5) c.gone = 1; continue; }
    landShell(c, at, f.load); if (c.open) marked = { c, t: DROP.stay };
  }
  let at = null, hard = false; if (P.shell && (!P.shell.load || shutIn(P.shell.c)) && P.mode === 'air' && P.agl < DROP.mark && P.agl > 2) { const l = landing(P.shell.c.m.position, P.vel); if (!l.wet) { at = l.p; hard = l.hard; } } else if (marked) { marked.t -= dt; if (marked.t < 0 || marked.c.gone || marked.c.caught) marked = null; else if (marked.c.pos.distanceTo(P.pos) > 5) { at = marked.c.pos; hard = true; } }
  dropMark.visible = !!at; if (at) { const [gx, gz] = gradAt(at.x, at.z, 2); dropMark.position.set(at.x, at.y + .1, at.z); dropMark.quaternion.setFromUnitVectors(T0.set(0, 1, 0), T1.set(-gx, 1, -gz).normalize()); dropMark.scale.setScalar(max(1, camera.position.distanceTo(at) * .03)); dropMark.material.color.set(hard ? '#ffd24a' : '#ffffff'); dropMark.material.opacity = hard ? .95 : .4; }
}
/* in the beak. Called again once the body has moved, or it would trail behind in flight */
function holdShell() { const s = P.shell; if (!s || s.fly) return; me.g.updateMatrixWorld(true); const m = s.c.m; me.tipWorld(m.position); m.rotation.set(s.load && !shutIn(s.c) ? 1.2 : .3, P.yaw + 1.4, s.load ? .1 * sin(s.t * 3) * (1 + min(1, P.gs * .3)) : 0); }
function stepShells(dt) {
  drawSlabs(dt); P.din = max(0, (P.din || 0) - dt); if (P.din > 0) P.noise = max(P.noise || 0, 1.3); // the crack carries
  stepFalling(dt); const s = P.shell; if (!s) return; const c = s.c; if (s.fly) { s.fly.t += dt; const u = min(1, s.fly.t / .2); c.m.position.lerpVectors(s.fly.from, s.fly.p, u * u); c.m.rotation.x += 14 * dt; if (u >= 1) { P.shell = null; landShell(c, s.fly); } return; }
  if (P.mode === 'air' && (s.slam || P.tumble) || s.c.gone || mode !== 'play' || P.hp <= 0 || dance || P.hold && P.hold !== 'gulp' || P.hurtT > .9) { letGo(); return; }
  s.t += dt; holdShell(); c.pos.copy(P.pos);
  if (s.slam && (s.slam -= dt) < .16) { const k = kOf(), f = fwd(P.yaw, V3()), x = P.pos.x + f.x * (2.4 * k + .5), z = P.pos.z + f.z * (2.4 * k + .5), b = slabNear(x, z, .9 + k), p = V3(x, 0, z); if (b) { const d = hypot(x - b.x, z - b.z), m = min(1, b.r * .45 / max(d, .01)); p.x = b.x + (x - b.x) * m; p.z = b.z + (z - b.z) * m; } p.y = heightAt(p.x, p.z) + (b ? .14 : 0); s.slam = 0; s.fly = { t: 0, from: c.m.position.clone(), p, hard: !!b || bareRock(p.x, p.z) }; snd.whoosh(.35); }
}
/* probing the mud turns something up, but never food straight away */
function probeMud() {
  const f = fwd(P.yaw, V3()), k = kOf(), x = (P.probe?.x ?? P.pos.x + f.x * 2.4 * k) + rand(-.35, .35), z = (P.probe?.z ?? P.pos.z + f.z * 2.4 * k) + rand(-.35, .35), u = Math.random(); P.flags.probed = 1; note('probe');
  if (u > .75 || critters.filter(c => KIND[c.kind].still && !c.tried && hypot(c.pos.x - x, c.pos.z - z) < 4).length > 2) { snd.peck(); return; }
  if (u < .28) addCritter('mussel', x, z); else if (u < .45) addCritter('snail', x, z); else addStone(x, z); snd.clack(.4); hint('mud', 'Something turns up in the mud', 25);
}
