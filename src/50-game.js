/* ───────── 11. Your life ───────── */
const START_SPAN = 2.4, CRESTS = ['#e8412c', '#f08a24', '#d92f6a', '#2f9fb0', '#f2c230', '#7a4fc0'];
const TRAITS = { wings: ['Longer wings', 'Less drag. You glide further on the same height.'], chest: ['Deeper chest', 'A third more stamina for flapping and running.'], eyes: ['Sharper eyes', 'You notice prey and predators from further away.'], legs: ['Stronger legs', 'You run faster and vault higher.'], gut: ['Slower burn', 'Hunger and thirst grow a quarter more slowly.'] };
const P = {}; let me = null; // P is the saved life, me is its body
const freshLife = o => Object.assign(P, { pos: V3(PLACES.start.x, 0, PLACES.start.z), vel: V3(), yaw: 2.3, pitch: 0, bank: 0, grow: 0, mode: 'ground', gs: 0, hp: 100, food: 62, water: 48, stam: 100, rest: 100, warm: 55, wet: 0, bask: 0, still: 0, veryCold: 0, yawn: 0, crouch: 0, boost: 0, busy: 0, strike: null, hold: null, catch: null, sleepT: 0, tired: 0, brake: 0, tuck: 0, flap: 0, invul: 3, cause: '', hour: 7.4, day: 1, gen: 1, crest: pick(CRESTS), sex: 'm', body: '', traits: {}, goal: 0, flags: {}, mate: 0, stats: { ate: 0, top: 0, far: 0, air: 0 } }, o);
const trait = k => P.traits[k] || 0, span = () => START_SPAN + (SPAN - START_SPAN) * P.grow, kOf = () => span() / SPAN, adult = () => P.grow >= 1;
const settings = { q: 'auto', vol: .7, mouse: 1, inv: false, rumble: true, pad: null };
let mode = 'title', camYaw = 0, camPitch = -.12, mouseFly = false, shake = 0, noLock = false;
const keys = {}, hits = new Set();
const down = (...c) => c.some(k => keys[k] || pad.keys[k]), tap = c => hits.has(c);
const fwd = (yaw, o = V3()) => o.set(sin(yaw), 0, cos(yaw));

/* ── flight: a point mass with lift, drag and gravity; you set attitude, the air decides the rest ── */
const vA = V3(), dA = V3(), Lu = V3(), Lr = V3(), acc = V3();
function fly(dt) {
  const k = kOf(), m = 230 * Math.pow(k, 2.6), S = 11 * k * k * (1 - .5 * P.tuck), air = airAt(P.pos.x, P.pos.y, P.pos.z), gh = max(heightAt(P.pos.x, P.pos.z), 0), agl = P.pos.y - gh; P.lift = air.y;
  vA.copy(P.vel).sub(air); const V = max(vA.length(), .5); dA.copy(vA).divideScalar(V); const gam = asin(clamp(dA.y, -1, 1)); P.V = V;
  // controls
  const kx = calling ? 0 : (down('KeyA', 'ArrowLeft') ? 1 : 0) - (down('KeyD', 'ArrowRight') ? 1 : 0) + stick.x * -1, ky = calling ? 0 : (down('KeyS', 'ArrowDown') ? 1 : 0) - (down('KeyW', 'ArrowUp') ? 1 : 0) + stick.y * -1;
  if (abs(kx) > .1 || abs(ky) > .1) mouseFly = false; const psi = atan2(dA.x, dA.z); let bankC = -kx * .95, pitC = ky > 0 ? .5 * ky : ky * .75;
  if (mouseFly) { bankC = clamp(-angDiff(psi, camYaw) * 1.7, -1.05, 1.05); pitC = clamp(camPitch * 1.15 + .17, -1.1, .6); }
  const canFlap = !P.tired && P.stam > 0, wantFlap = down('Space') || P.boost > 0; P.flap = damp(P.flap, wantFlap && (canFlap || P.boost > 0) ? 1 : 0, 6, dt);
  if (!mouseFly && abs(ky) < .1) pitC = .015 + .2 * P.flap; else if (P.flap > .5 && pitC > -.1 && pitC < .3) pitC += .08;
  P.tuck = damp(P.tuck, down('ShiftLeft', 'ShiftRight') ? 1 : pad.rt, 5, dt); if (P.tuck > .5 && !mouseFly && abs(ky) < .1) pitC = -.55;
  const low = 1 - smooth(1.2 * span(), 3 * span(), agl); P.brake = damp(P.brake, (ky > .3 || (mouseFly && camPitch > .1)) && P.flap < .4 && low > 0 ? low : 0, 4, dt);
  const stall = .3 + .12 * P.brake + .1 * P.flap; let al = P.pitch - gam; if (al > stall) pitC = min(pitC, gam + stall * .8);
  const q = 1.55 - .45 * k; P.pitch += clamp((pitC - P.pitch) * 3.2, -1.5 * q, 1.5 * q) * dt; P.bank += clamp((bankC - P.bank) * 3.4, -2.2 * q, 2.2 * q) * dt;
  al = P.pitch - gam + (1 / max(cos(P.bank), .5) - 1) * .13; P.stalled = al > stall + .04 && V < 14;
  let CL = .33 + 5 * al; const CM = 1.65 + .55 * P.brake + .45 * P.flap; CL = al > stall + .1 ? .95 : clamp(CL, -.5, CM);
  const ge = lerp(.6, 1, smooth(0, span() * .8, agl)), eff = 1 - .12 * trait('wings'), CD = (.034 * (1 - .25 * P.tuck) + CL * CL * .036 * ge) * eff + .2 * P.brake + .1 * smooth(stall, stall + .2, al), qd = .6125 * V * V * S;
  Lu.set(0, 1, 0).addScaledVector(dA, -dA.y).normalize(); Lr.crossVectors(dA, Lu).normalize(); acc.set(0, -9.81, 0).addScaledVector(dA, -qd * CD / m).addScaledVector(Lu, qd * CL / m * cos(P.bank)).addScaledVector(Lr, qd * CL / m * sin(P.bank));
  if (P.flap > .01) { const th = 9.81 * (P.boost > 0 ? .5 : .3 - .05 * k) * P.flap * clamp(1.5 - V / 48, .2, 1.1) * (P.boost > 0 || P.rest > 0 ? 1 : .85); acc.x += (dA.x * cos(P.pitch) * .96) * th; acc.z += (dA.z * cos(P.pitch) * .96) * th; acc.y += (sin(P.pitch) + (P.boost > 0 ? .62 : .22)) * th; }
  P.vel.addScaledVector(acc, dt); P.pos.addScaledVector(P.vel, dt); P.yaw = psi; P.nz = damp(P.nz || 1, qd * CL / m / 9.81, 6, dt); P.climb = damp(P.climb || 0, P.vel.y, 2.5, dt); P.agl = agl;
  // the valley's edge
  const r = max(abs(P.pos.x), abs(P.pos.z)); if (r > PLAY) { const p = (r - PLAY) / 300; P.vel.x -= P.pos.x / r * p * 14 * dt; P.vel.z -= P.pos.z / r * p * 14 * dt; hint('edge', 'Headwinds pour in from outside the valley. Turn back.', 12); } if (P.pos.y > 1900) P.vel.y -= (P.pos.y - 1900) * .02 * dt;
  // contact
  const gear = me.hs * k * .8; if (P.pos.y - gear < heightAt(P.pos.x, P.pos.z) || P.pos.y - gear < -1.35 * k) touchDown(k);
}
function touchDown(k) {
  if (P.launchT > 0) { const g = max(heightAt(P.pos.x, P.pos.z), 0) + me.hs * k * .8; P.pos.y = max(P.pos.y, g); P.vel.y = max(P.vel.y, 1.5); return; }
  const h = heightAt(P.pos.x, P.pos.z), wet = h < -1.35 * k, [gx, gz] = wet ? [0, 0] : gradAt(P.pos.x, P.pos.z, 3), l = 1 / hypot(gx, 1, gz), vn = -(P.vel.x * -gx + P.vel.y - P.vel.z * gz) * l, hv = hypot(P.vel.x, P.vel.z), slope = hypot(gx, gz);
  if (slope > 1.1 && !wet) { P.vel.x += -gx * l * (vn + 4) * 1.2; P.vel.z += -gz * l * (vn + 4) * 1.2; P.vel.y = max(P.vel.y, 1) + (vn + 1) * l; P.pos.y = h + me.hs * k * .85; if (vn > 5) hurt((vn - 5) * 5, 'You flew into a cliff'); return; }
  P.mode = 'ground'; P.flap = P.boost = P.tuck = P.brake = 0; P.gs = min(hv, 9); P.vel.set(0, 0, 0); P.pitch = 0; P.bank = 0; P.fallH = 0; if (P.stats.far > 1200 && !P.flags.joyGlide) { P.flags.joyGlide = 1; P.joy = 15; } const lim = wet ? 7 : 4.4, hl = 15.5; dust.puff(P.pos.x, max(h, 0) + .1, P.pos.z, 16, { spread: 1.6 * k, v: 3, up: 1.6, size: 1.2 * k + .3, water: wet || h < 0 }); shake = min(1, vn * .08); snd.thud(vn / 6); rumble(vn / 7, vn / 14, 130 + vn * 25);
  const dmg = max(0, vn - lim) * 9 + max(0, hv - hl) * (wet ? 1 : 3); if (dmg > 3) { hurt(dmg, 'You hit the ground too hard'); say(hv > hl ? 'Too fast' : 'Too hard', hv > hl ? 'Hold S near the ground to flare and lose speed.' : 'Pull up before you touch.', 3); P.busy = .8; } else if (!P.flags.landed) { P.flags.landed = 1; note('walk'); }
}
/* ── on foot ── */
function walk(dt) {
  const k = kOf(), h = heightAt(P.pos.x, P.pos.z), depth = -h, swim = depth > 1.35 * k; P.swim = swim; P.depth = depth; if (!swim) (P.lastGround ||= {}).x = P.pos.x, P.lastGround.z = P.pos.z;
  let mx = (down('KeyA', 'ArrowLeft') ? 1 : 0) - (down('KeyD', 'ArrowRight') ? 1 : 0) - stick.x, mz = (down('KeyW', 'ArrowUp') ? 1 : 0) - (down('KeyS', 'ArrowDown') ? 1 : 0) + stick.y; if (calling) mx = mz = 0; const ml = hypot(mx, mz), lock = P.busy > 0 || P.strike || P.hold || dance || P.catch;
  const stalk = (down('KeyC', 'ControlLeft') || (hypot(stick.x, stick.y) > .12 && hypot(stick.x, stick.y) < .6)) && !swim, run = down('ShiftLeft', 'ShiftRight') && P.stam > 3 && !P.tired && P.rest > 0 && !stalk; let want = 0;
  if (ml > .15 && !lock) { const a = camYaw + atan2(mx, mz), d = angDiff(P.yaw, a); P.yaw += clamp(d, -1, 1) * min(1, abs(d) * 4) * (run ? 2.6 : 3.2 - k) * dt; want = min(1, ml) * (stalk ? 1.15 : run ? 7 * (1 + .18 * trait('legs')) : 3.1) * (.66 + .34 * k) * (1 - .55 * smooth(.2, 1.3 * k, depth)) * (abs(d) > 1.4 ? .3 : 1); P.turn = d; } else P.turn = 0;
  if (swim) want *= .7; P.stalk = damp(P.stalk || 0, stalk ? 1 : 0, 5, dt); P.gs = damp(P.gs, want, P.gs > want ? 3.2 : 4, dt);
  const f = fwd(P.yaw, T3), nx = P.pos.x + f.x * P.gs * dt, nz = P.pos.z + f.z * P.gs * dt, nh = max(heightAt(nx, nz), -1.35 * k), ch = max(h, -1.35 * k), gr = (nh - ch) / max(P.gs * dt, .001); P.launchT = 0;
  if (gr < 1.15) { const s = 1 - .5 * clamp(gr); P.pos.x += (nx - P.pos.x) * s; P.pos.z += (nz - P.pos.z) * s; } else P.gs *= .8;
  P.pos.x = clamp(P.pos.x, -PLAY - 200, PLAY + 200); P.pos.z = clamp(P.pos.z, -PLAY - 200, PLAY + 200);
  { const [gx, gz] = gradAt(P.pos.x, P.pos.z, 2.5), s = hypot(gx, gz); if (s > 1.1) { P.pos.x -= gx / s * (s - .9) * 5 * dt; P.pos.z -= gz / s * (s - .9) * 5 * dt; } }
  trunksNear(P.pos.x, P.pos.z, 3, (x, y, z, s, r, t) => { const dx = P.pos.x - x, dz = P.pos.z - z, d = hypot(dx, dz), R = r + .45 * k + .2; if (d < R && d > .01) { P.pos.x += dx / d * (R - d); P.pos.z += dz / d * (R - d); } });
  const g = max(heightAt(P.pos.x, P.pos.z), -1.35 * k), ty = g + me.hs * k; if (ty < P.pos.y - 1.6 - k) P.fallH = (P.fallH || 0) + dt; P.pos.y = P.pos.y > ty ? max(ty, P.pos.y - max(6, P.gs * 2.5) * dt) : damp(P.pos.y, ty, 18, dt); P.agl = 0; P.climb = 0; P.V = P.gs;
  if (run && P.gs > 2) P.stam -= 7 * dt / (1 + .33 * trait('chest')); if (swim) P.stam -= 1.2 * dt; P.noise = swim ? .6 : P.gs < .25 ? .012 : stalk ? .05 : run ? 2.6 : .5;
  // crouch and vault
  const cost = swim ? 34 : 9; if (down('Space') && !lock && !P.spaceUsed) { if (P.stam < cost || P.tired) { hint('tired', 'Out of breath. Stand still for a moment.', 5); } else { P.crouch = min(1, P.crouch + dt * (swim ? 1.1 : 1.9) * (1 - .25 * chilled())); P.gs *= 1 - .4 * dt; if (P.crouch >= 1) vault(k, cost); } } else if (P.crouch > .3 && !lock && !down('Space')) vault(k, cost); else P.crouch = max(0, P.crouch - dt * 3); if (!down('Space')) P.spaceUsed = 0;
}
function vault(k, cost) {
  relieve();
  const c = P.crouch, f = fwd(P.yaw, T3), up = lerp(4.2, 7.6, c) * lerp(.86, 1, k) * (1 + .1 * trait('legs')) * (P.swim ? .8 : 1), v = P.gs + lerp(3, 6.5, c) * lerp(.8, 1, k), n = 0; P.vel.set(f.x * v, up, f.z * v); P.mode = 'air'; P.pitch = .35; P.bank = 0; P.boost = 1.35; P.launchT = .35; P.crouch = 0; P.stam -= cost; P.spaceUsed = 1; mouseFly = false;
  dust.puff(P.pos.x, max(heightAt(P.pos.x, P.pos.z), 0) + .1, P.pos.z, 14, { spread: 1.2 * k + .4, v: 2.6, up: 1.4, size: 1.1 * k + .3 }); snd.flap(1); rumble(.25, .4, 120); if (!P.flags.launched) { P.flags.launched = 1; note('launch'); }
}
function hurt(d, why) { if (P.invul > 0 || mode === 'title' || P.hp <= 0) return; P.hp -= d; P.hurtT = 1; P.cause = why; shake = max(shake, min(1, d / 30)); if (d > 4) { snd.cry(.6); rumble(.35 + d / 45, .6, 280); } if (mode === 'sleep') wake('Something woke you'); }
const eat = f => { const over = max(0, P.food + f - 100); P.food = min(100, P.food + f); P.stats.ate += f; P.gut = (P.gut || 0) + f; const g0 = span(); P.grow = min(1, P.grow + (f - over * .5) * .00185 * (3 - 2 * P.grow)); /* the young grow fastest */ const g1 = span(); if (g0 < 6 && g1 >= 6) { say('Six metres across', 'You are big enough to swallow a sauropod hatchling whole.', 6); } if (g0 < SPAN && g1 >= SPAN) { say('Full grown', 'Ten and a half metres, wingtip to wingtip. You are heavy now: weak lift will no longer carry you.', 8); note('grown'); } };

