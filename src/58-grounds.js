/* ───────── Other Quetzalcoatlus defend their grounds ─────────
   Three of the six others each hold a stretch of rich bank. Passing through and drinking are fine. Hunting there, or staying long, brings the owner: first a call, then it walks up and stands tall, and only then it attacks.
   Up to wingspan small it attacks. From there on it only stands tall, and your scare call sends it away: the bank is yours until it comes back. It never leaves its ground to follow you.
   n: how many. R: metres across, halved. clear: metres from where you hatch. apart: between two grounds. rich: how much more small prey lives there.
   stay: seconds until your presence alone brings it. catch: share of its patience a catch costs. come, strike: patience used up at which it walks up, and attacks. calm: seconds until it has forgotten.
   warn: seconds it stands tall before it attacks. rush: metres per second, and how long. hurt: damage to a flapling and to a grown animal. again: seconds of standing tall after a stab. yours: days a bank is yours. */
const BANK = { n: 3, R: 65, clear: 520, apart: 800, rich: 1.8, stay: 70, catch: .5, come: .45, strike: 1, calm: 45, small: 6, warn: 2.8, rush: [5.7, 4.5], reach: 3.3, hurt: [27, 16], again: 5, yours: .5 };
const grounds = []; let richHere = 1;
const heldBy = G => !(G.free > eggDay()) && !G.q.mated;
/* banks between shallow water and open land. The same for the same valley */
function addGrounds() {
  const r = rng((VALLEY || 11) * 17 + 9), roosts = Object.values(PLACES).filter(p => p.roost), S = PLACES.start, D = PLACES.dance, found = [];
  for (let i = 0; i < 6000; i++) {
    const a = r() * TAU, d = BANK.clear + r() * 2300, x = S.x + cos(a) * d, z = S.z + sin(a) * d, h = heightAt(x, z); if (h < .15 || h > 1 || abs(x) > PLAY - 200 || abs(z) > PLAY - 200) continue;
    if (siteSafe(x, z) || inBrook(x, z) || hypot(D.x - x, D.z - z) < 330 || roosts.some(p => hypot(p.x - x, p.z - z) < 170) || colony && hypot(colony.x - x, colony.z - z) < 260 || packs.some(g => hypot(g.home[0] - x, g.home[1] - z) < 170)) continue;
    let wet = 0, dry = 0; for (let j = 0; j < 16; j++) { const b = j / 16 * TAU, R = j % 2 ? 18 : 38, q = heightAt(x + cos(b) * R, z + sin(b) * R); if (q < -.1 && q > -1.2) wet++; else if (q > .1 && q < 7) dry++; }
    if (wet < 3 || dry < 5) continue; const croc = crocs.some(c => hypot(c.home[0] - x, c.home[1] - z) < 80); found.push([wet + min(dry, 8) * .4 - d / 500 - (croc ? 3 : 0), x, z]);
  }
  found.sort((a, b) => b[0] - a[0]); const owners = [peers[2], peers[3], peers[5]].filter(Boolean);
  for (const [, x, z] of found) { if (grounds.length >= min(BANK.n, owners.length)) break; if (grounds.every(G => hypot(G.x - x, G.z - z) > BANK.apart)) { const q = owners[grounds.length], G = { i: grounds.length, x, z, q, anger: 0, mood: '', tall: 0, free: 0, out: 99, fish: 5, d: 1e9 }; q.land = G; grounds.push(G); } }
  bankSpots = found; calmGrounds();
}
let bankSpots = []; const lateOwners = [];
/* some levels have more banks with an owner. The first three stay the same */
function countGrounds() {
  const want = max(BANK.n, rung().banks); if (staged || !grounds.length || grounds.length >= want && grounds.length <= max(want, BANK.n)) return; let more = 0;
  while (grounds.length > want) { const G = grounds.pop(), i = peers.indexOf(G.q); if (i >= 0) peers.splice(i, 1); G.q.m.dispose(); lateOwners.pop(); }
  for (const [, x, z] of bankSpots) { if (grounds.length >= want) break; if (!grounds.every(G => hypot(G.x - x, G.z - z) > BANK.apart)) continue;
    const sex = grounds.length % 2 ? 'f' : 'm', q = { m: new Quetz({ sex, crest: CRESTS[(grounds.length * 2 + 1) % CRESTS.length], body: SEX[sex].bodies[grounds.length % SEX[sex].bodies.length], marks: marksFrom(VALLEY, 'bank', grounds.length) }), k: rollMax() / SPAN, sex, pos: V3(), yaw: rand(TAU), bank: 0, vy: 0, v: 0, mode: 'ground', site: 'own', t: 200, coy: 0, call: rand(20), spot: null }, G = { i: grounds.length, x, z, q, anger: 0, mood: '', tall: 0, free: 0, out: 99, fish: 5, d: 1e9 }; q.land = G; peers.push(q); lateOwners.push(q); grounds.push(G); more = 1; }
  if (more) calmGrounds(); else BANK_FULL.v = 1;
}
const BANK_FULL = { v: 0 }; // no room for another one in this valley
/* everyone at home, nobody angry */
function calmGrounds() {
  for (const G of grounds) { const q = G.q; Object.assign(G, { anger: 0, mood: '', tall: 0, free: 0, out: 99, told: 0, loot: 0, stab: null, bluff: 0, d: 1e9 }); q.m.reach = 0; if (q.mated) continue; const [x, z] = ownSpot(G); q.mode = 'ground'; q.site = 'own'; q.dest = q.spot = null; q.anchor = [x, z]; q.v = q.vy = q.bank = 0; q.came = 0; q.t = rand(150, 320); q.m.air = 0; q.pos.set(x, max(heightAt(x, z), -.4) + q.m.hs * q.k, z); }
}
/* close to the water's edge */
function ownSpot(G) { let best = [G.x, G.z], low = 9; for (let i = 0; i < 24; i++) { const a = rand(TAU), d = rand(26), x = G.x + cos(a) * d, z = G.z + sin(a) * d, e = abs(heightAt(x, z) - .1); if (e < low) { low = e; best = [x, z]; } } return best; }
SITES.own = q => ownSpot(q.land);
const ownsNow = q => q.land && heldBy(q.land);
const groundAt = (x, z) => grounds.find(G => hypot(G.x - x, G.z - z) < BANK.R);
const richer = () => richHere;
const metGrounds = () => { const m = P.flags.grounds; return m?.v === VALLEY ? m.met : (P.flags.grounds = { v: VALLEY, met: [] }).met; };

