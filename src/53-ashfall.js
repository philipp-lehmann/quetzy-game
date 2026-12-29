/* ───────── The mountain heaves: falling ash, glowing pieces and shelter ─────────
   Every few minutes in the ash years the ground trembles, animals run and birds go up. Half a minute later hot ash falls in one part of the valley. It hurts slowly in the open.
   Nothing in the game says where to go. The small animals run to shelter, or to the side the wind spares.
   every: seconds of play between two of them. settle: seconds lived in this generation before the first. again: least seconds after you were loaded or born. warn: seconds of warning. last: seconds it falls. fade: seconds to begin and to end.
   R: radius of the part it falls on, edge: least and most metres from you to its spared side, against the wind. pace: share of the warning you need to walk or fly out.
   hurt: health per second in the thick of it. first: the same for the first, second and all later ones, as a share. near: metres to shelter for the first one. patient: seconds it waits for you to come near shelter.
   The flakes and the glowing pieces are counted in 53-ash.js, and low graphics get half of both. veil: puffs in the cloud that carries it, half on low graphics. dark: how much daylight it takes, haze: how much thicker the air gets. loud: its patter. */
const FALL = { every: [200, 320], settle: 240, again: 100, warn: 30, last: [24, 34], fade: 7, R: 430, edge: [55, 190], pace: .6, hurt: 1.5, first: [.4, .7, 1], near: 110, patient: 420, veil: 46, dark: .5, haze: 14, loud: .05 };
/* The shelter test. dirs, far: directions and distances in metres at which the land around you is looked at. hide: share of the sky that has to be hidden. lee: how much more the side counts that the ash comes from. keep: once you are in shelter, this share of it is enough, so a step aside does not put you back in the open. slope: steepest ground it looks for, metres up per metre. */
const SHELTER = { dirs: 12, far: [5, 10, 17, 27, 42], hide: .3, lee: .8, keep: .7, slope: 1.2 };
const heave = { on: 0, t: 0, wait: 200, x: 0, z: 0, k: 1, ang: 0, last: 30, here: 0, dim: 0, safe: '', safeT: 0, told: 0, late: 0, run: 0, sore: 0, thud: 0, felt: 0 }; // on: 1 the warning, 2 the fall. ang: where the wind goes, kept until it is over. here: how thick it is where you are

/* the share of the sky that rock and earth hide at a point, the side the ash comes from counting more */
function hiddenSky(x, z, ang) {
  const h = max(heightAt(x, z), 0) + 1; let s = 0; for (let i = 0; i < SHELTER.dirs; i++) { const a = i / SHELTER.dirs * TAU, c = sin(a), q = cos(a); let m = 0; for (const r of SHELTER.far) m = max(m, (heightAt(x + c * r, z + q * r) - h) / r); s += m * m / (1 + m * m) * (1 - SHELTER.lee * cos(a - ang)); } return s / SHELTER.dirs;
}
/* 'fall' behind a waterfall, 'ledge' on one of the shelves, 'rock' in a gully or below a wall, '' in the open */
function shelterAt(x, z, ang = heave.ang, need = SHELTER.hide) {
  if (falls.some(f => hypot(f.hit.x - x, f.hit.z - z) < 8 && (x - f.hit.x) * f.ux + (z - f.hit.z) * f.uz > -.5)) return 'fall';
  if (shelves.some(s => hypot(s.x - x, s.z - z) < LEDGE.R + 3)) return 'ledge';
  return hiddenSky(x, z, ang) > need ? 'rock' : '';
}
/* the same for you: in deep water you duck under, and in the air there is no shelter */
const shelterNow = () => P.mode !== 'ground' ? '' : P.swim || heave.safe === 'water' && P.depth > SWIM.deep * kOf() * .7 ? 'water' : shelterAt(P.pos.x, P.pos.z, heave.ang, SHELTER.hide * (heave.safe ? SHELTER.keep : .92));
/* the closest shelter within R metres that you can stand in, or water deep enough to swim */
function shelterNear(x, z, R, ang = heave.ang, k = kOf(), wet = true) {
  for (let r = 0; r <= R; r += 8) { const n = max(1, round(r * TAU / 8)); for (let j = 0; j < n; j++) { const a = j / n * TAU, X = x + sin(a) * r, Z = z + cos(a) * r, h = heightAt(X, Z); if (h < -SWIM.deep * k - .1) { if (wet) return { x: X, z: Z, d: r, kind: 'water' }; continue; } if (h < .05 || hypot(...gradAt(X, Z, 2)) > SHELTER.slope) continue; const kind = shelterAt(X, Z, ang); if (kind) return { x: X, z: Z, d: r, kind }; } } return null;
}
/* how thick it falls at a point right now, 0 to 1 */
const ashOver = (x, z) => heave.on === 2 ? smooth(FALL.R, FALL.R - 60, hypot(x - heave.x, z - heave.z)) * smooth(0, FALL.fade, heave.t) * smooth(heave.last, heave.last - FALL.fade, heave.t) : 0;
/* true while the open ground around you is no place to lie down */
const ashOnYou = () => heave.on === 2 && ashOver(P.pos.x, P.pos.z) > .05 && !shelterNow();

