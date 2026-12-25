/* ───────── The nodosaur ─────────
   An armoured plant eater that wants to be left alone. It never chases: it stamps, turns its shoulder spikes to you, and shoves if you stay.
   Small animals flee from its feet, and tyrannosaurs keep away from it, so standing near one is a shelter with a price. */
const NODO = { stamp: [9, 13, 17], shove: 5.2, shelter: 17, first: 1.5, each: 1.05, stamps: 3, lunge: 2.3, hurt: [46, 15], flush: [13, 26], from: 45 }; // stamp: metres at which it starts to stamp: while you stalk or stand, walk, run. shove: from how close it shoves. shelter: up to here a tyrannosaur gives you up. first, each, stamps: seconds to the first stamp, between two, and how many come before a shove. lunge: metres of the step. hurt: damage to a flapling and to a full-grown animal. flush: seconds between small animals fleeing from its feet, while you are within `from` metres
{
  const hide = C3('#5d5546'), belly = C3('#b5a27e'), bone = C3('#d9c9a2'), dark = C3('#3a322a'), rust = C3('#8a4a33');
  const sp = [[-3.5, .72, .03, .03], [-2.75, .84, .14, .12], [-2.0, 1.0, .28, .24], [-1.25, 1.22, .66, .5], [-.45, 1.34, 1.02, .68], [.4, 1.32, 1.04, .68], [1.1, 1.22, .8, .58], [1.62, 1.08, .45, .4], [2.05, 1.0, .24, .23]].map(q => tubeRow(...q));
  const at = z => { let i = 0; while (i < sp.length - 2 && sp[i + 1].z < z) i++; const a = sp[i], b = sp[i + 1], t = clamp((z - a.z) / (b.z - a.z)); return { y: lerp(a.y, b.y, t), rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t) }; };
  const skin = (z, a, up = 0) => { const q = at(z); return [sin(a) * (q.rx + up), q.y + cos(a) * (q.ry + up), z]; }; // a: way round from the back, up: above the hide
  /* bony plates and spikes, sorted by the joint of the spine they ride on */
  const plates = () => {
    const by = sp.map(() => []), node = z => { let i = 1; for (let j = 1; j < sp.length; j++) if (abs(sp[j].z - z) < abs(sp[i].z - z)) i = j; return i; }, move = (p, n) => [p[0], p[1] - sp[n].y, p[2] - sp[n].z];
    const keel = (z, a, w, l, h) => { const n = node(z), p = move(skin(z, a, -.02), n); by[n].push({ at: p, r: [w, h, l], rot: [0, 0, -a], m: 7, n: 5, col: (x, y, c, k) => k.copy(hide).lerp(bone, .25 + .55 * smooth(.1, .9, y)) }); };
    const spike = (z, pts, r) => { const n = node(z); by[n].push({ pts: pts.map((p, i) => [...move(p, n), r * [1, .82, .5, .06][i]]), n: 12, m: 8, col: (u, a, s, k) => k.copy(bone).lerp(dark, .75 * smooth(.62, 1, u)).lerp(hide, .7 * smooth(.2, 0, u)) }); };
    for (let z = -1.25, r = 0; z < 1.05; z += .27, r++) for (let i = -4; i <= 4; i++) { const a = (i + (r % 2 ? .5 : 0)) * .34; if (abs(a) > 1.45) continue; const big = 1 - .12 * abs(i); keel(z, a, .1 * big + .02, .13 * big + .02, .085 * big + .02); }
    for (let z = -3.1; z < -1.3; z += .24) for (const a of [-1.45, -.5, .5, 1.45]) { const q = at(z), w = .05 + q.rx * .24; keel(z, a, w, w * 1.5, w * (abs(a) > 1 ? 1.5 : .8)); } // edges of the tail
    for (const [z, n, w] of [[1.24, 7, .13], [1.55, 5, .11], [1.86, 5, .085]]) for (let i = 0; i < n; i++) keel(z, (i - (n - 1) / 2) * (n > 5 ? .4 : .5), w, w * .95, w * .95); // three half rings over the neck
    for (const s of [-1, 1]) {
      spike(1.05, [[s * .58, 1.42, .98], [s * .72, 1.82, 1.03], [s * .83, 2.22, 1.09], [s * .9, 2.66, 1.17]], .2); // the big one stands upright on the shoulder
      spike(.9, [[s * .8, 1.1, .8], [s * 1.12, 1.08, .9], [s * 1.44, 1.08, 1.02], [s * 1.74, 1.12, 1.12]], .17); for (const [z, l] of [[.35, .42], [-.1, .34], [-.55, .28], [-1, .24]]) { const [x, y] = skin(z, 1.62); spike(z, [[s * (x - .06), y, z], [s * (x + l * .35), y, z - .02], [s * (x + l * .7), y + .01, z - .1], [s * (x + l), y + .03, z - .2]], .11); }
    }
    return by.map((p, n) => p.length && [n, bake(p)]).filter(Boolean);
  };
  const skull = () => [bake([{ pts: [[0, 0, -.2, .22, .2], [0, .01, .04, .255, .22], [0, -.02, .26, .2, .17], [0, -.06, .46, .13, .12], [0, -.1, .6, .115, .085], [0, -.13, .68, .05, .03]], n: 18, m: 12, col: (u, a, s, k) => k.copy(belly).lerp(hide, smooth(-.4, .1, a)).lerp(dark, smooth(.74, .84, u)) },
    ...[-1, 1].flatMap(s => [{ at: [s * .19, -.06, .08], r: [.06, .1, .13], m: 8, n: 6, col: bone }, { at: [s * .15, .15, .06], r: [.08, .05, .11], rot: [0, 0, -s * .5], m: 8, n: 5, col: bone }]), { at: [0, .185, .02], r: [.1, .04, .15], m: 8, n: 5, col: bone }, { at: [0, .13, .27], r: [.09, .04, .1], rot: [.35, 0, 0], m: 8, n: 5, col: bone }, ...eye(.205, .06, .2, .032, '#6b4a1e')]), null];
  SPEC.nodo = { len: 6.2, curl: [.9, .5], gait: [.8, .7, 0], heel: .35, pitch: -.35, graze: -.62, sp, tail: 3, neck: 7, piv: [1.2, 1.2], legs: [{ x: .62, y: 1.05, z: -.95, l: [.52, .46, .16], r: [.3, .36, .17, .14, .17], fz: .02, sp: .95 }, { x: .62, y: .95, z: .98, l: [.46, .42, .12], r: [.25, .28, .15, .13, .17], fz: .02, fore: 1, sp: 1 }], stride: .75, head: [2.05, 1], bite: 1,
    col: cshade(hide, belly, (t, u, a, s, k) => { if (t === 0) k.lerp(dark, smooth(.3, .9, sin(u * 38 + s * 3)) * smooth(0, .7, a) * .5).lerp(rust, smooth(.78, .92, u) * smooth(-.1, .5, a) * .45); }), skull, plates };
}
const nodos = [];
/* one at the edge of the Dark Timber, one near a lake. In the ash years only one is left */
function addNodos() {
  const homes = [[PLACES.timber, 520, (x, z) => 1 - abs(bioAt(x, z, 0) - .35) * 2.5], [LAKES[2], 520, (x, z) => { for (let a = 0; a < TAU; a += .8) if (heightAt(x + cos(a) * 60, z + sin(a) * 60) < -.2) return 1; return 0; }]];
  for (const [c, R, good] of homes.slice(0, CLIMATE.herds < 1 ? 1 : 2)) { let best = null, top = -9; for (let i = 0; i < 160; i++) { const q = openSpot(c.x, c.z, R, .8, 25), s = good(...q) + rand(.2) - (siteSafe(...q) || roostAt({ x: q[0], z: q[1] }) || hypot(q[0] - PLACES.start.x, q[1] - PLACES.start.z) < 300 ? 5 : 0) - max(0, heightAt(...q) - 15) * .1; if (s > top) { top = s; best = q; } } const q = openSpot(...best, 9, .5, 40); nodos.push(makeNodo(best), Object.assign(makeNodo(q), { home: best })); }
}
const makeNodo = h => { const r = put(new Dino('nodo', rand(.95, 1.06)), ...h); return Object.assign(r, { home: h, tgt: h, mode: 'graze', t: rand(8), cool: 0, n: 0, flush: rand(4) }); };
const shelter = () => nodos.find(r => hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) < NODO.shelter);
function stepNodo(r, dt) {
  const p = r.pos, px = p.x, pz = p.z, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), dir = atan2(dx, dz), here = mode === 'play' && P.mode === 'ground' && P.hp > 0 && !P.swim && !dance && abs(P.pos.y - me.hs * kOf() - p.y) < 4, big = .5 * kOf(); r.pd = d; r.t -= dt; r.cool = max(0, r.cool - dt);
  const R = NODO.stamp[P.gs > 3.4 * (.66 + .34 * kOf()) ? 2 : P.gs > 1.4 && !(P.stalk > .5) ? 1 : 0] + big;
  if (nodoNight(r, dt)) { r.step(dt); return; }
  if (r.mode === 'stamp') { // the nearer shoulder comes round to you, the head stays low. A stamp each second, then the shove
    const side = r.side ||= angDiff(r.yaw, dir) > 0 ? 1 : -1, want = dir - side * .75; r.v = damp(r.v, 0, 5, dt); r.yaw += clamp(angDiff(r.yaw, want), -1, 1) * 1.9 * dt; r.np = damp(r.np, -.22, 5, dt); r.ny = damp(r.ny, side * .45, 3, dt); r.rear = damp(r.rear || 0, r.t < .3 ? .55 : 0, r.t < .3 ? 9 : 22, dt);
    if (!here || d > R + 5) { r.mode = 'graze'; r.t = rand(2, 5); r.tgt = [p.x, p.z]; r.n = 0; r.side = 0; }
    else if (r.t < 0) { r.n++; r.t = NODO.each; r.rear = 0; snd.step(clamp(1.1 - d / 30)); snd.thud(.45 * clamp(1.2 - d / 25)); rumble(.4 * clamp(1.2 - d / 20), .2, 150); shake = max(shake, .16 * clamp(1.2 - d / 20)); dust.puff(p.x + sin(r.yaw) * r.k, p.y + .05, p.z + cos(r.yaw) * r.k, 9, { size: .7, spread: .7, v: 1.6 });
      if (r.n > NODO.stamps - 1 && d < NODO.shove * r.k + big && abs(angDiff(r.yaw, dir)) < 1.35) { r.mode = 'shove'; r.t = .62; r.hit = 0; r.line = dir; snd.whoosh(.8); snd.growl(.35); } }
  } else if (r.mode === 'shove') { // one short heavy step to the side
    const v = r.t > .2 ? NODO.lunge / .42 : 0; p.x += sin(r.line) * v * dt; p.z += cos(r.line) * v * dt; r.yaw -= (r.side || 1) * 1.1 * dt; if (Math.random() < dt * 20) dust.puff(p.x, p.y + .05, p.z, 2, { size: .8, spread: .8, v: 1.4 });
    if (here && !r.hit && d < 2.3 * r.k + big && P.invul <= 0) { r.hit = 1; hurt(lerp(...NODO.hurt, P.grow), 'A nodosaur shoved you away'); P.invul = max(P.invul, 1.2); P.gs = -4; snd.thud(1); rumble(.8, .6, 350); dust.puff(P.pos.x, p.y + .4, P.pos.z, 12, { size: .8, v: 2.2 }); }
    if (r.t < 0) { r.mode = 'stamp'; r.t = NODO.first + .6; r.n = 1; }
  } else {
    r.ny = damp(r.ny, 0, 2, dt); r.rear = damp(r.rear || 0, 0, 5, dt); if (here && d < R && P.invul <= 0 && !(partnerOf(r)?.mode !== 'graze' && partnerOf(r))) { r.mode = 'stamp'; r.t = NODO.first; r.n = 0; r.side = 0; note('nodo'); hint('nodo', 'It stamps. Keep your distance and it will let you be.', 14); }
    else if (here && d < R + 5) { r.v = damp(r.v, 0, 3, dt); r.np = damp(r.np, .1, 3, dt); r.ny = damp(r.ny, clamp(angDiff(r.yaw, dir), -.9, .9), 2, dt); } // looks up first
    else if (nodoBeside(r, dt));
    else if (r.t < 0) { r.t = rand(9, 24); let q = openSpot(...r.home, 60, .5, 40); for (let i = 0; i < 6 && siteSafe(...q); i++) q = openSpot(...r.home, 60, .5, 40); r.tgt = q; }
    else if (r.t > 5 && hypot(r.tgt[0] - p.x, r.tgt[1] - p.z) > 3) { r.walk(dt, r.tgt[0], r.tgt[1], .85, .5); r.np = damp(r.np, -.15, 1.5, dt); } else { r.v = damp(r.v, 0, 2, dt); r.np = damp(r.np, r.c.graze + sin(r.tm * 1.6) * .05, 1.2, dt); r.ny = sin(r.tm * .5) * .25; }
  }
  /* small animals flee from its feet: easy prey for whoever waits close by */
  if (P.mode === 'ground' && mode === 'play' && d < NODO.from && r.mode === 'graze' && light > .25 && (r.flush -= dt) < 0) { r.flush = rand(...NODO.flush); const kind = pick(['lizard', 'mammal', 'multi']); if (Math.random() < preyOf(kind) && critters.filter(c => c.herd === r && !c.gone).length < 2) { const a = r.yaw + rand(-1.2, 1.2), x = p.x + sin(a) * 2.6, z = p.z + cos(a) * 2.6; if (heightAt(x, z) > .3) { const c = addCritter(kind, x, z); c.herd = r; c.yaw = a; c.fleeing = rand(1.4, 2.4); c.flushed = 1; snd.rustle(.25 * clamp(1 - d / 45)); } } }
  if (here) { const q = 1.25 * r.k + big, X = P.pos.x - p.x, Z = P.pos.z - p.z, l = hypot(X, Z); if (l < q && l > .01) { P.pos.x += X / l * (q - l); P.pos.z += Z / l * (q - l); } }
  trunksNear(p.x, p.z, 2.5, (x, y, z, s, R) => { const X = p.x - x, Z = p.z - z, l = hypot(X, Z), q = R + 1.3 * r.k; if (l < q && l > .01) { p.x += X / l * (q - l); p.z += Z / l * (q - l); } });
  const h = heightAt(p.x, p.z), h0 = heightAt(px, pz); if (h < -.3 && h < h0 || h > h0 && h - h0 > 1.2 * hypot(p.x - px, p.z - pz)) { p.x = px; p.z = pz; r.v = 0; if (r.mode === 'graze') r.t = min(r.t, 0); }
  if (r.v > .4 && r.d < 35 && Math.random() < dt * 1.3) snd.step(.22 * (1 - r.d / 35)); r.step(dt);
}
function stepNodos(dt) {
  for (const r of nodos) stepNodo(r, dt); if (mode !== 'play' || P.mode !== 'ground' || !nodos.length) return; const by = shelter(); if (!by) return;
  for (const r of rexes) { const d = hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z); if (r.mode === 'stalk' || r.mode === 'charge') { if (d > 60) continue; r.mode = 'roam'; r.cool = 24; r.t = 0; r.after = ''; const a = atan2(r.pos.x - by.pos.x, r.pos.z - by.pos.z); r.tgt = [r.pos.x + sin(a) * 90, r.pos.z + cos(a) * 90]; snd.growl(.5 * clamp(1 - d / 90)); hint('shelter', 'It will not come near those spikes', 20); find('e-shelter'); } else if (r.mode === 'roam') r.cool = max(r.cool, 1); }
}
/* its place in the lists */
NOTES.nodo = ['An armoured neighbour', 'Fragments of an ankylosaur and an undescribed nodosaur are listed from this valley, no more than that. Nodosaurs had no tail club. Shoulder spikes are known from Edmontonia, a relative about 6 m long. Its largest pointed forward, here they stand upright. They may have been for contests, for show or for defence. That it stamps, shoves and keeps tyrannosaurs away is a guess, and so are the pairs.', 'edm'];
LINK.edm = ['Wikipedia on Edmontonia', 'https://en.wikipedia.org/wiki/Edmontonia'];
DROPS.nodo = ['plant', .6, 110, 2, 'Nodosaur', 'Ferns, chewed to a paste.'];
HERDS.nodo = { n: 'Nodosaurs', list: nodos, home: r => r.home, make: h => { const r = makeNodo(openSpot(...h, 50)); r.home = h; return r; } };
FINDS.Animals.splice(4, 0, FIND.nodo = ['nodo', 'Nodosaur', 'Walks in pairs, near the Dark Timber or a lake. Keep off their spikes.', animal('nodo', { np: -.1 })]);
FINDS.Events.push(FIND['e-shelter'] = ['e-shelter', 'Under guard', 'Have a tyrannosaur give you up because you stand near a nodosaur.', animal('nodo', { np: -.3, ny: .4 })]);
