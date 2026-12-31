/* ───────── Your grown young come by ─────────
   Endless play. Each young one that flew off is remembered with its looks (P.endless.kin). Now and then one of them crosses the valley, larger than when it left, comes down near you and greets you as your mate does. Then it flies on.
   Whether pterosaurs knew their young again is not known, and most reptiles do not. This is invented.
   most: how many are remembered. first, again: days until the first visit and between two. near, room: metres from you where it lands, at most and at least. from: metres away and up where it appears. stay: seconds. lost: metres at which it gives up on you. grown: days until it is fully grown. */
const RETURN = { most: 8, first: 1.2, again: [1.1, 2.2], near: 19, room: 11, from: [330, 85], stay: [35, 60], lost: 190, grown: 7 };
let guest = null;
function flown(y) { const e = longLife(); if (!e) return; const l = e.kin ||= [], { sex, crest, body, marks } = y; l.push({ sex, crest, body, marks, day: +eggDay().toFixed(2), met: 0 }); if (l.length > RETURN.most) l.shift(); e.visit ??= eggDay() + RETURN.first; }
function dropGuest() { if (!guest) return; if (greet?.q === guest) greet = null; guest.m.dispose(); guest = null; }
function callGuest(y) {
  let at = null; for (let i = 0; i < 20 && !at; i++) { const o = openSpot(P.pos.x, P.pos.z, RETURN.near, .4); if (o && hypot(o[0] - P.pos.x, o[1] - P.pos.z) > RETURN.room) at = o; } if (!at) return false; const a = rand(TAU), [far, up] = RETURN.from, x = clamp(P.pos.x + sin(a) * far, -PLAY, PLAY), z = clamp(P.pos.z + cos(a) * far, -PLAY, PLAY), age = max(0, eggDay() - y.day);
  const k = lerp(.32, .92, smooth(.5, RETURN.grown, age)), m = new Quetz(y); m.air = 1; guest = { child: y, m, k, sex: y.sex, pos: V3(x, max(heightAt(x, z), 0) + up, z), yaw: atan2(at[0] - x, at[1] - z), bank: 0, vy: 0, v: 16, mode: 'air', site: 'visit', t: -1, dest: at, th: thermals[0], coy: 99, call: 99, spot: null, age, came: 0, T: 0, told: 0 }; return true;
}
const sinceWords = d => d < 1.5 ? 'about a day ago' : `about ${round(d)} days ago`;
function stepReturn(dt) {
  const e = longLife(), q = guest; if (!e) { dropGuest(); return; }
  if (!q) {
    if (staged || mode !== 'play' || !e.kin?.length || eggDay() < (e.visit ??= eggDay() + RETURN.first) || light < .5 || P.mode !== 'ground' || P.swim || P.hp < 25 || weather.storm > .5 || alarmed() || talking() || dance || nest?.role === 'laying' || year.ash > .5) return;
    const y = [...e.kin].sort((a, b) => a.met - b.met || a.day - b.day)[0]; if (!callGuest(y)) return; e.visit = eggDay() + rand(...RETURN.again); return;
  }
  q.T += dt; const d = q.pos.distanceTo(P.pos); stepPeer(q, dt);
  if (q.mode === 'air') {
    if (q.left) { if (d > 420 || q.T > 60) dropGuest(); return; }
    if (!q.told && d < 210) { q.told = 1; popup('Someone comes down to you. You know that crest', 4); snd.boom(.5, 1.5); }
    if (q.T > 70 || hypot(P.pos.x - q.dest?.[0], P.pos.z - q.dest?.[1]) > RETURN.lost || alarmed() && d > 60) flyOn(q); return;
  }
  { const own = 2.6 * (q.k + kOf()), dx = q.pos.x - P.pos.x, dz = q.pos.z - P.pos.z, l = hypot(dx, dz) || 1; if (l < own && P.mode === 'ground') { q.pos.x += dx / l * (own - l) * min(1, 4 * dt); q.pos.z += dz / l * (own - l) * min(1, 4 * dt); q.spot = null; } } // it keeps out of your way
  if (!q.stay) { q.stay = rand(...RETURN.stay); q.t = 999; q.T = 0; q.site = 'visit'; q.anchor = [q.pos.x, q.pos.z]; }
  if (!q.met && !greet && d < GREET.near + 6 && mayGreet(q)) { q.met = 1; q.child.met++; greet = { q, t: 0, T: GREET.long + 1.5, then: null, beat: 0, ans: 0 }; greetWait = GREET.again; say('One of your young', `It flew off ${sinceWords(q.age)}. Answer with any call.`, 5); if (e.kin?.includes(q.child)) save(); }
  if (q.T > q.stay && greet?.q !== q || d > RETURN.lost || alarmed()) flyOn(q);
}
function flyOn(q) { if (greet?.q === q) greet = null; Object.assign(q, { mode: 'air', left: 1, T: 0, up: 4.5, vy: 6, v: max(q.v, 9), th: { x: q.pos.x + sin(q.yaw) * 900, z: q.pos.z + cos(q.yaw) * 900, R: 90, k: 1 }, t: 200, dest: null, anchor: null }); snd.flap(.4); }
