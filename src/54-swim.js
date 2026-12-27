/* ───────── Swimming ─────────
   In deep water you float low and flat and paddle. Holding the head up is work, so it sinks as stamina runs out, but tiredness never
   drowns you: worn out you still paddle, only slower. Hold Space to push yourself along the surface until the wings carry.
   ride: height of the body above the water. slow, fast: paddling speed in m/s of a hatchling and an adult, hard: with Shift, tired: worn out.
   rest, paddle, sprint: stamina per second. flow: the river's speed in the middle, always less than you can paddle.
   Launch: every push takes `every` seconds and `cost` stamina, and adds `gain` m/s. You are up at `need` m/s against the air, light and
   heavy, or after `most` pushes. A wind counts for up to `wind` m/s, for you or against you. */
const SWIM = { deep: 1.35, ride: .06, slow: 1.5, fast: 2.3, hard: 1.6, tired: .6, rest: .3, paddle: .5, sprint: 3, flow: 1.2, every: .5, cost: 8.5, gain: 2.1, high: .5, need: [3.4, 6.4], wind: 2.5, most: 6 };
const youth = k => smooth(.2, 1, k), paddleSpeed = (k, hard) => lerp(SWIM.slow, SWIM.fast, youth(k)) * (P.tired ? SWIM.tired : hard ? SWIM.hard : 1) * (1 + .12 * trait('legs'));
/* the river runs along +u, to the south-east. Lakes stand still, and at the valley's edge it lets go of you */
const flowAt = (x, z, o) => {
  const u = x * CA + z * SA, v = z * CA - x * SA, sl = RIVER.a / RIVER.l * cos(u / RIVER.l + RIVER.p) + RIVER.b / RIVER.m * cos(u / RIVER.m + RIVER.q), l = 1 / hypot(1, sl), q = abs(v - riverV(u)) * l / (riverW(u) + 14);
  const s = SWIM.flow * max(0, 1 - q * q) * smooth(PLAY, PLAY - 400, max(abs(x), abs(z))) * l; o.x = (CA - sl * SA) * s; o.z = (SA + sl * CA) * s; return o;
};
const FLOW = { x: 0, z: 0 };
/* called by walk() after the steps are made */
function stepSwim(dt, k, lock, moving, hard) {
  const was = P.fl || 0; P.fl = damp(was, P.swim ? 1 : 0, 3.5, dt); if (P.fl < .002) P.fl = 0;
  if (!P.swim) { P.hop = null; return; }
  flowAt(P.pos.x, P.pos.z, FLOW); P.pos.x += FLOW.x * P.fl * dt; P.pos.z += FLOW.z * P.fl * dt;
  const t = ease().tire * test.use.stam; if (!P.hop) P.stam -= dt * t * (hard ? SWIM.sprint / (1 + .33 * trait('chest')) : moving ? SWIM.paddle : SWIM.rest);
  if (P.fl > .9) { note('swim'); if (P.stam < 30) hint('swimtired', 'Tiring. Head for the shore.', 25); else if (!P.flags.waterUp) hint('waterup', 'Hold Space to push off the water', 40); else if (hypot(FLOW.x, FLOW.z) > .7) hint('flow', 'The river carries you along', 240); }
  // the launch: pushes across the surface
  const cost = SWIM.cost * t, held = down('Space') && !lock && !P.spaceUsed, push = () => {
    P.stam -= cost; P.gs += SWIM.gain; P.hop = { n: (P.hop?.n || 0) + 1, t: 0 }; snd.splash(.35 + .3 * k); snd.flap(.5); rumble(.2, .3, 90);
    dust.puff(P.pos.x, .05, P.pos.z, 9, { water: 1, spread: k, v: 2.2, up: 2.6, size: .7 * k + .2 });
  };
  if (lock) P.hop = null; else if (P.hop) {
    P.hop.t += dt / (SWIM.every * (1 + .25 * chilled())); P.gs *= exp(-.2 * dt); if (P.hop.t < 1) return;
    const f = fwd(P.yaw, T3), head = clamp(-(wind.x * f.x + wind.z * f.z), -SWIM.wind, SWIM.wind);
    if (P.gs + head >= lerp(...SWIM.need, youth(k)) || P.hop.n >= SWIM.most) { P.hop = null; P.crouch = 1; P.flags.waterUp = 1; vault(k, 0); }
    else if (held && P.stam >= cost && !P.tired) push(); else { P.hop = null; if (held) { P.spaceUsed = 1; popup('Not enough breath to lift off'); } }
  } else if (held && !strained()) { if (P.stam < cost || P.tired) hint('swimout', 'Too worn out to launch. Swim ashore and rest.', 6); else push(); }
}
const DUCK = .5, swimY = k => k * (SWIM.ride + .03 * sin(G.uTime.value * 1.4) + (P.hop ? SWIM.high * 4 * min(1, P.hop.t) * max(0, 1 - P.hop.t) : 0) - DUCK * smooth(0, .4, heave.here) * (P.hop ? 0 : 1)); // while hot ash falls you duck under
/* the wake in the water shader follows you */
function stepWake() { const s = P.mode === 'ground' && !P.death ? P.fl || 0 : 0; WAKE.uWk.value.set(P.pos.x, P.pos.z, sin(P.yaw), cos(P.yaw)); WAKE.uWs.value.set(s, max(0, P.gs || 0), kOf()); }
