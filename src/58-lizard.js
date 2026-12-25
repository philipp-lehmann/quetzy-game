/* ───────── The monstersaur ─────────
   A slow, tough relative of the Gila monster. Once per nest, in the late afternoon, at dusk or at dawn, one takes the place of a troodontid raid
   and walks straight to the eggs. A single peck does not turn it round. It bites whoever stands in front of its head for too long: the venom
   takes your breath for a while, but never your life. Away from the nest a few lie in the sun in the Mauve Badlands.
   from: metres from the nest where it starts. pace: metres per second. dig: seconds for an egg, eggs: how many it takes at most. hits: pecks it stands, a threat call counts for two
   once you have hit it. gape: seconds of warning before a bite. front: half the angle in front of its head, in radians. reach: metres to a flapling, and to a full-grown animal.
   venom: seconds. drain: stamina per second. floor: it never takes you below this, so you can always launch. hours: when it comes to a nest. */
const MONSTER = { from: 38, pace: 1.3, dig: 6, eggs: 2, hits: 3, gape: 1.1, front: .85, reach: [1.3, 3.1], venom: 40, drain: 1.6, floor: 26, hours: [[4.5, 8], [15.5, 22]], bask: 3 };
{
  const dark = C3('#2b211d'), pink = C3('#d98a5c'), pale = C3('#e2bd8a'), beads = (u, s, a) => smooth(-.12, .22, sin(u * 34) + .9 * sin(s * 4 + u * 21) * smooth(-.6, .5, a) + .5 * sin(u * 71 + s * 3));
  SPEC.mon = { len: 1.6, swim: 1, gait: [.74, .6, 0], pitch: -.05, sp: [[-.98, .07, .02, .018], [-.7, .1, .055, .05], [-.42, .13, .085, .075], [-.2, .155, .1, .08], [.04, .165, .14, .095], [.26, .165, .125, .088], [.41, .18, .085, .07], [.51, .195, .082, .064]].map(q => tubeRow(...q)), tail: 3, neck: 6, piv: [.34, .17],
    legs: [{ x: .1, y: .15, z: -.19, l: [.15, .14, .05], r: [.05, .056, .034, .026, .034], fz: .04, sp: 2.1 }, { x: .11, y: .15, z: .27, l: [.13, .12, .045], r: [.045, .05, .032, .025, .034], fz: .03, fore: 1, sp: 2 }], stride: .3, head: [.51, .195], bite: 1,
    col: (t, u, a, s, k) => { k.copy(dark).lerp(pink, t ? .25 * smooth(.2, .7, sin(u * 20)) : beads(u, s, a)); if (!t) k.lerp(pale, smooth(-.35, -.9, a) * .5); },
    skull: () => { const teeth = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) teeth.push([[s * (.074 - i * .007), -.012, .06 + i * .028, .005], [s * (.072 - i * .007), -.032, .055 + i * .028, .001]]);
      return [bake([{ pts: [[0, 0, -.07, .07, .055], [0, .008, 0, .1, .066], [0, .006, .07, .092, .06], [0, 0, .15, .066, .048], [0, -.006, .22, .036, .03], [0, -.01, .245, .012, .012]], n: 20, m: 12, col: (u, a, s, k) => k.copy(pink).lerp(dark, max(smooth(.5, .72, u), smooth(.1, .6, sin(u * 24 + abs(s) * 3)) * .55)) }, { at: [0, -.016, .08], r: [.07, .012, .12], m: 10, n: 5, col: C3('#8e4a55') }, ...eye(.078, .026, .1, .014, '#5a3a18'), ...spikes(teeth, C3('#efe6cf'), 4)]),
        bake([{ pts: [[0, 0, -.03, .085, .025], [0, -.006, .08, .078, .024], [0, 0, .19, .036, .016], [0, 0, .22, .01, .008]], n: 12, m: 9, col: C3('#3a2c26') }, { at: [0, .016, .08], r: [.06, .008, .1], m: 9, n: 5, col: C3('#9c5560') }])]; }, jaw: [0, -.03, .01] };
}
const lizards = []; // the raider has r.raid
const makeLizard = (x, z, home) => Object.assign(put(new Dino('mon', rand(.95, 1.15)), x, z), { home, mode: 'bask', t: rand(20), hits: 0, gape: 0, warn: 0, cool: 0, tgt: [x, z], eaten: 0, flee: 0, hp: 1 });
const rockSpot = h => { let best = null, top = -9; for (let i = 0; i < 24; i++) { const q = openSpot(h.x, h.z, h.R, 1.2, 120), s = bioAt(...q, 3) - bioAt(...q, 1) + rand(.2); if (s > top) { top = s; best = q; } } return best; };
const lizardLand = { x: PLACES.bad.x, z: PLACES.bad.z, R: 420 };
function addLizards() { for (let i = 0; i < MONSTER.bask; i++) lizards.push(makeLizard(...rockSpot(lizardLand), lizardLand)); }
const lizardRaider = () => lizards.find(r => r.raid && r.mode !== 'leave');
const lizardHour = () => MONSTER.hours.some(([a, b]) => P.hour > a && P.hour < b);
/* in place of a troodontid: true if one has set out */
function lizardRaid() {
  if (!nest || nest.lizard || nest.t < nest.T * .15 || !lizardHour()) return false; const s = NESTS[nest.site]; let best = null, low = 1e9;
  for (let i = 0; i < 24; i++) { const a = rand(TAU), R = MONSTER.from * (i > 14 ? .75 : 1), x = nest.x + sin(a) * R, z = nest.z + cos(a) * R, h = heightAt(x, z), off = abs(h - heightAt(nest.x, nest.z)) + (h < .1 ? 20 : 0) + (frustum.containsPoint(T0.set(x, h + .3, z)) ? 3 : 0) + max(0, 14 - hypot(x - P.pos.x, z - P.pos.z)) - bioAt(x, z, 1); if (off < low) { low = off; best = [x, z]; } }
  const r = makeLizard(...best, null); r.raid = 1; r.mode = 'come'; r.yaw = atan2(nest.x - best[0], nest.z - best[1]); lizards.push(r); nest.lizard = 1; return true;
}
/* a peck lands, from you or from your mate */
function peckLizard(r, by) {
  r.hits++; r.gape = 0; if (by === 'mate' || r.hits >= MONSTER.hits || abs(angDiff(r.yaw, atan2(P.pos.x - r.pos.x, P.pos.z - r.pos.z))) > MONSTER.front) r.warn = 0; /* from the front it still bites */ snd.thud(.25); snd.rasp(.5); if (r.hits >= MONSTER.hits) turnLizard(r, by); else { r.shy = 1.1; if (by === 'you') popup(r.hits === 1 ? 'Its hide is tough. Keep at it' : 'One more'); }
}
function turnLizard(r, by) { if (r.mode === 'leave') return; r.mode = 'leave'; r.t = 40; r.gape = 0; r.away = 0; if (by === 'you') { popup('It has had enough'); if (r.raid) find('e-lizard'); } }
function scareLizards(R) { for (const r of lizards) if (r.mode !== 'leave' && hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) < R) { if (r.hits > 0) { r.hits += 2; if (r.hits >= MONSTER.hits) turnLizard(r, 'you'); } else { r.shy = 2.5; popup('It only hisses back'); snd.hiss(.5); } } }
const dropLizard = r => { r.gone = 1; scene.remove(r.g); r.f.geo.dispose(); };
function clearLizards() { for (let i = lizards.length - 1; i >= 0; i--) if (lizards[i].raid) dropLizard(lizards.splice(i, 1)[0]); else Object.assign(lizards[i], { mode: 'bask', hits: 0, warn: 0, cool: 3 }); P.venom = 0; }

