/* ───────── 11. Your life ───────── */
const START_SPAN = 2.4, MAX_LOW = 8.5, MAX_HIGH = 11.5, TYPICAL = (MAX_LOW + MAX_HIGH) / 2, CRESTS = ['#e8412c', '#f08a24', '#d92f6a', '#2f9fb0', '#f2c230', '#7a4fc0'];
/* what a line can inherit: five branches, three steps each. gain says what a step does, all steps so far taken together, so keep it in line with trait() where it is used */
const TRAITS = {
  wings: { name: 'Wings', steps: ['Long wings', 'Longer wings', 'Longest wings'], gain: ['Less drag: you glide about a seventh further from the same height.', 'You glide about a third further from the same height.', 'You glide about half as far again from the same height.'] },
  chest: { name: 'Chest', steps: ['Deep chest', 'Deeper chest', 'Deepest chest'], gain: ['You flap and run a third longer before you tire.', 'You flap and run two thirds longer before you tire.', 'You flap and run twice as long before you tire.'] },
  eyes: { name: 'Eyes', steps: ['Sharp eyes', 'Sharper eyes', 'Sharpest eyes'], gain: ['You notice animals from half as far again.', 'You notice animals from twice as far.', 'You notice animals from two and a half times as far.'] },
  legs: { name: 'Legs', steps: ['Strong legs', 'Stronger legs', 'Strongest legs'], gain: ['You run about a fifth faster and vault higher.', 'You run about a third faster and vault higher still.', 'You run half as fast again and vault highest of all.'] },
  gut: { name: 'Hunger', steps: ['Slow burn', 'Slower burn', 'Slowest burn'], gain: ['You need about a fifth less food and water.', 'You need two fifths less food and water.', 'You need two thirds less food and water.'] },
};
/* how large one gets is its own: a bell curve from 8.5 to 11.5 m around 10. Only one in fifty can reach 11 m. SPAN is only the size the body model is drawn at */
const rollMax = () => lerp(MAX_LOW, MAX_HIGH, (rand() + rand() + rand()) / 3);
/* every animal has a name of its own, like a call: one chirped syllable, a beginning and an end. r: a source of random numbers, used: names to avoid */
const NAME = [['M', 'P', 'Y', 'L', 'T', 'Tw', 'Ch', 'Fl', 'W', 'Pl', 'Kr', 'Skr', 'Tr', 'V'], ['iiirk', 'ips', 'iik', 'ikes', 'iuu', 'iiu', 'iiip', 'irp', 'uup', 'eek', 'iiirp', 'uuk']];
const WORDS = 'Lips Tips Chips Flips Trips Yips Likes Mikes Tikes Trikes Meek Leek Week Cheek Chirp'.split(' '); // already mean something
function newName(r = Math.random, used = []) { let n; do n = NAME.map(l => l[floor(r() * l.length)]).join(''); while (used.includes(n) || WORDS.includes(n)); return n; }
const P = {}; let me = null; // P is the saved life, me is its body
let staged = null; // a scene from the test menu is running (59-scenes.js): nothing is saved then
const freshLife = o => Object.assign(P, { pos: V3(PLACES.start.x, 0, PLACES.start.z), vel: V3(), yaw: 2.3, pitch: 0, bank: 0, grow: 0, due: 0, dueT: 0, dueV: 0, max: SPAN, mode: 'ground', gs: 0, hp: 100, food: 62, water: 48, stam: 100, rest: 100, warm: 55, wet: 0, bask: 0, still: 0, veryCold: 0, yawn: 0, crouch: 0, boost: 0, busy: 0, strike: null, hold: null, catch: null, shell: null, din: 0, sleepT: 0, tired: 0, brake: 0, tumble: null, rollV: 0, deep: 0, steep: 0, over: 0, rolled: 0, tuck: 0, flap: 0, invul: 3, cause: '', how: '', death: null, bane: null, limp: 0, lame: 0, lameS: 1, wing: 0, wingT: 1, told: 0, hour: 7.4, day: 1, gen: 1, play: '', endless: null, cimi: null, name: newName(), crest: pick(CRESTS), sex: 'm', body: '', marks: null, mateI: undefined, traits: {}, goal: 0, level: 'normal', flags: {}, mate: 0, stats: { ate: 0, top: 0, far: 0, air: 0 } }, o);
const trait = k => P.traits[k] || 0, span = () => spanOf(P), kOf = () => span() / SPAN, GROWN = 7.95, adult = () => P.grow >= 1 || span() >= GROWN; // GROWN: wingspan in metres from which others take you seriously, shown as 8.0. You go on growing after that
const settings = { q: 'auto', vol: .7, mouse: 1, inv: false, rumble: true, pad: null, show: 'all' };
let mode = 'title', camYaw = 0, camPitch = -.12, mouseFly = false, shake = 0, noLock = false;
const keys = {}, hits = new Set();
const down = (...c) => c.some(k => keys[k] || pad.keys[k]), tap = c => hits.has(c);
const fwd = (yaw, o = V3()) => o.set(sin(yaw), 0, cos(yaw));

/* ── flight: a point mass with lift, drag and gravity; you set attitude, the air decides the rest ── */
/* Air brake: pull back near the ground and the wings beat against the motion. Only forces, nothing is steered for you: the further you
   pull, the stronger it is, and it ends when you let go or flap. high: works up to this many wingspans above ground, at least `least`
   metres. drag: braking in m/s² at 10 m/s, less when slower. hold: share of your weight the beats can carry. cost: stamina per second.
   Flapping within `after` seconds of braking pushes harder, by up to `push` m/s² and for `effort` stamina per second, until you are
   back at flying speed. */
const BRAKE = { high: 3, least: 20, drag: 7, hold: .8, cost: 2, after: 4, push: 8, effort: 4 };
/* Leaning. Angles in radians. Up to `easy` you can hold a turn for ever. Held at full, the lean goes on growing by `creep` per second until
   the wing no longer carries: slow means early (`least`), fast means late (`most`). `grace` seconds later you tumble, one roll at `spin` per
   second, and on for as long as you keep leaning in. roll, level: how fast you lean and how fast you come back by yourself. */