function calmHeave() { heave.on = heave.t = heave.here = heave.late = 0; heave.safe = ''; heave.wait = rand(FALL.again, FALL.again + 80); }
/* not while something else has you: a hunter, a dance, a nest, a wound that could end it */
const mayHeave = () => ERUPTS && !staged && !impact.on && !gap.on && (P.play === 'endless' || P.gen >= climateGen) && P.hp > 45 && !(P.invul > 3) && !nest && !dance && !P.fight && !P.catch && !P.tumble && !P.bane && !hunted() && (P.stats.lived?.[P.gen - 1] || 0) > FALL.settle;
const climateGen = LADDER.indexOf('ash') + 1;
function stepHeave(dt) {
  const h = heave; if (mode === 'title') { h.on = h.here = h.dim = 0; return; } const live = mode === 'play' || mode === 'sleep';
  if (!h.on && live && (h.wait -= dt) < 0) {
    if (!mayHeave()) h.wait = 4; else if (!P.flags.heaves && h.late < FALL.patient && !(P.mode === 'ground' && shelterNear(P.pos.x, P.pos.z, FALL.near, atan2(wind.x, wind.z)))) { h.wait = 5; h.late += 5; } else startHeave();
  }
  if (h.on) h.t += dt;
  if (h.on === 1) { if (h.t < 3.5 && live) { if (!steady.matches) shake = max(shake, .2 * smooth(3.5, 1.5, h.t)); } if (live && h.t > h.run && h.run < 24) { h.run += 7; scatterHeave(); } if (h.t > FALL.warn) { h.on = 2; h.t = 0; } }
  else if (h.on === 2 && h.t > h.last) { h.on = 0; h.late = 0; h.wait = rand(...FALL.every); if (live && P.hp > 0 && !staged) P.flags.heaves = (P.flags.heaves || 0) + 1; if (live && h.felt) note('ashfall'); }
  const over = ashOver(P.pos.x, P.pos.z); if (h.on && (h.safeT -= dt) < 0) { h.safeT = .25; h.safe = shelterNow(); } else if (!h.on) h.safe = '';
  h.here = damp(h.here, over, 1.6, dt); h.dim = damp(h.dim, over * (h.safe ? .6 : 1), 1, dt); if (over > .3) h.felt = 1; if (!live || P.hp <= 0) return;
  if (mode === 'sleep' && h.on && !h.safe && hypot(P.pos.x - h.x, P.pos.z - h.z) < FALL.R + 40 && (h.on === 1 || over > .05)) { const inv = P.invul; wake(h.on === 1 ? 'The ground trembles' : 'Hot ash falls on you'); P.invul = inv; }
  if (over < .05) return;
  if (h.safe) { h.told += dt; if (h.told > 2 && over > .5 && h.told < 1e3) { h.told = 1e4; popup(h.safe === 'water' ? 'The water keeps the ash off you.' : 'The ash does not reach you here.', 3); } return; }
  if (h.told < 1e3) h.told = 0; const d = FALL.hurt * h.k * over * ease().hurt * test.use.hurt * dt; if (!(d > 0)) return; P.hp -= d; P.cause = 'Hot ash fell on you in the open'; P.how = 'weak'; P.hurtT = max(P.hurtT || 0, .3 * over); hint('ashfall', 'Hot ash falls on you.', 25);
  if ((h.sore -= dt) < 0) { h.sore = rand(5, 9); snd.cry(.12); } if (P.hp <= 0) die();
}
/* o: for scenes, { edge, warn, k } */
function startHeave(o = {}) {
  const h = heave, w = hypot(wind.x, wind.z) || 1, u = [wind.x / w, wind.z / w], k = kOf(), air = P.mode === 'air', p = air ? [P.pos.x + P.vel.x * 3, P.pos.z + P.vel.z * 3] : [P.pos.x, P.pos.z];
  const speed = air ? 13 : P.swim ? paddleSpeed(k, 0) : 3.1 * (.66 + .34 * k) * (1 - .38 * (P.lame || 0)), edge = o.edge ?? clamp(speed * FALL.warn * FALL.pace * (air ? .8 : 1.4), ...FALL.edge); // on foot: a little faster than a walk
  Object.assign(h, { on: 1, t: FALL.warn - (o.warn ?? FALL.warn), ang: atan2(u[0], u[1]), x: p[0] + u[0] * (FALL.R - edge), z: p[1] + u[1] * (FALL.R - edge), k: o.k ?? FALL.first[min(P.flags.heaves || 0, FALL.first.length - 1)], last: rand(...FALL.last), told: 0, run: 0, sore: 2, felt: 0, safe: '', safeT: 0 });
  weather.next = max(weather.next, FALL.warn + h.last + 8); // the wind keeps its side until it is over
  ember.wait = max(ember.wait, h.last + FALL.warn + 20); ember.t = ASH.blast; snd.thunder(.8, .4); rumble(.7, .4, 1400); popup('The ground trembles', 3); uproar('heave', P.pos.x, P.pos.z); for (const l of [raptors, raiders, troos]) for (const r of l) if (!r.dead) r.flee = max(r.flee || 0, 9);
}
/* Small animals and birds near you make off, to the closest shelter or out of it against the wind. So they show the way */
function scatterHeave() {
  const h = heave, p = P.pos, s = shelterNear(p.x, p.z, 130, h.ang, kOf(), false), to = c => s && hypot(s.x - c.x, s.z - c.z) > 3 ? atan2(s.x - c.x, s.z - c.z) : h.ang + PI, run = c => { c.fleeing = 4.5; c.flushed = 1; c.aware = .3; c.yaw = to(c.pos) + rand(-.2, .2); };
  for (const c of critters) if (!c.lies && !c.caught && !c.gone && !KIND[c.kind].still && !KIND[c.kind].wet && !c.herd && !c.dino && hypot(c.pos.x - p.x, c.pos.z - p.z) < 70) run(c);
  if (P.mode === 'ground' && !P.swim && h.run < 22) for (let i = 0; i < 2; i++) { const a = to(p) + PI + rand(-1, 1), d = rand(5, 9), x = p.x + sin(a) * d, z = p.z + cos(a) * d; if (heightAt(x, z) > .3) run(addCritter(pick(['mammal', 'lizard']), x, z)); } // they come from behind and pass you
  const a = camYaw + rand(-.6, .6), d = rand(26, 44); startled.go(p.x + sin(a) * d, p.z + cos(a) * d, h.ang + PI);
}