function stepLizard(r, dt) {
  const p = r.pos, px = p.x, pz = p.z, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), dir = atan2(dx, dz), on = P.mode === 'ground' && P.hp > 0 && !P.swim && mode === 'play' && !dance && abs(P.pos.y - me.hs * kOf() - p.y) < 3; r.pd = d; r.t -= dt; r.cool = max(0, r.cool - dt); r.shy = max(0, (r.shy || 0) - dt); r.jawA = damp(r.jawA, r.warn > 0 ? 1 : r.mode === 'eat' ? .3 + .3 * sin(r.tm * 9) : 0, 12, dt);
  const near = on && d < lerp(...MONSTER.reach, P.grow) * r.k, ahead = near && abs(angDiff(r.yaw, dir)) < MONSTER.front;
  if (r.warn > 0) { // mouth open, head up, turning after you: step aside
    r.v = damp(r.v, 0, 8, dt); r.np = damp(r.np, .35, 8, dt); r.yaw += clamp(angDiff(r.yaw, dir), -.7 * dt, .7 * dt); r.warn -= dt; if (!ahead) r.off = (r.off || 0) + dt; if (r.off > .35 || !on) { r.warn = 0; r.cool = 1.2; }
    else if (r.warn <= 0) { r.warn = 0; r.cool = 6; r.np = -.2; if (P.invul <= 0) { snd.chomp(); shake = max(shake, .2); rumble(.5, .3, 200); P.venom = MONSTER.venom; P.hurtT = .45; note('mon'); say('Bitten', 'The venom takes your breath. It wears off in less than a minute.', 5); } }
  } else if (ahead && r.cool <= 0 && r.mode !== 'leave' && !(r.mode === 'bask' && d > lerp(...MONSTER.reach, P.grow) * r.k * .62)) { r.warn = MONSTER.gape; r.off = 0; snd.hiss(.8); note('mon'); hint('lizard', 'It gapes at you. Step behind it, then strike.', 8); }
  else if (r.mode === 'leave') { const o = r.raid && nest ? nest : P.pos; r.np = damp(r.np, 0, 3, dt); if (r.raid) { const a = atan2(p.x - o.x, p.z - o.z); r.walk(dt, p.x + sin(a) * 20, p.z + cos(a) * 20, MONSTER.pace * 1.9, 2.5); if (r.t < 0 || hypot(p.x - o.x, p.z - o.z) > 62) return false; } else { const a = dir + PI; r.walk(dt, p.x + sin(a) * 20, p.z + cos(a) * 20, MONSTER.pace * 1.7, 2.5); if (d > 24 || r.t < 0) { r.mode = 'bask'; r.hits = 0; r.t = rand(30, 60); r.tgt = [p.x, p.z]; } } }
  else if (r.shy > 0) { r.v = damp(r.v, 0, 9, dt); r.np = damp(r.np, -.3, 8, dt); }
  else if (r.mode === 'come' || r.mode === 'eat') {
    if (!nest) { r.mode = 'leave'; r.t = 25; } else {
      const l = hypot(nest.x - p.x, nest.z - p.z); if (l > 1.5) { r.mode = 'come'; r.walk(dt, nest.x, nest.z, MONSTER.pace, 1.6); r.np = damp(r.np, .1 * sin(r.tm * 2.2), 3, dt); r.dig = 0; if ((r.rus = (r.rus || 0) - dt) < 0) { r.rus = rand(.5, 1); if (bioAt(p.x, p.z, 1) > .25) dust.puff(p.x, p.y + .35, p.z, 2, { size: .3, spread: .4, v: .5, up: .9 }); snd.rustle(.55 * clamp(1 - d / 40)); } if (d < 45) { hint('monster', 'Something low pushes through towards the eggs', 60); } }
      else { r.mode = 'eat'; r.v = damp(r.v, 0, 6, dt); r.np = damp(r.np, -.5, 5, dt); r.dig = (r.dig || 0) + dt; if (r.dig > MONSTER.dig) { r.dig = 0; nest.eggs--; r.eaten++; popup('A monstersaur ate an egg'); snd.gulp(); if (r.eaten >= MONSTER.eggs || nest.eggs <= 0) { r.mode = 'leave'; r.t = 40; } } } }
  } else { // out in the sun, flat on the ground. At night it lies still too
    const l = hypot(r.tgt[0] - p.x, r.tgt[1] - p.z); if (r.t < 0) { r.t = rand(25, 70); if (light > .3 && Math.random() < .6) { const q = openSpot(p.x, p.z, 16, 1.2, 120); if (hypot(q[0] - r.home.x, q[1] - r.home.z) < r.home.R) r.tgt = q; } }
    if (l > .8 && r.t > 4) { r.walk(dt, r.tgt[0], r.tgt[1], .55, 1.4); r.np = damp(r.np, .06, 2, dt); } else { r.v = damp(r.v, 0, 3, dt); r.np = damp(r.np, on && d < 7 ? .25 : .02 + .04 * sin(r.tm * .7), 2, dt); r.ny = damp(r.ny, on && d < 7 ? clamp(angDiff(r.yaw, dir), -.7, .7) : 0, 3, dt); }
  }
  if (r.mode !== 'bask') r.ny = damp(r.ny, sin(r.wph * TAU) * .12, 5, dt);
  const run = hypot(p.x - px, p.z - pz), rise = heightAt(p.x, p.z) - heightAt(px, pz); if (run > .001 && rise / run > 1.4) { p.x = px; p.z = pz; r.yaw += 1.6 * dt; }
  r.sit = damp(r.sit || 0, r.mode === 'bask' && r.v < .1 ? 1 : 0, 3, dt); r.step(dt); return true;
}
function stepLizards(dt) {
  for (let i = lizards.length - 1; i >= 0; i--) if (!stepLizard(lizards[i], dt)) dropLizard(lizards.splice(i, 1)[0]);
  if (!(P.venom > 0)) return; P.venom = max(0, P.venom - dt * (mode === 'sleep' ? 8 : 1)); if (mode === 'sleep') return; // sleep it off
  const F = MONSTER.floor, was = min(P.breath ?? P.stam, P.stam); P.stam = P.stam > F ? max(F, was - (was > F ? MONSTER.drain * dt : 0)) : P.stam; P.breath = P.stam; if (P.crouch > .05 && P.crouch < 1 && P.mode === 'ground') P.crouch -= dt * .75; // no breath comes back, and vaulting takes longer
  if (!P.venom) { P.breath = undefined; popup('The venom has worn off'); }
}
/* its place in the lists */
NOTES.mon = ['A lizard, not a snake', 'Vipers and cobras belong to a group that spread only after the dinosaurs. Relatives of the Gila monster were there: their fragments turn up in many rocks of this age in western North America, though none is known from this valley. One from Mongolia, Estesia, had grooves for venom in its teeth. Venom in this one, and its taste for your eggs, are guesses. Living Gila monsters do dig up eggs.', 'mon'];
LINK.mon = ['Study of a monstersaur from Utah', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12201607/'];
HERDS.mon = { n: 'Monstersaurs', list: lizards, home: () => lizardLand, make: () => makeLizard(...rockSpot(lizardLand), lizardLand) };
FINDS.Animals.splice(6, 0, FIND.mon = ['mon', 'Monstersaur', 'Lies in the sun in the Mauve Badlands, and comes for eggs at dusk.', animal('mon', { np: .15, jaw: .5 })]);
FINDS.Events.push(FIND['e-lizard'] = ['e-lizard', 'Thick skin', 'Turn a monstersaur away from your nest.', animal('mon', { np: .3, jaw: 1 })]);
