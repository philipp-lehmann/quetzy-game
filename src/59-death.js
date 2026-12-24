/* ───────── 18b. Dying ─────────
   kind: 'air' falls with slack wings until it lands, 'ground' gives way from the legs up, 'caught' struggles first, 'weak' sinks down slowly.
   How one really fell is a guess. The joints set the limits. Any key skips it after a moment. */
const DEATH = { ground: 3.2, weak: 4, caught: 4, air: 4 }; // seconds until the end panel at the latest
const hitGround = d => { d.down = 1; d.t0 = d.t; const k = kOf(), h = heightAt(P.pos.x, P.pos.z), wet = h < -.3 * k; P.mode = 'ground'; snd.thud(d.fell ? 1 : .35); if (wet) snd.splash(1); rumble(d.fell ? .7 : .3, .3, 260); if (d.fell) shake = .5; dust.puff(P.pos.x, max(h, 0) + .1, P.pos.z, d.fell ? 22 : 9, { spread: 1.8 * k, v: d.fell ? 3.4 : 1.4, up: 1.4, size: k + .3, water: wet }); };
function startDeath() {
  const kind = P.mode === 'air' ? 'air' : P.how || 'ground', c = P.catch; if (c) { const m = c.c.m || c.c.dino?.g; if (m) m.visible = false; c.c.gone = 1; P.catch = null; }
  P.strike = P.hold = P.call = P.tumble = null; P.bank = angDiff(0, P.bank); P.steep = 0; P.crouch = P.boost = P.busy = P.bask = 0; P.gs = P.limp = P.lame = P.wing = 0; calling = null; $('calls').hidden = true; $('hud').classList.add('off');
  P.death = { kind, t: 0, t0: 0, down: kind === 'air' ? 0 : 1, fell: kind === 'air' ? 1 : 0, side: pick([-1, 1]), roll: 0, z0: zoom }; me.side = P.death.side; if (!P.death.down) P.launchT = 0;
}
function stepDeath(dt) { // before animateMe
  const d = P.death, m = me, k = kOf(); d.t += dt;
  if (!d.done && (d.t > DEATH[d.kind] || (d.fell && d.down && d.t - d.t0 > 1.9) || (d.t > 1.2 && hits.size))) { d.done = 1; endLife(); }
  if (!d.down) { // no lift left, only drag
    P.flap = P.tuck = P.brake = 0; P.vel.y -= 9.81 * dt; const v = P.vel.length(); P.vel.multiplyScalar(1 / (1 + .0265 * v * dt)); P.vel.x *= exp(-.35 * dt); P.vel.z *= exp(-.35 * dt); P.pos.addScaledVector(P.vel, dt); P.V = v; P.climb = P.vel.y; P.agl = P.pos.y - max(heightAt(P.pos.x, P.pos.z), 0);
    P.pitch = damp(P.pitch, -.65, 1.4, dt); P.bank = damp(P.bank, 0, 2, dt); d.roll = d.side * .75 * sin(d.t * 1.7) * smooth(0, 1, d.t); m.limp = damp(m.limp || 0, 1, 2.6, dt); if (P.pos.y - .5 * k < max(heightAt(P.pos.x, P.pos.z), -.15 * k)) hitGround(d); return;
  }
  const t = d.kind === 'caught' ? max(0, d.t - 1.1) : d.kind === 'weak' ? d.t * .55 : d.fell ? (d.t - d.t0) * 2.4 + .25 : d.t, n = d.kind === 'weak' ? d.t * .8 : t; P.flap = 0; P.pitch = damp(P.pitch, 0, 8, dt); P.vel.set(0, 0, 0); P.V = 0; P.agl = 0; d.roll = damp(d.roll, 0, 6, dt); m.limp = damp(m.limp || 0, 0, 7, dt);
  m.dead = smooth(0, .8, t); m.deadW = smooth(.15, 1.25, t); m.deadN = smooth(.35, 1.6, n); if (!d.thud && !d.fell && t > .75) { d.thud = 1; hitGround(d); d.t0 = 0; }
  if (d.kind === 'caught' && d.t < 1.1) { const q = 1 - smooth(.8, 1.1, d.t); d.jerk = sin(d.t * 23) * .16 * q; d.roll = sin(d.t * 17) * .13 * q; m.crouch = .5 + .3 * sin(d.t * 14); d.open = q; if (Math.random() < dt * 14) dust.puff(P.pos.x, max(heightAt(P.pos.x, P.pos.z), 0) + .1, P.pos.z, 3, { spread: k, v: 2, up: 1, size: .5 * k + .2, water: heightAt(P.pos.x, P.pos.z) < 0 }); } else { d.jerk = 0; d.open = 0; }
}
function layDown(dt) { // after animateMe: rest on the slope or the water, never above it
  const d = P.death, m = me, k = kOf(), g = m.g; if (d.down) {
    const h = heightAt(P.pos.x, P.pos.z), wet = h < -.3 * k, base = wet ? -.24 * k + .04 * k * sin(G.uTime.value * 1.3) : h; d.base = d.base === undefined ? wet && !d.fell ? min(P.pos.y - m.hs * k, base) : base : damp(d.base, base, 6, dt); if (P.fl > .3 && !d.fell) d.base = .12 * k + .04 * k * sin(G.uTime.value * 1.3) - m.hs * k; /* it already lay on the water */ P.pos.y = d.base + m.hs * k; m.put(P.pos, P.yaw + (d.jerk || 0), P.pitch, P.bank, k);
    if (!wet) { const [gx, gz] = gradAt(P.pos.x, P.pos.z, 1.6 * k); T0.set(-gx, 1, -gz).normalize(); LAYQ.setFromUnitVectors(UP, T0); LAYI.identity().slerp(LAYQ, m.dead || 0); g.quaternion.premultiply(LAYI); }
  }
  g.rotateZ(d.roll); g.updateMatrixWorld(); if (d.open) { m.spread = damp(m.spread, .8 * d.open, 14, dt); m.jawA = .8; } zoom = d.z0 * (1 + .55 * smooth(.6, 4, d.t)); camPitch = damp(camPitch, -.42, .9, dt); camYaw += dt * .07 * d.side;
}
const LAYQ = new THREE.Quaternion(), LAYI = new THREE.Quaternion();
