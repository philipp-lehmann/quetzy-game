/* ───────── A greeting between mates ─────────
   When you and your mate meet again, and before one of you flies off, your mate pumps its head up and down with half open wings and clatters its bill, as storks do.
   Answer with any call and it goes on longer: both of you get a little strength back, and at the nest your mate watches better for a while. Ignoring it costs nothing, and it never holds you up. Danger ends it at once.
   near: metres at which it begins. apart: metres and seconds after which you count as having been apart. again: seconds until the next one. long, bye: seconds a greeting and a farewell take. more: seconds an answer adds.
   beat: nods in a second. stam, hp, fed: what an answered greeting gives, to you and to your mate on watch (1 is a full meal). */
const GREET = { near: 18, apart: [32, 7], again: 25, long: 2.8, bye: 1.7, more: 2.2, beat: 1.15, stam: 22, hp: 4, fed: .2 };
let greet = null, apartT = 0, greetWait = 0, wasAir = false;
const alarmed = () => hunted() || !!lizardRaider();
const mayGreet = q => !!q && mode === 'play' && P.hp > 0 && q.mode === 'ground' && !q.asleep && !dance && !gift && !P.fight && !alarmed();
function startGreet(q, T, then) {
  greet = { q, t: 0, T, then, beat: 0, ans: 0 }; greetWait = GREET.again; apartT = 0; P.flags.greets = (P.flags.greets || 0) + 1; if (P.flags.greets < 4 && !loaded()) popup('Your mate greets you. Answer with Q');
}
/* any call answers it. That one is meant for your mate alone, so nothing else hears it */
function answerGreet(kind) {
  const g = greet; if (!g || g.ans) return false; g.ans = 1; g.T += GREET.more; P.call = { kind: kind === 'scare' ? 'cheer' : kind, t: 0, T: 1.5 }; P.callT = 1.6; snd.clatter(.7, lerp(1.9, 1, P.grow)); snd.boom(.35, lerp(2.2, 1.1, P.grow));
  P.stam = min(100, P.stam + GREET.stam); P.hp = min(100, P.hp + GREET.hp); P.joy = max(P.joy || 0, 10); if (nest && nest.role === 'guard' && !g.q.child) { nest.fed = min(1, nest.fed + GREET.fed); if (nest.fed > .3) nest.called = 0; } note('greet'); find('e-greet'); return true;
}
function stepGreet(dt) {
  greetWait = max(0, greetWait - dt); const q = P.mate ? P.mateQ : null, air = P.mode === 'air';
  if (greet) {
    const g = greet; g.t += dt; if (g.q !== q && g.q !== guest || !mayGreet(g.q)) { greet = null; return; } // an alarm: nobody leaves now
    if (g.t > g.T) { greet = null; if (g.then) g.then(); } wasAir = air; return;
  }
  if (!q) { apartT = 0; return; } const d = q.pos.distanceTo(P.pos); if (d > GREET.apart[0] || q.mode === 'air') apartT = min(99, apartT + dt); // seconds since you were last together
  if (greetWait <= 0 && mayGreet(q)) { if (air && !wasAir && d < GREET.near + 4) startGreet(q, GREET.bye); else if (!air && !P.swim && d < GREET.near && apartT > GREET.apart[1]) startGreet(q, GREET.long); } wasAir = air;
}
/* what your mate does. True while it greets */
function greetPose(q, dt) {
  const g = greet; if (!g || g.q !== q) return false; const m = q.m, w = g.t * GREET.beat, out = smooth(g.T, g.T - .4, g.t), dip = max(0, sin(w * TAU)); q.gv = 0; q.yaw += clamp(angDiff(q.yaw, atan2(P.pos.x - q.pos.x, P.pos.z - q.pos.z)), -1, 1) * 3.4 * dt;
  m.hp = damp(m.hp, out * lerp(-.55, .75, dip), 13, dt); m.hy = damp(m.hy, 0, 6, dt); m.stoop = damp(m.stoop, 0, 6, dt); m.spread = damp(m.spread || 0, out * (g.ans ? .5 : .3), 5, dt); m.jawA = out * (.14 + .14 * sin(m.tm * 44));
  if (floor(w) >= g.beat) { g.beat++; snd.clatter(.4 * clamp(1.1 - q.pos.distanceTo(P.pos) / 70), 1.1); } return true;
}