/* ── striking ── */
function beginStrike() {
  if (P.mode !== 'ground' || P.strike || P.busy > 0 || P.catch || P.hold || dance) { if (P.mode === 'air') { hint('skim', 'You cannot hunt on the wing. Land first.', 20); note('skim'); } return; }
  const k = kOf(), R = 3.9 * k + .55, o = fwd(P.yaw, V3()).multiplyScalar(.6 * k).add(P.pos); let best = null, bs = 9; for (const c of [...critters, ...raiders, ...raptors, ...crocs]) { const p = c.pos, d = hypot(p.x - o.x, p.z - o.z), a = abs(angDiff(P.yaw, atan2(p.x - o.x, p.z - o.z))); if (d < R && a < 1.25 && d / R + a * .5 < bs) { bs = d / R + a * .5; best = c; } }
  if (best) P.yaw += clamp(angDiff(P.yaw, atan2(best.pos.x - P.pos.x, best.pos.z - P.pos.z)), -.7, .7); const g = best ? best.pos.clone().setY(best.pos.y + (best.kind === 'troo' ? .7 : best.kind === 'sauro' ? .55 : .1)) : fwd(P.yaw, V3()).multiplyScalar(2.9 * k).add(P.pos); if (!best) g.y = heightAt(g.x, g.z) + .05; P.strike = { t: 0, g, c: best, done: 0 }; snd.whoosh(.5);
}
function stepStrike(dt) {
  const s = P.strike; s.t += dt; if (s.c && s.t < .16) s.g.lerp(T0.copy(s.c.pos).setY(s.c.pos.y + .08), .5);
  if (s.t > .2 && !s.done) { s.done = 1; const c = s.c; dust.puff(s.g.x, s.g.y, s.g.z, 6, { spread: .2, v: 1.2, size: .35 });
    if (c && c.kind === 'croc') { snd.thud(.4); if (P.grow > .45 || Math.random() < .5) { c.mode = 'back'; c.t = 6; c.cool = 15; popup('It lets go of the idea'); } } else if (c && (c.kind === 'troo' || c.kind === 'sauro')) { c.hp--; c.flee = c.hp > 0 ? 2.5 : 30; snd.squeal(); if (c.egg) { c.egg = 0; nest && nest.eggs++; } } else if (c && !c.gone && Math.random() < (c.fleeing ? .5 : KIND[c.kind].still ? 1 : .96)) { if (tooBig(c)) { if (c.kind === 'hatchling') say('Too big to swallow', 'Come back with a wingspan over six metres.', 3); else { popup('Too big for you yet'); c.aware = 2; } } else { P.catch = { c, t: 0 }; c.caught = 1; if (KIND[c.kind].still) snd.clatter(.25); else snd.squeal(); } } else if (c) { c.aware = 2; } snd.peck(); rumble(0, .4, 60); }
  if (s.t > .52) P.strike = null;
}