const LEAN = { easy: .85, creep: .22, least: .98, most: 1.4, warn: .16, grace: .35, spin: 4.4, roll: 1.35, level: .75 };
const leanLimit = (V, m, S) => clamp(Math.acos(clamp(.63 * m * 9.81 / (1.01 * S * V * V))), LEAN.least, LEAN.most); // lift needed in a turn grows with 1 / cos
function startTumble() { P.rolled = 0; P.tumble = { side: Math.sign(P.bank) || 1, t: 0 }; P.deep = P.steep = 0; P.brake = P.boost = 0; snd.whoosh(1); snd.cry(.5); rumble(.6, .5, 350); shake = max(shake, .35); }
function stepTumble(dt, kx, gam) { // slack wings, nose into the fall, until the roll is done or you steer against it
  const u = P.tumble, into = -kx * u.side; u.t += dt; P.rollV = u.side * LEAN.spin; P.bank += P.rollV * dt; P.pitch = damp(P.pitch, clamp(gam, -1.2, .1), 3, dt);
  const turn = abs(P.bank) % TAU, up = cos(P.bank) > .5; if (u.t > .5 && up && (into < -.3 || (turn > 5.6 || turn < .3) && into < .3)) { if (abs(P.bank) > 5.6) P.rolled = 2; P.bank = angDiff(0, P.bank); P.rollV *= .25; P.tumble = null; } // rolled: all the way round. Two more seconds in the air make it a barrel roll
}
const vA = V3(), dA = V3(), Lu = V3(), Lr = V3(), acc = V3();
function fly(dt) {
  if (!(P.launchT > 0)) P.swim = false; const k = kOf(), m = 230 * Math.pow(k, 2.6), S = 11 * k * k * (1 - .5 * P.tuck), air = airAt(P.pos.x, P.pos.y, P.pos.z), gh = max(heightAt(P.pos.x, P.pos.z), 0), agl = P.pos.y - gh; P.lift = air.y;
  vA.copy(P.vel).sub(air); const V = max(vA.length(), .5); dA.copy(vA).divideScalar(V); const gam = asin(clamp(dA.y, -1, 1)); P.V = V;
  // controls
  const kx = calling ? 0 : (down('KeyA', 'ArrowLeft') ? 1 : 0) - (down('KeyD', 'ArrowRight') ? 1 : 0) + stick.x * -1, ky = calling ? 0 : (down('KeyS', 'ArrowDown') ? 1 : 0) - (down('KeyW', 'ArrowUp') ? 1 : 0) + stick.y * -1;
  if (abs(kx) > .1 || abs(ky) > .1) mouseFly = false; const psi = atan2(dA.x, dA.z); let bankC = -kx * LEAN.easy, pitC = ky > 0 ? .5 * ky : ky * .75;
  if (mouseFly) { bankC = clamp(-angDiff(psi, camYaw) * 1.7, -.95, .95); pitC = clamp(camPitch * 1.15 + .17, -1.1, .6); }
  const wantFlap = down('Space') || P.boost > 0, canFlap = !P.tired && P.stam > 0 && !P.tumble && !(wantFlap && strained()); P.flap = damp(P.flap, wantFlap && (canFlap || P.boost > 0) ? 1 : 0, 6, dt);
  if (!mouseFly && abs(ky) < .1) pitC = .015 + .2 * P.flap; else if (P.flap > .5 && pitC > -.1 && pitC < .3) pitC += .08;
  P.tuck = damp(P.tuck, down('ShiftLeft', 'ShiftRight') ? 1 : pad.rt, 5, dt); if (P.tuck > .5 && !mouseFly && abs(ky) < .1) pitC = -.55;
  const top = max(BRAKE.high * span(), BRAKE.least), pull = P.flap < .4 && P.boost <= 0 && !P.tumble ? mouseFly ? clamp(camPitch * 3) : clamp((ky - .15) / .7) : 0;
  P.brake = damp(P.brake, pull * (1 - smooth(.8 * top, top, agl)), 7, dt); if (P.brake < .01) P.brake = 0; P.braked = P.brake > .3 ? BRAKE.after : max(0, (P.braked || 0) - dt);
  const clear = 1.18 * sqrt(m * 9.81 / (.735 * S)); P.regain = P.braked > 0 && P.flap > .1 && !P.tired ? P.flap * clamp((1 - V / clear) * 4) : 0; // clear: airspeed that carries you
  if (P.brake > .6) { P.flags.flared = 1; if (!P.flags.broke) { P.flags.broke = 1; hint('broke', 'Hold Space to fly on', 25); } } else if (!P.flags.flared && agl < top && P.vel.y < -1 && P.flap < .1 && P.stats.far > 60) hint('flare', 'Hold S to brake', 25);
  const stall = .3 + .12 * P.brake + .1 * P.flap; let al = P.pitch - gam; if (al > stall) pitC = min(pitC, gam + stall * .8); if (P.brake) pitC = lerp(pitC, .5, P.brake); if (P.regain) pitC = min(pitC, .25);
  const q = 1.55 - .45 * k; if (P.tumble) stepTumble(dt, kx, gam); else { if (P.rolled > 0) { P.rolled -= dt; if (P.rolled <= 0) find('e-roll'); }
    P.pitch += clamp((pitC - P.pitch) * 3.2, -1.5 * q, 1.5 * q) * dt;
    const free = !mouseFly && P.boost <= 0 && P.brake < .1 && !P.regain, lim = leanLimit(V, m, S), hard = free && abs(kx) > .93 && P.bank * -kx > LEAN.easy * .9; P.deep = hard ? P.deep + LEAN.creep * dt : max(0, P.deep - dt); bankC -= Math.sign(kx) * P.deep;
    const r = (abs(kx) > .1 || mouseFly ? LEAN.roll : LEAN.level) * q; P.rollV = damp(P.rollV, clamp((bankC - P.bank) * 2.6, -r, r), 7, dt); P.bank += P.rollV * dt;
    P.steep = hard ? smooth(lim - LEAN.warn, lim, abs(P.bank)) : 0; if (P.steep > 0) shake = max(shake, .12 * P.steep); P.over = hard && abs(P.bank) > lim ? P.over + dt : 0; if (P.over > LEAN.grace) startTumble();
  }
  al = P.pitch - gam + (1 / max(cos(P.bank), .5) - 1) * .13; P.stalled = !P.tumble && al > stall + .04 && V < 14 && P.brake < .3 && !P.regain;
  let CL = .33 + 5 * al; const CM = 1.65 + .55 * P.brake + .45 * P.flap; CL = P.tumble ? .2 : al > stall + .1 ? .95 : clamp(CL, -.5, CM);
  const ge = lerp(.6, 1, smooth(0, span() * .8, agl)), eff = 1 - .12 * trait('wings'), CD = (.034 * (1 - .25 * P.tuck) + CL * CL * .036 * ge) * eff + .2 * P.brake + .1 * smooth(stall, stall + .2, al), qd = .6125 * V * V * S;
  Lu.set(0, 1, 0).addScaledVector(dA, -dA.y).normalize(); Lr.crossVectors(dA, Lu).normalize(); acc.set(0, -9.81, 0).addScaledVector(dA, -qd * CD / m).addScaledVector(Lu, qd * CL / m * cos(P.bank)).addScaledVector(Lr, qd * CL / m * sin(P.bank));
  if (P.flap > .01) { const th = 9.81 * (P.boost > 0 ? .5 : .3 - .05 * k) * P.flap * clamp(1.5 - V / 48, .2, 1.1) * (P.boost > 0 || P.rest > 0 ? 1 : .85); acc.x += (dA.x * cos(P.pitch) * .96) * th; acc.z += (dA.z * cos(P.pitch) * .96) * th; acc.y += (sin(P.pitch) + (P.boost > 0 ? .62 : .22)) * th; }
  const lifted = qd * CL / m * cos(P.bank) * Lu.y, weak = P.tired || P.stam <= 0 ? .5 : 1; // out of breath, the open wings still brake a little
  if (P.brake) { const b = BRAKE.drag * min(V / 10, 1.3) * P.brake * weak, h = smooth(3, 7, hypot(vA.x, vA.z)); acc.x -= dA.x * b * h; acc.z -= dA.z * b * h; acc.y += -dA.y * b + max(0, BRAKE.hold * 9.81 - max(lifted, 0)) * P.brake * weak; }
  if (P.regain) { const vh = hypot(vA.x, vA.z) || 1; acc.x += vA.x / vh * BRAKE.push * P.regain; acc.z += vA.z / vh * BRAKE.push * P.regain; acc.y += max(0, 1.3 * 9.81 - max(lifted, 0)) * P.regain; }
  P.vel.addScaledVector(acc, dt); P.pos.addScaledVector(P.vel, dt); P.yaw += clamp(angDiff(P.yaw, psi), -5 * dt, 5 * dt) * smooth(.12, .4, hypot(dA.x, dA.z)); /* falling straight down, the heading stays */ P.nz = damp(P.nz || 1, qd * CL / m / 9.81, 6, dt); P.climb = damp(P.climb || 0, P.vel.y, 2.5, dt); P.agl = agl;
  // the valley's edge
  const r = max(abs(P.pos.x), abs(P.pos.z)); if (r > PLAY) { const p = (r - PLAY) / 300; P.vel.x -= P.pos.x / r * p * 14 * dt; P.vel.z -= P.pos.z / r * p * 14 * dt; hint('edge', 'Headwinds pour in from outside the valley. Turn back.', 12); } if (P.pos.y > 1900) P.vel.y -= (P.pos.y - 1900) * .02 * dt;
  // contact
  const gear = me.hs * k * .8; if (P.pos.y - gear < heightAt(P.pos.x, P.pos.z) || P.pos.y - gear < -1.35 * k) touchDown(k);
}
function touchDown(k) {
  if (P.launchT > 0) { const g = P.swim ? SWIM.ride * k : max(heightAt(P.pos.x, P.pos.z), 0) + me.hs * k * .8; P.pos.y = max(P.pos.y, g); P.vel.y = max(P.vel.y, 1.5); return; }
  const h = heightAt(P.pos.x, P.pos.z), wet = h < -1.35 * k, [gx, gz] = wet ? [0, 0] : gradAt(P.pos.x, P.pos.z, 3), l = 1 / hypot(gx, 1, gz), vn = -(P.vel.x * -gx + P.vel.y - P.vel.z * gz) * l, hv = hypot(P.vel.x, P.vel.z), slope = hypot(gx, gz);
  if (slope > 1.1 && !wet) { P.vel.x += -gx * l * (vn + 4) * 1.2; P.vel.z += -gz * l * (vn + 4) * 1.2; P.vel.y = max(P.vel.y, 1) + (vn + 1) * l; P.pos.y = h + me.hs * k * .85; if (vn > 5) hurt((vn - 5) * 5, 'You flew into a cliff', 'crash'); return; }
  P.mode = 'ground'; P.flap = P.boost = P.tuck = P.brake = 0; P.braked = P.regain = 0; P.gs = min(hv, 9); P.vel.set(0, 0, 0); P.bank = P.rollV = P.deep = P.steep = 0; P.tumble = null; P.rolled = 0; P.fallH = 0; if (P.stats.far > 1200 && !P.flags.joyGlide) { P.flags.joyGlide = 1; P.joy = 15; } const soft = snowAt(P.pos.x, P.pos.z), lim = (wet ? 7 : 4.4) + DRIFT.soft * soft, hl = 15.5 + DRIFT.soft * soft; if (soft > DRIFT.deep) dust.puff(P.pos.x, h + .2, P.pos.z, 22, { spread: 2.1 * k, v: 4, up: 3.2, size: 1.7 * k + .3, life: 1.5 }); dust.puff(P.pos.x, max(h, 0) + .1, P.pos.z, 16, { spread: 1.6 * k, v: 3, up: 1.6, size: 1.2 * k + .3, water: wet || h < 0 }); shake = min(1, vn * .08); snd.thud(vn / 6); rumble(vn / 7, vn / 14, 130 + vn * 25);
  const dmg = max(0, vn - lim) * 9 + max(0, hv - hl) * (wet ? 1 : 3); if (dmg > 3) { hurt(dmg, 'You hit the ground too hard', 'crash'); say(hv > hl ? 'Too fast' : 'Too hard', hv > hl ? 'Hold S near the ground to flare and lose speed.' : 'Pull up before you touch.', 3); P.busy = .8; } else if (!P.flags.landed) { P.flags.landed = 1; note('walk'); }
}
/* ── on foot ── */
const BACKWARDS = 1.05; // m/s of a grown animal
function walk(dt) {
  const k = kOf(), h = heightAt(P.pos.x, P.pos.z), depth = -h, swim = depth > SWIM.deep * k; P.swim = swim; P.depth = depth; P.pitch = damp(P.pitch, 0, 7, dt); /* the nose comes down after a landing */ if (!swim) (P.lastGround ||= {}).x = P.pos.x, P.lastGround.z = P.pos.z;
  let mx = (down('KeyA', 'ArrowLeft') ? 1 : 0) - (down('KeyD', 'ArrowRight') ? 1 : 0) - stick.x, mz = (down('KeyW', 'ArrowUp') ? 1 : 0) - (down('KeyS', 'ArrowDown') ? 1 : 0) + stick.y; if (calling) mx = mz = 0; const ml = hypot(mx, mz), lock = P.busy > 0 || laidDown() || P.strike || P.hold || dance || P.catch;
  const stalk = (down('KeyC', 'ControlLeft') || (hypot(stick.x, stick.y) > .12 && hypot(stick.x, stick.y) < .6)) && !swim, run = down('ShiftLeft', 'ShiftRight') && P.stam > 3 && !P.tired && P.rest > 0 && !stalk; let want = 0;
  // pulling back while you look ahead: slow steps backwards. With Shift you turn round and run. P.back: 1 while the feet go that way
  const back = ml > .15 && !lock && !P.hop && !run && mz < -.1 && abs(mx) < 1.3 * -mz && abs(angDiff(P.yaw, camYaw + atan2(mx, mz))) > (P.back ? 1.2 : 1.9); if (P.hop || P.gs > 1.6 || !back && P.gs < .25) P.back = 0; else if (back && P.gs < .5) P.back = 1;
  if (back) { const d = angDiff(P.yaw, camYaw + atan2(-mx, -mz)); P.yaw += clamp(d, -1, 1) * min(1, abs(d) * 4) * 1.1 * dt; P.turn = 0; want = P.back ? min(1, ml) * BACKWARDS * (.66 + .34 * k) * (1 - .38 * P.lame) * (1 - .4 * smooth(.2, 1.3 * k, depth)) : 0; } // afloat it paddles backwards
  else if (P.back) P.turn = 0;
  else if (ml > .15 && !lock) { const a = camYaw + atan2(mx, mz), d = angDiff(P.yaw, a); P.yaw += clamp(d, -1, 1) * min(1, abs(d) * 4) * (swim ? 1.7 - .6 * k : run ? 2.6 : 3.2 - k) * dt; want = swim ? min(1, ml) * paddleSpeed(k, run) * (1 - .38 * P.lame) * (abs(d) > 1.4 ? .3 : 1) : min(1, ml) * (stalk ? 1.15 : run ? 7 * (1 + .18 * trait('legs')) : 3.1) * (.66 + .34 * k) * (1 - .38 * P.lame) * (1 - .55 * smooth(.2, 1.3 * k, depth)) * (abs(d) > 1.4 ? .3 : 1); P.turn = d; } else P.turn = 0;
  want *= (1 - CARRY.slow * heft()) * (waste.on ? lerp(.62, 1, vigour()) : 1); P.stalk = damp(P.stalk || 0, stalk ? 1 : 0, 5, dt); if (!P.hop) P.gs = damp(P.gs, want, P.gs > want ? swim ? 1.6 : 3.2 : swim ? 2 : 4, dt);
  const f = fwd(P.yaw, T3), go = P.gs * (P.back ? -1 : 1), nx = P.pos.x + f.x * go * dt, nz = P.pos.z + f.z * go * dt, nh = max(heightAt(nx, nz), -1.35 * k), ch = max(h, -1.35 * k), gr = (nh - ch) / max(P.gs * dt, .001); P.launchT = 0;
  if (gr < 1.15) { const s = 1 - .5 * clamp(gr); P.pos.x += (nx - P.pos.x) * s; P.pos.z += (nz - P.pos.z) * s; } else P.gs *= .8;
  stepSwim(dt, k, lock, ml > .15, run && ml > .15); if (P.mode !== 'ground') return;
  P.pos.x = clamp(P.pos.x, -PLAY - 200, PLAY + 200); P.pos.z = clamp(P.pos.z, -PLAY - 200, PLAY + 200);
  { const [gx, gz] = gradAt(P.pos.x, P.pos.z, 2.5), s = hypot(gx, gz); if (s > 1.1) { P.pos.x -= gx / s * (s - .9) * 5 * dt; P.pos.z -= gz / s * (s - .9) * 5 * dt; } }
  trunksNear(P.pos.x, P.pos.z, 3, (x, y, z, s, r, t) => { const dx = P.pos.x - x, dz = P.pos.z - z, d = hypot(dx, dz), R = r + .45 * k + .2; if (d < R && d > .01) { P.pos.x += dx / d * (R - d); P.pos.z += dz / d * (R - d); } });
  const g = max(heightAt(P.pos.x, P.pos.z), -1.35 * k), ty = lerp(g + me.hs * k, swimY(k), P.fl); if (ty < P.pos.y - 1.6 - k) P.fallH = (P.fallH || 0) + dt; P.pos.y = P.pos.y > ty ? max(ty, P.pos.y - max(6, P.gs * 2.5) * dt) : damp(P.pos.y, ty, 18, dt); if (P.hop) P.pos.y = ty; P.agl = 0; P.climb = 0; P.V = P.gs;
  if (run && !swim && P.gs > 2) P.stam -= 7 * dt * ease().tire * test.use.stam / (1 + .33 * trait('chest')); P.noise = swim ? .6 : P.gs < .25 ? .012 : stalk ? .05 : run ? 2.6 : .5;
  // crouch and vault
  if (swim) { P.crouch = 0; if (!down('Space')) P.spaceUsed = 0; return; } const cost = 9 * ease().tire * test.use.stam * (1 + CARRY.cost * heft()); if (down('Space') && !lock && !P.spaceUsed && strained()) P.crouch = max(0, P.crouch - dt * 3); else if (down('Space') && !lock && !P.spaceUsed) { if (P.stam < cost || P.tired) { hint('tired', 'Out of breath. Stand still for a moment.', 5); } else { P.crouch = min(1, P.crouch + dt * 1.9 * (1 - .25 * chilled())); P.gs *= 1 - .4 * dt; if (P.crouch >= 1) vault(k, cost); } } else if (P.crouch > .3 && !lock && !down('Space')) vault(k, cost); else P.crouch = max(0, P.crouch - dt * 3); if (!down('Space')) P.spaceUsed = 0;
}
function vault(k, cost) {
  relieve(); P.braked = P.regain = 0;
  const c = P.crouch, f = fwd(P.yaw, T3), up = lerp(4.2, 7.6, c) * lerp(.86, 1, k) * (1 + .1 * trait('legs')) * (P.swim ? .8 : 1) * (1 - CARRY.heave * heft()), v = P.gs * (P.back ? -1 : 1) + lerp(3, 6.5, c) * lerp(.8, 1, k), n = 0; P.vel.set(f.x * v, up, f.z * v); P.mode = 'air'; P.back = 0; P.pitch = .35; P.bank = P.rollV = P.deep = P.steep = 0; P.tumble = null; P.boost = 1.35; P.launchT = .35; P.crouch = 0; P.stam -= cost; P.spaceUsed = 1; mouseFly = false;
  dust.puff(P.pos.x, max(heightAt(P.pos.x, P.pos.z), 0) + .1, P.pos.z, 14, { spread: 1.2 * k + .4, v: 2.6, up: 1.4, size: 1.1 * k + .3 }); snd.flap(1); rumble(.25, .4, 120); if (!P.flags.launched) { P.flags.launched = 1; note('launch'); }
}
function hurt(d, why, how = '') { if (P.invul > 0 || mode === 'title' || P.hp <= 0) return; markBite(d, why); P.hp -= d * ease().hurt * test.use.hurt; wound(how === 'crash' && P.brushed ? d * 2.2 : d, how); P.brushed = 0; P.hurtT = 1; P.cause = why; P.how = how === 'caught' ? how : ''; shake = max(shake, min(1, d / 30)); if (d > 4) { snd.cry(.6); rumble(.35 + d / 45, .6, 280); } if (mode === 'sleep') wake('Something woke you'); }
/* A meal turns into size bit by bit. GROWTH: share of the way to full size for each unit of food, three times that at the start.
   At .0012 adulthood at 8 m takes about 275 food on average, and full size about 460. P.due: growth still to come, P.dueT: seconds left for it. A snail takes a few seconds, a feast 30 */
