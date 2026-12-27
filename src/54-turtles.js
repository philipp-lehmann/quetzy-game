/* ───────── Turtles ─────────
   They bask in rows at the same banks all through a valley, and crocodilians live there too. A turtle shuts itself in at the first
   peck, then every peck cracks the shell a little more. Each one is loud: the crocodilians hear it and creep closer. */
const BASK = { n: Math.round(lerp(12, 6, CLIMATE.drop / 1.1)), apart: 240, clear: 210, row: [3, 5], pair: 4, back: 45, regrow: 150, seen: 130, fright: 10 }; // n: basking places. clear: metres from where everyone begins. pair: every so many places has two crocodilians. back: seconds until turtles that slid away return. regrow: seconds until an eaten one is replaced. fright: they slide off when a crocodilian creeps this close
const PECK = { need: [5, 3], shut: 8, hear: 45, listen: 14 }; // need: pecks to crack it, for the smallest and the grown. shut: seconds it stays in. hear: metres a peck carries to crocodilians. listen: seconds they stay interested
const basks = [];
{
  const zig = y => abs((y * 3.1 + 9) % 1 - .5) * .7, col = stage => (x, y, z, k) => { k.copy(C3('#6a5e3a')).lerp(C3('#8d7f4c'), smooth(.55, .95, abs(sin(x * 5) * cos(z * 5)))).lerp(C3('#b9a66d'), smooth(.12, -.1, y)); const a = atan2(x, z); for (let i = 0; i < stage * 3; i++) if (y > .05 && y < .97 && abs(angDiff(a, i * 2.2 + .4 + zig(y + i * .13))) < (.03 + .025 * stage) / max(.35, sqrt(1 - y * y))) k.copy(C3('#120d09')); };
  const dome = stage => bake([{ at: [0, .035, 0], r: [.2, .17, .25], m: 110, n: 30, col: col(stage) }]);
  Object.assign(small, {
    shut0: dome(0), shut1: dome(1), shut2: dome(2),
    cracked: bake([{ at: [0, .035, 0], r: [.19, .04, .24], m: 16, n: 8, col: C3('#c9b98a') }, { at: [.2, .07, .02], r: [.05, .13, .2], rot: [0, 0, -.5], m: 14, n: 8, col: col(1) }, { at: [-.21, .05, -.03], r: [.05, .11, .19], rot: [0, 0, .7], m: 14, n: 8, col: col(1) }, { at: [0, .085, .01], r: [.13, .05, .17], m: 14, n: 8, col: C3('#d98f7c') }]),
    meat: bake([{ at: [0, .06, 0], r: [.1, .06, .15], m: 12, n: 8, col: C3('#d98f7c') }]),
    log: bake([{ pts: [[0, .1, -2.6, .05], [.05, .16, -2.3, .19], [-.05, .17, -.8, .21], [.06, .15, .9, .18], [0, .1, 2.2, .13], [.05, .06, 2.7, .03]], n: 26, m: 12, col: (u, a, s, k) => k.set('#6f6457').lerp(C3('#a89a86'), smooth(.1, .9, a)).lerp(C3('#443a30'), .5 * smooth(.3, .9, sin(a * 9 + sin(u * 20)))) }, { pts: [[0, .2, -.5, .07], [.32, .42, -.7, .05], [.46, .7, -.75, .015]], n: 8, m: 7, col: C3('#7d7163') }]),
  });
}
const seaward = (x, z) => { let best = 0, low = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, h = heightAt(x + sin(a) * 6, z + cos(a) * 6) + heightAt(x + sin(a) * 13, z + cos(a) * 13); if (h < low) { low = h; best = a; } } return best; }; // which way the water is
/* the same banks every time you come to this valley. Quiet ones stay free: none near the start, a nest, a roost or the dance */
function addBasks() {
  const r = rng((VALLEY || 0) * 7 + 97), keep = Object.values(PLACES).filter(p => p.roost || p === PLACES.dance);
  for (let i = 0; i < 60000 && basks.length < BASK.n; i++) {
    const x = (r() * 2 - 1) * PLAY * .94, z = (r() * 2 - 1) * PLAY * .94, h = heightAt(x, z); if (h < .14 || h > .42 || inShallows(x, z) || hypot(x - PLACES.start.x, z - PLACES.start.z) < BASK.clear || siteSafe(x, z) || keep.some(p => hypot(x - p.x, z - p.z) < 130) || basks.some(b => hypot(x - b.x, z - b.z) < BASK.apart)) continue;
    const a = seaward(x, z), at = (f, s) => [x + sin(a) * f + cos(a) * s, z + cos(a) * f - sin(a) * s], n = BASK.row[0] + floor(r() * (BASK.row[1] - BASK.row[0] + 1)); if (heightAt(...at(16, 0)) > -.5 || inBrook(...at(16, 0))) continue;
    const spots = []; for (let s = -4; s <= 4 && spots.length < n; s++) for (let f = -3; f <= 3; f += .5) { const q = at(f, s * .95), l = heightAt(...q); if (l > .1 && l < .3) { spots.push(q); break; } } if (spots.length < n) continue;
    const homes = []; for (let j = 0; j < (basks.length % BASK.pair === 0 ? 2 : 1); j++) { const w = waterSpot(...at(26, 0), 15) || waterSpot(...at(18, 0), 22); if (w && !inBrook(...w)) homes.push(w); } if (!homes.length) continue;
    const log = new THREE.Mesh(small.log, skinMat), l = at(1.5, spots.length / 2 * .95 + 1.6); log.position.set(l[0], max(heightAt(...l), -.12) - .02, l[1]); log.rotation.set(0, a + .35, 0); log.castShadow = log.receiveShadow = true; scene.add(log);
    basks.push({ x, z, a, spots, n, left: n, wait: 0, grow: BASK.regrow, live: 0 });
    for (const w of homes) { const c = put(new Dino('croc', rand(.95, 1.25)), ...w); Object.assign(c, { home: w, tgt: w, mode: 'lurk', t: rand(20), cool: 0, sink: .06 }); crocs.push(c); }
  }
}
const slip = c => { if (c.fleeing || c.shut > 0 || c.open || c.caught) return; c.fleeing = 9; c.yaw = seaward(c.pos.x, c.pos.z); };
function stepTurtles(dt) {
  const fine = light > .35 && weather.storm < .5;
  for (const b of basks) {
    if (b.left < b.n && (b.grow -= dt) < 0) { b.grow = BASK.regrow; b.left++; } b.wait = max(0, b.wait - dt); const d = hypot(P.pos.x - b.x, P.pos.z - b.z); if (d > BASK.seen + 20) { b.live = 0; b.wait = 0; continue; }
    const here = critters.filter(c => c.bask === b && !c.gone && !c.caught); if (b.live && !here.length) { b.live = 0; b.wait = BASK.back; }
    if (!b.live && fine && !b.wait && b.left > 0 && d < BASK.seen && d > 22 && (P.mode === 'ground' || P.agl > 12)) { b.live = 1; b.spots.slice(0, b.left).forEach((s, i) => { let x = s[0], z = s[1]; if (d < 80) for (let f = 0; f < 12 && heightAt(x, z) > -.08; f += .4) { x += sin(b.a) * .4; z += cos(b.a) * .4; } const c = addCritter('turtle', x, z); c.bask = b; c.spot = s; c.yaw = b.a + PI + rand(-.5, .5); }); } // from close by you see them climb out
    const danger = crocs.some(r => (r.mode === 'creep' || r.mode === 'lunge') && hypot(r.pos.x - b.x, r.pos.z - b.z) < BASK.fright);
    for (const c of here) { const p = c.pos; c.go = 0; if (c.shut > 0 || c.open) continue;
      if (danger || !fine) slip(c);
      if (c.fleeing) { c.fleeing = max(c.fleeing, 1); c.yaw = b.a; const v = 1.1 * dt; p.x += sin(b.a) * v; p.z += cos(b.a) * v; if (heightAt(p.x, p.z) < -.1) { c.gone = 1; if (d < 60) { snd.splash(.18 * (1 - d / 60)); dust.puff(p.x, .03, p.z, 4, { water: 1, spread: .2, v: .8, up: 1.2, size: .3 }); } } }
      else { const X = c.spot[0] - p.x, Z = c.spot[1] - p.z, l = hypot(X, Z); if (l > .2) { c.yaw += clamp(angDiff(c.yaw, atan2(X, Z)), -1, 1) * 3 * dt; p.x += X / l * .3 * dt; p.z += Z / l * .3 * dt; c.v = .3; } } }
  }
}
const pecksFor = () => round(lerp(PECK.need[0], PECK.need[1], P.grow));
const turtleLabel = c => c.kind !== 'turtle' ? undefined : c.open ? `Open turtle, ${c.food} food` : c.shut > 0 ? `Turtle, shut. ${max(1, pecksFor() - (c.hits || 0))} more` : undefined;
/* a strike on a turtle */
function peckTurtle(c) {
  if (c.open) { P.catch = { c, t: 0 }; c.caught = 1; c.m.geometry = small.meat; if (c.bask) c.bask.left--; snd.clatter(.25); return; }
  lift = c; // still holding strike in a moment: up it goes
  const crack = () => { c.m.geometry = small['shut' + (c.hits ? min(2, c.hits / pecksFor() < .5 ? 1 : 2) : 0)]; };
  if (!(c.shut > 0)) { c.shut = PECK.shut; c.fleeing = 0; c.aware = 0; c.hits ||= 0; crack(); snd.thud(.25); P.flags.turtle = (P.flags.turtle || 0) + 1; if (P.flags.turtle < 4) popup('It pulls in its head. Keep pecking'); return; }
  c.hits++; c.shut = PECK.shut; c.rock = 1; P.din = .7; P.busy = max(P.busy, .8); snd.clack(.7 + .55 * c.hits / pecksFor()); rumble(.1, .25, 60); dust.puff(c.pos.x, c.pos.y + .2, c.pos.z, 2, { dry: 1, spread: .1, v: 1, size: .18 }); heardBy(c.pos); uproar('crack', c.pos.x, c.pos.z);
  if (c.hits < pecksFor()) { crack(); return; }
  c.open = 1; c.m.geometry = small.cracked; snd.clack(1.3); dust.puff(c.pos.x, c.pos.y + .1, c.pos.z, 7, { dry: 1, spread: .2, v: 1.6, up: 1.2, size: .22 }); note('turtle'); if (P.flags.turtle < 4) popup('It is open. Strike to eat');
}
function heardBy(p) { for (const r of crocs) if (hypot(r.pos.x - p.x, r.pos.z - p.z) < PECK.hear) { r.heard = PECK.listen; if (r.mode === 'bask') { r.mode = 'back'; r.t = 1.5; } } }
/* shut in, or open and done for */
function stepShut(c, dt) {
  c.rock = damp(c.rock || 0, 0, 7, dt); c.pos.y = heightAt(c.pos.x, c.pos.z); c.m.position.copy(c.pos); c.m.rotation.set(sin(c.rock * 14) * .12 * c.rock, c.yaw, sin(c.rock * 11) * .16 * c.rock); if (c.open) return;
  if ((c.shut -= dt) <= 0) { c.shut = 0; c.m.geometry = small.turtle; c.aware = 0; slip(c); }
}