/* ── the context action on E ── */
let action = null;
function findAction() {
  const k = kOf(), f = fwd(P.yaw, T0), x = P.pos.x + f.x * 2.6 * k, z = P.pos.z + f.z * 2.6 * k, hA = min(heightAt(x, z), heightAt(P.pos.x, P.pos.z)); if (P.mode !== 'ground' || P.catch || P.strike) return null;
  if (dance) return null; const isle = hypot(P.pos.x - PLACES.isle.x, P.pos.z - PLACES.isle.z) < 48;
  { const n = nestAct(); if (n) return n; }
  if (P.mate && !nest && isle && adult()) return ['Lay your clutch here', 'tap', layEggs];
  if (adult() && !P.mate) for (const q of peers) if (q.mode === 'ground' && q.pos.distanceTo(P.pos) < 13 && q.coy <= 0 && (q.site === 'dance' || q.came) && suitor(q)) return ['Bow to the other', 'tap', () => startDance(q)];
  if (carcass.meat > 0 && hypot(carcass.d.pos.x - P.pos.x, carcass.d.pos.z - P.pos.z) < 3.4 + 3 * k) return ['Tear at the carcass', 'hold', 'feed'];
  if (hA < -.04) return P.water < 97 ? ['Drink', 'hold', 'drink'] : P.depth > -.1 && !P.swim ? ['Probe the mud for shellfish', 'hold', 'probe'] : null;
  if (roostAt(P.pos) && !hunted() && !nest) return [P.hour > 17.5 || P.hour < 5.5 ? 'Roost until dawn' : 'Rest and preen', 'tap', () => sleep(true)];
  if (P.gs < 2 && !hunted()) { const d = dungAt(); if (d) return ['Look at the droppings', 'tap', () => readDung(d)]; }
  const night = P.hour > 19.5 || P.hour < 4.8; if ((night || P.rest < SLEEPY) && !hunted() && P.gs < .2) return [night ? 'Sleep here, in the open' : 'Nap here, in the open', 'tap', () => sleep(false)]; return null;
}
const roostAt = p => Object.values(PLACES).find(q => (q.roost || q === PLACES.isle) && hypot(p.x - q.x, p.z - q.z) < q.flat[0] + 4);
const hunted = () => rexes.some(r => r.mode === 'charge' || (r.mode === 'stalk' && r.d < 90)) || raptors.some(r => r.mode === 'rush') || (nest && raiders.length);
function act(dt) {
  action = findAction(); if (!action) { P.hold = null; return; } const [, kind, fn] = action; if (kind === 'tap') { P.hold = null; if (tap('KeyE')) fn(); return; }
  if (!down('KeyE')) { P.hold = null; return; } if (P.busy > 0) return; P.hold = fn; const k = kOf(); P.holdT = (P.holdT || 0) + dt;
  if (fn === 'drink') { P.water = min(100, P.water + 13 * dt); if (P.water > 60) P.flags.drank = 1; if (P.holdT > .7) { P.holdT = 0; snd.gulp(); } }
  if (fn === 'probe') { if (P.holdT > 1.5) { P.holdT = 0; if (Math.random() < .62) { eat(3.2); snd.gulp(); P.flags.probed = 1; note('probe'); popup('+3 food'); } else snd.peck(); dust.puff(P.probe?.x || P.pos.x, .02, P.probe?.z || P.pos.z, 3, { spread: .3, size: .3, water: 1 }); } }
  if (fn === 'feed') { const m = min(carcass.meat, 5.5 * dt); carcass.meat -= m; eat(m); P.flags.fed = 1; note('carcass'); if (P.holdT > .9) { P.holdT = 0; snd.peck(); } if (carcass.meat <= 0) { say('Picked clean', '', 3); carcass.next = 60; } }
}

/* ───────── 12. Prey ───────── */
const critters = [], KIND = { // food, flee speed, wariness radius, burrows, scale. A pair [small, large] means the animal comes in sizes; still ones stay where they are
  mammal: { n: 'Mammal', f: 8, v: 5.2, w: 7, hide: 1, s: 1.15 }, lizard: { n: 'Lizard', f: 10, v: 5.8, w: 7, hide: 1, s: 1.25 }, turtle: { n: 'Turtle', f: 15, v: .35, w: 3, hide: 0, s: 1.15 }, fish: { n: 'Gar', f: [8, 20], v: 4.6, w: 6, hide: 0, s: [1, 2], wet: 1 }, crab: { n: 'Crab', f: [3, 8], v: 1.4, w: 4, hide: 0, s: [1, 2.2] },
  multi: { n: 'Multituberculate', f: [3, 10], v: 5, w: 6, hide: 1, s: [.75, 1.6] }, minnow: { n: 'Small fish', f: [3, 5], v: 3.6, w: 4.5, hide: 0, s: [.9, 1.5], wet: 1 }, snail: { n: 'Snail', f: 2, v: 0, w: 0, hide: 0, s: 1.35, still: 1 }, mussel: { n: 'Mussel', f: 4, v: 0, w: 0, hide: 0, s: 1.5, still: 1 }, hatchling: { n: 'Alamosaurus hatchling', f: 34, v: 3.6, w: 9, hide: 0, s: 1 } };
function spawnCritter() {
  const a = rand(TAU), d = rand(16, 78), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d, h = heightAt(x, z); let kind; if (d < 45 && camera.position.distanceTo(P.pos) < 40 && abs(angDiff(camYaw, a)) < .7 && h > 0) return;
  const u = Math.random(), few = (k, n) => critters.filter(c => c.kind === k).length < n;
  if (h < -.5 && h > -1) kind = 'fish'; else if (h < -.12 && h >= -.5) kind = u < .35 ? 'mussel' : u < .8 ? 'minnow' : 'fish'; else if (h > -.05 && h < .45) kind = u < .3 ? 'snail' : u < .85 ? 'crab' : 'turtle'; else if (h > .45 && h < 300) kind = bioAt(x, z, 1) > .35 ? (u < .5 ? 'multi' : u < .78 ? 'mammal' : 'lizard') : u < .6 ? 'lizard' : u < .9 ? 'multi' : 'mammal'; else return;
  if (!few(kind, { mussel: 5, snail: 5, minnow: 6, fish: 4, crab: 6, turtle: 2 }[kind] || 4)) return; if (kind !== 'minnow') return addCritter(kind, x, z);
  const shoal = {}; for (let i = 0, n = 4 + (Math.random() * 4 | 0); i < n; i++) { const X = x + rand(-1.2, 1.2), Z = z + rand(-1.2, 1.2); if (heightAt(X, Z) < -.1) addCritter(kind, X, Z, shoal); }
}
/* q: 0 for the smallest of its kind, 1 for the largest. A young hunter meets more small ones */
function addCritter(kind, x, z, shoal, q = Math.pow(Math.random(), lerp(2, .8, P.grow))) {
  const K = KIND[kind], sized = Array.isArray(K.f), m = new THREE.Mesh(small[kind], skinMat), s = sized ? lerp(K.s[0], K.s[1], q) : K.s * rand(.85, 1.2); m.receiveShadow = true; m.castShadow = kind !== 'minnow' && kind !== 'snail'; m.scale.setScalar(s); m.rotation.order = 'YXZ'; scene.add(m);
  const c = { kind, m, pos: V3(x, heightAt(x, z), z), yaw: rand(TAU), aware: 0, t: rand(3), v: 0, s, ph: rand(9), shoal, food: sized ? round(lerp(K.f[0], K.f[1], q)) : K.f, size: !sized || kind === 'minnow' ? '' : q < .3 ? 'Small ' : q > .68 ? 'Large ' : '' }; critters.push(c); return c;
}
const nameOf = c => { const n = KIND[c.kind].n; return c.size ? c.size + n.toLowerCase() : n; }, tooBig = c => c.kind === 'hatchling' ? span() < 6 : !!c.size && c.food > 4 + 2.4 * span();
function stepCritters(dt) {
  if (P.agl < 140 && critters.length < 32 && Math.random() < dt * 9) spawnCritter(); let near = null, nd = 1e9; const k = kOf(), see = (15 + 16 * k) * (1 + .5 * trait('eyes'));
  for (let i = critters.length - 1; i >= 0; i--) {
    const c = critters[i], K = KIND[c.kind], p = c.pos, dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = hypot(dx, dz); if (c.gone || d > 150) { scene.remove(c.m); if (c.dino) c.dino.gone = 1; critters.splice(i, 1); continue; } if (c.caught) continue; if (K.still) { c.m.position.copy(p); c.m.rotation.set(0, c.yaw, c.kind === 'mussel' ? .5 : 0); if (d < see * .6 && d < nd && P.mode === 'ground') { nd = d; near = c; } continue; }
    const fly = P.mode === 'air' ? (P.agl < 25 ? 1.4 : 0) : P.noise || 0, face = .55 + .45 * cos(angDiff(c.yaw, atan2(-dx, -dz))); if (d < 40) c.aware += fly * (K.w * (.8 + .4 * k) / max(d, 1)) ** 2 * face * dt * (c.t < 1.2 ? 1.6 : 1); c.aware = max(0, c.aware - .09 * dt);
    if (c.aware > 1 && !c.fleeing) { c.fleeing = rand(3.2, 5); c.yaw = atan2(dx, dz) + rand(-.5, .5); if (d < 30) snd.rustle(.4); if (c.shoal) for (const o of critters) if (o.shoal === c.shoal && o !== c) { o.fleeing = rand(1.6, 3); o.yaw = c.yaw + rand(-.9, .9); } }
    if (c.shoal && !c.fleeing) { let sx = 0, sz = 0, n = 0; for (const o of critters) if (o.shoal === c.shoal) { sx += o.pos.x; sz += o.pos.z; n++; } sx = sx / n - p.x; sz = sz / n - p.z; if (hypot(sx, sz) > .7) c.yaw += clamp(angDiff(c.yaw, atan2(sx, sz)), -1, 1) * 2 * dt; }
    c.t -= dt; c.ph += dt * (c.fleeing ? 16 : 5); let v = 0;
    if (c.fleeing) { c.fleeing -= dt; v = K.v; c.yaw += sin(c.ph * .4) * 2.4 * dt; if (c.fleeing <= 0) { if (K.hide) c.gone = 1; c.fleeing = 0; c.aware = .3; } } else { if (c.t < 0) { c.t = rand(1.5, 5); c.yaw += rand(-1.4, 1.4); c.go = Math.random() < .55; } v = c.go && c.t > 1.2 ? K.v * .11 : 0; if (K.wet) v = .5; }
    c.v = damp(c.v, v, 6, dt); const nx = p.x + sin(c.yaw) * c.v * dt, nz = p.z + cos(c.yaw) * c.v * dt, nh = heightAt(nx, nz), ok = K.wet ? nh < -.1 && nh > -1.8 : c.kind === 'crab' || c.kind === 'turtle' ? nh > -.12 && nh < 1.4 : nh > .15; if (ok) { p.x = nx; p.z = nz; } else c.yaw += PI * .7; const h = heightAt(p.x, p.z); p.y = K.wet ? max(h + .1, -.16 - .1 * sin(c.ph * .2)) : h;
    const m = c.m; if (m) { m.position.copy(p); m.rotation.set(0, c.yaw + (K.wet || c.kind === 'lizard' ? sin(c.ph * 1.3) * .16 * min(1, c.v) : 0) + (c.kind === 'crab' ? PI / 2 : 0), 0); if (c.kind === 'mammal' || c.kind === 'multi') { m.position.y += abs(sin(c.ph)) * .11 * min(1, c.v * .5); m.rotation.x = -.3 * (c.aware > .35 && !c.fleeing ? 1 : 0) + sin(c.ph) * .12 * min(1, c.v); } }
    if (c.dino) { const q = c.dino; q.yaw = c.yaw; q.v = c.v; q.pos.copy(p); q.np = c.aware > .3 ? .1 : -.55; q.step(dt); }
    if (d < see && d < nd && P.mode === 'ground') { nd = d; near = c; }
  }
  P.near = near;
}
function stepCatch(dt) { // prey in the beak, head up, down it goes
  const c = P.catch; c.t += dt; me.tipWorld(T0); const m = c.c.m || c.c.dino.g; m.position.copy(T0).lerp(T1.copy(me.head.position).applyMatrix4(me.g.matrixWorld), clamp((c.t - .75) * 2.6)); m.rotation.set(1.2, P.yaw + 1.4, sin(c.t * 24) * .25 * (1 - smooth(.5, .9, c.t))); if (c.c.dino) c.c.dino.pos.copy(m.position);
  if (c.t > 1.15) { const K = KIND[c.c.kind], f = c.c.food ?? K.f; m.visible = false; c.c.gone = 1; P.catch = null; P.joy = 12; eat(f); popup('+' + f + ' food'); snd.gulp(); if (!K.still) P.flags.hunted = 1; note(K.wet || K.still ? 'probe' : c.c.kind === 'hatchling' ? 'alamo' : c.c.kind === 'multi' ? 'multi' : 'stalk'); }
}