const GROWTH = .0012, eat = f => { const over = max(0, P.food + f - 100), big = P.grow + P.due; P.food = min(100, P.food + f); P.stats.ate += f; P.gut = (P.gut || 0) + f; P.due = min(1, big + (f - over * .5) * GROWTH * rung().grow * (3 - 2 * big)) - P.grow; /* the young grow fastest */ P.dueT = lerp(6, 30, clamp(P.due / .08)); };
function stepGrow(dt) {
  if (!(P.due > 0)) return; P.dueV = damp(P.dueV, P.due / max(P.dueT, .8), 1.2, dt); P.dueT -= dt; const add = min(P.due, P.dueV * dt); if (P.due - add < 1e-5) { growBy(P.due); P.due = P.dueV = 0; } else { P.due -= add; growBy(add); }
}
function growBy(add) {
  const g0 = span(), was = P.grow, young = !adult(); P.grow = min(1, P.grow + add); if (P.grow > 1 - 1e-6) P.grow = 1;
  const g1 = span(); if (g0 < 5 && g1 >= 5) { say('Five metres across', 'You are big enough to swallow a sauropod hatchling whole.', 6); } if (young && adult()) newsT = G.uTime.value + 7; if (young && adult() && P.grow < 1) say('Grown up', 'Eight metres, wingtip to wingtip. Others will answer you now, and you are still growing.', 8); if (was < 1 && P.grow >= 1) { say('Full grown', `${g1.toFixed(1)} metres, wingtip to wingtip${g1 >= 10.95 ? '. Hardly any ever get this large' : ''}. You are heavy now: weak lift will no longer carry you.`, 8); note('grown'); }
}

/* ── striking ── */
function beginStrike() {
  if (P.shell) { if (P.mode === 'air') dropShell(); else if (P.mode === 'ground' && !P.strike && !(P.busy > 0) && !P.hold && !dance) throwShell(); return; }
  if (P.mode !== 'ground' || P.strike || P.busy > 0 || P.catch || P.hold || dance || laidDown()) { if (P.mode === 'air') { hint('skim', 'You cannot hunt on the wing. Land first.', 20); note('skim'); } return; }
  const k = kOf(), R = 3.9 * k + .55, o = fwd(P.yaw, V3()).multiplyScalar(.6 * k).add(P.pos); let best = null, bs = 9; for (const c of [...critters, ...raiders, ...troos, ...raptors, ...crocs, ...lizards, ...cliffLow(), ...openPachys()]) { if (c.off || c.jump || waste.on && c.kind === 'cimi') continue; const p = aimAt(c), d = hypot(p.x - o.x, p.z - o.z), a = abs(angDiff(P.yaw, atan2(p.x - o.x, p.z - o.z))); const s = d / R + a * .5 + (KIND[c.kind]?.later ? .8 : 0); if (d < R && a < (KIND[c.kind]?.later ? .7 : 1.25) && s < bs) { bs = s; best = c; } }
  const to = best && aimAt(best);
  if (best) P.yaw += clamp(angDiff(P.yaw, atan2(to.x - P.pos.x, to.z - P.pos.z)), -.7, .7); const g = best ? to.clone().setY(to.y + (best.kind === 'troo' ? .7 : best.kind === 'sauro' ? .55 : best.c && best.kind === 'pachy' ? 1.3 * best.k : .1)) : fwd(P.yaw, V3()).multiplyScalar(2.9 * k).add(P.pos); if (!best) g.y = heightAt(g.x, g.z) + .05; P.strike = { t: 0, g, c: best, done: 0 }; if (!best) irk(5, 2); snd.whoosh(.5);
}
/* A crab that has seen you has its claws up: 1 health for a small one, 2 for a large one. Never deadly */
function pinch(c) { if (!(c.fleeing > 0 || c.aware > WARY) || P.invul > 0 || P.hp <= 3) return; hurt(c.food > 5 ? 2 : 1, 'A crab pinched you'); P.hurtT = .45; popup('It pinched you'); }
function stepStrike(dt) {
  const s = P.strike, k0 = kOf(); s.t += dt; if (s.c && s.t < .16) s.g.lerp(T0.copy(aimAt(s.c)).setY(s.c.pos.y + (s.c.c && s.c.kind === 'pachy' ? 1.3 * s.c.k : .08)), .5);
  if (s.t > .2 && !s.done) { s.done = 1; const c = s.c; if (c?.kind === 'pachy' && c.dino) rouse(c); dust.puff(s.g.x, s.g.y, s.g.z, 6, { spread: .2, v: 1.2, size: .35 });
    if (c?.heldBy) { if (hypot(c.pos.x - P.pos.x, c.pos.z - P.pos.z) < 4.2 * k0 + 1.2) snatch(c); }
    else if (c?.lies) { if (!c.gone) { takeUp(c); if (c.robbed) stole(); } }
    else if (c?.kind === 'pachy' && !c.dino) { if (hypot(c.pos.x - P.pos.x, c.pos.z - P.pos.z) < 5 * k0 + 1.5) strikePachy(c); }
    else if (c?.kind === 'croc' && strikeCroc(c));
    else if (c?.kind === 'mon') peckLizard(c, 'you');
    else if (c?.kind === 'cliff') { if (c.pos.distanceTo(P.pos) < 2.4 + 4 * k0) swatCliff(c); }
    else if (c && c.kind === 'croc') { snd.thud(.4); if (P.grow > .45 || Math.random() < .5) { c.mode = 'back'; c.t = 6; c.cool = 15; popup('It lets go of the idea'); } } else if (c && (c.kind === 'troo' || c.kind === 'sauro')) { strikeHunter(c); } else if (c?.kind === 'scorp' && !c.gone && pokeScorp(c)); else if (c && !c.gone && c.kind === 'turtle') peckTurtle(c); else if (c && !c.gone && (c.kind === 'bowfin' || c.kind === 'melv')) struckFish(c); else if (c && !c.gone && KIND[c.kind].still && shellStruck(c)); else if (c?.kind === 'egg' && !c.gone && colony.up && Math.random() < BIRDS.miss) { hint('swoop', 'They swoop at your head. You miss', 8); snd.flutter(.5); } else if (c && !c.gone && Math.random() < (c.fleeing ? .5 : KIND[c.kind].still ? 1 : .96)) { if (tooBig(c)) { if (c.kind === 'hatchling') say('Too big to swallow', 'Come back with a wingspan over five metres.', 3); else { popup('Too big for you yet'); c.aware = 2; } } else { P.catch = { c, t: 0 }; c.caught = 1; if (c.kind === 'crab') pinch(c); if (c.kind === 'hatchling' && c.src) { if (rung().young < 1) c.src.bare = P.day; } /* one without a herd: nobody comes */ if (c.kind === 'hatchling' && c.src) c.src.robbed ? c.src.robbed() : robbed(); if (KIND[c.kind].still) snd.clatter(.25); else snd.squeal(); } } else if (c) { c.aware = 2; } snd.peck(); rumble(0, .4, 60); }
  if (s.t > .52) P.strike = null;
}

/* ── the context action on E ── */
let action = null;
function findAction() {
  const k = kOf(), f = fwd(P.yaw, T0), x = P.pos.x + f.x * 2.6 * k, z = P.pos.z + f.z * 2.6 * k, hA = min(heightAt(x, z), heightAt(P.pos.x, P.pos.z)); if (P.mode !== 'ground' || P.catch || P.strike) return null;
  if (parting.on || parting.meet) return partingAct();
  if (waste.on) { const l = wasteAct(); if (l !== null) return l; }
  { const l = !dance && loadAct(); if (l) return l; }
  if (dance) return null;
  if (P.fight) return ['Let go', 'tap', () => endFight(0), true];
  { const n = careAct() || nestAct(); if (n) return n; }
  if (P.mate && !nest && !brood && adult() && !lastOne()) { const s = siteAct(); if (s) return s; }
  if (adult() && !P.mate) for (const q of peers) if (q.mode === 'ground' && q.pos.distanceTo(P.pos) < 13 && q.coy <= 0 && (q.site === 'dance' || q.came) && suitor(q)) return ['Bow to the other', 'tap', () => startDance(q)];
  if (carcass.meat > 0 && hypot(carcass.d.pos.x - P.pos.x, carcass.d.pos.z - P.pos.z) < 3.4 + 3 * k) return ['Tear at the carcass', 'hold', 'feed'];
  { const b = P.meal = mealAt(); if (b && P.food < 99.5) return [`Eat the ${PREYNAME[b.kind][0]}`, 'hold', 'meal']; }
  if ((hA < -.04 || freshAt(x, z)) && P.water < 97) return ['Drink', 'hold', 'drink']; if (hA < -.04 && P.depth > -.1 && !P.swim) return ['Probe the mud for shellfish', 'hold', 'probe'];
  if (ashOnYou()) return null;
  const roost = roostAt(P.pos) && !nest; if (roost && !hunted()) return [P.hour > 17.5 || P.hour < 5.5 ? 'Roost until dawn' : 'Rest and preen', 'tap', () => sleep(true)];
  if (P.gs < 2 && !hunted()) { const d = dungAt(); if (d) return ['Look at the droppings', 'tap', () => readDung(d)]; }
  const night = P.hour > 19.5 || P.hour < 4.8; if (P.gs > .2) return null; if (mayTry()) return ['Scrape the ground, to nest here', 'tap', tryHere]; return [(waste.on && P.lee ? night ? 'Sleep here, out of the wind' : 'Rest here, out of the wind' : night ? 'Sleep here, in the open' : P.rest < SLEEPY ? 'Nap here, in the open' : 'Rest here') + (rustling() ? '. Something rustles' : ''), 'tap', () => sleep(!!roost), !night && P.rest >= SLEEPY && !(P.still > 3)]; // always possible. The last one: works, but is not offered yet
}
const roostAt = p => Object.values(PLACES).find(q => (q.roost || q === PLACES.isle) && hypot(p.x - q.x, p.z - q.z) < q.flat[0] + 4);
const hunted = () => rexes.some(r => r.mode === 'charge' || r.mode === 'warn' || (r.mode === 'stalk' && r.d < 90)) || raptors.some(r => r.mode === 'rush') || prowlers.some(q => q.hunt && !['come', 'circle', 'pass'].includes(q.hunt)) || pachys.some(r => r.mode !== 'graze') || bull?.mood && bull.mood !== 'warn' || ((nest || brood) && raiders.length);
function act(dt) {
  action = findAction(); if (!action) { P.hold = null; return; } const [, kind, fn] = action; if (kind === 'tap') { P.hold = null; if (tap('KeyE')) fn(); return; }
  if (!down('KeyE')) { P.hold = null; return; } if (P.busy > 0) return; P.hold = fn; const k = kOf(); P.holdT = (P.holdT || 0) + dt;
  if (fn === 'drink') { P.water = min(100, P.water + 13 * dt); if (P.water > 60) P.flags.drank = 1; if (P.holdT > .7) { P.holdT = 0; snd.gulp(); } }
  if (fn === 'probe') { if (P.holdT > 1.5) { P.holdT = 0; probeMud(); dust.puff(P.probe?.x || P.pos.x, .02, P.probe?.z || P.pos.z, 3, { spread: .3, size: .3, water: 1 }); } }
  if (fn === 'tend' && nest) tendEggs(dt);
  if (fn === 'meal') eatSlain(dt);
  if (fn === 'gulp') gulpLoad();
  if (fn === 'feed') { const m = min(carcass.meat, 5.5 * dt); carcass.meat -= m; eat(m); markMeal('carcass'); way('scav', 'carcass', m / TALLY.food, m); trickFed(m); spoils(m); P.flags.fed = 1; note('carcass'); if (P.holdT > .9) { P.holdT = 0; snd.peck(); } if (carcass.meat <= 0) { say('Picked clean', '', 3); } }
}

/* ───────── 12. Prey ───────── */
const WARY = .45; // from here on the label says wary
const critters = [], KIND = { // food, flee speed, wariness radius, burrows, scale. A pair [small, large] means the animal comes in sizes; still ones stay where they are
  mammal: { n: 'Mammal', f: 8, v: 5.2, w: 7, hide: 1, s: 1.15 }, lizard: { n: 'Lizard', f: 10, v: 5.8, w: 7, hide: 1, s: 1.25 }, turtle: { n: 'Turtle', f: 20, v: .35, w: 3, hide: 0, s: 1.15 }, fish: { n: 'Gar', f: [8, 20], v: 4.6, w: 6, hide: 0, s: [1, 2], wet: 1 }, crab: { n: 'Crab', f: [3, 8], v: 1.4, w: 4, hide: 0, s: [1, 2.2] },
  multi: { n: 'Multituberculate', f: [3, 10], v: 5, w: 6, hide: 1, s: [.75, 1.6] }, minnow: { n: 'Small fish', f: [3, 5], v: 3.6, w: 4.5, hide: 0, s: [.9, 1.5], wet: 1 }, snail: { n: 'Snail', f: 2, v: 0, w: 0, hide: 0, s: 1.35, still: 1 }, mussel: { n: 'Mussel', f: 4, v: 0, w: 0, hide: 0, s: 1.5, still: 1 }, hatchling: { n: 'Sauropod hatchling', f: 34, v: 3.6, w: 9, hide: 0, s: 1 } };
