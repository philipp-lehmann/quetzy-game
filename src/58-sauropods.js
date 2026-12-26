/* ───────── More sauropods ─────────
   Beside the Alamosaurus three small groups live in the valley, each at its own place. Saltasaurs: low, broad and armoured, with their young, near the water.
   Opisthocoelicaudia: middle-sized, at the edge of the woods, where they rise on their hind legs to feed in the trees. Three half-grown Alamosaurus on their own.
   All are calm as long as you walk. Frighten the saltasaurs, or take a hatchling, and they close up around their young and push back.
   n: how many. home: how far they wander, in metres. ring: how wide the group stands. near, rush: metres at which you frighten them by landing or running. guard: seconds they stay closed up.
   shove: metres it reaches. wind: seconds of warning. hurt: damage to a flapling and to a full-grown animal. reared: seconds up in the tree, rest: seconds between two trees. */
const TITANS = { n: { salta: 7, opi: 4, trio: 3 }, home: 130, ring: { salta: 11, opi: 20, trio: 11 }, near: 13, rush: 9, guard: 12, shove: 3.4, wind: 1.1, hurt: [30, 12], reared: [9, 16], rest: [14, 40], rex: 40, bolt: 4.6 };
{
  const moss = C3('#6d6a48'), cream = C3('#cdbf98'), bark = C3('#3b3626'), rust = C3('#9a5636'), bone = C3('#cdb98c');
  const head = (top, low, mark, f) => () => { const g = bake([{ pts: [[0, 0, -.3, .22, .24], [0, .05, .1, .25, .28], [0, -.03, .55, .2, .2], [0, -.1, .95, .19, .13], [0, -.13, 1.1, .06, .05]], n: 14, m: 10, col: (u, a, s, k) => k.copy(low).lerp(top, smooth(-.3, .3, a)).lerp(mark, smooth(.55, .8, u) * .6) }, ...eye(.22, .1, .2, .045, '#6b4a20')]); g.scale(f, f, f); return [g, null]; };
  const sp = [[-4.3, .85, .025, .025], [-3.1, 1.1, .11, .12], [-2.0, 1.48, .27, .3], [-1.05, 1.74, .7, .6], [-.1, 1.78, 1.02, .8], [.8, 1.8, .92, .74], [1.4, 2.02, .54, .52], [1.95, 2.42, .34, .37], [2.45, 2.82, .26, .29], [2.85, 3.1, .21, .22]].map(q => tubeRow(...q));
  /* armour: studs in rows over the back, a few of them large and pointed */
  const plates = () => {
    const at = z => { let i = 0; while (i < sp.length - 2 && sp[i + 1].z < z) i++; const a = sp[i], b = sp[i + 1], t = clamp((z - a.z) / (b.z - a.z)); return { y: lerp(a.y, b.y, t), rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t) }; }, by = sp.map(() => []);
    const stud = (z, a, w, h) => { let n = 1; for (let j = 1; j < sp.length; j++) if (abs(sp[j].z - z) < abs(sp[n].z - z)) n = j; const q = at(z); by[n].push({ at: [sin(a) * (q.rx - .02), q.y + cos(a) * (q.ry - .02) - sp[n].y, z - sp[n].z], r: [w, h, w * 1.35], rot: [0, 0, -a], m: 7, n: 5, col: (x, y, c, k) => k.copy(moss).lerp(bone, .2 + .7 * smooth(.1, .9, y)) }); };
    for (let z = -1.7, r = 0; z < 1.5; z += .3, r++) for (let i = -3; i <= 3; i++) { const a = (i + (r % 2 ? .5 : 0)) * .42; if (abs(a) > 1.4) continue; const big = (r + i * 2 + 60) % 5 === 0; stud(z, a, big ? .13 : .065, big ? .17 : .06); }
    for (let z = -3.2; z < -1.8; z += .32) for (const a of [-.5, .5]) stud(z, a, .05, .07); return by.map((p, n) => p.length && [n, bake(p)]).filter(Boolean);
  };
  SPEC.salta = { len: 8, curl: [1.2, 1.3], gait: [.8, .74, 0], heel: .3, pitch: -.5, sp, tail: 3, neck: 6, piv: [1.05, 1.8], legs: [{ x: .56, y: 1.45, z: -1, l: [.72, .58, .18], r: [.36, .42, .22, .18, .23], fz: 0 }, { x: .58, y: 1.42, z: .85, l: [.68, .58, .18], r: [.3, .34, .2, .17, .21], fz: 0, fore: 1 }], stride: .7, head: [2.85, 3.1], bite: 2,
    col: cshade(moss, cream, (t, u, a, s, k) => { if (t === 0) k.lerp(bark, smooth(.4, .9, sin(u * 34 + a * 3)) * smooth(-.1, .7, a) * .5).lerp(rust, smooth(.72, .98, u) * smooth(-.1, .7, a) * .65); }), skull: head(moss, cream, bark, .66), plates };
  const sand = C3('#a98a62'), pale = C3('#e0d2b0'), dusk = C3('#4a4c5a'), stripe = C3('#5a4030');
  SPEC.opi = { len: 12, curl: [1.2, 1.7], gait: [.8, .76, 0], heel: .3, pitch: -.5, biped: .62, sp: [[-6.4, 2.45, .05, .05], [-4.6, 2.5, .17, .19], [-2.8, 2.55, .36, .4], [-1.5, 2.65, .8, .86], [-.2, 2.7, 1.06, 1.1], [1.1, 2.9, .94, 1.02], [1.95, 3.45, .54, .62], [2.9, 4.4, .35, .42], [3.8, 5.4, .28, .32], [4.5, 6.15, .22, .25]].map(q => tubeRow(...q)), tail: 3, neck: 6, piv: [1.5, 3],
    legs: [{ x: .58, y: 2.3, z: -1.35, l: [1.12, .94, .27], r: [.46, .54, .28, .23, .3], fz: 0 }, { x: .62, y: 2.35, z: 1.15, l: [1.14, .98, .27], r: [.37, .43, .25, .21, .26], fz: 0, fore: 1 }], stride: 1, head: [4.5, 6.15], bite: 3,
    col: cshade(sand, pale, (t, u, a, s, k) => { if (t === 0) k.lerp(stripe, smooth(.45, .8, sin(u * 58)) * smooth(-.35, .35, a) * (1 - smooth(.62, .74, u)) * .7).lerp(dusk, smooth(.68, .9, u) * smooth(-.6, .1, a) * .8); else k.lerp(stripe, smooth(.4, .95, u) * .45); }), skull: head(dusk, pale, stripe, .74) };
}
const titans = { salta: [], opi: [], trio: [] }, titanGroups = {};
const titanOf = { salta: 'salta', opi: 'opi', trio: 'alamo' };
function makeTitan(g, i = titans[g.id].length) {
  const young = g.id === 'salta' && i % 7 > 3, k = g.id === 'trio' ? rand(.27, .34) : young ? rand(.42, .62) : rand(.92, 1.06), a = i * 2.4, R = TITANS.ring[g.id] * (young ? .45 : rand(.8, 1.1));
  const r = put(new Dino(titanOf[g.id], k), g.x + cos(a) * R, g.z + sin(a) * R); return Object.assign(r, { group: g, young, off: [cos(a) * R, sin(a) * R], t: rand(20), mode: 'graze', cool: 0, eat: -.75, bip: 0, wind: 0 });
}
function addTitans() {
  const wet = (x, z) => { for (let a = 0; a < TAU; a += .8) if (heightAt(x + cos(a) * 70, z + sin(a) * 70) < -.15) return 1; return 0; }, wood = (x, z) => { let n = 0; trunksNear(x, z, 45, () => n++); return n; };
  const find1 = (c, R, good) => { let best = null, top = -99; for (let i = 0; i < 140; i++) { const q = openSpot(c.x, c.z, R, .8, 40), far = hypot(q[0] - PLACES.start.x, q[1] - PLACES.start.z), s = good(...q) + rand(.3) - (siteSafe(...q) || far < 170 ? 9 : 0) - Object.values(titanGroups).filter(g => hypot(g.x - q[0], g.z - q[1]) < 350).length * 4; if (s > top) { top = s; best = q; } } return best; };
  const s = PLACES.start, spots = { salta: () => find1(s, 620, (x, z) => wet(x, z) * 3 - bioAt(x, z, 0) * 3), opi: () => find1({ x: (s.x + PLACES.timber.x) / 2, z: (s.z + PLACES.timber.z) / 2 }, 800, (x, z) => { const n = wood(x, z); return min(n, 9) * .5 - max(0, n - 14) * .3; }), trio: () => find1({ x: 0, z: 0 }, 1300, (x, z) => 1 - bioAt(x, z, 0) * 2) };
  for (const id in spots) { const [x, z] = spots[id](), g = titanGroups[id] = { id, x, z, home: [x, z], to: [x, z], t: rand(20, 60), guard: 0, wasAir: false }; for (let i = 0, n = max(id === 'trio' ? 0 : 2, round(TITANS.n[id] * CLIMATE.herds)); i < n; i++) titans[id].push(makeTitan(g)); }
  nurseries.push(Object.assign(titanGroups.salta, { kind: 'salta', k: .17, n: 3, robbed: () => closeRanks(titanGroups.salta, 1) }));
}
/* the armoured ones close up: the young in the middle, the others around them, facing you */
function closeRanks(g, angry) { if (!titans[g.id].length || g.guard > TITANS.guard - 2) return; if (g.guard <= 0) { snd.growl(.55); hint('ranks', 'They close up around their young. Stay out of reach.', 20); } g.guard = TITANS.guard * (angry ? 1.5 : 1); }
function stepTitanGroup(g, dt) {
  const list = titans[g.id], d = hypot(P.pos.x - g.x, P.pos.z - g.z), ground = P.mode === 'ground' && P.hp > 0 && !P.swim && mode === 'play', big = kOf(); g.d = d; g.t -= dt;
  if (g.guard > 0) g.guard -= dt; else if (titanGroupNight(g, dt)); else { const l = hypot(g.to[0] - g.x, g.to[1] - g.z); if (l > 1) { g.x += (g.to[0] - g.x) / l * min(l, .6 * dt); g.z += (g.to[1] - g.z) / l * min(l, .6 * dt); } else if (g.t < 0) { g.t = rand(50, 120); const q = openSpot(...g.home, TITANS.home, .5, 45); if (!siteSafe(...q)) g.to = q; } }
  if (!list.length || d > 260) return; const near = min(...list.map(r => hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z)));
  if (d < 90) note(g.id === 'trio' ? 'trio' : g.id); let foe = 0, fx = P.pos.x, fz = P.pos.z;
  if (ground && (g.wasAir && near < TITANS.near || P.gs > 3.4 * (.66 + .34 * big) && near < TITANS.rush && big > .4 || P.call?.kind === 'scare' && near < 24)) foe = 1; g.wasAir = P.mode === 'air' ? true : false;
  for (const r of rexes) if (!(r.nap > 0) && hypot(r.pos.x - g.x, r.pos.z - g.z) < TITANS.rex) { foe = 2; fx = r.pos.x; fz = r.pos.z; }
  if (g.id === 'salta') { if (foe) closeRanks(g); g.fx = fx; g.fz = fz; }
  else if (g.id === 'trio' && foe && !(g.bolt > 0)) { g.bolt = rand(6, 9); g.line = atan2(g.x - fx, g.z - fz); snd.honk(.5, 1.3); }
  if (g.bolt > 0) { g.bolt -= dt; const x = g.x + sin(g.line) * TITANS.bolt * dt, z = g.z + cos(g.line) * TITANS.bolt * dt; if (heightAt(x + sin(g.line) * 12, z + cos(g.line) * 12) < -.2 || siteSafe(x, z) || max(abs(x), abs(z)) > PLAY - 60) g.line += 2.2 * dt; else { g.x = x; g.z = z; } g.to = [g.x, g.z]; }
}
function stepTitan(r, i, dt) {
  const g = r.group, p = r.pos, px = p.x, pz = p.z, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), dir = atan2(dx, dz), ground = P.mode === 'ground' && P.hp > 0 && !P.swim && mode === 'play' && !dance; r.pd = d; r.t -= dt; r.cool = max(0, r.cool - dt);
  if (titanNight(r, dt)); else if (g.guard > 0) { // closed up
    const n = titans[g.id].filter(o => !o.young).length || 1, a0 = atan2((g.fx ?? P.pos.x) - g.x, (g.fz ?? P.pos.z) - g.z), a = r.young ? i * 2.1 : a0 + ((i % 7) - (n - 1) / 2) * .85, R = r.young ? 2 : 6, x = g.x + sin(a) * R, z = g.z + cos(a) * R, l = hypot(x - p.x, z - p.z); r.bip = damp(r.bip, 0, 3, dt);
    if (r.wind > 0) { r.v = damp(r.v, 0, 6, dt); r.yaw += clamp(angDiff(r.yaw, dir), -1, 1) * 1.6 * dt; r.np = damp(r.np, .5, 6, dt); r.rear = damp(r.rear || 0, .8, 5, dt); r.wind -= dt; // it draws itself up, then drives its shoulder forward
      if (r.wind <= 0) { r.wind = 0; r.cool = 2.4; r.rear = 0; snd.thud(.9); snd.step(1); rumble(.6, .3, 220); shake = max(shake, .25 * clamp(1.3 - d / 20)); dust.puff(p.x + sin(r.yaw) * 1.6, p.y + .1, p.z + cos(r.yaw) * 1.6, 12, { size: .9, spread: .9, v: 2 }); if (ground && d < TITANS.shove * r.k + .5 * kOf() && abs(angDiff(r.yaw, dir)) < 1.1 && P.invul <= 0) { hurt(lerp(...TITANS.hurt, P.grow), 'A saltasaur knocked you down'); P.invul = max(P.invul, 1.2); Object.assign(shove, { x: sin(dir) * 8, z: cos(dir) * 8 }); P.gs = 0; } } }
    else if (!r.young && ground && r.cool <= 0 && d < TITANS.shove * r.k + .5 * kOf() - .3) { r.wind = TITANS.wind; snd.growl(.7); hint('ranks2', 'It draws itself up. Step back!', 10); }
    else if (l > 1.1) { r.walk(dt, x, z, l > 6 ? 2.6 : 1.5, 1.6); r.np = damp(r.np, .1, 3, dt); } else { r.v = damp(r.v, 0, 4, dt); r.yaw += clamp(angDiff(r.yaw, r.young ? a0 : a), -1, 1) * 1.4 * dt; r.np = damp(r.np, .25, 2, dt); }
  } else if (r.tree) { // up into the crown on its hind legs
    const T = r.tree, l = hypot(T.x - p.x, T.z - p.z), a = atan2(T.x - p.x, T.z - p.z); T.t -= dt;
    if (!T.up) { if (l > T.R) { r.walk(dt, T.x, T.z, 1.3, .6); r.np = damp(r.np, .1, 1, dt); } else { r.v = damp(r.v, 0, 3, dt); r.yaw += clamp(angDiff(r.yaw, a), -.6, .6) * dt; if (abs(angDiff(r.yaw, a)) < .15) { T.up = 1; T.t = rand(...TITANS.reared); } } if (T.t < 0 && !T.up) r.tree = null; }
    else if (T.t > 0) { r.v = 0; r.bip = damp(r.bip, 1, 1.1, dt); r.np = damp(r.np, .3 + .12 * sin(r.tm * 1.9), 1.5, dt); if (d < 90 && Math.random() < dt * 1.6) snd.rustle(.4 * (1 - d / 95)); if (d < 70 && ground) find('e-rear'); }
    else { r.bip -= dt * (1.1 + (1 - r.bip) * 3); r.np = damp(r.np, 0, 3, dt); if (r.bip <= 0) { r.bip = 0; r.tree = null; r.t = rand(...TITANS.rest); if (d < 90) { const q = 1 - d / 95; snd.thud(q); snd.step(q); rumble(.6 * q, .3, 240); shake = max(shake, .3 * q); } const x = p.x + sin(r.yaw) * 2.2, z = p.z + cos(r.yaw) * 2.2; dust.puff(x, heightAt(x, z) + .1, z, 16, { size: 1.2, spread: 1.2, v: 2.4, up: .8 }); flushNear(r, x, z); } }
  } else {
    r.bip = damp(r.bip, 0, 3, dt); r.rear = damp(r.rear || 0, 0, 5, dt); const x = g.x + r.off[0], z = g.z + r.off[1], l = hypot(x - p.x, z - p.z), wary = ground && d < 7 + 3 * kOf() && P.gs > .8 && !(P.stalk > .5);
    if (g.bolt > 0) { r.walk(dt, x + sin(g.line) * 9, z + cos(g.line) * 9, TITANS.bolt * 1.12, 2); r.np = damp(r.np, .1, 3, dt); }
    else if (l > (r.v > .3 ? 2 : 6)) { r.walk(dt, x, z, l > 40 ? 2.2 : 1.05, .6); r.np = damp(r.np, .02, 1, dt); }
    else { r.v = damp(r.v, 0, 1.5, dt); if (r.t < 0) { r.t = rand(9, 26); r.eat = pick(g.id === 'salta' ? [-.95, -.85, -.6] : [-.75, .2, 0]); if (g.id === 'opi' && d < 240 && !titans.opi.some(o => o.tree)) { let best = null, low = 60; trunksNear(p.x, p.z, 42, (x, y, z, s, R) => { const q = hypot(x - p.x, z - p.z); if (q < low && q > 5 && abs(heightAt(x, z) - p.y) < 3) { low = q; best = { x, z, R: R + 3.6 * r.k, t: 60, up: 0 }; } }); r.tree = best; } } r.np = damp(r.np, wary ? .3 : r.eat + .04 * sin(r.tm * 1.5), wary ? 3 : .8, dt); }
    r.ny = damp(r.ny, wary ? clamp(angDiff(r.yaw, dir), -.8, .8) : sin(r.tm * .3) * .25, 1.5, dt);
  }
  if (d < 220) trunksNear(p.x, p.z, 3, (x, y, z, s, R) => { const X = p.x - x, Z = p.z - z, l = hypot(X, Z), q = R + bodyOf(r.kind).r * r.k; if (l < q && l > .01) { p.x += X / l * (q - l); p.z += Z / l * (q - l); } });
  const h = heightAt(p.x, p.z), h0 = heightAt(px, pz); if (h < -1.1 * r.k && h < h0) { p.x = px; p.z = pz; } if (r.v > .4 && r.d < 45 && Math.random() < dt * 1.4) snd.step(.3 * r.k * (1 - r.d / 45)); r.step(dt);
}
/* small animals run from under its feet when it comes down */
function flushNear(r, x, z) { if (r.pd > 45 || light < .25) return; for (let i = 0; i < 2; i++) { const kind = pick(['lizard', 'mammal', 'multi']), a = rand(TAU), X = x + sin(a) * 2, Z = z + cos(a) * 2; if (Math.random() > preyOf(kind) || heightAt(X, Z) < .3) continue; const c = addCritter(kind, X, Z); c.yaw = a; c.fleeing = rand(1.4, 2.4); c.flushed = 1; } snd.rustle(.3); }
const allTitanGroups = () => [...Object.values(titanGroups), ...new Set(Object.values(titans).flat().filter(r => r.group.placed).map(r => r.group))]; // the second part: placed from the test menu
function stepTitans(dt) { for (const g of allTitanGroups()) { stepTitanGroup(g, dt); if (g.d > 420) { g.acc = (g.acc || 0) + dt; if (g.acc < .12) continue; } const q = g.acc > dt ? g.acc : dt; g.acc = 0; titans[g.id].forEach((r, i) => { if (r.group === g) stepTitan(r, i, q); }); } }
/* its place in the lists */
NOTES.salta = ['The armoured ones', 'Alamosaurus is the only sauropod known from North America at this time. Saltasaurus lived in Argentina: small for a sauropod, very broad, with bony studs in its skin. The ancestors of Alamosaurus may have come from the south, so a second southern kind is a guess, not a find. That adults close up around the young was suggested for Saltasaurus long ago, but nobody has seen it in the rocks.', 'salta'];
LINK.salta = ['Wikipedia on Saltasaurus', 'https://en.wikipedia.org/wiki/Saltasaurus'];
NOTES.opi = ['Up in the crown', 'Opisthocoelicaudia is known from Mongolia, from one skeleton without head and neck. It is a relative of Alamosaurus. Its tail may have propped it up while it stood on its hind legs to feed. Its head and neck are borrowed from relatives here, and that it lived in this valley is a guess.', 'opi'];
LINK.opi = ['Wikipedia on Opisthocoelicaudia', 'https://en.wikipedia.org/wiki/Opisthocoelicaudia'];
NOTES.trio = ['Three without adults', 'Three young Alamosaurus were found buried together in Big Bend, with no adult beside them. Perhaps the young stayed together until they were large enough to need no protection. This group follows that find.', 'trio'];
LINK.trio = ['Smithsonian Magazine on the find', 'https://www.smithsonianmag.com/science-nature/the-sauropod-kids-table-40497410/'];
DROPS.salta = ['plant', .8, 130, 3, 'Saltasaur', 'Chopped ferns and grit.']; DROPS.opi = ['plant', 1.1, 130, 3.6, 'Opisthocoelicaudia', 'Bits of twig and needles.'];
for (const [id, n] of [['salta', 'Saltasaurs'], ['opi', 'Opisthocoelicaudia'], ['trio', 'Young Alamosaurus']]) HERDS[id] = { n, list: titans[id], home: r => r.group, make: g => makeTitan(g), max: 20 };
{ const at = FINDS.Animals.findIndex(f => f[0] === 'hatchling'); FINDS.Animals.splice(at, 0, FIND.salta = ['salta', 'Saltasaur', 'Small, broad and armoured. A group with young lives near the water, not far from Heron Bend.', animal('salta', { np: -.2 })], FIND.opi = ['opi', 'Opisthocoelicaudia', 'Feeds at the edge of the woods.', animal('opi', { np: .05 })], FIND.trio = ['trio', 'Young Alamosaurus', 'Three half-grown ones without adults.', group([animal('alamo', { np: -.2 }, .3), 0, 0, 0], [animal('alamo', { np: .2 }, .27), 2.6, 0, 1.4, .3])]); }
FINDS.Events.push(FIND['e-rear'] = ['e-rear', 'High table', 'Watch a sauropod feed on its hind legs.', animal('opi', { bip: 1, np: .3 })]);