/* ───────── 13. The big animals ───────── */
const rexes = [], toros = [], alamos = [], raiders = [], peers = []; let nest = null, dance = null;
const openSpot = (x, z, R, lo = 1.2, hi = 60) => { for (let i = 0; i < 60; i++) { const a = rand(TAU), d = sqrt(rand()) * R, X = x + cos(a) * d, Z = z + sin(a) * d, h = heightAt(X, Z), [gx, gz] = gradAt(X, Z, 8); if (h > lo && h < hi && hypot(gx, gz) < .4 && abs(X) < PLAY && abs(Z) < PLAY) return [X, Z]; } return [x, z]; };
const put = (d, x, z) => { d.pos.set(x, heightAt(x, z), z); return d; };
const carcass = { d: put(new Dino('toro', .92), 0, 0), meat: 0, next: 1 }; carcass.d.dead = 1; carcass.d.np = -.5;
function newCarcass() { const [x, z] = openSpot(...pick([[-300, 300], [900, 900], [-1300, -900], [1900, 300], [-2300, -100]]), 700, 2, 40); put(carcass.d, x, z); carcass.d.yaw = rand(TAU); carcass.d.posed = 0; carcass.meat = 150; carcass.d.gone = 0; }
function populate() {
  for (const [x, z, R] of [[700, -700, 750], [-1500, 300, 800], [1700, 900, 800]]) { const r = put(new Dino('rex', rand(.93, 1.05)), ...openSpot(x, z, R)); Object.assign(r, { home: [x, z, R], mode: 'roam', t: 0, cool: 0, tgt: openSpot(x, z, R) }); rexes.push(r); }
  for (const [x, z] of [[-1050, -300], [350, 1050]]) for (let i = 0; i < 4; i++) { const r = put(new Dino('toro', i === 3 ? .6 : rand(.9, 1.08)), ...openSpot(x, z, 60)); Object.assign(r, { home: [x, z], t: rand(8), tgt: [r.pos.x, r.pos.z], mode: 'graze', cool: 0 }); toros.push(r); }
  const herd = { x: 300, z: 60, i: 0, way: [[300, 60], [620, 320], [950, 620], [600, 420], [-60, 200], [-350, -150]] }; for (let i = 0; i < 6; i++) { const r = put(new Dino('alamo', i === 5 ? .5 : rand(.85, 1.02)), herd.x + rand(-55, 55), herd.z + rand(-55, 55)); Object.assign(r, { herd, off: [cos(i * 1.05) * (26 + i * 4), sin(i * 1.05) * (26 + i * 4)], t: rand(20), mode: 'walk' }); alamos.push(r); }
  for (const [i, [sex, body, crest, k]] of [['m', 0, '#f08a24', 1.01], ['f', 0, '#d92f6a', .95], ['f', 1, '#f2c230', .97], ['m', 1, '#2f9fb0', .99], ['m', 3, '#d92f6a', .92], ['f', 2, '#e8412c', .93]].entries()) { const m = new Quetz({ sex, crest, body: SEX[sex].bodies[body] }), s = i < 2 ? 'dance' : 'air'; const q = { m, k, sex, pos: V3(), yaw: rand(TAU), bank: 0, vy: 0, v: 0, mode: 'ground', site: 'dance', t: rand(40, 90), coy: 0, call: rand(20), spot: null }; if (s === 'dance') { const p = PLACES.dance; q.pos.set(p.x + (i ? 24 : -18), 0, p.z + (i ? 8 : -12)); } else { q.mode = 'air'; q.th = thermals[(3 + i * 4) % thermals.length]; q.pos.set(q.th.x, 220 + i * 40, q.th.z); m.air = 1; q.t = 45 + i * 12; } peers.push(q); }
  for (const [x, z, R] of [[-1080, -960, 190], [PLACES.palm.x, PLACES.palm.z, 290], [PLACES.lake.x - 330, PLACES.lake.z + 60, 260], [PLACES.lake.x + 260, PLACES.lake.z + 260, 260], [330, 760, 130], [LAKES[4].x, LAKES[4].z, 330], [LAKES[5].x, LAKES[5].z, 270]]) { const w = waterSpot(x, z, R); if (!w || hypot(w[0] - PLACES.start.x, w[1] - PLACES.start.z) < 170) continue; const r = put(new Dino('croc', rand(.85, 1.2)), ...w); Object.assign(r, { home: w, tgt: w, mode: 'lurk', t: rand(20), cool: 0, sink: .06 }); crocs.push(r); }
  newCarcass();
}
const SITES = { dance: () => [PLACES.dance.x + rand(-38, 38), PLACES.dance.z + rand(-38, 38)], palm: () => openSpot(PLACES.palm.x + 330, PLACES.palm.z - 40, 90, .5, 8), lake: () => openSpot(PLACES.lake.x - 520, PLACES.lake.z + 60, 110, .5, 8), needle: () => [PLACES.needle.x + rand(-10, 10), PLACES.needle.z + rand(-10, 10)], isle: () => [PLACES.isle.x + 16, PLACES.isle.z + 8] };
function stepRex(r, dt) {
  const p = r.pos, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), ground = P.mode === 'ground', reachable = P.pos.y - p.y < 9 && !P.swim && !(P.hp <= 0); r.cool = max(0, r.cool - dt); r.t -= dt; r.jawA = damp(r.jawA, r.gape || 0, 9, dt); r.gape = 0; const night = light < .3, cover = 1 - .35 * bioAt(P.pos.x, P.pos.z, 0);
  const sight = (P.stalk > .5 ? 48 : P.noise > 1 ? 120 : P.gs > .5 ? 88 : 62) * cover * (night ? .8 : 1) * (mode === 'sleep' ? .5 : 1);
  if (r.mode === 'roam') { if (r.walk(dt, r.tgt[0], r.tgt[1], 2.1, .5) < 8 || r.t < -60) { r.t = rand(4, 14); r.tgt = carcass.meat > 0 && Math.random() < .3 && hypot(carcass.d.pos.x - p.x, carcass.d.pos.z - p.z) < 1500 ? [carcass.d.pos.x + 6, carcass.d.pos.z] : openSpot(...r.home); } if (r.t > 0) r.v = damp(r.v, 0, 2, dt); r.np = damp(r.np, sin(r.tm * .3) * .12, 1, dt); r.ny = sin(r.tm * .4) * .4;
    if (ground && reachable && r.cool <= 0 && d < sight && P.invul <= 0) { r.mode = 'stalk'; r.t = 14; note('rex'); snd.growl(clamp(1 - d / 140), dx, dz); } }
  else if (r.mode === 'stalk') { r.walk(dt, P.pos.x, P.pos.z, d > 60 ? 3.4 : 2.4, .9); r.np = damp(r.np, -.14, 2, dt); r.ny = 0; if (!ground || !reachable || d > 170 || r.t < 0) { r.mode = 'roam'; r.cool = 16; r.t = 5; } else if (d < 44 || (d < 70 && P.noise > 1)) { r.mode = 'charge'; r.t = 9.5; r.roar = 1.1; snd.roar(1); rumble(.7, .7, 900); shake = max(shake, .35); hint('rexc', 'A tyrannosaur is charging. Launch now.', 1); } }
  else { if (r.roar > 0) { r.roar -= dt; r.gape = 1; r.np = damp(r.np, .3, 8, dt); r.walk(dt, P.pos.x, P.pos.z, 1.5, 1.4); } else { r.np = damp(r.np, -.06, 5, dt); r.walk(dt, P.pos.x, P.pos.z, 8.8, 1.25); r.gape = d < 9 ? .9 : .15; if (r.d < 90 && Math.random() < dt * 5) { snd.step(clamp(1 - d / 90)); rumble(.65 * (1 - d / 90), .1, 110); shake = max(shake, .22 * (1 - d / 90)); } } const reach = 5 * r.k + 1.2 * kOf(); if (d < reach && P.pos.y - p.y < 6.5 && abs(angDiff(r.yaw, atan2(dx, dz))) < .8 && r.roar <= 0) { hurt(lerp(72, 46, P.grow), 'A tyrannosaur caught you'); P.invul = max(P.invul, 1.4); if (P.mode === 'ground') P.gs = 3; r.roar = 1.3; snd.chomp(); dust.puff(P.pos.x, P.pos.y, P.pos.z, 8, { col: C3('#8a4a3c'), size: .5 }); }
    if (P.pos.y - p.y > 11 || r.t < 0 || d > 170 || !reachable) { r.mode = 'roam'; r.cool = 28; r.t = 4; r.tgt = openSpot(...r.home); if (P.hp > 0 && d < 120) { P.flags.escaped = 1; } } }
  if (heightAt(p.x + sin(r.yaw) * 5, p.z + cos(r.yaw) * 5) < -1.4) { r.yaw += 1.5 * dt; if (r.mode === 'roam') r.tgt = openSpot(...r.home); else { r.v *= .9; } } r.step(dt); r.pd = d;
}
function stepToro(r, dt) {
  const d = hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z), g = P.mode === 'ground'; r.t -= dt; r.cool = max(0, r.cool - dt);
  if (r.mode === 'charge') { r.walk(dt, P.pos.x, P.pos.z, 7, 1.6); r.np = damp(r.np, -.35, 6, dt); if (d < 3.4 * r.k + kOf() && P.pos.y - r.pos.y < 4) { hurt(24, 'A Torosaurus gored you'); P.gs = -2; r.mode = 'graze'; r.cool = 6; snd.thud(1); } if (r.t < 0 || !g || d > 26) { r.mode = 'graze'; r.cool = 5; } }
  else if (g && d < 11 && r.cool <= 0 && r.k > .7) { r.v = damp(r.v, 0, 4, dt); r.yaw += clamp(angDiff(r.yaw, atan2(P.pos.x - r.pos.x, P.pos.z - r.pos.z)), -1, 1) * 1.8 * dt; r.np = sin(r.tm * 5) * .28; note('toro'); hint('toro', 'Torosaurus. Back away slowly.', 25); if (d < 6.5) { r.mode = 'charge'; r.t = 4; snd.growl(.7); } }
  else if (r.t < 0) { r.t = rand(6, 20); r.tgt = openSpot(...r.home, 75); } else if (r.t > 5 && hypot(r.tgt[0] - r.pos.x, r.tgt[1] - r.pos.z) > 4) { r.walk(dt, r.tgt[0], r.tgt[1], 1.1, .6); r.np = damp(r.np, 0, 1, dt); } else { r.v = damp(r.v, 0, 2, dt); r.np = damp(r.np, -.42 + sin(r.tm * 1.7) * .05, 1.2, dt); } r.step(dt);
}
function stepAlamo(r, dt, i) {
  const H1 = r.herd; if (i === 0) { const w = H1.way[H1.i], d = hypot(w[0] - H1.x, w[1] - H1.z); if (d < 12) H1.i = (H1.i + 1) % H1.way.length; else { H1.x += (w[0] - H1.x) / d * .8 * dt; H1.z += (w[1] - H1.z) / d * .8 * dt; } }
  const tx = H1.x + r.off[0], tz = H1.z + r.off[1], d = hypot(tx - r.pos.x, tz - r.pos.z), pd = hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z); r.t -= dt; if (r.angry > 0) { r.angry -= dt; r.walk(dt, P.pos.x, P.pos.z, 4.2, .5); r.np = -.2; } else if (d > 9 && r.t < 14) { r.walk(dt, tx, tz, d > 60 ? 2.4 : 1.35, .22); r.np = damp(r.np, .05, .5, dt); } else { r.v = damp(r.v, 0, 1, dt); if (r.t < 0) { r.t = rand(16, 40); r.eat = pick([-.75, .25, 0]); } r.np = damp(r.np, r.eat || 0, .5, dt); } r.ny = sin(r.tm * .17) * .35;
  if (P.mode === 'ground') { const R = 2.6 * r.k + .5 * kOf(); if (pd < R + 1 && r.v > .6) hurt(26, 'You were trampled by an Alamosaurus'), P.invul = max(P.invul, 1.5); if (pd < R) { P.pos.x += (P.pos.x - r.pos.x) / pd * (R - pd); P.pos.z += (P.pos.z - r.pos.z) / pd * (R - pd); } } if (pd < 60) note('alamo'); if (r.v > .4 && r.d < 60 && Math.random() < dt * 1.6) { snd.step(.5 * (1 - r.d / 60)); rumble(.35 * (1 - r.d / 60), 0, 130); shake = max(shake, .1 * (1 - r.d / 60)); } r.step(dt);
  if (i === 0 && r.d < 300 && critters.filter(c => c.kind === 'hatchling').length < 4 && Math.random() < dt) { const D = new Dino('alamo', .062), a = rand(TAU), x = H1.x + cos(a) * 24, z = H1.z + sin(a) * 24; if (heightAt(x, z) > .5) { put(D, x, z); critters.push({ kind: 'hatchling', dino: D, pos: D.pos.clone(), yaw: rand(TAU), aware: 0, t: 1, v: 0, s: 1, ph: 0 }); } else D.g.visible = false; }
}
/* others of your kind */
function stepPeer(q, dt) {
  const m = q.m, p = q.pos; q.coy = max(0, q.coy - dt); q.t -= dt; q.call -= dt; const d = p.distanceTo(P.pos); if (q.call < 0 && d < 260) { q.call = rand(18, 50); snd.boom(.6 * (1 - d / 260), 1.1); q.show = 2; } if (q.clat > 0 && (q.clat -= dt) <= 0) snd.clatter(.5 * (1 - d / 130)); q.show = q.show > 0 ? max(0, q.show - dt) : min(0, (q.show || 0) + dt); m.throat = damp(m.throat, q.show > .3 ? 1 : 0, 5, dt); if (!(dance && dance.q === q)) m.jawA = q.show < 0 ? .25 + .25 * sin(m.tm * 40) : 0; let bk = 0;
  if (q.mode === 'ground') {
    m.air = damp(m.air, 0, 5, dt); q.vy = 0; m.tuck = damp(m.tuck, 0, 3, dt); const watch = guardNest(q, dt), busy = watch || dance && dance.q === q; if (!watch) m.spread = damp(m.spread, 0, 4, dt); if (!busy) { if (!q.spot || q.wait > 0) { q.wait = (q.wait || 0) - dt; q.v = damp(q.v, 0, 3, dt); if (!q.spot || q.wait <= 0) { const R = q.site === 'isle' ? 14 : 34, [sx, sz] = q.anchor || [p.x, p.z]; q.spot = [sx + rand(-R, R), sz + rand(-R, R)]; q.wait = 0; } } else { const a = atan2(q.spot[0] - p.x, q.spot[1] - p.z), e = angDiff(q.yaw, a), l = hypot(q.spot[0] - p.x, q.spot[1] - p.z); q.yaw += clamp(e, -1, 1) * dt; q.v = damp(q.v, abs(e) < .8 ? 1.7 : .3, 2, dt); if (l < 2.5) q.wait = rand(3, 11); } if (d < 12 && adult() && (q.site === 'dance' || q.came)) { q.v = damp(q.v, 0, 5, dt); q.yaw += clamp(angDiff(q.yaw, atan2(P.pos.x - p.x, P.pos.z - p.z)), -1, 1) * 2 * dt; } m.stoop = damp(m.stoop, q.wait > 2 && q.wait < 5 && !q.show ? 1 : 0, 2, dt); m.hy = damp(m.hy, sin(m.tm * .5) * .5, 2, dt); m.hp = damp(m.hp, q.show < 0 ? .7 : q.show > 0 ? -.25 : 0, 4, dt); } else q.v = damp(q.v, watch ? q.gv : 0, 5, dt);
    p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y = damp(p.y, max(heightAt(p.x, p.z), -.4) + m.hs * q.k, 9, dt); q.bank = damp(q.bank, 0, 5, dt); q.anchor ||= [p.x, p.z]; m.famp = damp(m.famp, 0, 5, dt);
    if (q.t < 0 && !busy && !(P.mate && q === P.mateQ && q.site === 'isle') && !(q.came && d < 40 && adult() && !P.mate) && (q.site !== 'dance' || peers.some(o => o !== q && o.sex === q.sex && o.site === 'dance' && o.mode === 'ground'))) { q.mode = 'air'; q.up = 4.5; q.vy = 7; q.v = 9; q.th = pick(thermals.filter(t => t.k > .2)) || thermals[0]; q.t = rand(60, 130); q.anchor = null; q.came = 0; }
  } else {
    q.th ||= thermals[0]; m.air = damp(m.air, 1, 7, dt); q.up = max(0, (q.up || 0) - dt); let tx, tz, ty; const land = q.t < 0;
    if (land) { if (!q.dest) { q.site = q.mated ? 'isle' : !peers.some(o => o !== q && o.sex === q.sex && o.site === 'dance') ? 'dance' : pick(['dance', 'dance', 'palm', 'lake', 'needle']); q.dest = SITES[q.site](); } [tx, tz] = q.dest; const l = hypot(tx - p.x, tz - p.z), gh = max(heightAt(tx, tz), 0) + 2; ty = gh + max(0, l - 25) * .13; bk = smooth(60, 15, l); if (l < 14 && p.y - gh < 9) { q.mode = 'ground'; q.v = min(q.v, 5); q.spot = null; q.t = q.site === 'dance' ? rand(80, 200) : rand(40, 90); q.anchor = [tx, tz]; q.dest = null; } }
    else { const t = q.th, a = atan2(p.z - t.z, p.x - t.x) + .55; tx = t.x + cos(a) * t.R * .75; tz = t.z + sin(a) * t.R * .75; ty = min(p.y + 30, 520); if (p.y > 480) q.t = min(q.t, 5); }
    const e = angDiff(q.yaw, atan2(tx - p.x, tz - p.z)), w = clamp(e * .9, -.42, .42); q.yaw += w * dt; q.bank = damp(q.bank, -w * 1.7, 2, dt); q.v = damp(q.v, bk > .3 ? 11 : 19, .8, dt); const gh = max(heightAt(p.x + sin(q.yaw) * 60, p.z + cos(q.yaw) * 60), heightAt(p.x, p.z), 0) + (land ? 3 : 40); q.vy = damp(q.vy, q.up > 0 ? 5 : clamp((max(ty, gh) - p.y) * .3, -4.5, 3), 1.6, dt); p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y += q.vy * dt; if (land) p.y = max(p.y, max(heightAt(p.x, p.z), 0) + 1.6 * q.k);
    m.famp = damp(m.famp, q.up > 0 || (q.vy > .5 && hypot(p.x - q.th.x, p.z - q.th.z) > q.th.R * 1.4) || bk > .4 ? .75 : 0, 3, dt); m.fph += dt * TAU * 1.5;
  }
  m.brake = damp(m.brake, bk, 4, dt); m.spd = q.v / q.k; m.wamp = damp(m.wamp, q.mode === 'ground' ? smooth(.1, .8, q.v) : 0, 5, dt); m.wph += dt * (.55 + .2 * m.spd) / 1.15 * min(1, m.wamp * 3); m.bank = q.bank; m.load = q.mode === 'air' ? 1 : 0;
  const vis = camera.position.distanceTo(p); m.g.visible = vis < 2600; box.min.set(p.x - 7, p.y - 7, p.z - 7); box.max.set(p.x + 7, p.y + 7, p.z + 7); if (vis < 2600 && (frustum.intersectsBox(box) || vis < 20)) { q.acc = (q.acc || 0) + dt; if (q.acc > (vis < 150 ? 0 : vis < 600 ? .04 : .1)) { m.pose(q.acc); q.acc = 0; } } m.put(p, q.yaw, q.mode === 'air' ? clamp(q.vy / 20, -.4, .5) + bk * .3 : 0, q.bank, q.k); if (d < 70) note('kin');
}
/* courtship: watch, then mirror */
const MOVES = { KeyW: ['↑', 0, .9], KeyS: ['↓', 0, -1.1], KeyA: ['←', -1, 0], KeyD: ['→', 1, 0] };
function startDance(q) { note('sexes'); dance = { q, round: 0, miss: 0, phase: 'wait', t: 1, seq: [], i: 0, head: [0, 0], mine: [0, 0] }; q.mode = 'ground'; P.gs = 0; const a = atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z); P.yaw = a; q.yaw = a + PI; camYaw = a - .35; camPitch = -.1; say('Mirror the display', 'Watch the head, then answer with W, A, S, D or the arrow keys.', 3.5); $('dance').hidden = false; }
function stepDance(dt) {
  const D = dance, q = D.q; D.t -= dt; const show = () => { $('dance').innerHTML = D.seq.map((c, i) => `<b class="${D.phase === 'copy' && i < D.i ? 'y' : D.phase === 'show' && i > D.i ? 'n' : ''}">${D.phase === 'show' && i <= D.i || D.phase === 'copy' && i < D.i ? MOVES[c][0] : ''}</b>`).join(''); };
  { const l = hypot(stick.x, stick.y); if (l > .7 && !D.flick) { D.flick = 1; hits.add(abs(stick.x) > abs(stick.y) ? (stick.x > 0 ? 'KeyD' : 'KeyA') : stick.y > 0 ? 'KeyW' : 'KeyS'); } else if (l < .3) D.flick = 0; }
  if (D.phase === 'wait' && D.t < 0) { if (D.miss >= 3) { q.coy = 60; endDance(); say('They walk away', 'Give it a minute, then try again.', 4); return; } if (D.round >= 3) { q.mated = 1; P.mate = 1; P.mateQ = q; q.t = -1; q.site = 'isle'; endDance(); note('court'); snd.boom(.9, 1.1); P.joy = 20; say('You are paired', 'Your mate leaves for Egg Island in the Long Shallows. Follow, and nest there.', 7); q.mode = 'air'; q.up = 4; q.v = 9; q.vy = 7; return; } D.seq = Array.from({ length: 3 + D.round }, () => pick(Object.keys(MOVES))); D.i = 0; D.phase = 'show'; D.t = .95 - .12 * D.round; snd.clack(); show(); }
  else if (D.phase === 'show') { const mv = MOVES[D.seq[D.i]]; D.head = D.t > .22 ? [mv[1], mv[2]] : [0, 0]; if (D.t < 0) { D.i++; if (D.i >= D.seq.length) { D.phase = 'copy'; D.i = 0; D.t = 9; D.head = [0, 0]; } else { D.t = .95 - .12 * D.round; snd.clack(); } show(); } }
  else if (D.phase === 'copy') { for (const c in MOVES) if (tap(c) || tap({ KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' }[c])) { D.mine = [MOVES[c][1], MOVES[c][2]]; D.mt = .5; if (D.seq[D.i] === c) { D.i++; snd.clack(1.2); show(); if (D.i >= D.seq.length) { D.round++; D.phase = 'wait'; D.t = 1; snd.boom(.5, 1.2); break; } } else { D.miss++; D.phase = 'wait'; D.t = 1.4; snd.peck(); popup('Wrong move'); break; } } if (D.t < 0) { D.miss++; D.phase = 'wait'; D.t = 1; } }
  D.mt = (D.mt || 0) - dt; if (D.mt < 0) D.mine = [0, 0]; q.m.hy = damp(q.m.hy, -D.head[0] * .95, 12, dt); q.m.hp = damp(q.m.hp, D.head[1], 12, dt); q.m.jawA = D.phase === 'show' && D.t > .5 ? .5 : 0; P.dy = D.mine[0] * -.95; P.dp = D.mine[1]; D.age = (D.age || 0) + dt; if (D.age > .5 && (tap('KeyE') || down('Space'))) { q.coy = 10; endDance(); }
}
function endDance() { dance = null; P.dy = P.dp = 0; $('dance').hidden = true; }
/* the nest */
const nestG = new THREE.Group(); { const r = rng(3), e = C3('#e9dcc2'), parts = [{ at: [0, -.12, 0], r: [2.1, .42, 2.1], col: C3('#c2a678'), m: 18, n: 8 }]; nestG.add(new THREE.Mesh(bake(parts), skinMat)); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(bake([{ at: [0, .1, 0], r: [.16, .16, .24], col: e }]), skinMat); m.position.set(cos(i * 1.05) * .55, .2, sin(i * 1.05) * .55); m.rotation.y = r() * 6; m.castShadow = true; nestG.add(m); } nestG.visible = false; scene.add(nestG); }
function layEggs() { const f = fwd(P.yaw, V3()), x = P.pos.x + f.x * 2.5, z = P.pos.z + f.z * 2.5; nest = { x, z, eggs: 6, t: 0, T: NEST_T, next: 16, role: 'coming', fed: 1 }; if (P.mateQ && !matesNear()) mateToNest(); nestG.position.set(x, heightAt(x, z), z); nestG.visible = true; nestG.children.forEach(c => c.visible = true); note('nest'); say('Six eggs', 'Troodontids swim over to raid the nest. You and your mate take turns: one guards, one hunts.', 7); }
const clearRaiders = () => { while (raiders.length) { const r = raiders.pop(); scene.remove(r.g); r.f.geo.dispose(); } };
function stepRaiders(dt) {
  const night = P.hour > 21 || P.hour < 4.2; if (night && !nest && P.mode === 'ground' && !roostAt(P.pos) && !P.swim && raiders.length < 3 && Math.random() < dt * .03 && P.invul <= 0) { const a = rand(TAU), [x, z] = [P.pos.x + cos(a) * 45, P.pos.z + sin(a) * 45]; if (heightAt(x, z) > .2) { const r = put(new Dino('troo', rand(.95, 1.15)), x, z); Object.assign(r, { hp: 1, flee: 0, t: rand(3, 7), a }); raiders.push(r); note('troo'); if (mode === 'sleep') wake('Troodontids are circling'); } }
  for (let i = raiders.length - 1; i >= 0; i--) { const r = raiders[i], d = hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z); r.t -= dt; if (r.flee > 0) { r.flee -= dt; const o = nest || P.pos, a = atan2(r.pos.x - o.x, r.pos.z - o.z); r.walk(dt, r.pos.x + sin(a) * 20, r.pos.z + cos(a) * 20, 8, 5); if ((nest ? hypot(r.pos.x - nest.x, r.pos.z - nest.z) > 64 : d > 90) || (r.flee <= 0 && r.hp <= 0)) { scene.remove(r.g); raiders.splice(i, 1); continue; } }
    else if (nest && !r.egg) { note('troo'); const l = r.walk(dt, nest.x, nest.z, 4.6, 4); if (l < 1.7) { r.v = 0; r.np = -.7; r.grab = (r.grab || 0) + dt; if (r.grab > 2.4) { r.egg = 1; nest.eggs--; r.flee = 20; popup('An egg is gone'); snd.squeal(); } } else r.np = 0; }
    else if (!nest) { if (r.t > 0) { r.a += dt * .5; r.walk(dt, P.pos.x + cos(r.a) * 15, P.pos.z + sin(r.a) * 15, 4, 4); } else { const l = r.walk(dt, P.pos.x, P.pos.z, 7, 5); if (l < 1.6 + kOf()) { hurt(7, 'Troodontids pulled you down'); r.flee = 1.6; r.t = rand(3, 7); } } if (P.mode === 'air' && d > 60 || light > .5) r.flee = 20; }
    r.step(dt); }
}

/* ── calls ── Nobody knows how a pterosaur sounded. The low closed-beak boom follows birds and crocodilians, the clatter follows storks. */
const CALLS = { attract: ['↑', 'Attract'], scare: ['←', 'Scare'], cheer: ['→', 'Celebrate'] }, echoes = []; let calling = null;
function stepCalls(dt) {
  P.callT = max(0, (P.callT || 0) - dt); P.joy = max(0, (P.joy || 0) - dt); if (P.call) { P.call.t += dt; if (P.call.t > P.call.T) P.call = null; }
  for (let i = echoes.length - 1; i >= 0; i--) { const e = echoes[i]; e.t -= dt; if (!e.heard && e.t < 9) { e.heard = 1; const d = e.q.pos.distanceTo(P.pos); snd.boom(clamp(1.1 - d / 1000, .15, .9), 1.05); e.q.show = 2.4; popup(`An answer from the ${['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][round(((atan2(e.q.pos.x - P.pos.x, -(e.q.pos.z - P.pos.z)) / TAU + 1) % 1) * 8) % 8]}, ${round(d / 10) * 10} m`); } if (e.t < 0) echoes.splice(i, 1); }
  if (mode !== 'play' || dance) { calling = null; return; } if (tap('Digit1')) doCall('attract'); if (tap('Digit2')) doCall('scare'); if (tap('Digit3')) doCall('cheer');
  if (!down('KeyQ')) { if (calling && !calling.done && calling.t < .3) doCall('attract'); calling = null; $('calls').hidden = true; return; }
  calling ||= { t: 0, done: 0 }; calling.t += dt; const far = hypot(stick.x, stick.y) > .6, k = tap('KeyW') || tap('ArrowUp') || (far && stick.y > abs(stick.x)) ? 'attract' : tap('KeyA') || tap('ArrowLeft') || (far && -stick.x > abs(stick.y)) ? 'scare' : tap('KeyD') || tap('ArrowRight') || (far && stick.x > abs(stick.y)) ? 'cheer' : ''; if (k && !calling.done) { calling.done = 1; doCall(k); } $('calls').hidden = !!calling.done;
}
function doCall(kind) {
  if (P.callT > 0 || P.catch || P.strike || P.hp <= 0) return; if (kind === 'scare' && P.stam < 12) { hint('hoarse', 'Too out of breath to threaten anything', 4); return; }
  P.call = { kind, t: 0, T: kind === 'attract' ? 1.8 : 1.3 }; P.callT = kind === 'scare' ? 4 : 2.2; note('calls'); const v = lerp(3.4, 1, Math.pow(P.grow, .6)), at = (o, r) => hypot(o.pos.x - P.pos.x, o.pos.z - P.pos.z) < r; P.calls = (P.calls || 0) + 1;
  for (const c of critters) if (at(c, kind === 'scare' ? 34 : 16)) c.aware = max(c.aware, kind === 'scare' ? 2 : .7);
  if (kind === 'attract') {
    snd.boom(1, v); const near = peers.filter(q => q.pos.distanceTo(P.pos) < 1100).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos)); near.slice(0, 2).forEach((q, i) => echoes.push({ q, t: 10.1 + i * 1.3 + q.pos.distanceTo(P.pos) / 340 })); if (!near.length) setTimeout(() => popup('Nobody answers'), 2600);
    if (adult() && !P.mate && P.mode === 'ground') { const q = near.find(q => q.mode === 'air' && !q.came && suitor(q)); if (q) { q.came = 1; q.coy = 0; q.site = 'call'; q.t = -1; q.dest = openSpot(P.pos.x, P.pos.z, 24, .3, 400); } }
    for (const r of rexes) if (r.mode === 'roam' && at(r, 170) && P.mode === 'ground') { r.tgt = [P.pos.x, P.pos.z]; r.t = 0; r.cool = min(r.cool, 2); hint('heard', 'Something large heard you too', 30); }
  } else if (kind === 'scare') {
    P.stam -= 12; snd.hiss(1); let n = 0; const R = 9 + 11 * kOf(); for (const r of raiders) if (at(r, R) && !(r.flee > 0)) { r.flee = nest ? 9 : 4.5; r.t = rand(5, 9); if (r.egg !== 1) r.grab = 0; n++; } for (const r of raptors) if (at(r, R) && r.mode !== 'leave' && !(r.flee > 0)) { r.flee = 4.5; r.hp -= .5; n++; } for (const r of toros) if (r.mode === 'charge' && at(r, R) && Math.random() < .35 + .5 * P.grow) { r.mode = 'graze'; r.cool = 7; n++; }
    if (rexes.some(r => r.mode !== 'roam' && at(r, 60))) hint('unmoved', 'The tyrannosaur does not care', 6); else if (n) popup(n > 1 ? 'They back off' : 'It backs off'); rumble(.2, .5, 200);
  } else { snd.clatter(1, v); for (const q of peers) if (q.pos.distanceTo(P.pos) < 90) { q.show = -(.9 + rand(.6)); q.clat = rand(.5, 1.1); } if (P.joy > 0) { P.joy = 0; P.stam = min(100, P.stam + 22); P.hp = min(100, P.hp + 4); popup('That felt good'); } }
}
/* ── crocodilians ── No named species is known from these beds, so this one has no name either. */
const crocs = []; const waterSpot = (x, z, R) => { for (let i = 0; i < 700; i++) { const a = rand(TAU), d = sqrt(rand()) * R, X = x + cos(a) * d, Z = z + sin(a) * d, h = heightAt(X, Z); if (h < -.35 && h > -1.9 && [0, 1, 2, 3, 4, 5, 6, 7].some(q => heightAt(X + cos(q * .785) * 17, Z + sin(q * .785) * 17) > .05)) return [X, Z]; } return null; }; // within reach of a bank
const bankSpot = (x, z, R) => { for (let i = 0; i < 160; i++) { const a = rand(TAU), d = sqrt(rand()) * R, X = x + cos(a) * d, Z = z + sin(a) * d, h = heightAt(X, Z); if (h > .08 && h < .5) return [X, Z]; } return null; };
function stepCroc(r, dt) {
  const p = r.pos, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), h = heightAt(p.x, p.z), ph = heightAt(P.pos.x, P.pos.z), px = p.x, pz = p.z, prey = P.mode === 'ground' && P.hp > 0 && P.invul <= 0 && ph < .55 && P.pos.y - max(ph, 0) < 4; r.cool = max(0, r.cool - dt); r.t -= dt; r.jawA = damp(r.jawA, r.gape || 0, 11, dt); r.gape = 0; let limit = -.12;
  if (r.mode === 'lunge') { limit = .75; r.sink = 0; r.gape = r.t > .25 ? 1 : 0; r.np = damp(r.np, .16, 8, dt); r.walk(dt, P.pos.x, P.pos.z, 9, 3.2); r.v = max(r.v, 6.4); if (Math.random() < dt * 24) dust.puff(p.x + sin(r.yaw) * 1.4, .1, p.z + cos(r.yaw) * 1.4, 3, { water: 1, v: 3, up: 3.4, size: .6 });
    if (d < 1.75 * r.k + .75 * kOf() && prey) { hurt(lerp(58, 13, P.grow), 'A crocodilian pulled you under'); P.invul = max(P.invul, 1.2); snd.chomp(); snd.splash(1); P.hold = null; if (P.grow < .6) { P.pos.x -= dx / (d || 1) * .9; P.pos.z -= dz / (d || 1) * .9; } P.busy = .35; r.mode = 'back'; r.t = 5; r.cool = lerp(16, 60, P.grow); } else if (r.t < 0) { r.mode = 'back'; r.t = 5; r.cool = 13; } }
  else if (r.mode === 'creep') { r.sink = damp(r.sink, .13, 2, dt); r.np = damp(r.np, 0, 3, dt); r.walk(dt, P.pos.x, P.pos.z, 1.45, 1); if (Math.random() < dt * 1.5) dust.puff(p.x + sin(r.yaw), .03, p.z + cos(r.yaw), 1, { water: 1, v: .3, up: .3, size: .35, a: .35 }); if (d < 17) hint('ripple', 'Ripples in the water', 9); if (!prey || d > 34 || r.t < 0) { r.mode = 'lurk'; r.t = rand(4, 9); } else if (d < 5.4 * r.k + .6 * kOf()) { r.mode = 'lunge'; r.t = 1.05; snd.splash(.8); note('croc'); } }
  else if (r.mode === 'bask') { limit = 1.2; const l = hypot(r.tgt[0] - p.x, r.tgt[1] - p.z); if (l > .8) r.walk(dt, r.tgt[0], r.tgt[1], .7, .7); else { r.v = damp(r.v, 0, 3, dt); r.gape = .75; } r.sink = 0; if (d < 60) note('croc'); if ((d < 13 && P.mode === 'ground') || r.t < 0 || light < .5) { r.mode = 'back'; r.t = 6; if (d < 40) snd.splash(.5); } }
  else { const back = r.mode === 'back'; r.sink = damp(r.sink || 0, .06, 1, dt); r.np = damp(r.np, .03, 2, dt); if (h > -.3) { limit = 1.2; r.walk(dt, r.home[0], r.home[1], back ? 2.6 : 1, 1.6); } else if (hypot(r.tgt[0] - p.x, r.tgt[1] - p.z) > 2.5 && r.t < 8) r.walk(dt, r.tgt[0], r.tgt[1], .55, .5); else r.v = damp(r.v, 0, 1, dt); if (r.t < 0) { r.mode = 'lurk'; r.t = rand(8, 26); const b = light > .7 && Math.random() < .3 && d > 40 ? bankSpot(r.home[0], r.home[1], 70) : null; if (b && hypot(b[0] - p.x, b[1] - p.z) < 70) { r.mode = 'bask'; r.tgt = b; r.t = rand(30, 80); } else r.tgt = waterSpot(r.home[0], r.home[1], 50) || r.home; } if (!back && prey && r.cool <= 0 && d < 30 && (P.grow < .85 || d < 9)) { r.mode = 'creep'; r.t = 22; } }
  const nh = heightAt(p.x, p.z); if (nh > limit && nh > h) { p.x = px; p.z = pz; if (r.mode === 'lurk' || r.mode === 'back') r.tgt = r.home; if (r.mode === 'creep' && r.v > .4) r.v *= .8; } r.step(dt);
}
/* ───────── 14. Goals and field notes ───────── */
const GOALS = [
  ['Drink', 'Walk to the edge of the river and hold E.', () => P.flags.drank, 'start'],
  ['Catch something small', 'Hold C to stalk through the ferns or along the bank. Freeze when it looks up, then click to strike.', () => P.flags.hunted],
  ['Take off', 'Face open ground and hold Space: crouch, vault, flap.', () => P.flags.launched && P.agl > 25],
  ['Ride warm air to 250 m', 'Look for puffy clouds, circling birds and dust. Bank inside the lift while the climb bar stays up.', () => P.mode === 'air' && P.agl > 250],
  ['Rest on Needle Roost', 'A flat-topped spire at the edge of the badlands. Glide in low and flare with S.', () => P.flags.roosted, 'needle'],
  ['Grow to a 6 m wingspan', 'Everything you eat helps. Carcasses feed you fastest, but you will not be alone there.', () => span() >= 6],
  ['See the valley', () => `Fly over its landmarks. ${P.seen?.size || 0} of 8 found.`, () => (P.seen?.size || 0) >= 8],
  ['Reach full size', 'Hatchlings follow the Alamosaurus herd. Do not let the adults step on you.', () => adult()],
  ['Find a mate', 'Others gather on the Dancing Bar by day. Males have a tall crest, females a low one. Walk up and press E.', () => P.mate, 'dance'],
  ['Nest on Egg Island', 'Land in the Long Shallows, lay your clutch and take turns with your mate until it hatches.', () => P.flags.hatched, 'isle'],
];
const LINK = { agu: ['Rowe et al. 1992 on the mammals of the Aguja Formation', 'https://www.jsg.utexas.edu/rowe/files/017-Rowe-et-al-19921.pdf'], dar: ['University of Leicester on Darwinopterus, 2011', 'https://www.eurekalert.org/news-releases/476879'], yan: ['Yang et al. 2023, Proc. R. Soc. B', 'https://doi.org/10.1098/rspb.2023.1102'], cop: ['Chin et al. 1998, Nature', 'https://doi.org/10.1038/31461'], pco: ['Qvarnström et al. 2019, PeerJ', 'https://doi.org/10.7717/peerj.7375'], pm: ['GSA 2006 on the Pena Mountain vents', 'https://gsa.confex.com/gsa/2006SC/webprogram/Paper99761.html'], cr: ['Brown et al., J. Paleontology', 'https://doi.org/10.1017/jpa.2024.12'], ri: ['UT Austin on Riede et al. 2016', 'https://www.jsg.utexas.edu/news/2016/07/bird-research-suggests-calling-dinosaurs-may-have-been-tight-lipped/'], al: ['Andres & Langston 2021, J. Vertebrate Paleontology', 'https://www.tandfonline.com/doi/full/10.1080/02724634.2021.1907587'], leh: ['Lehman 2021, J. Vertebrate Paleontology', 'https://bioone.org/journals/journal-of-vertebrate-paleontology/volume-41/issue-sp1/02724634.2019.1593184/Habitat-of-the-Giant-Pterosaur-Quetzalcoatlus-Lawson-1975-Pterodactyloidea/10.1080/02724634.2019.1593184.full'], wh: ['Witton & Habib 2010, PLoS ONE', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2981443'], wn: ['Witton & Naish 2008, PLoS ONE', 'https://doi.org/10.1371/journal.pone.0002271'], goto: ['Goto et al. 2022, PNAS Nexus', 'https://doi.org/10.1093/pnasnexus/pgac023'], hum: ['Humphries et al. 2007, PLoS Biology', 'https://doi.org/10.1371/journal.pbio.0050204'], ut: ['UT Austin on the 2021 monograph', 'https://www.jsg.utexas.edu/news/2021/12/worlds-largest-pterosaur-leaped-aloft-to-fly/'], uc: ['UC Berkeley on the 2021 monograph', 'https://news.berkeley.edu/2021/12/07/fleshing-out-the-bones-of-quetzalcoatlus-earths-largest-flier-ever'], ud: ['Unwin & Deeming 2019, Proc. R. Soc. B', 'https://doi.org/10.1098/rspb.2019.0409'], hl: ['Hunt & Lehman 2008, J. Paleontology', 'https://www.cambridge.org/core/journals/journal-of-paleontology/article/attributes-of-the-ceratopsian-dinosaur-torosaurus-and-new-material-from-the-javelina-formation-maastrichtian-of-texas/9B440AA65E1884F40BD3E3F8B249548E'], wt: ['Mark Witton on Currie & Jacobsen 1995', 'https://markwitton-com.blogspot.com/2016/03/the-life-and-times-of-flying-reptiles.html'], tu: ['Turner et al. 2007, Science', 'https://doi.org/10.1126/science.1145076'], rat: ['Rattenborg 2017, Phil. Trans. R. Soc. B', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5206601'], yal: ['Yale on Wiemann et al. 2022', 'https://news.yale.edu/2022/05/25/taking-dinosaurs-temperature-new-biomarker'], ucd: ['UC Davis on the reanalysis', 'https://lettersandscience.ucdavis.edu/news/reanalysis-shows-dinosaurs-not-so-warm-blooded'], nor: ['Nordt et al. 2003, GSA Today', 'https://rock.geosociety.org/net/gsatoday/archive/13/12/pdf/i1052-5173-13-12-4.pdf'], wk: ['Javelina Formation, Wikipedia', 'https://en.wikipedia.org/wiki/Javelina_Formation'] };
const NOTES = {
  place: ['A valley far from the sea', 'This is modelled on the Javelina Formation of west Texas: slow streams and shallow lakes in a wide inland valley, fan palms around the lakes, Javelinoxylon and araucaria forest on higher ground. An ash bed in the middle of it is about 69 million years old.', 'leh'],
  walk: ['A four-legged flier', 'On the ground the wing folds up behind the elbow and the hand takes the weight. Its reach and stance have been compared to herons and storks.', 'uc'],
  stalk: ['Stalking, not swooping', 'Long legs, a stiff neck and a toothless beak suit picking small animals off the ground while walking. That is why you hunt on foot here.', 'wn'],
  skim: ['No fishing on the wing', 'Dragging a beak through water costs far more energy than large pterosaurs could spare, so skim-feeding is ruled out in the game too.', 'hum'],
  launch: ['How did it take off?', 'Researchers disagree. The 2021 monograph has it leap at least 2.4 m from its hind legs. Others argue that all four limbs did the work, which is the version you play.', 'wh', 'ut'],
  soar: ['Was it a good glider?', 'One 2022 model says no: at full size its wing loading was so high that it could soar only in strong lift. Here that arrives as you grow. A flapling floats, an adult has to choose its thermals.', 'goto'],
  probe: ['Shellfish and mud', 'The shallow lakes held clams, snails and crustaceans. They were probably food for the smaller species, Quetzalcoatlus lawsoni. No crabs are known from this valley, so those are a guess.', 'leh'],
  alamo: ['Alamosaurus', 'A long-necked titanosaur common in these beds, and among the largest dinosaurs known from North America. Its herds and hatchlings are the game filling in gaps.', 'leh'],
  rex: ['Tyrannosaurus, probably', 'Remains from these rocks are assigned to it with a question mark. How it hunted here is guesswork.', 'leh'],
  toro: ['Torosaurus', 'A bone bed in the middle of the formation held one juvenile and two adults. The eyespots on the frill are invented.', 'hl'],
  troo: ['Troodontids', 'Known here only from scraps that nobody could name. The night-time packs and the nest raids are the game speaking, not the fossils.', 'wk'],
  sauro: ['Saurornitholestes, probably', 'A feathered raptor up to 2 m long, listed from this valley with a question mark. In Alberta one left a tooth in the leg bone of a pterosaur with a 6 m span, perhaps while scavenging. No feathers are known from this animal itself: they are borrowed from close relatives. How it shadows you is invented.', 'wt', 'wk', 'tu'],
  kin: ['How big was it?', 'The first bones, found in 1971, came from one huge wing. Current estimates of the span sit around 10 to 12 m.', 'uc', 'wh'],
  nest: ['Eggs and flaplings', 'Pterosaur embryos show wing bones that hardened early, so hatchlings may have flown almost at once. A 2023 study argues the opposite for giant kinds: their young had short wings and needed care. That both parents took turns is a guess.', 'ud', 'yan'],
  croc: ['Crocodilians', 'They lived in this valley, but no species has been named from here. In Alberta, the neck bone of a young giant pterosaur carries a puncture that a crocodilian probably made.', 'cr'],
  calls: ['What did it sound like?', 'No fossil tells us. Many birds and crocodilians call low with the mouth closed, so the boom is an educated guess. The beak clatter is borrowed from storks.', 'ri'],
  rest: ['Did it sleep on the wing?', 'Nobody knows. Frigatebirds do, but only while soaring or gliding: about 0.7 hours a day in the air, against 12.8 back on land. That this animal had to land for a proper sleep, and how long it could go without, is a guess. So is the yawn.', 'rat'],
  warm: ['Warm-blooded?', 'Debated. A 2022 study found high metabolic rates in early pterosaurs, a later reanalysis says its method cannot show that. The climate here was mild: soils point to about 18 °C over the year, and near 22 °C in warm spells. Basking with open wings, and young animals cooling faster, are guesses.', 'yal', 'ucd', 'nor'],
  court: ['Crests', 'Crests in pterosaurs are usually read as display structures. The dance itself is invented.'],
  sexes: ['Male or female', 'A Darwinopterus from China was found with her egg. She had broad hips and no crest, while others of her kind had narrow hips and a tall one. Bones of Quetzalcoatlus do not show its sexes, so the two looks here, and all colours, are borrowed and invented.', 'dar'],
  carcass: ['Leftovers', 'A 2021 study of its anatomy considers carrion-feeding unlikely. It was better suited to small prey, on land and in shallow water. Eating from carcasses is a liberty this game takes.', 'al'],
  summit: ['Top of Smoking Hill', 'You stood on the rim. Explosive volcanoes did break through in what is now Big Bend, a few million years before this valley: the remains of a vent about 500 m across are preserved at Pena Mountain. A tall, steaming cone like this one is invented.', 'pm'],
  multi: ['Not a mouse', 'Rodents did not exist yet. Multituberculates, named after the rows of bumps on their teeth, lived much like them. At least six kinds are known from the slightly older rocks of the Aguja Formation next door. The sizes and coats here are guesses.', 'agu'],
  dung: ['Droppings', 'A very large fossil dropping from Saskatchewan most likely came from a Tyrannosaurus. A third to half of it is broken bone. Droppings linked to pterosaurs are rare and come from other, much older kinds. None is known from Quetzalcoatlus, so its pale splash is borrowed from living birds.', 'cop', 'pco'],
  grown: ['The largest flier', 'Mass estimates for an adult mostly run from 200 to 250 kg. You are using 230.', 'wh'],
};
const notes = new Set(); function note(id) { if (notes.has(id) || mode === 'title') return; notes.add(id); setTimeout(() => popup('Field note: ' + NOTES[id][0]), 600); snd.chime(); }
function stepSummit() { // first landing on the crater of Smoking Hill
  if (notes.has('summit') || P.mode !== 'ground' || P.hp <= 0 || hypot(P.pos.x - PLACES.volcano.x, P.pos.z - PLACES.volcano.z) > 150) return;
  note('summit'); P.joy = 15; say('Top of Smoking Hill', 'You reached the crater. New field note.', 6); save();
}
function stepGoals() { stepSummit(); if (nest) return; const g = GOALS[P.goal]; if (g && g[2]()) { P.goal++; snd.chime(1); const n = GOALS[P.goal]; if (n) say(n[0], typeof n[1] === 'function' ? n[1]() : n[1], 6); save(); } }