function spawnCritter() {
  let a = rand(TAU), d = rand(16, 78), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d; const seek = Math.random() < .3; // a stream is narrow, so look for it now and then
  for (let i = 0; seek && i < 14 && !inBrook(x, z); i++) { a = rand(TAU); d = rand(16, 60); x = P.pos.x + sin(a) * d; z = P.pos.z + cos(a) * d; }
  const h = heightAt(x, z), brook = inShallows(x, z); let kind; if (d < 45 && camera.position.distanceTo(P.pos) < 40 && abs(angDiff(camYaw, a)) < .7 && h > 0) return;
  const u = Math.random(), few = (k, n) => critters.filter(c => c.kind === k).length < n;
  if (h < -.5 && h > -1) kind = 'fish'; else if (h < -.12 && h >= -.5) kind = u < .35 ? 'mussel' : u < .8 || brook ? 'minnow' : 'fish'; else if (h > -.05 && h < .45) kind = u < .3 ? 'snail' : u < .85 ? 'crab' : 'turtle'; else if (h > .45 && h < 300) kind = bioAt(x, z, 1) > .35 ? (u < .5 ? 'multi' : u < .78 ? 'mammal' : 'lizard') : u < .6 ? 'lizard' : u < .9 ? 'multi' : 'mammal'; else return;
  if (!few(kind, ({ mussel: 5, snail: 5, minnow: 6, fish: 4, crab: 6, turtle: 2 }[kind] || 4) * preyOf(kind)) || Math.random() > preyOf(kind) / mostPrey() || Math.random() < emptied(x, z)) return; if (FEAR.runs.includes(kind) && dreadful(x, z)) return; if (KIND[kind].still) strewStones(x, z); if (kind !== 'minnow') return addCritter(kind, x, z);
  const shoal = {}; for (let i = 0, n = 4 + (Math.random() * 4 | 0); i < n; i++) { const X = x + rand(-1.2, 1.2), Z = z + rand(-1.2, 1.2); if (heightAt(X, Z) < -.1) addCritter(kind, X, Z, shoal); }
}
/* q: 0 for the smallest of its kind, 1 for the largest. A young hunter meets more small ones */
function addCritter(kind, x, z, shoal, q = Math.pow(Math.random(), lerp(2, .8, P.grow))) {
  const K = KIND[kind], sized = Array.isArray(K.f), m = new THREE.Mesh(small[kind], skinMat), s = sized ? lerp(K.s[0], K.s[1], q) : K.s * rand(.85, 1.2); m.receiveShadow = true; m.castShadow = kind !== 'minnow' && kind !== 'snail'; m.scale.setScalar(s); m.rotation.order = 'YXZ'; scene.add(m);
  const c = { kind, m, pos: V3(x, heightAt(x, z), z), yaw: rand(TAU), aware: 0, t: rand(3), v: 0, s, ph: rand(9), shoal, food: thinned(kind, sized ? round(lerp(K.f[0], K.f[1], q)) : K.f), size: !sized || kind === 'minnow' ? '' : q < .3 ? 'Small ' : q > .68 ? 'Large ' : '' }; critters.push(c); return c;
}
const nameOf = c => { const n = KIND[c.kind].n; return c.size ? c.size + n.toLowerCase() : n; }, tooBig = c => c.kind === 'hatchling' ? span() < 5 : c.kind === 'melv' ? tooStrong(c) : (!!c.size || c.kind === 'pachy') && c.food > 4 + 3 * span();
function stepCritters(dt) {
  if (P.agl < 140 && Math.random() < dt * 9 * mostPrey() && critters.length - stoneCount() - eggsOut() < 32 * mostPrey()) spawnCritter(); let near = null, nd = 1e9; const k = kOf(), see = (15 + 16 * k) * (1 + .5 * trait('eyes'));
  for (let i = critters.length - 1; i >= 0; i--) {
    const c = critters[i], K = KIND[c.kind], p = c.pos, dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = hypot(dx, dz); if (c.gone || d > 150 && c !== marked?.c) { /* the opened mussel under the ring waits for you */ scene.remove(c.m); dropTrail(c); if (c.dino) { c.dino.gone = 1; scene.remove(c.dino.g); c.dino.f.geo.dispose(); } critters.splice(i, 1); continue; } if (c.caught) { if (c.heldBy && d < see && d < nd && P.mode === 'ground') { nd = d; near = c; } continue; }
    if (c.lies) { stepLying(c); if (d < see && d < nd && P.mode === 'ground') { nd = d; near = c; } continue; }
    if (K.own) { K.own(c, d, dt); const q = d + (K.later || 0); if (d < see && q < nd && P.mode === 'ground' && !c.off && !c.jump) { nd = q; near = c; } continue; }
    if (c.shut > 0 || c.kind === 'turtle' && c.open) { stepShut(c, dt); if (d < see && d < nd && P.mode === 'ground') { nd = d; near = c; } continue; } if (K.still) { stepStill(c, d, dt); if (d < see * .6 && d < nd && P.mode === 'ground' && shellLabel(c, d)) { nd = d; near = c; } continue; }
    const fly = P.mode === 'air' ? (P.agl < 25 ? 1.4 : 0) : P.noise || 0, face = .55 + .45 * cos(angDiff(c.yaw, atan2(-dx, -dz))); if (d < 40) c.aware += fly * (K.w * (.8 + .4 * k) / max(d, 1)) ** 2 * face * dt * (c.t < 1.2 ? 1.6 : 1); c.aware = max(0, c.aware - .09 * dt);
    if (c.aware > 1 && !c.fleeing) { c.fleeing = rand(3.2, 5); c.yaw = atan2(dx, dz) + rand(-.5, .5); if (d < 30) snd.rustle(.4); if (c.shoal) for (const o of critters) if (o.shoal === c.shoal && o !== c) { o.fleeing = rand(1.6, 3); o.yaw = c.yaw + rand(-.9, .9); } }
    if (c.shoal && !c.fleeing) { let sx = 0, sz = 0, n = 0; for (const o of critters) if (o.shoal === c.shoal) { sx += o.pos.x; sz += o.pos.z; n++; } sx = sx / n - p.x; sz = sz / n - p.z; if (hypot(sx, sz) > .7) c.yaw += clamp(angDiff(c.yaw, atan2(sx, sz)), -1, 1) * 2 * dt; }
    c.t -= dt; c.ph += dt * (c.fleeing ? 16 : 5); let v = 0;
    if (c.fleeing) { c.fleeing -= dt; v = K.v; c.yaw += sin(c.ph * .4) * 2.4 * dt; if (c.fleeing <= 0) { if (K.hide && !c.flushed) c.gone = 1; c.flushed = 0; c.fleeing = 0; c.aware = .3; } } else { if (c.t < 0) { c.t = rand(1.5, 5); c.yaw += rand(-1.4, 1.4); c.go = Math.random() < .55; } v = c.go && c.t > 1.2 ? K.v * .11 : 0; if (K.wet) v = .5; if (c.src) v = keepUp(c, v, dt); else if (c.kind === 'pachy') v = youngNight(c, v, dt); }
    c.v = damp(c.v, v, 6, dt); const nx = p.x + sin(c.yaw) * c.v * dt, nz = p.z + cos(c.yaw) * c.v * dt, nh = heightAt(nx, nz), ok = K.wet ? nh < -.1 && nh > -1.8 : c.kind === 'crab' || c.kind === 'turtle' ? nh > -.12 && nh < 1.4 : nh > (c.src ? -.22 : .15); if (ok) { p.x = nx; p.z = nz; } else { c.yaw += PI * .7; if (c.src) c.detour = 2.5; } const h = heightAt(p.x, p.z); p.y = K.wet ? max(h + .1, -.16 - .1 * sin(c.ph * .2)) : h;
    const m = c.m; if (m) { m.position.copy(p); m.rotation.set(0, c.yaw + (K.wet || c.kind === 'lizard' ? sin(c.ph * 1.3) * .16 * min(1, c.v) : 0) + (c.kind === 'crab' ? PI / 2 : 0), 0); if (c.kind === 'mammal' || c.kind === 'multi') { m.position.y += abs(sin(c.ph)) * .11 * min(1, c.v * .5); m.rotation.x = -.3 * (c.aware > .35 && !c.fleeing ? 1 : 0) + sin(c.ph) * .12 * min(1, c.v); } }
    if (c.dino) { const q = c.dino; q.yaw = c.yaw; q.v = c.v; q.pos.copy(p); q.np = c.aware > .3 ? .1 : q.c.graze ?? -.55; q.step(dt); }
    if (d < (c.src && c.hid ? NIGHT.find : see) && d < nd && P.mode === 'ground') { nd = d; near = c; }
  }
  P.near = near;
}
function stepCatch(dt) { // prey in the beak, head up, down it goes
  const c = P.catch; c.t += dt; me.tipWorld(T0); const m = c.c.m || c.c.dino.g; m.position.copy(T0).lerp(T1.copy(me.head.position).applyMatrix4(me.g.matrixWorld), clamp((c.t - .75) * 2.6)); m.rotation.set(1.2, P.yaw + 1.4, sin(c.t * 24) * .25 * (1 - smooth(.5, .9, c.t))); if (c.c.dino) c.c.dino.pos.copy(m.position);
  if (c.t > 1.15) { const K = KIND[c.c.kind], f = c.c.food ?? K.f; m.visible = false; c.c.gone = 1; P.catch = null; P.joy = 12; if (c.c.driven > G.uTime.value) { find('e-drive'); note('fear'); } foraged(c.c, f); eat(f); markMeal(c.c.kind); wayFood(c.c, f); popup('+' + f + ' food'); snd.gulp(); if (K.own) find(c.c.kind); if (!K.still) P.flags.hunted = 1; else { if (c.c.kind === 'snail') P.flags.snail = (P.flags.snail || 0) + 1; find(c.c.kind); } note(NOTES[c.c.kind] && K.own && !K.later ? c.c.kind : c.c.src?.id === 'salta' ? 'salta' : c.c.kind === 'egg' ? 'birds' : K.wet || K.still ? 'probe' : c.c.kind === 'hatchling' ? 'alamo' : c.c.kind === 'multi' ? 'multi' : c.c.kind === 'pachy' ? 'pachy' : 'stalk'); }
}

/* ───────── 13. The big animals ───────── */
const rexes = [], toros = [], alamos = [], raiders = [], peers = []; let nest = null, dance = null;
const openSpot = (x, z, R, lo = 1.2, hi = 60) => { for (let i = 0; i < 60; i++) { const a = rand(TAU), d = sqrt(rand()) * R, X = x + cos(a) * d, Z = z + sin(a) * d, h = heightAt(X, Z), [gx, gz] = gradAt(X, Z, 8); if (h > lo && h < hi && hypot(gx, gz) < .4 && abs(X) < PLAY && abs(Z) < PLAY) return [X, Z]; } return [x, z]; };
const put = (d, x, z) => { d.pos.set(x, heightAt(x, z), z); return d; };
const carcass = { d: put(new Dino('toro', .92), 0, 0), meat: 0, end: 0 }; carcass.d.dead = 1; carcass.d.np = -.5;
/* A fresh carcass is a tyrannosaur's kill, and it stays with it. Metres and seconds. It feeds for `meal`, then walks off as far as `away` and
   comes back: that is your chance. `bite`: how much it eats per second. If it sees you it warns first. It charges once you are `close` to it, `near` the meat, or still within
   `linger` when `warn` runs out. It breaks off `leash` from the kill. No carcass appears within `clear` of you or of where you hatch. */