/* once per step: who is where, and how patient the owner still is */
function stepGrounds(dt) {
  if (!BANK_FULL.v || grounds.length > rung().banks) countGrounds(); richHere = 1; const alive = mode === 'play' && P.hp > 0 && !dance && !nest, worse = raptors.length || raiders.length || rexes.some(r => r.mode !== 'roam' && r.pd < 160);
  for (const G of grounds) {
    const q = G.q, d0 = hypot(P.pos.x - G.x, P.pos.z - G.z), d = G.d = hypot(P.pos.x - q.pos.x, P.pos.z - q.pos.z), foot = P.mode === 'ground' && !P.swim, here = alive && d0 < BANK.R && (P.mode === 'ground' || P.agl < 10), held = heldBy(G), home = held && q.mode === 'ground' && q.site === 'own', awake = home && !q.asleep;
    if (d0 < BANK.R + 20) richHere = BANK.rich; const kin = test.hunt.kin;
    if (here && held && kin) {
      G.out = 0; if (awake && !G.told && d < 120) { G.told = 1; q.show = 2; q.yell = 1; snd.boom(clamp(1 - d / 170, .3, .9), 1.05); const met = metGrounds(); if (!met.includes(G.i)) met.push(G.i); note('ground'); hint('ground', adult() ? 'Someone holds this bank. Hold Q to scare it off.' : 'This bank belongs to another. Passing through is fine, hunting is not.', 60); }
      if (awake && d < 90) G.anger = min(1.6, G.anger + dt / BANK.stay * kin * max(1, ease().sight)); if (held && !home && G.anger > BANK.come && q.mode === 'air' && hypot(q.pos.x - G.x, q.pos.z - G.z) < 700 && !homeward()) q.t = min(q.t, -.1); // it sees you from above
    } else { G.out += dt; G.anger = max(0, G.anger - dt / BANK.calm); if (G.out > 45) { G.told = 0; G.bluff = 0; } }
    if (G.loot && d0 > BANK.R + 25 && P.hp > 0) { G.loot = 0; find('e-poach'); }
    if (!G.mood) { if (awake && here && foot && !worse && G.anger > BANK.come && P.invul <= 0) { G.mood = 'come'; G.tall = 0; q.wait = 0; snd.rasp(.5); } }
    else if (!home || worse || !alive || G.out > 1.2 || !foot && P.agl > 5) { if (alive && home && G.out > 1.2) popup('It lets you go'); G.mood = ''; G.stab = null; q.spot = null; q.anchor = [G.x, G.z]; q.t = max(q.t, 30); }
  }
}
/* a catch, or anything else picked up on someone's bank */
function poached(c) {
  const G = groundAt(c.pos.x, c.pos.z); if (!G || !heldBy(G) || !test.hunt.kin) return; const q = G.q; if (q.mode === 'ground' && q.asleep) { G.loot = 1; return; }
  G.anger = min(1.6, G.anger + BANK.catch * test.hunt.kin); if (q.mode === 'ground' && q.site === 'own') G.loot = 1; if (G.mood) hint('poach', 'It saw that. Get off its bank.', 12);
}
/* the owner's body while it deals with you, and while it fishes. Returns false when the usual life goes on */
const stabCurve = t => smooth(0, .18, t) * (1 - smooth(.28, .55, t));
function ownerMoves(q, dt) {
  const G = q.land; if (!G) return false; const m = q.m, p = q.pos, s = G.stab;
  if (s) { s.t += dt; m.reach = stabCurve(s.t); const dx = (s.x - p.x) / q.k, dz = (s.z - p.z) / q.k, c = cos(q.yaw), n = sin(q.yaw); m.goal.set(dx * c - dz * n, (s.y - (p.y - m.hs * q.k)) / q.k, dx * n + dz * c); if (s.t > .6) { G.stab = null; m.reach = 0; } } else m.reach = damp(m.reach || 0, 0, 9, dt);
  if (!G.mood || q.mode !== 'ground' || q.mated || dance && (dance.q === q || dance.rival === q)) {
    if (q.mode !== 'ground' || q.site !== 'own' || q.asleep || G.mood) return false; G.fish -= dt; // it stands and waits like a heron, then strikes
    if (G.fish < 0 && !s && q.v < .3 && !(q.show > 0)) { G.fish = rand(5, 12); const x = p.x + sin(q.yaw) * 2.7 * q.k, z = p.z + cos(q.yaw) * 2.7 * q.k, h = heightAt(x, z); G.stab = { t: 0, x, z, y: max(h, -.12) }; if (h < -.05 && G.d < 90) { snd.splash(.25 * (1 - G.d / 90)); dust.puff(x, .02, z, 5, { water: 1, v: 1.4, up: 1.6, size: .4 }); } } return false;
  }
  const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz) || 1, dir = atan2(dx, dz), keep = 3.4 * q.k + 2.4 * kOf(), rush = G.mood === 'rush', small = span() < BANK.small, near = d < keep + 3; let want = 0;
  if (rush) {
    want = BANK.rush[0]; G.t -= dt; if (G.wind > 0) { G.wind -= dt; want = 0; } const R = BANK.reach * q.k + .5 * kOf();
    if (d < R && !s && G.wind <= 0 && abs(angDiff(q.yaw, dir)) < .7) { G.stab = { t: 0, x: P.pos.x, z: P.pos.z, y: P.pos.y - .2 * kOf(), me: 1 }; snd.whoosh(.7); }
    if (s?.me) { want = 1; if (s.t > .2 && !s.done) { s.done = 1; if (d < R + .5 && P.mode === 'ground' && P.invul <= 0 && P.hp > 0) stabbed(q, dx / d, dz / d); G.mood = 'come'; G.tall = -BANK.again; G.anger = min(G.anger, .95); } }
    else if (G.t < 0) { G.mood = 'come'; G.tall = -1; G.anger = min(G.anger, .8); }
  } else {
    want = d > 26 ? 4.4 : d > keep + 1 ? 2.6 : 0; if (near) { if (!G.near) { snd.clatter(.8, .95); popup(small ? 'It wants you gone' : 'It stands tall. Hold Q to scare it off'); } G.tall += dt; G.clat = (G.clat ?? 2.4) - dt; if (G.clat < 0) { G.clat = rand(2.2, 3.4); snd.clatter(.6, .95); } }
    if (small && !rung().calm && near && G.tall > BANK.warn && G.anger >= BANK.strike) { G.mood = 'rush'; G.t = BANK.rush[1]; G.wind = .55; snd.hiss(1); rumble(.3, .3, 200); hint('stab', 'It attacks. Run off its bank, or launch.', 15); }
  }
  G.near = near; const a = angDiff(q.yaw, dir); q.yaw += clamp(a, -1, 1) * (rush ? 3.2 : 2.4) * dt; if (abs(a) > 1) want *= .25; const nx = p.x + sin(q.yaw) * 1.2, nz = p.z + cos(q.yaw) * 1.2; if (hypot(nx - G.x, nz - G.z) > BANK.R + 14 || heightAt(nx, nz) < -1.1 * q.k) want = 0; // its border, and water too deep to stand in
  q.v = damp(q.v, want, rush ? 4 : 3, dt); p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y = damp(p.y, max(heightAt(p.x, p.z), -1.1 * q.k) + m.hs * q.k, 9, dt); q.bank = damp(q.bank, 0, 5, dt); q.vy = 0; q.flare = 0; q.t = max(q.t, 5);
  const tall = !rush && near ? 1 : 0; m.air = damp(m.air, 0, 6, dt); m.famp = damp(m.famp, 0, 6, dt); m.tuck = damp(m.tuck, 0, 3, dt); m.sleep = damp(m.sleep, 0, 4, dt); m.stoop = damp(m.stoop, rush ? .45 : 0, 6, dt); m.spread = damp(m.spread, tall ? .85 : rush ? .35 : .1, 5, dt); m.hp = damp(m.hp, tall ? .9 : rush ? -.1 : .2, 7, dt); m.hy = damp(m.hy, 0, 5, dt); m.throat = damp(m.throat, tall, 5, dt); m.jawA = rush ? .7 : tall && G.clat > 2 ? .3 + .3 * sin(m.tm * 40) : 0;
  return true;
}
function stabbed(q, x, z, dmg = BANK.hurt, why = 'Another Quetzalcoatlus stabbed you') {
  if (q.land) q.land.loot = 0; hurt(lerp(...dmg, P.grow), why); P.invul = max(P.invul, 1.2); snd.peck(); P.hold = null;
  if (P.catch) { const c = P.catch.c, m = c.m || c.dino?.g; if (m) m.visible = false; c.gone = 1; P.catch = null; popup('You dropped your catch'); }
  const k = .9 * (1 - P.grow * .7), h = heightAt(P.pos.x + x * k, P.pos.z + z * k); if (abs(h - heightAt(P.pos.x, P.pos.z)) < .6) { P.pos.x += x * k; P.pos.z += z * k; }
}
/* your scare call. R: how far it reaches */
function scareOwner(R) {
  for (const G of grounds) { const q = G.q; if (q.mode !== 'ground' || q.site !== 'own' || !heldBy(G) || q.asleep || q.came || G.d > R + 6) continue;
    if (span() >= BANK.small) { Object.assign(G, { mood: '', anger: 0, stab: null, loot: 0, free: eggDay() + ownBank(G) }); flyOff(q); q.t = 90; P.joy = 12; find('e-owner'); say('It gives way', 'This bank is yours until the owner comes back.', 5); }
    else if (G.mood === 'come' && !G.bluff) { G.bluff = 1; G.tall = -3.5; popup('It hesitates'); } }
}
/* on the map: the ones you have met */
function markGrounds(g, q, label) {
  const met = metGrounds(); for (const G of grounds) { if (!met.includes(G.i) && !test.map.open) continue; const [x, y] = q(G.x, G.z), mine = !heldBy(G); g.fillStyle = mine ? '#d9503f3a' : '#6a4fb03a'; g.strokeStyle = mine ? '#d9503f' : '#6a4fb0'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 13, 0, TAU); g.fill(); g.stroke(); label(mine ? 'Free bank' : 'Taken bank', clamp(x, 90, 810), y - 19, mine ? '#a8352a' : '#4a3590', 16); }
}
test.hunt.kin = 1; TESTS['Hunters, how often'].push(factor(test.hunt, 'kin', 'Owners of a bank'));
NOTES.ground = ['Alone on its bank', 'Finds from Texas suggest that the giant species lived alone and hunted along rivers and streams, like herons, while its smaller relative gathered at lakes. Great blue herons defend good feeding places with raised beak and spread wings. Whether Quetzalcoatlus did the same, or ever attacked its own kind, no fossil shows.', 'jsg', 'heron'];
LINK.jsg = ['University of Texas on Quetzalcoatlus, 2021', 'https://www.jsg.utexas.edu/news/2021/12/worlds-largest-pterosaur-leaped-aloft-to-fly/']; LINK.heron = ['Cornell Lab on the great blue heron', 'https://www.allaboutbirds.org/guide/Great_Blue_Heron/food'];
NOTE_HINT.ground = 'Walk along a bank that belongs to another of your kind.';
FINDS.Events.push(FIND['e-poach'] = ['e-poach', 'Stolen meal', 'Catch something on a bank that belongs to another, and get away unhurt.', group([flier({ hp: 1, stoop: .3 }, {}, .3), 0, 0, 0, .4], [critter('fish'), .5, .1, .9, .5])]);
FINDS.Events.push(FIND['e-owner'] = ['e-owner', 'Now it is mine', 'Drive the owner off its bank with a scare call, from 7.5 m on.', flier({ spread: .85, hp: .9, throat: 1 })]);
