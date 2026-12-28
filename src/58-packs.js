/* ───────── Troodontids that live in the valley ─────────
   Small packs, each with a home under a few trees, where the ferns are not too thick to see them. In the morning and towards evening they forage, at midday they lie in the shade with one on watch, and at night they roam and may hunt you.
   What they do about you depends on your size. By day they leave a healthy animal alone, unless it is small and gives them a reason.
   packs: how many. size: animals in one. apart: metres between two homes. clear: metres from where you hatch. roam: how far from home they forage by day, and at night. rest: hours of the midday rest.
   small, large: wingspans in metres. Below the first they are curious, above the second they run. notice: metres at which they see you: while you stalk, stand, walk, run. keep: the distance they hold from you: small, about their size.
   nip: damage by day, to a flapling and to a grown animal. again: seconds until the same pack tries again. gang: seconds they are angry after you struck one, while you are small. calls: from how far away they come to hunt you at night. shy: days a pack stays away from you after one of them was killed. */
const PACK = { packs: 4, size: [2, 4], apart: 700, clear: 420, roam: [55, 110], rest: [10.5, 15.5], small: 4, large: 6, notice: [9, 17, 24, 34], keep: [8, 19], nip: [8, 5], again: 45, gang: 9, calls: 330, shy: 1.5 };
SPEC.troo.curl = [1.3, 1.4]; // asleep they curl up like a bird, as a small relative from China was found
const packs = [], troos = [];
const packWord = () => P.hour > PACK.rest[0] && P.hour < PACK.rest[1] ? 'rest' : P.hour > 20.5 || P.hour < 4.8 ? 'night' : 'forage';
const makeTroo = g => { const [x, z] = openSpot(...g.home, 9, .5, 160); return Object.assign(put(new Dino('troo', rand(.92, 1.15)), x, z), { pack: g, mode: 'forage', hp: 1, flee: 0, t: rand(6), tgt: [x, z], a: rand(TAU), scr: 0 }); };
/* somewhere near x, z where the ground is fairly open */
function clearing(x, z, R) { let best = null, low = 9; for (let i = 0; i < 9; i++) { const q = openSpot(x, z, R, .8, 120), s = bioAt(...q, 1); if (s < low) { low = s; best = q; } } return best; }
/* homes: dry ground with shade, the same for the same valley, and none near a nest site or a roost */
function addPacks() {
  const r = rng((VALLEY || 11) * 13 + 5), safe = Object.values(PLACES).filter(p => p.roost), found = [];
  for (let i = 0; i < 1500; i++) {
    const a = r() * TAU, d = PACK.clear + 60 + r() * 1900, x = PLACES.start.x + cos(a) * d, z = PLACES.start.z + sin(a) * d, h = heightAt(x, z); if (h < 1 || h > 90 || abs(x) > PLAY - 200 || abs(z) > PLAY - 200 || hypot(...gradAt(x, z, 14)) > .25) continue;
    if (siteSafe(x, z) || safe.some(p => hypot(p.x - x, p.z - z) < 260) || colony && hypot(colony.x - x, colony.z - z) < 260) continue; let shade = 0; trunksNear(x, z, 9, () => { shade++; }); found.push([min(shade, 3) * .4 - abs(bioAt(x, z, 1) - .25) * 1.6 - d / 3500, x, z]);
  }
  found.sort((a, b) => b[0] - a[0]); for (const [, x, z] of found) { if (packs.length >= PACK.packs) break; if (packs.every(g => hypot(g.home[0] - x, g.home[1] - z) > PACK.apart)) packs.push({ home: [x, z], mid: [x, z], t: 0, up: 0, wait: 0, angry: 0, shy: 0 }); }
  for (const g of packs) { const n = max(1, round((PACK.size[0] + r() * (PACK.size[1] - PACK.size[0])) * min(1, .4 + .6 * CLIMATE.herds))); for (let i = 0; i < n; i++) troos.push(makeTroo(g)); }
}
HERDS.troo = { n: 'Troodontids', max: 40, list: troos, home: r => r.pack, make: makeTroo };
const ofPack = g => troos.filter(r => r.pack === g);
/* everyone up and away, or up and at you */
function alarm(g, secs) { g.up = max(g.up, secs); }
function breakUp(g, secs = 6) { alarm(g, 14); for (const r of ofPack(g)) if (r.mode !== 'flee') { r.mode = 'flee'; r.t = secs + rand(2); r.veer = rand(-.6, .6); } }
/* you struck one of them. c: which */
function packStruck(c) {
  const g = c.pack; if (!g || raiders.includes(c)) return; alarm(g, 20); if (span() < PACK.small + 1 && ofPack(g).length > 1) { g.angry = PACK.gang; g.wait = 0; for (const r of ofPack(g)) if (r !== c) r.mode = 'look'; hint('gang', 'The others turn on you. Hold Q to scare them, or get away.', 20); } else breakUp(g);
}
/* at night: one of the closest pack comes for you, or nobody if there is none around */
function packHunter() {
  let best = null, low = PACK.calls; for (const r of troos) { const d = hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z); if (d < low && r.mode !== 'flee' && !(r.pack.shy > eggDay())) { low = d; best = r; } }
  if (!best) return null; troos.splice(troos.indexOf(best), 1); rise(best, .016); best.doze = 0; return Object.assign(best, { hp: 1, flee: 0, grab: 0, t: low / 7 + rand(2, 6), a: atan2(best.pos.z - P.pos.z, best.pos.x - P.pos.x) });
}
/* true if one of the night hunters belongs to a pack and goes back to it */
function backToPack(r) { if (!r.pack) return false; Object.assign(r, { hp: 1, flee: 0, egg: 0, mode: 'forage', t: rand(3), tgt: r.pack.home.slice() }); r.g.visible = true; troos.push(r); return true; }
function calmPacks() { for (const g of packs) { g.up = g.wait = g.angry = g.shy = 0; } for (const r of troos) { r.mode = 'forage'; r.flee = 0; const [x, z] = openSpot(...r.pack.home, 9, .5, 160); put(r, x, z); r.tgt = [x, z]; } }