const KILL = { at: 4.2, bite: .4, meal: [40, 70], away: [120, 170], warn: 4, close: 30, near: 20, linger: 45, lose: 95, leash: 90, clear: 400 };
const fromKill = (x, z) => hypot(carcass.d.pos.x - x, carcass.d.pos.z - z);
const rexGoal = r => r.kill ? [carcass.d.pos.x, carcass.d.pos.z] : openSpot(...r.home);
function newCarcass(at = killSpot()) {
  let x, z; if (at) [x, z] = at; else for (let i = 0; i < 40; i++) { [x, z] = openSpot(...pick([[-300, 300], [900, 900], [-1300, -900], [1900, 300], [-2300, -100]]), 700, 2, 40); if (hypot(x - PLACES.start.x, z - PLACES.start.z) > KILL.clear && (!P.pos || hypot(x - P.pos.x, z - P.pos.z) > KILL.clear)) break; }
  put(carcass.d, x, z); carcass.d.yaw = rand(TAU); carcass.d.posed = 0; carcass.meat = REMAINS.full; carcass.d.gone = 0;
  for (const r of rexes) r.kill = r.meal = 0; const far = r => hypot(r.pos.x - x, r.pos.z - z), r = rexes.filter(r => !r.young && r.mode === 'roam' && (!P.pos || hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) > 300)).sort((a, b) => far(a) - far(b))[0]; if (!r) return; // the nearest one you cannot see
  const a = carcass.d.yaw + PI / 2; put(r, x + sin(a) * KILL.at, z + cos(a) * KILL.at); r.yaw = a + PI; r.v = 0; r.posed = 0; r.kill = r.meal = 1; r.t = rand(...KILL.meal); r.pause = 0; r.tgt = rexGoal(r);
}
function guardKill(r, dt) { // feeding, or on a walk around it
  const p = r.pos, c = carcass.d.pos; r.ny = 0;
  if (r.meal) { carcass.meat = max(0, carcass.meat - KILL.bite * dt); r.v = damp(r.v, 0, 4, dt); r.yaw += clamp(angDiff(r.yaw, atan2(c.x - p.x, c.z - p.z)), -.6 * dt, .6 * dt); const tear = sin(r.tm * 1.1); r.np = damp(r.np, tear > .8 ? -.35 : -1.2 + .07 * sin(r.tm * 5), 3, dt); r.gape = tear > .6 ? .35 : .1; if (r.t < 0) { r.meal = 0; r.t = 0; for (let i = 0; i < 20; i++) { r.tgt = openSpot(c.x, c.z, KILL.away[1]); if (fromKill(...r.tgt) > KILL.away[0]) break; } } return; }
  r.np = damp(r.np, sin(r.tm * .3) * .12, 1, dt); r.ny = sin(r.tm * .4) * .4; if (r.pause > 0) { r.pause -= dt; r.v = damp(r.v, 0, 2, dt); return; }
  const home = fromKill(...r.tgt) < 1; if (r.walk(dt, ...r.tgt, 2.1, .5) < (home ? KILL.at : 8) || r.t < -150) { if (home) { r.meal = 1; r.t = rand(...KILL.meal); } else { r.pause = rand(8, 20); r.t = 0; r.tgt = rexGoal(r); } }
}
function populate() {
  for (const [x, z, R] of CLIMATE.drop > 1 ? [[PLACES.lake.x, PLACES.lake.z, 620], [PLACES.palm.x, PLACES.palm.z, 560], [LAKES[4].x, LAKES[4].z, 600]] : [[700, -700, 750], [-1500, 300, 800], [1700, 900, 800]].slice(0, Math.ceil(3 * CLIMATE.herds))) { const r = put(new Dino('rex', rand(.93, 1.05)), ...openSpot(x, z, R)); Object.assign(r, { home: [x, z, R], mode: 'roam', t: 0, cool: 0, tgt: openSpot(x, z, R) }); rexes.push(r); }
  for (const [x, z] of CLIMATE.drop > 1 ? [[PLACES.palm.x + 330, PLACES.palm.z + 60], [PLACES.lake.x - 420, PLACES.lake.z + 330]] : [[-1050, -300], [350, 1050]]) for (let i = 0; i < round(5 * CLIMATE.herds); i++) { const r = put(new Dino('toro', i === 3 ? .6 : i === 2 ? .42 : rand(.9, 1.08)), ...openSpot(x, z, 60)); Object.assign(r, { home: [x, z], t: rand(8), tgt: [r.pos.x, r.pos.z], mode: 'graze', cool: 0 }); toros.push(r); }
  const herd = { x: 300, z: 60, i: 0, way: [[300, 60], [620, 320], [950, 620], [600, 420], [-60, 200], [-350, -150]] }; for (let i = 0; i < 6; i++) { const r = put(new Dino('alamo', i === 5 ? .5 : rand(.85, 1.02)), herd.x + rand(-55, 55), herd.z + rand(-55, 55)); Object.assign(r, { herd, off: [cos(i * 1.05) * (26 + i * 4), sin(i * 1.05) * (26 + i * 4)], t: rand(20), mode: 'walk' }); alamos.push(r); }
  for (const [i, [sex, body, crest]] of [['m', 0, '#f08a24'], ['f', 0, '#d92f6a'], ['f', 1, '#f2c230'], ['m', 1, '#2f9fb0'], ['m', 3, '#d92f6a'], ['f', 2, '#e8412c']].entries()) { const m = new Quetz({ sex, crest, body: SEX[sex].bodies[body], marks: marksFrom(VALLEY, 'peer', i) }), k = rollMax() / SPAN, s = i < 2 ? 'dance' : 'air'; const q = { m, k, sex, pos: V3(), yaw: rand(TAU), bank: 0, vy: 0, v: 0, mode: 'ground', site: 'dance', t: rand(40, 90), coy: 0, call: rand(20), spot: null }; if (s === 'dance') { const p = PLACES.dance; q.pos.set(p.x + (i ? 24 : -18), 0, p.z + (i ? 8 : -12)); } else { q.mode = 'air'; q.th = thermals[(3 + i * 4) % thermals.length]; q.pos.set(q.th.x, 220 + i * 40, q.th.z); m.air = 1; q.t = 45 + i * 12; } peers.push(q); }
  for (const [x, z, R] of [[-1080, -960, 190], [PLACES.palm.x, PLACES.palm.z, 290], [PLACES.lake.x - 330, PLACES.lake.z + 60, 260], [PLACES.lake.x + 260, PLACES.lake.z + 260, 260], [330, 760, 130], [LAKES[4].x, LAKES[4].z, 330], [LAKES[5].x, LAKES[5].z, 270]]) { const w = waterSpot(x, z, R); if (!w || hypot(w[0] - PLACES.start.x, w[1] - PLACES.start.z) < 170) continue; const r = put(new Dino('croc', rand(.85, 1.2)), ...w); Object.assign(r, { home: w, tgt: w, mode: 'lurk', t: rand(20), cool: 0, sink: .06 }); crocs.push(r); }
  addYoungRex(); addBasks(); addColony(); dressSites(); newCarcass(); addPachys();
  addNodos();
  addTitans();
  addMosas();
  addLedges();
  addPacks();
  addGrounds();
}
const SITES = { dance: () => [PLACES.dance.x + rand(-38, 38), PLACES.dance.z + rand(-38, 38)], palm: () => openSpot(PLACES.palm.x + 330, PLACES.palm.z - 40, 90, .5, 8), lake: () => openSpot(PLACES.lake.x - 520, PLACES.lake.z + 60, 110, .5, 8), needle: () => [PLACES.needle.x + rand(-10, 10), PLACES.needle.z + rand(-10, 10)], isle: () => [PLACES.isle.x + 16, PLACES.isle.z + 8] };
function stepToro(r, dt) {
  const d = hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z), g = P.mode === 'ground'; r.t -= dt; r.cool = max(0, r.cool - dt);
  r.roused = max(0, (r.roused || 0) - dt); if (r.roused > 0 && toroStand(r, dt) || toroNight(r, dt) || toroStand(r, dt)) { r.step(dt); return; }
  if (r.mode === 'charge') { r.walk(dt, P.pos.x, P.pos.z, 7, 1.6); r.np = damp(r.np, -.35, 6, dt); if (d < 3.4 * r.k + kOf() && P.pos.y - r.pos.y < 4) { hurt(24, 'A Torosaurus gored you'); P.gs = -2; r.mode = 'graze'; r.cool = 6; snd.thud(1); } if (r.t < 0 || !g || d > 26) { r.mode = 'graze'; r.cool = 5; } }
  else if (g && d < 11 && r.cool <= 0 && r.k > .7) { r.v = damp(r.v, 0, 4, dt); r.yaw += clamp(angDiff(r.yaw, atan2(P.pos.x - r.pos.x, P.pos.z - r.pos.z)), -1, 1) * 1.8 * dt; r.np = sin(r.tm * 5) * .28; note('toro'); hint('toro', 'Torosaurus. Back away slowly.', 25); if (d < 6.5) { r.mode = 'charge'; r.t = 4; snd.growl(.7); } }
  else if (watches(r, dt));
  else if (r.t < 0) { r.t = rand(6, 20); r.tgt = openSpot(...r.home, 75); } else if (r.t > 5 && hypot(r.tgt[0] - r.pos.x, r.tgt[1] - r.pos.z) > 4) { r.walk(dt, r.tgt[0], r.tgt[1], 1.1, .6); r.np = damp(r.np, 0, 1, dt); } else { r.v = damp(r.v, 0, 2, dt); r.np = damp(r.np, -.42 + sin(r.tm * 1.7) * .05, 1.2, dt); } r.step(dt);
}
function stepAlamo(r, dt, i) {
  const H1 = r.herd; if (i === 0 && !herdNight(H1, dt)) { const w = H1.way[H1.i], d = hypot(w[0] - H1.x, w[1] - H1.z); if (d < 12) H1.i = (H1.i + 1) % H1.way.length; else { H1.x += (w[0] - H1.x) / d * .8 * dt; H1.z += (w[1] - H1.z) / d * .8 * dt; } }
  const tx = H1.x + r.off[0], tz = H1.z + r.off[1], d = hypot(tx - r.pos.x, tz - r.pos.z), pd = hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z); r.t -= dt; if (i === 0) { stepShove(dt); herdCalm = max(0, herdCalm - dt); if (bull && !alamos.includes(bull)) calmHerd(); } if (alamoMood(r, dt, pd)) rise(r, dt); else if (alamoNight(r, dt)); else if (d > 9 && r.t < 14) { r.walk(dt, tx, tz, d > 60 ? 2.4 : 1.35, .22); r.np = damp(r.np, .05, .5, dt); } else { r.v = damp(r.v, 0, 1, dt); if (r.t < 0) { r.t = rand(16, 40); r.eat = pick([-.75, .25, 0]); } r.np = damp(r.np, r.eat || 0, .5, dt); } if (!r.mood && !dusk()) r.ny = sin(r.tm * .17) * .35;
  if (P.mode === 'ground') { const R = 2.6 * r.k + .5 * kOf(); if (pd < R + 1 && r.v > .6 && !r.mood) hurt(26, 'You were trampled by an Alamosaurus'), P.invul = max(P.invul, 1.5); if (pd < R) { P.pos.x += (P.pos.x - r.pos.x) / pd * (R - pd); P.pos.z += (P.pos.z - r.pos.z) / pd * (R - pd); } } if (pd < 60) note('alamo'); if (r.v > .4 && r.d < 60 && Math.random() < dt * 1.6) { snd.step(.5 * (1 - r.d / 60)); rumble(.35 * (1 - r.d / 60), 0, 130); shake = max(shake, .1 * (1 - r.d / 60)); } r.step(dt);
  if (i === 0) stepNursery(dt);
}
/* others of your kind */
function stepPeer(q, dt) {
  const m = q.m, p = q.pos; q.coy = max(0, q.coy - dt); q.t -= dt; q.call -= dt; const d = p.distanceTo(P.pos); if (q.call < 0 && d < 260) { q.call = rand(18, 50); snd.boom(.6 * (1 - d / 260), 1.1); q.show = 2; } if (q.clat > 0 && (q.clat -= dt) <= 0) snd.clatter(.5 * (1 - d / 130)); q.show = q.show > 0 ? max(0, q.show - dt) : min(0, (q.show || 0) + dt); const riv = partingMoves(q, dt) || rivalMoves(q, dt) || (q.prowl ? prowlMoves(q, dt) : ownerMoves(q, dt)); if (!riv) m.throat = damp(m.throat, q.show > .3 ? 1 : 0, 5, dt); if (!riv && !(dance && dance.q === q)) m.jawA = q.show < 0 ? .25 + .25 * sin(m.tm * 40) : 0; let bk = riv ? q.flare : 0;
  if (riv); else if (q.mode === 'ground') {
    m.air = damp(m.air, 0, 5, dt); q.vy = 0; m.tuck = damp(m.tuck, 0, 3, dt); const watch = guardNest(q, dt) || greetPose(q, dt) || verdictPose(q, dt), busy = watch || dance && dance.q === q || givenTo(q); if (!watch) m.spread = damp(m.spread, 0, 4, dt); if (peerNight(q, dt, busy)); else if (!busy) { if (!q.spot || q.wait > 0) { q.wait = (q.wait || 0) - dt; q.v = damp(q.v, 0, 3, dt); if (!q.spot || q.wait <= 0) { const R = q.site === 'isle' ? 14 : 34, [sx, sz] = q.anchor || [p.x, p.z]; q.spot = [sx + rand(-R, R), sz + rand(-R, R)]; q.wait = 0; } } else { const a = atan2(q.spot[0] - p.x, q.spot[1] - p.z), e = angDiff(q.yaw, a), l = hypot(q.spot[0] - p.x, q.spot[1] - p.z); q.yaw += clamp(e, -1, 1) * dt; q.v = damp(q.v, abs(e) < .8 ? 1.7 : .3, 2, dt); if (l < 2.5) q.wait = rand(3, 11); } if (d < 12 && adult() && (q.site === 'dance' || q.came)) { q.v = damp(q.v, 0, 5, dt); q.yaw += clamp(angDiff(q.yaw, atan2(P.pos.x - p.x, P.pos.z - p.z)), -1, 1) * 2 * dt; } m.stoop = damp(m.stoop, q.wait > 2 && q.wait < 5 && !q.show ? 1 : 0, 2, dt); m.hy = damp(m.hy, sin(m.tm * .5) * .5, 2, dt); m.hp = damp(m.hp, q.show < 0 ? .7 : q.show > 0 ? -.25 : 0, 4, dt); } else q.v = damp(q.v, watch ? q.gv : 0, 5, dt);
    p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y = damp(p.y, max(heightAt(p.x, p.z), -.4) + m.hs * q.k, 9, dt); q.bank = damp(q.bank, 0, 5, dt); q.anchor ||= [p.x, p.z]; m.famp = damp(m.famp, 0, 5, dt);
    if (q.t < 0 && !busy && !homeward() && !(P.mate && q === P.mateQ && q.site === 'isle') && !(q.came && d < 40 && adult() && !P.mate) && (q.site !== 'dance' || peers.some(o => o !== q && o.sex === q.sex && o.site === 'dance' && o.mode === 'ground'))) { q.mode = 'air'; q.up = 4.5; q.vy = 7; q.v = 9; q.th = pick(thermals.filter(t => t.k > .2)) || thermals[0]; q.t = rand(60, 130); q.anchor = null; q.came = 0; }
  } else {
    if (homeward()) q.t = min(q.t, 0) - dt; q.th ||= thermals[0]; m.air = damp(m.air, 1, 7, dt); m.sleep = damp(m.sleep, 0, 6, dt); q.asleep = 0; q.up = max(0, (q.up || 0) - dt); let tx, tz, ty; const land = q.t < 0;
    if (land) { if (!q.dest) { q.site = q.mated ? 'isle' : !peers.some(o => o !== q && o.sex === q.sex && o.site === 'dance') ? 'dance' : ownsNow(q) ? 'own' : homeward() ? nearBed(p) : pick([...(q.land ? [] : ['dance', 'dance']), 'palm', 'lake', 'needle']); q.dest = SITES[q.site](q); } [tx, tz] = q.dest; const l = hypot(tx - p.x, tz - p.z), gh = max(heightAt(tx, tz), 0) + 2; ty = gh + max(0, l - 25) * (homeward() ? .25 : .13); if (homeward()) ty = min(ty, max(p.y - 9, gh)); bk = smooth(60, 15, l); if (l < 14 && p.y - gh < 9) { q.mode = 'ground'; q.v = min(q.v, 5); q.spot = null; q.t = q.site === 'dance' ? rand(80, 200) : q.site === 'own' ? rand(150, 320) : rand(40, 90); q.anchor = [tx, tz]; q.dest = null; } }
    else { const t = q.th, a = atan2(p.z - t.z, p.x - t.x) + .55; tx = t.x + cos(a) * t.R * .75; tz = t.z + sin(a) * t.R * .75; ty = min(p.y + 30, 520); if (p.y > 480) q.t = min(q.t, 5); }
    const e = angDiff(q.yaw, atan2(tx - p.x, tz - p.z)), w = clamp(e * .9, -.42, .42); q.yaw += w * dt; q.bank = damp(q.bank, -w * 1.7, 2, dt); q.v = damp(q.v, bk > .3 ? 11 : 19, .8, dt); const gh = max(heightAt(p.x + sin(q.yaw) * 60, p.z + cos(q.yaw) * 60), heightAt(p.x, p.z), 0) + (land ? 3 : 40); q.vy = damp(q.vy, q.up > 0 ? 5 : clamp((max(ty, gh) - p.y) * .3, homeward() ? -9 : -4.5, 3), 1.6, dt); p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y += q.vy * dt; if (land) p.y = max(p.y, max(heightAt(p.x, p.z), 0) + 1.6 * q.k);
    m.famp = damp(m.famp, q.up > 0 || (q.vy > .5 && hypot(p.x - q.th.x, p.z - q.th.z) > q.th.R * 1.4) || bk > .4 ? .75 : 0, 3, dt); m.fph += dt * TAU * 1.5;
  }
  m.brake = damp(m.brake, bk, 4, dt); m.spd = q.v / q.k; m.wamp = damp(m.wamp, q.mode === 'ground' ? smooth(.1, .8, q.v) : 0, 5, dt); m.wph += dt * (.55 + .2 * m.spd) / 1.15 * min(1, m.wamp * 3); m.bank = q.bank; m.load = q.mode === 'air' ? 1 : 0;
  const vis = camera.position.distanceTo(p); m.g.visible = vis < 2600; box.min.set(p.x - 7, p.y - 7, p.z - 7); box.max.set(p.x + 7, p.y + 7, p.z + 7); if (vis < 2600 && (frustum.intersectsBox(box) || vis < 20)) { q.acc = (q.acc || 0) + dt; if (q.acc > (vis < 150 ? 0 : vis < 600 ? .04 : .1)) { m.pose(q.acc); q.acc = 0; } } m.put(p, q.yaw, q.mode === 'air' ? clamp(q.vy / 20, -.4, .5) + bk * .3 : 0, q.bank, q.k); if (d < 70) note('kin');
}
/* courtship: watch, then mirror */
const MOVES = { KeyW: ['↑', 0, .9], KeyS: ['↓', 0, -1.1], KeyA: ['←', -1, 0], KeyD: ['→', 1, 0] };
function startDance(q, need = 3) { const rv = need > 2 && rivalFor(q); if (rv) { startDuel(q, rv); return; } P.flags.danced = 1; note('sexes'); const g = q.gift; q.gift = null; dance = { q, need: max(1, need - (g ? g.rounds : 0)), round: 0, miss: g ? -g.spare : 0, phase: 'wait', t: 1, seq: [], i: 0, head: [0, 0], mine: [0, 0] }; q.mode = 'ground'; P.gs = 0; const a = atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z); P.yaw = a; q.yaw = a + PI; camYaw = a - .35; camPitch = -.1; say('Mirror the display', 'Watch the head, then answer with W, A, S, D or the arrow keys.', 3.5); $('dance').hidden = false; }
function stepDance(dt) {
  if (dance.duel) { stepDuel(dt); return; }
  const D = dance, q = D.q; D.t -= dt; const show = () => { $('dance').innerHTML = D.seq.map((c, i) => `<b class="${D.phase === 'copy' && i < D.i ? 'y' : D.phase === 'show' && i > D.i ? 'n' : ''}">${D.phase === 'show' && i <= D.i || D.phase === 'copy' && i < D.i ? MOVES[c][0] : ''}</b>`).join(''); };
  { const l = hypot(stick.x, stick.y); if (l > .7 && !D.flick) { D.flick = 1; hits.add(abs(stick.x) > abs(stick.y) ? (stick.x > 0 ? 'KeyD' : 'KeyA') : stick.y > 0 ? 'KeyW' : 'KeyS'); } else if (l < .3) D.flick = 0; }
  if (D.phase === 'wait' && D.t < 0) { if (D.miss >= 3) { q.coy = 60; endDance(); say('They walk away', 'Give it a minute, then try again.', 4); return; } if (D.round >= D.need) { q.mated = 1; P.mate = 1; P.mateQ = q; q.t = -1; q.site = 'isle'; endDance(); note('court'); snd.boom(.9, 1.1); P.joy = 20; if (lastOne()) { q.anchor = [q.pos.x, q.pos.z]; q.spot = null; q.t = 1e4; say('You are paired', 'You have found each other.', 6); return; } say('You are paired', P.sex === 'f' ? 'You choose where to nest: Egg Island, the West Shore or High Shelf. All three are on your map.' : 'You choose where to nest: anywhere on open ground. Stand still and press E to test a spot. Three good places are on your map.', 8); scraped = ''; q.mode = 'air'; q.up = 4; q.v = 9; q.vy = 7; return; } D.seq = Array.from({ length: 3 + D.round }, () => pick(Object.keys(MOVES))); D.i = 0; D.phase = 'show'; D.t = .95 - .12 * D.round; snd.clack(); show(); }
  else if (D.phase === 'show') { const mv = MOVES[D.seq[D.i]]; D.head = D.t > .22 ? [mv[1], mv[2]] : [0, 0]; if (D.t < 0) { D.i++; if (D.i >= D.seq.length) { D.phase = 'copy'; D.i = 0; D.t = 9; D.head = [0, 0]; } else { D.t = .95 - .12 * D.round; snd.clack(); } show(); } }
  else if (D.phase === 'copy') { for (const c in MOVES) if (tap(c) || tap({ KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' }[c])) { D.mine = [MOVES[c][1], MOVES[c][2]]; D.mt = .5; if (D.seq[D.i] === c) { D.i++; snd.clack(1.2); show(); if (D.i >= D.seq.length) { D.round++; D.phase = 'wait'; D.t = 1; snd.boom(.5, 1.2); break; } } else { D.miss++; D.phase = 'wait'; D.t = 1.4; snd.peck(); popup('Wrong move'); break; } } if (D.t < 0) { D.miss++; D.phase = 'wait'; D.t = 1; } }
  D.mt = (D.mt || 0) - dt; if (D.mt < 0) D.mine = [0, 0]; q.m.hy = damp(q.m.hy, -D.head[0] * .95, 12, dt); q.m.hp = damp(q.m.hp, D.head[1], 12, dt); q.m.jawA = D.phase === 'show' && D.t > .5 ? .5 : 0; P.dy = D.mine[0] * -.95; P.dp = D.mine[1]; D.age = (D.age || 0) + dt; if (D.age > .5 && (tap('KeyE') || down('Space'))) { q.coy = 10; endDance(); }
}
function endDance() { dance = null; P.dy = P.dp = 0; $('dance').hidden = $('duel').hidden = true; }
/* the nest */
const nestG = new THREE.Group(); nestG.visible = false; scene.add(nestG); // filled in 53-nest.js: the bowl, then the eggs
function layEggs() { const f = fwd(P.yaw, V3()), [x, z] = besideBurrow(P.pos.x + f.x * 2.5, P.pos.z + f.z * 2.5); const k = siteAt(P.pos) || 'isle', s = NESTS[k]; bornAt = s.like || k; nestWay(k); scraped = ''; nest = { x, z, site: k, eggs: 6, t: 0, T: NEST_T * s.T, next: 16, role: 'coming', fed: 1 }; if (P.mateQ && !matesNear()) mateToNest(); nestG.children.forEach(c => c.visible = true); seatNest(); note('nest'); say('Six eggs', s.lay + ' You and your mate take turns: one guards, one hunts.', 7); }
const clearRaiders = () => { while (raiders.length) { const r = raiders.pop(); if (backToPack(r)) continue; scene.remove(r.g); r.f.geo.dispose(); } };
function stepRaiders(dt) {
  const night = P.hour > 21 || P.hour < 4.2; if (night && !rung().calm && !rung().stalk && !nest && P.mode === 'ground' && !roostAt(P.pos) && !P.swim && raiders.length + missing('troo') < 3 * test.hunt.troo && Math.random() < dt * .03 * test.hunt.troo / ease().raid && P.invul <= 0) { const a = rand(TAU), [x, z] = [P.pos.x + cos(a) * 45, P.pos.z + sin(a) * 45]; if (heightAt(x, z) > .2) { const r = packHunter() || Object.assign(put(new Dino('troo', rand(.95, 1.15)), x, z), { hp: 1, flee: 0, t: rand(3, 7), a }); raiders.push(r); note('troo'); if (mode === 'sleep') wake('Troodontids are circling'); } }
  for (let i = raiders.length - 1; i >= 0; i--) { const r = raiders[i], d = hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z); r.t -= dt; if (r.flee > 0 || nest && r.egg) { r.flee -= dt; const o = nest || P.pos, a = atan2(r.pos.x - o.x, r.pos.z - o.z); r.walk(dt, r.pos.x + sin(a) * 20, r.pos.z + cos(a) * 20, 8, 5); if ((nest ? hypot(r.pos.x - nest.x, r.pos.z - nest.z) > (NESTS[nest.site].from || 58) + 6 : d > 90) || (r.flee <= 0 && r.hp <= 0)) { raiders.splice(i, 1); if (!backToPack(r)) scene.remove(r.g); continue; } }
    else if (harks(r, dt, () => { r.t = max(r.t, 4); }) || raiderLured(r, dt)) note('troo');
    else if (r.stalk && creepUp(r, dt));
    else if (brood && r.prey) huntYoung(r, dt);
    else if (nest && !r.egg) { note('troo'); const l = r.walk(dt, nest.x, nest.z, 4.6, 4); if (l < 1.7) { r.v = 0; r.np = -.7; r.grab = (r.grab || 0) + dt; if (r.grab > digTime()) { r.egg = 1; nest.eggs--; r.flee = 20; popup('An egg is gone'); snd.squeal(); } } else r.np = 0; }
    else if (!nest) { if (r.t > 0) { r.a += dt * .5; r.walk(dt, P.pos.x + cos(r.a) * 15, P.pos.z + sin(r.a) * 15, d > 30 ? 7 : 4, 4); } else { const l = r.walk(dt, P.pos.x, P.pos.z, 7, 5); if (l < 1.6 + kOf()) if (P.swim || r.sw > .5) r.t = rand(2, 5); else { hurt(7, 'Troodontids pulled you down'); r.flee = 1.6; r.t = rand(3, 7); } } if (P.mode === 'air' && d > 60 || light > .5) r.flee = 20; }
    r.step(dt); }
}

/* ── calls ── Nobody knows how a pterosaur sounded. The low closed-beak boom follows birds and crocodilians, the clatter follows storks. */
const echoes = []; let calling = null;
function stepCalls(dt) {
  P.callT = max(0, (P.callT || 0) - dt); P.joy = max(0, (P.joy || 0) - dt); if (P.call) { P.call.t += dt; if (P.call.t > P.call.T) P.call = null; }
  for (let i = echoes.length - 1; i >= 0; i--) { const e = echoes[i]; e.t -= dt; if (!e.heard && e.t < 9) { e.heard = 1; const d = e.q.pos.distanceTo(P.pos); snd.boom(clamp(1.1 - d / 1000, .15, .9), 1.05); e.q.show = 2.4; popup(`An answer from the ${['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][round(((atan2(e.q.pos.x - P.pos.x, -(e.q.pos.z - P.pos.z)) / TAU + 1) % 1) * 8) % 8]}, ${round(d / 10) * 10} m`); } if (e.t < 0) echoes.splice(i, 1); }
  if (mode !== 'play' || dance && !dance.duel) { calling = null; return; } if (tap('Digit1')) doCall('attract'); if (tap('Digit2')) doCall('scare'); if (tap('Digit3')) doCall('cheer');
  if (!down('KeyQ')) { if (calling && !calling.done && calling.t < .3) doCall('attract'); calling = null; $('calls').hidden = true; return; }
  calling ||= { t: 0, done: 0 }; calling.t += dt; const far = hypot(stick.x, stick.y) > .6, k = tap('KeyW') || tap('ArrowUp') || (far && stick.y > abs(stick.x)) ? 'attract' : tap('KeyA') || tap('ArrowLeft') || (far && -stick.x > abs(stick.y)) ? 'scare' : tap('KeyD') || tap('ArrowRight') || (far && stick.x > abs(stick.y)) ? 'cheer' : ''; if (k && !calling.done) { calling.done = 1; doCall(k); } $('calls').hidden = !!calling.done;
}
function doCall(kind) {
  if (partingCall(kind)) return;
  if (staged && P.callT <= 0) callWings();
  if (greet && !loaded() && !(P.callT > 0) && !P.catch && !P.strike && P.hp > 0 && answerGreet(kind)) return;
  if (loaded()) { hint('full', 'Your beak is full', 4); return; }
  if (dance?.duel && (kind !== 'scare' || dance.phase !== 'duel') || P.callT > 0 || P.catch || P.strike || P.hp <= 0) return; if (kind === 'scare' && P.stam < 12) { hint('hoarse', 'Too out of breath to threaten anything', 4); return; }
  P.call = { kind, t: 0, T: kind === 'attract' ? 1.8 : 1.3 }; P.callT = kind === 'scare' ? 4 : 2.2; note('calls'); const v = lerp(3.4, 1, Math.pow(P.grow, .6)), at = (o, r) => hypot(o.pos.x - P.pos.x, o.pos.z - P.pos.z) < r; P.calls = (P.calls || 0) + 1; irk(14, kind === 'scare' ? 5 : 2);
  if (kind === 'scare') startle(P.pos.x, P.pos.z, 8 + 14 * kOf(), 1);
  if (kind === 'scare') uproar('call', P.pos.x, P.pos.z);
  if (kind === 'scare') scareLizards(9 + 11 * kOf());
  if (kind === 'scare') scareLoaded(9 + 11 * kOf());
  if (kind === 'scare') scareOwner(9 + 11 * kOf());
  for (const c of critters) if (at(c, kind === 'scare' ? 34 : 16)) c.aware = max(c.aware, kind === 'scare' ? 2 : .7);
  if (kind === 'attract') {
    snd.boom(1, v); const near = peers.filter(q => q.pos.distanceTo(P.pos) < 1100).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos)); near.slice(0, 2).forEach((q, i) => echoes.push({ q, t: 10.1 + i * 1.3 + q.pos.distanceTo(P.pos) / 340 })); if (!near.length) { if (waste.on) wasteEcho(); else setTimeout(() => popup('Nobody answers'), 2600); }
    if (adult() && !P.mate && P.mode === 'ground') { const q = near.find(q => q.mode === 'air' && !q.came && suitor(q)); if (q) { q.came = 1; q.coy = 0; q.site = 'call'; q.t = -1; q.dest = openSpot(P.pos.x, P.pos.z, 24, .3, 400); } }
    for (const r of rexes) if (r.mode === 'roam' && at(r, 170) && P.mode === 'ground') { r.tgt = [P.pos.x, P.pos.z]; r.t = r.meal = r.pause = r.nap = r.sip = 0; r.after = ''; r.cool = min(r.cool, 2); hint('heard', 'Something large heard you too', 30); }
  } else if (kind === 'scare') {
    P.stam -= 12; snd.hiss(1); if (dance?.duel) scareRival(); let n = 0; const R = 9 + 11 * kOf(); if (scareKin(R)) n++; for (const r of troos) if (at(r, R) && !(r.flee > 0)) { r.flee = 4; r.pack.angry = 0; r.pack.wait = max(r.pack.wait, 20); alarm(r.pack, 14); n++; } for (const r of raiders) if (at(r, R) && (r.bit || !(r.flee > 0))) { r.flee = nest ? 9 : 4.5; r.t = rand(5, 9); dropYoung(r); if (r.egg !== 1) r.grab = 0; n++; } for (const r of raptors) if (at(r, R) && r.mode !== 'leave' && !(r.flee > 0)) { r.flee = 4.5; r.hp -= .5; n++; } for (const r of toros) if (r.mode === 'charge' && at(r, R) && Math.random() < .35 + .5 * P.grow) { r.mode = 'graze'; r.cool = 7; n++; } for (const r of pachys) if (r.mode !== 'graze' && at(r, R) && Math.random() < .35 + .5 * P.grow) { r.angry = 0; endCharge(r, 7); n++; }
    if (P.grow > .43) for (const r of rexes) if (r.young && r.mode !== 'roam' && at(r, 14 + R)) { calmRex(r, 40); n++; } if (rexes.some(r => r.mode !== 'roam' && at(r, 60))) hint('unmoved', 'The tyrannosaur does not care', 6); else if (n) popup(n > 1 ? 'They back off' : 'It backs off'); rumble(.2, .5, 200);
  } else { snd.clatter(1, v); for (const q of peers) if (q.pos.distanceTo(P.pos) < 90) { q.show = -(.9 + rand(.6)); q.clat = rand(.5, 1.1); } if (P.joy > 0) { P.joy = 0; P.stam = min(100, P.stam + 22); P.hp = min(100, P.hp + 4); popup('That felt good'); } }
}
/* ── crocodilians ── No named species is known from these beds, so this one has no name either. */
const crocs = [], bank = lerp(17, 42, CLIMATE.drop / 1.1); const waterSpot = (x, z, R) => { for (let i = 0; i < 700; i++) { const a = rand(TAU), d = sqrt(rand()) * R, X = x + cos(a) * d, Z = z + sin(a) * d, h = heightAt(X, Z); if (h < -.35 && h > -1.9 && [0, 1, 2, 3, 4, 5, 6, 7].some(q => heightAt(X + cos(q * .785) * bank, Z + sin(q * .785) * bank) > .05)) return [X, Z]; } return null; }; // within reach of a bank
const bankSpot = (x, z, R) => { for (let i = 0; i < 160; i++) { const a = rand(TAU), d = sqrt(rand()) * R, X = x + cos(a) * d, Z = z + sin(a) * d, h = heightAt(X, Z); if (h > .08 && h < .5) return [X, Z]; } return null; };
function stepCroc(r, dt) {
  if (crocSnap(r, dt) || crocLured(r, dt)) return;
  const p = r.pos, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), h = heightAt(p.x, p.z), ph = heightAt(P.pos.x, P.pos.z), px = p.x, pz = p.z, prey = P.mode === 'ground' && P.hp > 0 && P.invul <= 0 && !impact.on && ph < (r.heard > 0 ? 1 : .55) && P.pos.y - max(ph, 0) < 4 && !inShallows(P.pos.x, P.pos.z); r.heard = max(0, (r.heard || 0) - dt); r.cool = max(0, r.cool - dt); r.t -= dt; r.jawA = damp(r.jawA, r.gape || 0, 11, dt); r.gape = 0; let limit = -.12;
  if (r.mode === 'lunge') { limit = r.heard > 0 ? 1.1 : .75; r.sink = 0; r.gape = r.t > .25 ? 1 : 0; r.np = damp(r.np, .16, 8, dt); r.walk(dt, P.pos.x, P.pos.z, 9, 3.2); r.v = max(r.v, 6.4); if (Math.random() < dt * 24) dust.puff(p.x + sin(r.yaw) * 1.4, .1, p.z + cos(r.yaw) * 1.4, 3, { water: 1, v: 3, up: 3.4, size: .6 });
    if (d < 1.75 * r.k + .75 * kOf() && prey) { hurt(lerp(58, 25, P.grow), 'A crocodilian pulled you under', 'caught'); P.invul = max(P.invul, 1.2); snd.chomp(); snd.splash(1); P.hold = null; if (P.grow < .6) { P.pos.x -= dx / (d || 1) * .9; P.pos.z -= dz / (d || 1) * .9; } P.busy = .35; r.mode = 'back'; r.t = 5; r.cool = lerp(16, 35, P.grow); } else if (r.t < 0) { r.mode = 'back'; r.t = 5; r.cool = 13; } }
  else if (r.mode === 'creep') { r.sink = damp(r.sink, .13, 2, dt); r.np = damp(r.np, 0, 3, dt); r.walk(dt, P.pos.x, P.pos.z, 1.45, 1); if (Math.random() < dt * 1.5) dust.puff(p.x + sin(r.yaw), .03, p.z + cos(r.yaw), 1, { water: 1, v: .3, up: .3, size: .35, a: .35 }); if (d < 17) hint('ripple', 'Ripples in the water', 9); if (!prey || d > (r.heard > 0 ? 50 : 34) || r.t < 0) { r.mode = 'lurk'; r.t = rand(4, 9); } else if (d < 5.4 * r.k + .6 * kOf() && r.t < 19.5) { /* never without ripples first */ r.mode = 'lunge'; r.t = 1.05; snd.splash(.8); note('croc'); } }
  else if (r.mode === 'bask') { limit = 1.2; const l = hypot(r.tgt[0] - p.x, r.tgt[1] - p.z); if (l > .8) r.walk(dt, r.tgt[0], r.tgt[1], .7, .7); else { r.v = damp(r.v, 0, 3, dt); r.gape = .75; } r.sink = 0; if (d < 60) note('croc'); if ((d < 13 && P.mode === 'ground') || r.t < 0 || light < .5) { r.mode = 'back'; r.t = 6; if (d < 40) snd.splash(.5); } }
  else { const back = r.mode === 'back'; r.sink = damp(r.sink || 0, .06, 1, dt); r.np = damp(r.np, .03, 2, dt); if (h > -.3) { limit = 1.2; r.walk(dt, r.home[0], r.home[1], back ? 2.6 : 1, 1.6); } else if (hypot(r.tgt[0] - p.x, r.tgt[1] - p.z) > 2.5 && r.t < 8) r.walk(dt, r.tgt[0], r.tgt[1], .55, .5); else r.v = damp(r.v, 0, 1, dt); if (r.t < 0) { r.mode = 'lurk'; r.t = rand(8, 26); const b = light > .7 && Math.random() < .3 && d > 40 ? bankSpot(r.home[0], r.home[1], 70) : null; if (b && hypot(b[0] - p.x, b[1] - p.z) < 70) { r.mode = 'bask'; r.tgt = b; r.t = rand(30, 80); } else r.tgt = waterSpot(r.home[0], r.home[1], 50) || r.home; } if (!back && prey && r.cool <= 0 && d < (r.heard > 0 ? PECK.hear : 30) * ease().sight && (!adult() || d < 9 || r.heard > 0) && !crocs.some(o => o !== r && (o.mode === 'creep' || o.mode === 'lunge'))) { /* one at a time */ r.mode = 'creep'; r.t = 22; r.stuck = 0; } }
  const nh = heightAt(p.x, p.z), wade = r.mode === 'creep' && r.stuck > 1.2 ? .04 : limit; /* held up by the shallows for a moment, it goes on on its belly */ if ((nh > wade && nh > h) || (inShallows(p.x, p.z) && !inShallows(px, pz))) { p.x = px; p.z = pz; r.stuck = (r.stuck || 0) + dt; if (r.mode === 'lurk' || r.mode === 'back') r.tgt = r.home; if (r.mode === 'creep' && r.v > .4) r.v *= .8; } r.step(dt);
}
/* ───────── 14. Goals and field notes ───────── */
const GOALS = [
  ['Drink', 'Walk to the edge of the river and hold E.', () => P.flags.drank, 'start'],
  ['Catch something small', 'Hold C to stalk. Freeze when it looks up, then click to strike.', () => P.flags.hunted],
  ['Take off', 'Face open ground and hold Space: crouch, vault, flap.', () => P.flags.launched && P.agl > 25],
  ['Ride warm air to 250 m', 'Look for puffy clouds, circling birds and dust. Bank inside the lift while the climb bar stays up.', () => P.mode === 'air' && P.agl > 250],
  ['Rest on Needle Roost', 'A flat-topped spire at the edge of the badlands. Glide in low and flare with S.', () => P.flags.roosted, 'needle'],
  ['Grow to a 5 m wingspan', 'Everything you eat helps. Carcasses feed you fastest, but you will not be alone there.', () => span() >= 5],
  ['See the valley', () => `Fly over its landmarks. ${P.seen?.size || 0} of 8 found.`, () => (P.seen?.size || 0) >= 8],
  ['Grow up', 'You are an adult from a wingspan of 8 m. Hatchlings follow the Alamosaurus herd, but take one and the nearest adult comes for you.', () => adult()],
  ['Find a mate', 'Others gather on the Dancing Bar by day. Males have a tall crest, females a low one. Walk up and press E.', () => P.mate, 'dance'],
  ['Nest with your mate', () => P.sex === 'f' ? 'Try the ground at Egg Island, the West Shore or High Shelf with E, then lay where you like it best.' : 'Nest wherever you like on open ground: stand still and test it with E. Three good places are on your map. Then take turns with your mate until the eggs hatch.', () => P.flags.hatched, 'isle'],
];
const LINK = { stork: ['Animal Diversity Web on the white stork', 'https://animaldiversity.org/accounts/Ciconia_ciconia/'], stan: ['Stanford on courtship feeding in birds', 'https://web.stanford.edu/group/stanfordbirds/text/essays/Courtship_Feeding.html'], bdc: ['Scientific American on the drowned bird colony', 'https://www.scientificamerican.com/blog/tetrapod-zoology/drowned-cretaceous-bird-colony/'], nut: ['National Geographic on the crocodile of Arlington', 'https://www.nationalgeographic.com/science/article/the-nutcracker-croc-of-cretaceous-texas'], swt: ['Mark Witton on swim tracks and floating', 'https://markwitton-com.blogspot.com/2015/09/the-life-aquatic-with-flying-reptiles.html'], flo: ['Hone & Henderson 2014 on floating pterosaurs', 'https://doi.org/10.1016/j.palaeo.2013.11.022'], pit: ['Pittman et al. 2022, Scientific Reports', 'https://doi.org/10.1038/s41598-022-10507-2'], tex: ['Longrich et al. 2010 on Texacephale', 'https://researchportal.bath.ac.uk/en/publications/emtexacephale-langstoniem-a-new-genus-of-pachycephalosaurid-dinos/'], dome: ['Peterson et al. 2013, PLoS ONE', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3712952'], grow: ['Horner & Goodwin 2009, PLoS ONE', 'https://doi.org/10.1371/journal.pone.0007626'], aud: ['Audubon on birds that drop their food', 'https://audubon.org/news/gravity-gives-these-birds-drop-tough-crack-foods'], neck: ['Popular Science on azhdarchid necks, 2021', 'https://www.popsci.com/story/animals/ancient-flying-lizards-giraffe-like-necks/'], crest: ['Scientific American on crests and display', 'https://www.scientificamerican.com/blog/tetrapod-zoology/mutual-sexual-selection-dinosaurs-and-pterosaurs/'], agu: ['Rowe et al. 1992 on the mammals of the Aguja Formation', 'https://www.jsg.utexas.edu/rowe/files/017-Rowe-et-al-19921.pdf'], dar: ['University of Leicester on Darwinopterus, 2011', 'https://www.eurekalert.org/news-releases/476879'], yan: ['Yang et al. 2023, Proc. R. Soc. B', 'https://doi.org/10.1098/rspb.2023.1102'], cop: ['Chin et al. 1998, Nature', 'https://doi.org/10.1038/31461'], pco: ['Qvarnström et al. 2019, PeerJ', 'https://doi.org/10.7717/peerj.7375'], pm: ['GSA 2006 on the Pena Mountain vents', 'https://gsa.confex.com/gsa/2006SC/webprogram/Paper99761.html'], cr: ['Brown et al., J. Paleontology', 'https://doi.org/10.1017/jpa.2024.12'], ri: ['UT Austin on Riede et al. 2016', 'https://www.jsg.utexas.edu/news/2016/07/bird-research-suggests-calling-dinosaurs-may-have-been-tight-lipped/'], al: ['Andres & Langston 2021, J. Vertebrate Paleontology', 'https://www.tandfonline.com/doi/full/10.1080/02724634.2021.1907587'], leh: ['Lehman 2021, J. Vertebrate Paleontology', 'https://bioone.org/journals/journal-of-vertebrate-paleontology/volume-41/issue-sp1/02724634.2019.1593184/Habitat-of-the-Giant-Pterosaur-Quetzalcoatlus-Lawson-1975-Pterodactyloidea/10.1080/02724634.2019.1593184.full'], wh: ['Witton & Habib 2010, PLoS ONE', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2981443'], wn: ['Witton & Naish 2008, PLoS ONE', 'https://doi.org/10.1371/journal.pone.0002271'], goto: ['Goto et al. 2022, PNAS Nexus', 'https://doi.org/10.1093/pnasnexus/pgac023'], hum: ['Humphries et al. 2007, PLoS Biology', 'https://doi.org/10.1371/journal.pbio.0050204'], ut: ['UT Austin on the 2021 monograph', 'https://www.jsg.utexas.edu/news/2021/12/worlds-largest-pterosaur-leaped-aloft-to-fly/'], uc: ['UC Berkeley on the 2021 monograph', 'https://news.berkeley.edu/2021/12/07/fleshing-out-the-bones-of-quetzalcoatlus-earths-largest-flier-ever'], ud: ['Unwin & Deeming 2019, Proc. R. Soc. B', 'https://doi.org/10.1098/rspb.2019.0409'], hl: ['Hunt & Lehman 2008, J. Paleontology', 'https://www.cambridge.org/core/journals/journal-of-paleontology/article/attributes-of-the-ceratopsian-dinosaur-torosaurus-and-new-material-from-the-javelina-formation-maastrichtian-of-texas/9B440AA65E1884F40BD3E3F8B249548E'], wt: ['Mark Witton on Currie & Jacobsen 1995', 'https://markwitton-com.blogspot.com/2016/03/the-life-and-times-of-flying-reptiles.html'], tu: ['Turner et al. 2007, Science', 'https://doi.org/10.1126/science.1145076'], rat: ['Rattenborg 2017, Phil. Trans. R. Soc. B', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5206601'], yal: ['Yale on Wiemann et al. 2022', 'https://news.yale.edu/2022/05/25/taking-dinosaurs-temperature-new-biomarker'], ucd: ['UC Davis on the reanalysis', 'https://lettersandscience.ucdavis.edu/news/reanalysis-shows-dinosaurs-not-so-warm-blooded'], nor: ['Nordt et al. 2003, GSA Today', 'https://rock.geosociety.org/net/gsatoday/archive/13/12/pdf/i1052-5173-13-12-4.pdf'], wk: ['Javelina Formation, Wikipedia', 'https://en.wikipedia.org/wiki/Javelina_Formation'] };
const NOTES = {
  fall: ['Falling water', 'Rain on the high ground gathers in gullies and cuts them deeper with every storm. Where the rock is hard it leaves a step, the water drops, and the pool below slowly eats its way back into the wall. The water is fresh, and no crocodilian hunts up here.'],
  place: ['A valley far from the sea', 'This is modelled on the Javelina Formation of west Texas: slow streams and shallow lakes in a wide inland valley, fan palms around the lakes, Javelinoxylon and araucaria forest on higher ground. An ash bed in the middle of it is about 69 million years old.', 'leh'],
  brook: ['Life along small streams', 'Fossils of the giant species come from the deposits of streams, and it may have preferred to live along them. Channels here ran south-east. That they were too shallow for crocodilians, and where they flow in the game, is a guess.', 'leh'],
  walk: ['A four-legged flier', 'On the ground the wing folds up behind the elbow and the hand takes the weight. Its reach and stance have been compared to herons and storks.', 'uc'],
  stalk: ['Stalking, not swooping', 'Long legs, a stiff neck and a toothless beak suit picking small animals off the ground while walking. That is why you hunt on foot here.', 'wn'],
  skim: ['No fishing on the wing', 'Dragging a beak through water costs far more energy than large pterosaurs could spare, so skim-feeding is ruled out in the game too.', 'hum'],
  launch: ['How did it take off?', 'Researchers disagree. The 2021 monograph has it leap at least 2.4 m from its hind legs. Others argue that all four limbs did the work, which is the version you play.', 'wh', 'ut'],
  swim: ['A poor floater', 'Scratch marks in old lake and shore beds are read as the feet of paddling pterosaurs. Models of four other species floated badly, with the head and neck low on the water. How this animal floated is a guess. Pushing off the water with all four limbs has been proposed for Quetzalcoatlus and modelled for a small relative.', 'swt', 'flo', 'pit'],
  soar: ['Was it a good glider?', 'One 2022 model says no: at full size its wing loading was so high that it could soar only in strong lift. Here that arrives as you grow. A flapling floats, an adult has to choose its thermals.', 'goto'],
  probe: ['Shellfish and mud', 'The shallow lakes held clams, snails and crustaceans. They were probably food for the smaller species, Quetzalcoatlus lawsoni. No crabs are known from this valley, so those are a guess. Gulls and crows crack shells by dropping them on hard ground, and their young need practice. That this animal ever did is invented.', 'leh', 'aud'],
  alamo: ['Alamosaurus', 'A long-necked titanosaur common in these beds, and among the largest dinosaurs known from North America. Three young ones were found buried together in Big Bend, without adults, so the young may have kept to themselves. A herd that walks with hatchlings and defends them is invented. A giant that defends its space is a safer guess.', 'leh'],
  rex: ['Tyrannosaurus, probably', 'Remains from these rocks are assigned to it with a question mark. It had a very good nose and could hardly run. How it hunted here is guesswork.', 'leh'],
  toro: ['Torosaurus', 'A bone bed in the middle of the formation held one juvenile and two adults. The eyespots on the frill are invented.', 'hl'],
  pachy: ['Dome heads', 'No pachycephalosaur is known from this valley. A dog-sized one, Texacephale, comes from older rocks next door, and the 4.5 m Pachycephalosaurus lived at about this time further north, so a visit is plausible, not proven. About one in five domes shows injuries, which fits ramming each other. That they charged at a pterosaur is a guess. The young have flat heads because some researchers think the dome grew with age.', 'tex', 'dome', 'grow'],
  troo: ['Troodontids', 'Known here only from scraps that nobody could name. The night-time packs and the nest raids are the game speaking, not the fossils. So is the swimming, though tracks show that other meat-eating dinosaurs swam.', 'wk'],
  sauro: ['Saurornitholestes, probably', 'A feathered raptor up to 2 m long, listed from this valley with a question mark. In Alberta one left a tooth in the leg bone of a pterosaur with a 6 m span, perhaps while scavenging. No feathers are known from this animal itself: they are borrowed from close relatives. How it shadows you is invented.', 'wt', 'wk', 'tu'],
  kin: ['How big was it?', 'The first bones, found in 1971, came from one huge wing. Current estimates of the span sit around 10 to 12 m.', 'uc', 'wh'],
  nest: ['Eggs and flaplings', 'Pterosaur embryos show wing bones that hardened early, so hatchlings may have flown almost at once. A 2023 study argues the opposite for giant kinds: their young had short wings and needed care. That both parents took turns is a guess, and so are the places to nest: nobody has found a nest of this animal.', 'ud', 'yan'],
  turtle: ['Did it eat turtles?', 'Nothing shows it. Ravens and eagles get into turtles, and near Dallas crocodile relatives left tooth marks on turtle shells. The only turtle listed from these beds is a softshell, so this hard shell is a stretch.', 'nut'],
  croc: ['Crocodilians', 'They lived in this valley, but no species has been named from here. In Alberta, the neck bone of a young giant pterosaur carries a puncture that a crocodilian probably made. Their eyes really do shine at night: a mirror behind the retina sends the light back.', 'cr'],
  calls: ['What did it sound like?', 'No fossil tells us. Many birds and crocodilians call low with the mouth closed, so the boom is an educated guess. The beak clatter is borrowed from storks.', 'ri'],
  rest: ['Did it sleep on the wing?', 'Nobody knows. Frigatebirds do, but only while soaring or gliding: about 0.7 hours a day in the air, against 12.8 back on land. That this animal had to land for a proper sleep, and how long it could go without, is a guess. So is the yawn.', 'rat'],
  warm: ['Warm-blooded?', 'Debated. A 2022 study found high metabolic rates in early pterosaurs, a later reanalysis says its method cannot show that. The climate here was mild: soils point to about 18 °C over the year, and near 22 °C in warm spells. Basking with open wings, and young animals cooling faster, are guesses.', 'yal', 'ucd', 'nor'],
  rival: ['Standing your ground', 'Crests are often read as signals to mates or rivals, but nobody knows how two Quetzalcoatlus settled a dispute. This contest of posture is invented. Struts inside the neck bones of a relative from Morocco have led to talk of blows with the neck, as giraffes do it. The game leaves it at threats.', 'neck', 'crest'],
  gift: ['Food as a gift', 'Terns, gulls and many other birds feed the partner they court or have. It helps her before she lays and strengthens the bond. Whether any pterosaur did this, or carried food in its beak at all, is a guess.', 'stan'],
  greet: ['Hello again', 'When a pair of white storks meets at the nest, both pump their heads up and down with spread wings and clatter their bills. The greeting here is borrowed from them. Nobody knows how two Quetzalcoatlus met, or whether pairs stayed together at all.', 'stork'],
  court: ['Crests', 'Crests in pterosaurs are usually read as display structures. The dance itself is invented.'],
  sexes: ['Male or female', 'A Darwinopterus from China was found with her egg. She had broad hips and no crest, while others of her kind had narrow hips and a tall one. Bones of Quetzalcoatlus do not show its sexes, so the two looks here, and all colours, are borrowed and invented.', 'dar'],
  carcass: ['Leftovers', 'A 2021 study of its anatomy considers carrion-feeding unlikely. It was better suited to small prey, on land and in shallow water. Eating from carcasses is a liberty this game takes.', 'al'],
  summit: ['Top of Smoking Hill', 'You stood on the rim. Explosive volcanoes did break through in what is now Big Bend, a few million years before this valley: the remains of a vent about 500 m across are preserved at Pena Mountain. A tall, steaming cone like this one is invented.', 'pm'],
  birds: ['A colony on the bank', 'In Romania a flood swept together hundreds of eggs, and bones of old and young, from birds that had nested side by side on a river bank at the end of the Cretaceous. They were enantiornithines: birds with teeth, and small claws on the wing. None has been found in this valley, so the colony here is a guess.', 'bdc'],
  multi: ['Not a mouse', 'Rodents did not exist yet. Multituberculates, named after the rows of bumps on their teeth, lived much like them. At least six kinds are known from the slightly older rocks of the Aguja Formation next door. The sizes and coats here are guesses.', 'agu'],
  dung: ['Droppings', 'A very large fossil dropping from Saskatchewan most likely came from a Tyrannosaurus. A third to half of it is broken bone. Droppings linked to pterosaurs are rare and come from other, much older kinds. None is known from Quetzalcoatlus, so its pale splash is borrowed from living birds.', 'cop', 'pco'],
  grown: ['The largest flier', 'Mass estimates for an adult mostly run from 200 to 250 kg. The game uses 230 for a wingspan of 10.5 m, and more for larger ones. How much adults varied is a guess here: 8.5 to 11.5 m, and only one in fifty passes 11.', 'wh'],
};
const notes = new Set(); function note(id) { if (notes.has(id) || mode === 'title') return; notes.add(id); fresh.add('n:' + id); if (parting.on) return; /* found, but not now */ setTimeout(() => { if (!parting.on) popup('Field note: ' + NOTES[id][0]); }, 600); snd.chime(); }
function stepSummit() { // first landing on the crater of Smoking Hill
  if (notes.has('summit') || P.mode !== 'ground' || P.hp <= 0 || hypot(P.pos.x - PLACES.volcano.x, P.pos.z - PLACES.volcano.z) > 150) return;
  note('summit'); P.joy = 15; say('Top of Smoking Hill', 'You reached the crater. New field note.', 6); save();
}
/* growing up is news of its own: the next goal waits until you have read it */
let newsT = 0;
function stepGoals() { stepSummit(); if (nest || G.uTime.value < newsT) return; const g = goalRow(); if (g && g[2]()) { P.goal++; while (lvl() > 1 && P.goal < 8 && goalRow()?.[2]()) P.goal++; /* an heir is not told what it has done already */ snd.chime(1); const n = goalRow(); if (n) say(n[0], typeof n[1] === 'function' ? n[1]() : n[1], 6); save(); } }
