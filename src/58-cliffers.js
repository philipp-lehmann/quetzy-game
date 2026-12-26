/* ───────── Small pterosaurs on the ledges ─────────
   A few colonies nest on ledges high on the rock (09-ledges.js). Their eggs are rich food, and they defend them: they rise and call when you come close, and go for your
   wings if you stay. One flock lives in the colony closest to you, so there is never more than one to draw.
   flock: animals. eggs: in one colony. food: an egg. span: their wingspan in metres.
   near: metres at which they rise, flying or on foot. foot: the same while you stalk. warn: seconds they only call. close: they attack inside this once the warning is over. far: they never follow further from the nests.
   most: attackers at once. every: seconds between two dives. dive: their top speed, so anything faster gets away. reach: metres at which they touch you, plus part of your span.
   tire, drop, hurt: stamina, speed downwards and health a hit costs. hits: so many strain a wing, forget: seconds until one is forgotten. big: from this share of full size on they think twice.
   calm: seconds without you until they settle. swats: so many pecks from you and all of them give up for `beaten` seconds. */
const CLIFF = { flock: 8, eggs: 5, food: 11, span: 1.6, near: 120, foot: 26, stalk: 9, warn: 7, close: 75, far: 300, most: 2, every: [1.3, 3], dive: 23, reach: .8, tire: 9, drop: 3.2, hurt: 1.5, hits: 5, forget: 11, big: .8, calm: 9, swats: 3, beaten: 40, strain: 20 };
KIND.cegg = { n: 'Pterosaur egg', f: CLIFF.food, v: 0, w: 0, hide: 0, s: 1, still: 1, own: (c, d, dt) => stepStill(c, d, dt) };
test.hunt.cliff = 1; TESTS['Hunters, how often'].push(factor(test.hunt, 'cliff', 'Pterosaurs on the ledges'));
/* the body of your own kind, a seventh of the size, in the colours of a tern and with a short beak */
function cliffQuetz(crown = '#e0662f') {
  const q = new Quetz({ sex: 'f', body: '#c9cdcb', crest: crown }), pale = C3('#dfe1dc'), grey = C3('#aab0b0'), tip = C3('#23222a'), k = C3(0), red = C3(crown), cap = C3('#25242c'), white = C3('#f4f0e6');
  const c = q.wg.attributes.color, s = q.wg.attributes.aS; for (let i = 0; i < c.count; i++) { const u = s.getX(i), v = s.getY(i); k.copy(grey).lerp(pale, smooth(.1, .7, v)).lerp(tip, smooth(.62, .86, u + .1 * v)); c.setXYZ(i, k.r, k.g, k.b); }
  q.headM.geometry.dispose(); q.jaw.geometry.dispose();
  q.headM.geometry = bake([{ pts: [[0, -.02, -.2, .07, .09], [0, .03, 0, .16, .19], [0, .05, .22, .14, .18], [0, .03, .5, .075, .1], [0, .0, .95, .04, .055], [0, -.03, 1.3, .007, .01]], n: 18, m: 11, col: (u, a, s, k) => { k.copy(white).lerp(cap, smooth(.1, .35, a) * (1 - smooth(.38, .5, u))).lerp(red, smooth(.42, .54, u)).lerp(cap, smooth(.88, 1, u)); } },
    { pts: [[0, .14, -.24, .01, .03], [0, .25, -.08, .02, .07], [0, .22, .14, .016, .05], [0, .15, .3, .006, .01]], n: 10, m: 7, col: cap }, ...eye(.135, .09, .17, .045, '#d8322a')]);
  q.jaw.geometry = bake([{ pts: [[0, 0, 0, .12, .07], [0, -.03, .22, .09, .06], [0, -.03, .6, .045, .035], [0, -.02, 1.2, .006, .008]], n: 12, m: 8, col: (u, a, s, k) => k.copy(white).lerp(red, smooth(.25, .42, u)) }]);
  return q;
}
const ledges = [], cliff = { at: null, birds: [], mood: 'calm', t: 0, next: 0, hits: 0, hitT: 0, swats: 0, beaten: 0, quiet: 0, chat: 0, eggT: 0, clock: 0 }; // mood: calm, warn, attack
const cliffK = CLIFF.span / SPAN, spoiled = (i, j) => !!P.flags.ledge?.[i]?.includes(j);
function addLedges() {
  for (const g of shelves) {
    barren(g.x, g.z, LEDGE.R);
    const r = rng(ledges.length * 7 + 3), spots = []; for (let i = 0; i < 900 && spots.length < CLIFF.flock; i++) { const a = r() * TAU, d = sqrt(r()) * 6, x = g.x + cos(a) * d, z = g.z + sin(a) * d; if (hypot(...gradAt(x, z, 1.5)) < .65 && !spots.some(s => hypot(s[0] - x, s[1] - z) < 1.7)) spots.push([x, z]); }
    if (spots.length < 5) continue; const o = new THREE.Object3D(), twig = C3('#8b7a62'), pale = C3('#d9d2c2'), n = min(CLIFF.eggs, spots.length);
    const rim = bake([{ pts: Array.from({ length: 19 }, (_, i) => [cos(i / 18 * TAU) * .3, .02 + .02 * sin(i * 2.6), sin(i / 18 * TAU) * .3, .06, .05]), n: 19, m: 5, col: (u, a, s, k) => k.copy(twig).lerp(pale, .7 * smooth(.2, .9, sin(u * 60 + a * 4))) }, { at: [0, .0, 0], r: [.27, .02, .27], m: 12, n: 4, col: C3('#5d5146') }]);
    const nests = new THREE.InstancedMesh(rim, skinMat, n); nests.receiveShadow = true; spots.slice(0, n).forEach(([x, z], i) => { const [gx, gz] = gradAt(x, z, 1); o.position.set(x, heightAt(x, z) + .03, z); o.rotation.set(atan2(gz, 1), r() * .1, -atan2(gx, 1)); o.updateMatrix(); nests.setMatrixAt(i, o.matrix); }); nests.computeBoundingSphere(); scene.add(nests); const pale0 = CLIMATE.ash ? null : crust(g.x, g.z, spots, LEDGE.R + 1);
    ledges.push({ ...g, i: ledges.length, spots, nests, crust: pale0, eggs: spots.slice(0, n).map(([x, z], j) => ({ j, x, z, c: null, m: null })) });
  }
  small.cegg = bake([{ at: [0, .06, 0], r: [.052, .05, .085], rot: [0, .6, 0], m: 14, n: 10, col: (a, b, c, k) => k.set('#ece3cf').lerp(C3('#b8a68a'), .5 * smooth(.3, .9, sin(a * 7 + c * 9) * cos(b * 8 - c * 4))) }]);
  for (const l of ledges) for (const e of l.eggs) { e.m = new THREE.Mesh(small.cegg, skinMat); e.m.scale.setScalar(1.5); e.m.position.set(e.x, heightAt(e.x, e.z), e.z); e.m.rotation.y = e.j * 1.3; e.m.visible = false; scene.add(e.m); }
  if (!ledges.length || CLIMATE.ash) return;
  for (let i = 0; i < CLIFF.flock; i++) cliff.birds.push({ kind: 'cliff', q: cliffQuetz(i % 3 ? '#e0662f' : '#d98f2a'), pos: V3(), v: V3(), yaw: rand(TAU), bank: 0, s: 'sit', t: rand(9), a: rand(TAU), R: rand(16, 34), h: rand(5, 24), w: i % 4 ? 1 : -1, ph: rand(9), k: cliffK * rand(.88, 1.12), lag: rand(), look: 0, acc: 0 });
}
/* the flock moves to the colony closest to you while nobody can see it */
function seatCliff(l) {
  cliff.at = l; calmCliff(); for (const [i, b] of cliff.birds.entries()) { const s = l.spots[i % l.spots.length]; b.spot = s; b.sy = heightAt(...s); b.away = i >= l.spots.length; if (i < 2 || b.away) { b.s = 'fly'; b.t = rand(20, 50); b.pos.set(l.x + cos(b.a) * b.R, l.y + b.h, l.z + sin(b.a) * b.R); } else { b.s = 'sit'; b.pos.set(s[0], b.sy, s[1]); b.t = rand(6, 60); } b.v.set(0, 0, 0); b.low = 0; }
}
function calmCliff() { Object.assign(cliff, { mood: 'calm', t: 0, hits: 0, hitT: 0, swats: 0, beaten: 0, quiet: 0 }); for (const b of cliff.birds) if (b.s === 'dive' || b.s === 'rise' || b.s === 'fall') { b.s = 'fly'; b.t = rand(4, 10); b.low = 0; } for (const l of ledges) for (const e of l.eggs) if (e.c) { scene.remove(e.c.m); const i = critters.indexOf(e.c); if (i >= 0) critters.splice(i, 1); e.c = null; } }
/* those low enough to be pecked */
const cliffLow = () => cliff.mood === 'attack' ? cliff.birds.filter(b => (b.s === 'dive' || b.s === 'rise') && b.pos.distanceTo(P.pos) < 1.8 + 3.4 * kOf()) : [];
function swatCliff(b) {
  b.s = 'fall'; b.t = 1.1; b.low = 0; b.v.set(b.pos.x - P.pos.x, 1.5, b.pos.z - P.pos.z).setLength(5); snd.squeal(); snd.thud(.3); dust.puff(b.pos.x, b.pos.y, b.pos.z, 5, { dry: 1, col: C3('#e8e6df'), spread: .2, v: 1.4, size: .3 }); cliff.swats++; cliff.next = max(cliff.next, 1.4);
  if (cliff.swats >= CLIFF.swats) { cliff.beaten = CLIFF.beaten; cliff.mood = 'warn'; cliff.t = 0; popup('They have had enough of you'); find('e-swat'); } else popup(cliff.swats === 1 ? 'Got one. They think again' : 'One more');
}
function hitByCliff(b) {
  const c = cliff, big = P.grow > CLIFF.big ? .5 : 1, lv = ease(); snd.squeal(); snd.flap(.5); if (P.invul > 0) return; shake = max(shake, .35); rumble(.4, .5, 160); P.hurtT = .5; if (!lv.hurt) return;
  hurt(CLIFF.hurt * big, 'Small pterosaurs mobbed you'); P.stam = max(8, P.stam - CLIFF.tire * big);
  if (P.mode === 'air') { P.vel.y -= CLIFF.drop * big; P.rollV += (b.w || 1) * .9 * big; c.hits += lv.hurt * big; c.hitT = CLIFF.forget; if (c.hits >= CLIFF.hits && lv.wing && !(P.wing > 0)) { P.wing = P.wingT = CLIFF.strain * lv.wing; P.told = 0; c.hits = 0; c.beaten = 25; c.mood = 'warn'; c.t = 0; } else hint('mobbed', 'They go for your wings. Dive away, faster than they can.', 20); } // a strained wing still glides, and they let you go then
  else hint('mobbedfoot', 'Peck at them when they swoop, or leave the ledge', 20);
}
function stepCliff(dt) {
  const c = cliff; if (!ledges.length) return; const eye0 = mode === 'title' ? camera.position : P.pos; c.clock += dt;
  if ((c.eggT -= dt) < 0) { c.eggT = .4; cliffEggs(); let best = null, low = 1e9; for (const l of ledges) { const d = hypot(l.x - eye0.x, l.z - eye0.z) - (l === c.at ? 260 : 0); if (d < low) { low = d; best = l; } } if (best !== c.at && c.birds.length && (!c.at || hypot(c.at.x - eye0.x, c.at.z - eye0.z) > 520)) seatCliff(best); }
  const l = c.at; if (!l || !c.birds.length) return; const life = mode === 'play' && P.hp > 0 && !dance, dx = P.pos.x - l.x, dy = P.pos.y - l.y, dz = P.pos.z - l.z, d = hypot(dx, dy, dz), foot = P.mode === 'ground', seen = camera.position.distanceTo(T0.set(l.x, l.y, l.z)), night = light < .25, storm = weather.storm > .5;
  if (seen > 1700) { for (const b of c.birds) b.q.g.visible = false; if (c.mood !== 'calm') seatCliff(l); return; }
  /* what they make of you */
  const stalk = foot && P.noise < .2, near = (foot ? stalk ? CLIFF.stalk : CLIFF.foot : CLIFF.near) * (night || storm ? .35 : 1), inside = life && test.hunt.cliff > 0 && d < near; c.beaten = max(0, c.beaten - dt); c.t += dt; c.hitT -= dt; if (c.hitT < 0 && c.hits > 0) { c.hits = max(0, c.hits - 1); c.hitT = CLIFF.forget; }
  if (c.mood === 'calm') { if (inside) { c.mood = 'warn'; c.t = 0; c.quiet = 0; note('cliff'); hint('ledge', 'They rise and call. Turn away, or they will come for your wings.', 45); } }
  else {
    const gone = !life || d > (c.mood === 'attack' ? CLIFF.far : near * 1.5); c.quiet = gone ? c.quiet + dt : 0; if (c.quiet > (c.mood === 'attack' ? 2 : CLIFF.calm)) { if (c.mood === 'attack' && life) popup('They let you go'); c.mood = c.mood === 'attack' ? 'warn' : 'calm'; c.t = 0; c.quiet = 0; if (c.mood === 'calm') { c.swats = 0; c.hits = 0; } }
    if (c.mood === 'warn' && !c.beaten && life && !night && !storm && d < CLIFF.close && c.t > CLIFF.warn / max(.25, test.hunt.cliff) && !(P.wing > 0)) { c.mood = 'attack'; c.next = 0; snd.rasp(.6); }
    if (P.call?.kind === 'scare' && c.mood === 'attack' && d < 60 && c.scared !== P.call) { c.scared = P.call; c.next = max(c.next, P.grow > .5 ? 6 : 2.5); }
  }
  if (c.mood !== 'calm' && life && d < 260 && (c.chat -= dt) < 0) { c.chat = c.mood === 'attack' ? rand(.12, .5) : rand(.25, .8); const v = (1 - d / 260) ** 1.4; snd.chirp(v * 1.3, rand(.42, .56)); }
  if (c.mood === 'attack' && life && (c.next -= dt) < 0 && c.birds.filter(b => b.s === 'dive').length < (P.grow > CLIFF.big ? 1 : CLIFF.most)) { // the next one: high up and on your side of the flock
    let best = null, low = 1e9; for (const b of c.birds) if (b.s === 'fly') { const q = b.pos.distanceTo(P.pos) - (b.pos.y - P.pos.y) * .7; if (q < low) { low = q; best = b; } } if (best) { best.s = 'dive'; best.t = 5; best.side = rand() < .5 ? -1 : 1; best.hit = 0; c.next = rand(...CLIFF.every) / max(.25, test.hunt.cliff); snd.rasp(.35 * clamp(1 - low / 120)); }
  }
  for (const b of c.birds) stepCliffer(b, dt, l, c, night, seen);
  if (life && d < 60 && foot && c.mood !== 'attack' && P.flags.ledge?.[l.i]?.length) find('e-ledge');
}
function stepCliffer(b, dt, l, c, night, seen) {
  const p = b.pos, q = b.q, up = c.mood !== 'calm'; b.t -= dt; let X, Y, Z, top = 12, grip = 2.2, tuck = 0, brake = 0;
  if (b.s === 'sit') {
    q.air = damp(q.air, 0, 9, dt); b.sleep = night && !up; q.sleep = damp(q.sleep, b.sleep ? 1 : 0, 1.2, dt); q.spread = damp(q.spread, 0, 4, dt); q.famp = damp(q.famp, 0, 8, dt); b.v.set(0, 0, 0); b.bank = damp(b.bank, 0, 8, dt); p.set(b.spot[0], b.sy + q.hs * b.k, b.spot[1]);
    if ((b.look -= dt) < 0) { b.look = rand(2, 8); b.turn = rand(-1.2, 1.2); q.hyT = rand(-.8, .8); } if (!b.sleep) { const t = clamp(b.turn || 0, -1.6 * dt, 1.6 * dt); b.yaw += t; b.turn = (b.turn || 0) - t; q.hy = damp(q.hy, q.hyT || 0, 3, dt); } if (up) q.jawA = .25 + .25 * sin(c.clock * 14 + b.ph);
    if (up ? c.t > b.lag * 2.2 : b.t < 0 && !night && weather.storm < .5) { b.s = 'fly'; b.t = rand(18, 45); b.v.set(cos(l.out) * 3, 3.5, sin(l.out) * 3); snd.flutter(.3 * clamp(1 - p.distanceTo(P.pos) / 90)); }
  } else {
    q.sleep = damp(q.sleep, 0, 8, dt); q.air = damp(q.air, 1, 9, dt); q.hy = damp(q.hy, 0, 5, dt); q.jawA = damp(q.jawA, b.s === 'dive' ? .7 : 0, 8, dt);
    if (b.s === 'dive') { // from behind, at one wing
      const w = span() * .27 * b.side; X = P.pos.x + cos(P.yaw) * w + P.vel.x * .25; Y = P.pos.y + (P.mode === 'air' ? .2 : .9 * kOf()); Z = P.pos.z - sin(P.yaw) * w + P.vel.z * .25; top = CLIFF.dive; grip = 3.4; const r = hypot(X - p.x, Y - p.y, Z - p.z); tuck = r > 12 && p.y > Y + 3 ? .7 : 0; brake = r < 4 ? .5 : 0;
      if (p.distanceTo(P.pos) < CLIFF.reach + span() * .3 && r < CLIFF.reach + span() * .16 && !b.hit) { b.hit = 1; if (!P.tumble) hitByCliff(b); b.s = 'rise'; b.t = rand(1.6, 2.6); } else if (b.t < 0 || c.mood !== 'attack' || p.distanceTo(T0.set(l.x, l.y, l.z)) > CLIFF.far) { b.s = 'rise'; b.t = 1.5; }
    } else if (b.s === 'rise') { X = p.x + b.v.x * 2 + (l.x - p.x) * .15; Z = p.z + b.v.z * 2 + (l.z - p.z) * .15; Y = p.y + 14; top = 13; if (b.t < 0) { b.s = 'fly'; b.t = rand(20, 40); } }
    else if (b.s === 'fall') { b.v.y -= 7 * dt; q.fph += dt * 9; p.addScaledVector(b.v, dt); p.y = max(p.y, heightAt(p.x, p.z) + .4); b.bank += 6 * dt; if (b.t < 0) { b.bank = 0; b.s = 'fly'; b.t = rand(20, 40); b.v.y = 3; } }
    else if (b.s === 'home') { X = b.spot[0]; Z = b.spot[1]; const r = hypot(X - p.x, Z - p.z); Y = b.sy + .6 + min(12, r * .3); top = clamp(r * .8 + 1, 1.2, 11); brake = smooth(9, 3, r); grip = 3; if (up) { b.s = 'fly'; b.t = rand(20, 40); } else if (r < .5 && p.y - b.sy < 1.6) { b.s = 'sit'; b.t = rand(25, 90); } }
    else { // round and round. While they mob you, the circle lies over you
      b.a += b.w * 10 / b.R * dt; const m = c.mood === 'attack' && P.pos.distanceTo(T0.set(l.x, l.y, l.z)) < CLIFF.far, ox = m ? P.pos.x : l.x + cos(l.out) * 14, oz = m ? P.pos.z : l.z + sin(l.out) * 14, R = b.R * (up ? .8 : 1); X = ox + cos(b.a) * R; Z = oz + sin(b.a) * R; Y = (m ? max(P.pos.y + 9, l.y) : l.y + 4) + b.h * (up ? .7 : 1) + 2 * sin(c.clock * .5 + b.ph); top = m ? 19 : up ? 14 : 11.5;
      if (!up && !b.away && b.t < 0) b.s = 'home'; else if (b.away && night && !up) Y = l.y + 40;
    }
    if (b.s !== 'fall') {
      const vx = X - p.x, vy = Y - p.y, vz = Z - p.z, r = max(.01, hypot(vx, vy, vz)), k = 1 - Math.exp(-grip * dt), sp = min(top, b.s === 'dive' ? top : r * 1.6), y0 = b.yaw; b.v.x += (vx / r * sp - b.v.x) * k; b.v.y += (vy / r * sp - b.v.y) * k; b.v.z += (vz / r * sp - b.v.z) * k; p.addScaledVector(b.v, dt); const g = max(heightAt(p.x, p.z), 0) + (b.s === 'home' ? .25 : 1.2); if (p.y < g) { p.y = g; b.v.y = max(b.v.y, 1.5); }
      if (hypot(b.v.x, b.v.z) > .4) b.yaw += clamp(angDiff(b.yaw, atan2(b.v.x, b.v.z)), -5 * dt, 5 * dt); b.bank = damp(b.bank, clamp(-angDiff(y0, b.yaw) / max(dt, .001) * .5, -1, 1), 5, dt);
      const work = b.s === 'dive' && tuck ? 0 : b.v.y > .8 || brake > .3 || b.s === 'dive' || b.s === 'rise' ? .85 : .75 * smooth(.2, .8, sin(c.clock * .7 + b.ph)); q.famp = damp(q.famp, work, 6, dt); q.fph += dt * TAU * (2.6 + 1.6 * work);
    }
  }
  q.tuck = damp(q.tuck, tuck, 6, dt); q.brake = damp(q.brake, brake, 6, dt); q.load = q.air; q.spd = 0; q.wamp = 0; q.bank = b.bank;
  const away = camera.position.distanceTo(p); q.g.visible = away < 1100; if (!q.g.visible) return; b.acc += dt; if (b.acc > (away < 70 ? 0 : away < 220 ? .045 : .12)) { q.pose(b.acc); b.acc = 0; } q.put(p, b.yaw, clamp(b.v.y / 16, -.8, .5) * (b.s === 'sit' ? 0 : 1) + brake * .4, b.bank, b.k * (1 + 1.3 * smooth(90, 700, away))); // a little larger from afar, or nobody would see the circling dots
}
/* eggs you can reach are real ones, the others only lie there. A robbed nest stays empty for the rest of this life */
function cliffEggs() {
  const life = mode !== 'title' && P.hp > 0, foot = life && P.mode === 'ground'; for (const l of ledges) { const far = hypot(camera.position.x - l.x, camera.position.z - l.z); l.nests.visible = far < 260; if (l.crust) l.crust.visible = far < 900; for (const e of l.eggs) {
    if (e.c?.gone) { if (!e.c.m.visible) { ((P.flags.ledge ||= {})[l.i] ||= []).push(e.j); if (l === cliff.at && cliff.mood !== 'attack' && test.hunt.cliff > 0 && !(P.stalk > .5 && light < .25)) { if (cliff.mood === 'calm') { cliff.mood = 'warn'; cliff.t = 0; } cliff.t += CLIFF.warn * .6; } } e.c = null; }
    const has = !CLIMATE.ash && !(life && spoiled(l.i, e.j)), close = has && foot && far < 40 && hypot(P.pos.x - e.x, P.pos.z - e.z) < 9; if (close && !e.c) { e.c = addCritter('cegg', e.x, e.z); e.c.m.scale.setScalar(1.5); } else if (!close && e.c && !e.c.caught) { scene.remove(e.c.m); const i = critters.indexOf(e.c); if (i >= 0) critters.splice(i, 1); if (P.strike?.c === e.c) P.strike.c = null; e.c = null; }
    e.m.visible = has && !e.c && far < 160; } }
}
/* its place in the lists */
NOTES.cliff = ['A small one', 'Most known pterosaurs from the end of the Cretaceous were large. A bone from Hornby Island in Canada shows that small ones lived too: almost grown, and only about a metre and a half from tip to tip. None has been found in this valley. Nesting on ledges and driving off visitors together are borrowed from gulls and terns.', 'hornby'];
NOTES.cegg = ['Eggs with a soft shell', 'The few pterosaur eggs known had a thin, leathery shell, and were probably buried in damp ground, some beside a lake in China in great numbers. An open nest high on a rock would have dried them out. The ledges here are there for the adventure.', 'hami'];
LINK.hornby = ['Study of the small pterosaur from Hornby Island', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5108964']; LINK.hami = ['Scientific American on a find of many pterosaur eggs', 'https://www.scientificamerican.com/article/eggs-in-1-basket-china-fossil-find-opens-up-lost-world-of-pterosaurs/'];
const cliffArt = (o = {}, tilt) => () => { const q = cliffQuetz(); Object.assign(q, { tm: 1.3 }, o); q.pose(.016); scene.remove(q.g); if (tilt) q.g.rotation.set(...tilt); return [q.g, () => q.dispose()]; };
FINDS.Animals.splice(1, 0, FIND.cliff = ['cliff', 'Small pterosaur', 'Circles over certain ledges, high on the rock.', cliffArt({ air: 1, fph: .4, famp: .3 }, [-.25, -.35, -.5])]);
FINDS.Animals.push(FIND.cegg = ['cegg', 'Pterosaur egg', 'On a ledge, and well guarded.', () => [new THREE.Mesh(small.cegg || small.snail, skinMat)]]);
FINDS.Events.push(FIND['e-ledge'] = ['e-ledge', 'Egg thief', 'Take an egg from a ledge while they are not attacking.', cliffArt({ spread: .7, jawA: .6 })], FIND['e-swat'] = ['e-swat', 'Not today', 'Peck at small pterosaurs until they give up.', cliffArt({ air: 1, tuck: .5, jawA: .8 }, [.5, -.6, .3])]);