function stepTroo(r, i, n, dt) {
  const g = r.pack, p = r.pos, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), dir = atan2(dx, dz), word = packWord(), px = p.x, pz = p.z; r.pd = d; r.t -= dt; r.jawA = damp(r.jawA, r.gape || 0, 12, dt); r.gape = 0;
  if (d > 650) { r.v = 0; r.step(dt); return; } // far away they simply stand where they were
  const alive = mode === 'play' && P.hp > 0 && !dance, onFoot = P.mode === 'ground' && !P.swim, s = span(), size = s < PACK.small ? 0 : s < PACK.large ? 1 : 2, low = alive && !onFoot && P.agl < 14, awake = !(r.doze > .3), sees = alive && (onFoot ? d < PACK.notice[P.stalk > .5 ? 0 : 1 + gaitNow()] * (awake ? 1 : .55) * (size === 2 ? 1.15 : 1) : low && d < 30);
  const rex = rexes.find(q => hypot(q.pos.x - p.x, q.pos.z - p.z) < 42), from = rex ? atan2(rex.pos.x - p.x, rex.pos.z - p.z) : dir;
  if (r.flee > 0 || rex) { // struck, scared by a call, or a tyrannosaur
    r.flee -= dt; rise(r, dt); r.np = damp(r.np, 0, 5, dt); r.walk(dt, p.x - sin(from + (r.veer || 0)) * 20, p.z - cos(from + (r.veer || 0)) * 20, 7.6, 5); r.mode = 'forage'; r.t = 0; r.tgt = g.home.slice(); if (r.flee > 0 && d > 60) r.flee = 0; if (rex) alarm(g, 8);
  } else if (r.mode === 'flee') { rise(r, dt); r.np = damp(r.np, .05, 5, dt); r.walk(dt, p.x - sin(dir + (r.veer || 0)) * 20, p.z - cos(dir + (r.veer || 0)) * 20, 7.2, 5); if (r.t < 0 || d > 75) { r.mode = 'forage'; r.t = 0; } }
  else if (harks(r, dt)) alarm(g, 5);
  else if (packLured(r, g, dt, size === 2 && sees)) { if (d < 60) note('troo'); }
  else if (sees || g.angry > 0 && d < 40 && alive && onFoot) {
    if (!awake || g.up <= 0) { if (d < 40) snd.squeal(); alarm(g, 10); } alarm(g, 5); rise(r, dt); if (d < 60) note('troo');
    const why = size === 0 && onFoot && P.invul <= 0 && !nest && !homeSafe(P.pos.x, P.pos.z) && !raptors.length && !(rung().calm && word === 'night') && (P.catch || loaded() || P.hp < 45 || P.limp > 0), mine = packLead(g) === r;
    if (size === 2 && g.angry <= 0 && (onFoot || low)) breakUp(g);
    else if ((g.angry > 0 || why) && g.wait <= 0 && mine && onFoot) { // a feint first, then a nip
      if (r.mode !== 'dash') { r.mode = 'dash'; r.wind = .7; snd.rasp(.8); rumble(.15, .2, 120); hint('nip', 'They test you. Strike, or hold Q to scare them.', 25); }
      if (r.wind > 0) { r.wind -= dt; r.gape = .9; r.v = damp(r.v, 0, 8, dt); r.np = damp(r.np, .25, 9, dt); r.yaw += clamp(angDiff(r.yaw, dir), -1, 1) * 6 * dt; }
      else { r.np = damp(r.np, -.1, 6, dt); r.gape = .4; r.walk(dt, P.pos.x, P.pos.z, 6.4, 4.5); if (d < 1 + .8 * kOf()) { if (P.invul <= 0) { hurt(lerp(...PACK.nip, P.grow), 'Troodontids pulled you down', 'caught'); P.invul = max(P.invul, .8); snd.chomp(); } g.wait = g.angry > 0 ? 1.6 : PACK.again; r.mode = 'flee'; r.t = 1.4; r.veer = rand(-.5, .5); } }
    } else { // keeps its distance and looks at you
      r.mode = 'look'; const R = PACK.keep[min(size, 1)] + i * 1.2, a = dir + PI + sin(r.tm * .23 + i * 2) * .5, tx = P.pos.x + sin(a) * R, tz = P.pos.z + cos(a) * R, off = size === 0 ? abs(d - R) > 2 : d < R - 3;
      if (off) { r.walk(dt, tx, tz, d < R - 3 ? 4.6 : 1.9, 4); r.np = damp(r.np, .05, 4, dt); } else { r.v = damp(r.v, 0, 6, dt); r.yaw += clamp(angDiff(r.yaw, dir), -1, 1) * 2.5 * dt; r.np = damp(r.np, .3 + .12 * sin(r.tm * 3.1 + i), 4, dt); r.ny = damp(r.ny, .35 * sin(r.tm * .9 + i * 2), 3, dt); }
    }
  } else if (word === 'rest' && g.up <= 0) { // side by side in the shade. One stays on its feet
    const a = i * 2.4 + .4, R = i ? 1.15 : 0, tx = g.home[0] + cos(a) * R, tz = g.home[1] + sin(a) * R, l = hypot(tx - p.x, tz - p.z), watch = n > 1 && floor(P.hour / .8) % n === i, wx = g.home[0] + cos(a) * 3.4, wz = g.home[1] + sin(a) * 3.4, m = watch ? hypot(wx - p.x, wz - p.z) : l; r.mode = 'rest';
    if (m > .5 && !(r.doze > .05 && m < 1.4)) { rise(r, dt); r.walk(dt, watch ? wx : tx, watch ? wz : tz, clamp(m, .7, m > 25 ? 3.4 : 1.7), 3); r.np = damp(r.np, 0, 3, dt); r.ny = damp(r.ny, 0, 3, dt); }
    else { r.v = damp(r.v, 0, 6, dt); if (watch) { rise(r, dt); r.np = damp(r.np, .25, 2, dt); r.ny = damp(r.ny, .7 * sin(r.tm * .45), 2, dt); } else { r.doze = damp(r.doze || 0, 1, 1.4, dt); r.side2 = i % 2 ? 1 : -1; r.np = damp(r.np, 0, 3, dt); r.ny = 0; } }
  } else forageTroo(r, g, i, word, dt);
  trunksNear(p.x, p.z, 2, (x, y, z, s0, R) => { const ex = p.x - x, ez = p.z - z, l = hypot(ex, ez), q = R + .35; if (l < q && l > .01) { p.x += ex / l * (q - l); p.z += ez / l * (q - l); } });
  const h0 = heightAt(px, pz), h1 = heightAt(p.x, p.z), run = hypot(p.x - px, p.z - pz); if (h1 < -.2 && h1 < h0 || run > .001 && (h1 - h0) / run > 1.2) { p.x = px; p.z = pz; r.yaw += 2.5 * dt; r.t = min(r.t, .2); r.tgt = g.home.slice(); } r.step(dt);
}
const packLead = g => { let best = null, low = 1e9; for (const r of troos) if (r.pack === g && r.mode !== 'flee' && !(r.flee > 0) && r.pd < low - (best?.mode === 'dash' ? 4 : 0)) { low = r.pd; best = r; } return best; };
/* wandering, scratching in the ground, and running down whatever small animal is about */
function forageTroo(r, g, i, word, dt) {
  const p = r.pos; rise(r, dt); r.mode = 'forage'; r.ny = damp(r.ny, 0, 3, dt); const q = r.quarry;
  if (q) { const l = hypot(q.pos.x - p.x, q.pos.z - p.z); q.fleeing = max(q.fleeing || 0, .6); r.np = damp(r.np, -.25, 5, dt); r.walk(dt, q.pos.x, q.pos.z, 6.6, 6); r.after -= dt; if (l < .8 && !q.gone && !q.caught) { q.gone = 1; r.scr = 1.6; r.hungry = 40; snd.squeal(); r.quarry = null; } else if (r.after < 0 || q.gone || q.caught || l > 26) { r.quarry = null; r.hungry = 14; } return; }
  r.hungry = (r.hungry ?? rand(4, 12)) - dt; if (r.hungry < 0 && r.pd < 130) { r.hungry = 3; let low = 13; for (const c of critters) if ((c.kind === 'lizard' || c.kind === 'mammal' || c.kind === 'multi') && !c.gone && !c.caught && !c.off) { const l = hypot(c.pos.x - p.x, c.pos.z - p.z); if (l < low) { low = l; r.quarry = c; r.after = 5; } } if (r.quarry) return; }
  const l = hypot(r.tgt[0] - p.x, r.tgt[1] - p.z); if (r.scr > 0) { r.scr -= dt; r.v = damp(r.v, 0, 6, dt); r.np = damp(r.np, -1.25 + .16 * sin(r.tm * 7), 6, dt); if (r.pd < 60 && Math.random() < dt * 2.5) dust.puff(p.x + sin(r.yaw) * .7, p.y + .05, p.z + cos(r.yaw) * .7, 1, { size: .3, spread: .2, v: .7 }); }
  else if (l > .8) { const far = l > 22; r.walk(dt, ...r.tgt, far ? 3.4 : word === 'night' ? 2 : 1.3, 2.5); r.np = damp(r.np, .02, 2, dt); }
  else { r.v = damp(r.v, 0, 5, dt); r.np = damp(r.np, .15, 2, dt); }
  if (r.t < 0) { r.t = rand(4, 10); if (l < 2 && Math.random() < .6) r.scr = rand(1.5, 4); else r.tgt = openSpot(...g.mid, 9, .5, 160); }
}
function stepPacks(dt) {
  for (const g of packs) {
    g.up = max(0, g.up - dt); g.wait = max(0, g.wait - dt); g.angry = max(0, g.angry - dt); if ((g.t -= dt) < 0) { g.t = rand(35, 70); g.mid = clearing(...g.home, PACK.roam[packWord() === 'night' ? 1 : 0]); }
    const list = ofPack(g); list.forEach((r, i) => stepTroo(r, i, list.length, dt));
  }
}
NOTES.troo[1] = 'Known here only from scraps that nobody could name. Relatives from further north probably ate plants as well as small animals. Whether they were about by day or night is uncertain: eye bones hint at the night. The shine in their eyes is borrowed from crocodilians and night hunters of today. Mei long, a small relative from China, was found curled up in its sleep like a bird, and so they sleep here. Living in packs, resting at midday and raiding nests are guesses. So is the swimming, though tracks show that other meat-eating dinosaurs swam.';
FIND.troo[2] = 'Lives in small packs under the trees. Out early and late, and at night.';
FINDS.Events.push(FIND['e-siesta'] = ['e-siesta', 'Midday rest', 'Watch troodontids asleep in the shade without waking them.', animal('troo', { doze: 1 })]);