/* The cloud that carries it: it leaves the column, comes over with the wind and hangs there as a dark veil. Called by drawClouds() like plume() */
const veilFar = cp => heave.on ? (heave.x - cp.x) ** 2 + (250 - cp.y) ** 2 + (heave.z - cp.z) ** 2 : 1e12;
function ashVeil(n) {
  const h = heave, cp = camera.position, N = qNow > 0 ? FALL.veil : FALL.veil / 2, X = puffP.array, S = puffS.array, T = G.uTime.value, come = h.on === 1 ? smooth(0, FALL.warn, h.t) : 1, go = h.on === 2 ? smooth(h.last, h.last - FALL.fade, h.t) : smooth(0, 6, h.t), low = h.on === 2 ? smooth(0, FALL.fade, h.t) : 0, g = max(heightAt(h.x, h.z), 0); plumeAt(.5, plumeC); const L = [];
  for (let i = 0; i < N; i++) { const a = i * 2.4, q = sqrt((i + .5) / N) * FALL.R, t = (i * .618 + T * .02 * low) % 1, spread = lerp(.35, 1, come), y = lerp(430, lerp(430, 40, t), low) + 40 * sin(i * 3.1); const x = lerp(plumeC.x, h.x, come) + cos(a) * q * spread, z = lerp(plumeC.z, h.z, come) + sin(a) * q * spread, Y = lerp(plumeC.y, g + y, come), r = lerp(105, 135, i * .379 % 1), d = hypot(x - cp.x, Y - cp.y, z - cp.z); L.push([d, x, Y, z, r, go * .8 * (low && t > .9 ? (1 - t) * 10 : 1) * (low && t < .1 ? t * 10 : 1) * smooth(r * 1.1, r * 2.4, d), i * .37 % 1]); }
  L.sort((a, b) => b[0] - a[0]); for (const [, x, y, z, r, a, s] of L) { if (a < .01 || n >= NP) continue; const k = n * 4; X[k] = x; X[k + 1] = y; X[k + 2] = z; X[k + 3] = r; S[k] = s; S[k + 1] = .3; S[k + 2] = a; S[k + 3] = 2.04; n++; } return n;
}
/* Glowing pieces around you, part of the thrown blocks of the crater: the same shared object, their places come last in it. They never hit you, what hurts is the ash */
const shards = Array.from({ length: SHARDS }, () => ({ on: 0, t: rand(-3, 0), p: V3(), v: V3(), s: .3, down: 0 })), shardS = V3();
function stepShards(b, dt) {
  const thick = heave.on === 2 ? ashOver(P.pos.x, P.pos.z) : 0, most = qNow > 0 ? SHARDS : SHARDS / 2; let any = 0;
  shards.forEach((c, i) => {
    c.t += dt; if (!c.on && c.t > 0 && i < most && thick > .25) {
      const a = rand(TAU), d = rand(7, 70), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d; c.t = rand(-1, 0); if (hiddenSky(x, z, heave.ang) < SHELTER.hide) { const y = max(heightAt(x, z), 0), T = rand(3, 4); c.v.set(wind.x * .7, -34, wind.z * .7); c.p.set(x - c.v.x * T, y + 34 * T, z - c.v.z * T); c.s = rand(.12, .34); c.on = 1; c.down = 0; c.t = 0; }
    }
    let s = 0, tall = 1, turn = i; if (c.on) {
      any = 1; if (!c.down) { c.p.addScaledVector(c.v, dt); const g = heightAt(c.p.x, c.p.z); if (c.p.y < max(g, 0)) { const d = c.p.distanceTo(P.pos); c.down = c.t; c.p.y = max(g, 0); if (g < 0) { c.on = 0; c.t = rand(-2, 0); dust.puff(c.p.x, .05, c.p.z, 5, { water: 1, spread: .2, v: 1.4, up: 2, size: .4 }); } else dust.puff(c.p.x, g + .1, c.p.z, 5, { dry: 1, spread: .3, v: 1.8, up: 1.4, size: .6, col: ashDust }); if (d < 45 && G.uTime.value > heave.thud) { heave.thud = G.uTime.value + .5; snd.thud(.16 * (1 - d / 50)); } } }
      const lying = c.down ? c.t - c.down : 0; if (lying > 9) { c.on = 0; c.t = rand(-2, 0); } s = c.on ? c.s * (1 - smooth(7, 9, lying)) : 0; tall = c.down ? .8 : 5; if (!c.down) s *= .55 * smooth(4, 10, c.p.distanceTo(camera.position)); tmpC.copy(hotC).lerp(coolC, smooth(1, 5, lying)).lerp(stoneC, smooth(5, 9, lying)); b.setColorAt(ERUPT.blocks + i, tmpC);
    }
    blockQ.setFromAxisAngle(UP, turn); blockM.compose(c.p, blockQ, shardS.set(s, s * tall, s)); b.setMatrixAt(ERUPT.blocks + i, blockM);
  }); return any;
}
const ashDust = C3('#8b8480');
NOTES.ashfall = ['Ash from the sky', 'Beds of ash in the rocks here show that volcanoes were at work. An eruption of this size is a guess, and so is how often the ash comes down. A deep gully, a rock wall or water would have helped against the heat. How an animal like this one got through such a day, nobody knows.', 'pm'];
