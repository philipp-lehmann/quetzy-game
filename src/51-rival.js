/* ───────── 16b. Rivals: before you may dance, another of your sex can claim the spot ─────────
   A contest of posture. Standing tall costs breath, letting go gives it back. edge runs from -1 (he holds the spot) to 1 (you do).
   It borrows `dance`, with dance.duel set, so everything that leaves dancers alone leaves the two of you alone as well. */
const DUEL = { up: .085, down: .13, bluff: .17, miss: .24, window: 1.5, cost: 21, max: 40, scare: 18, waver: .3 };
/* the strong one of the third level: s from 0, the usual rival, to 1. It wears off by half each time you lose to it, and after two losses it stays away */
const STRONG = { up: .073, down: .155, bluff: .16, miss: .25, window: 1.3, max: 55, waver: .42, next: [2.4, 3.8], edge: -.1, grace: 4, size: 1.12, lose: 2 };
const duelBy = (k, s = dance?.strong || 0) => lerp(DUEL[k], STRONG[k], s), rivalIs = () => dance.rival.sex === 'f' ? 'She' : 'He', otherIs = () => dance.q.sex === 'f' ? 'She' : 'He';
const duelTall = () => !!(dance?.duel && dance.phase === 'duel' && dance.tall);
/* at most one rival per courtship, and none at the first dance of a first life */
function rivalFor(q) {
  const strong = rung().rival && !staged; if (P.sex !== 'm' && !strong || P.flags.rival || !(P.flags.danced || P.gen > 1) || rexes.some(r => r.mode !== 'roam' && r.pos.distanceTo(P.pos) < 200)) return null;
  const near = o => o.pos.distanceTo(P.pos), seen = o => near(o) > 130 && near(o) < 800 && frustum.containsPoint(o.pos), r = peers.filter(o => o !== q && o.sex === P.sex && !o.mated && !seen(o)).sort((a, b) => (strong ? !!a.land - !!b.land : 0) || near(a) - near(b))[0]; if (!r) return null;
  if (strong) return r; P.flags.rival = 1; return everFound.has('e-rival') && Math.random() > .6 ? null : r;
}
function startDuel(q, r, strong = rung().rival ? 1 - .5 * (P.flags.rivalLost || 0) : 0) {
  if (strong) r.k = max(r.k, kOf() * lerp(1, STRONG.size, strong));
  const a = atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z), k = kOf(); let spot = null, best = -9;
  for (const s of [1, -1]) for (const w of [1.35, 1.75]) { const b = a + s * w, x = P.pos.x + sin(b) * 8.5 * k, z = P.pos.z + cos(b) * 8.5 * k, h = heightAt(x, z), v = (h > .1 ? 2 : 0) - abs(h - heightAt(P.pos.x, P.pos.z)) - w * .2 + rand(.1); if (v > best) { best = v; spot = [x, z, b, s]; } }
  if (r.pos.distanceTo(P.pos) > 130) { const b = camYaw + PI + rand(-.4, .4), x = P.pos.x + sin(b) * 95, z = P.pos.z + cos(b) * 95; r.pos.set(x, max(heightAt(x, z), 0) + 26, z); } // he comes in from behind you
  const [x, z, b, s] = spot, d = hypot(r.pos.x - x, r.pos.z - z), T = clamp(d / 17, 1.6, 7); r.mode = 'air'; r.up = 0; r.dest = r.anchor = r.spot = null; r.came = 0; r.t = 60; q.mode = 'ground'; q.yaw = a + PI; q.t = max(q.t, 60);
  dance = { duel: 1, strong, grace: strong && (staged || !P.flags['new-rival']) ? STRONG.grace : 1, q, rival: r, phase: 'arrive', t: T, T, from: r.pos.clone(), to: [x, z], yaw: b, side: s, edge: strong * STRONG.edge, age: 0, his: 0, hisT: 1.2, next: rand(3, 4), ask: null, gap: 0, tall: 0, head: [0, 0], mine: [0, 0] };
  P.gs = 0; camPitch = -.1; note('rival'); snd.whoosh(.6); { const t = `Hold W to stand tall. When ${rivalIs().toLowerCase()} swings the head, answer with ← or →.`; if (strong && !P.flags['new-rival'] && !staged) { P.flags['new-rival'] = 1; say('A strong rival', `${rivalIs()} is larger than you and wants your place. ` + t, T + 6); } else say(strong ? 'A strong rival' : 'A rival', t, T + 3.5); } drawDuel();
}
/* he is moved from here while the contest lasts. Returns false once he looks after himself again */
function rivalMoves(r, dt) {
  const D = dance; if (!D?.duel || D.rival !== r || D.phase === 'won') return false; const m = r.m, p = r.pos; let hp = 0, hy = 0, sp = 0, st = 0, jaw = 0, th = 0;
  if (D.phase === 'arrive') {
    const u = clamp(1 - D.t / D.T), e = u * (2 - u), x = lerp(D.from.x, D.to[0], e), z = lerp(D.from.z, D.to[1], e), g = max(heightAt(x, z), 0) + m.hs * r.k, y = lerp(D.from.y, g, smooth(0, .92, u)) + sin(u * PI) * hypot(D.from.x - D.to[0], D.from.z - D.to[1]) * .07, down = u > .93;
    const v = hypot(x - p.x, z - p.z) / max(dt, .001); if (v > .5 && u < .9) r.yaw += angDiff(r.yaw, atan2(x - p.x, z - p.z)) * (1 - exp(-6 * dt)); else r.yaw += angDiff(r.yaw, D.yaw + PI) * (1 - exp(-7 * dt));
    r.vy = (y - p.y) / max(dt, .001); p.set(x, max(y, g), z); r.v = min(v, 19); r.bank = damp(r.bank, 0, 4, dt); r.mode = down ? 'ground' : 'air'; m.air = damp(m.air, down ? 0 : 1, 7, dt); m.famp = damp(m.famp, down ? 0 : u > .55 || u < .25 ? .8 : .15, 5, dt); m.fph += dt * TAU * 1.5; r.flare = smooth(.5, .85, u); return true;
  }
  r.mode = 'ground'; r.flare = 0; r.v = r.vy = 0; m.air = damp(m.air, 0, 6, dt); m.famp = damp(m.famp, 0, 6, dt); r.bank = damp(r.bank, 0, 5, dt); r.yaw += angDiff(r.yaw, D.yaw + PI) * (1 - exp(-6 * dt)); p.y = damp(p.y, max(heightAt(p.x, p.z), -.4) + m.hs * r.k, 9, dt);
  if (D.ask) { hy = D.ask === 'KeyA' ? -.95 : .95; hp = .35; jaw = .6 + .25 * sin(m.tm * 34); sp = .8; } else if (D.gap > 0) { hp = -.6; st = .6; sp = D.hit ? .1 : .8; jaw = D.hit ? 0 : .5; } else if (D.his) { hp = .9; sp = .85; th = 1; } else { hp = -.25; st = .35; }
  m.hp = damp(m.hp, hp, 10, dt); m.hy = damp(m.hy, hy, 12, dt); m.spread = damp(m.spread, sp, 6, dt); m.stoop = damp(m.stoop, st, 7, dt); m.tuck = damp(m.tuck, 0, 3, dt); r.jaw = damp(r.jaw || 0, jaw, 14, dt); m.jawA = r.jaw; r.thr = damp(r.thr || 0, th, 5, dt); m.throat = r.thr; return true;
}
function flyOff(r) { r.mode = 'air'; r.up = 4.5; r.vy = 7; r.v = 9; r.th = pick(thermals.filter(t => t.k > .2)) || thermals[0]; r.t = rand(60, 110); r.anchor = r.dest = r.spot = null; r.came = 0; snd.flap(.8); }
function stepDuel(dt) {
  const D = dance, r = D.rival, q = D.q; D.t -= dt; D.age += dt; D.mt = (D.mt || 0) - dt; if (D.mt < 0) D.mine = [0, 0];
  const faceTo = D.phase === 'won' ? atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z) : D.yaw; P.yaw += clamp(angDiff(P.yaw, faceTo), -1, 1) * 3 * dt; if (D.phase === 'arrive' || D.phase === 'won') camYaw += angDiff(camYaw, D.phase === 'won' ? faceTo - .35 : faceTo - D.side * (camera.aspect < 1 ? .24 : .66)) * (1 - exp(-2.2 * dt));
  { const at = clamp(.5 - D.edge * .5), tx = lerp(P.pos.x, r.pos.x, D.phase === 'won' ? 0 : at) - q.pos.x, tz = lerp(P.pos.z, r.pos.z, D.phase === 'won' ? 0 : at) - q.pos.z; q.m.hy = damp(q.m.hy, clamp(angDiff(q.yaw, atan2(tx, tz)), -1.1, 1.1), 3, dt); q.m.hp = damp(q.m.hp, .1, 3, dt); q.m.stoop = damp(q.m.stoop, 0, 3, dt); } // she watches whoever is ahead
  P.dy = D.mine[0] * -.95; P.dp = D.mine[1]; if (D.phase === 'won') { if (D.t < 0) { endDance(); startDance(q, 2); } return; }
  if (P.hurtT > .8 || rexes.some(o => o.mode === 'charge')) { endDance(); flyOff(r); q.coy = 5; return; } // something worse arrived
  if (D.age > .8 && (tap('KeyE') || down('Space'))) { loseDuel('You give way'); return; }
  if (D.phase === 'arrive') { if (D.t < 0) { D.phase = 'duel'; D.age = 1; D.t = duelBy('max'); snd.clatter(.8, .9); dust.puff(r.pos.x, r.pos.y - r.m.hs * r.k + .1, r.pos.z, 12, { spread: 1.4, v: 2.6, up: 1.4, size: 1.2 }); snd.thud(.4); drawDuel(); } return; }
  // you: up on the keys, the stick or the pad
  D.tall = !calling && !P.tired && P.stam > 0 && (down('KeyW', 'ArrowUp') || stick.y > .45) ? 1 : 0; if (D.tall) { P.stam -= DUEL.cost * dt / (1 + .33 * trait('chest')); P.dp = max(P.dp, .8); }
  // him: tall for a while, then a breath
  D.hisT -= dt; if (D.hisT < 0 && !D.ask) { D.his = D.his ? 0 : 1; D.hisT = D.his ? rand(3.2, 4.6) : rand(1.6, 2.4); if (D.his) snd.boom(.45, 1); }
  const fit = clamp((kOf() / r.k - 1) * 1.2 + (P.hp - 70) / 400 + (P.food - 50) / 600, -.08, .08); // size, health and a full stomach tell when both stand tall
  D.edge += dt * (D.tall && D.his ? fit * .3 : D.tall ? duelBy('up') : D.his ? -duelBy('down') * smooth(D.grace, D.grace + 2, D.age) : 0);
  // the bluff: he swings his head to one side with an open beak, and you swing yours to match
  D.gap = max(0, D.gap - dt); D.next -= dt; let k = ''; if (!calling) { for (const [c, alt] of [['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']]) if (tap(c) || tap(alt)) k = c; const s = abs(stick.x); if (s > .6 && !D.flick) { D.flick = 1; k = stick.x > 0 ? 'KeyD' : 'KeyA'; } else if (s < .35) D.flick = 0; }
  if (D.ask) { D.askT -= dt; if (k || D.askT < 0) { D.hit = k === D.ask; D.edge += D.hit ? duelBy('bluff') : -duelBy('miss'); if (k) { D.mine = [MOVES[k][1], .5]; D.mt = .5; } D.ask = null; D.gap = .8; D.next = D.strong ? rand(...STRONG.next) : rand(3.2, 5); if (D.hit) { snd.clack(1.2); rumble(.1, .3, 90); popup(rivalIs() + ' flinches'); } else { snd.peck(); popup(k ? 'Wrong side' : 'Too slow'); } } } else if (D.next < 0) { D.ask = pick(['KeyA', 'KeyD']); D.askT = duelBy('window'); snd.clatter(.6, .9); }
  if (D.edge > duelBy('waver') && P.stam > 34 && !D.told && !D.ask) { D.told = 1; popup(rivalIs() + ' wavers. Hold Q for the scare call'); }
  D.edge = clamp(D.edge, -1, 1); drawDuel(); if (D.edge >= 1 || (D.t < 0 && D.edge > 0)) winDuel(); else if (D.edge <= -1 || D.t < 0) loseDuel(rivalIs() + ' holds the spot');
}
function winDuel() { const D = dance; P.flags.rival = 1; D.phase = 'won'; D.t = 2.8; D.ask = null; D.tall = 0; drawDuel(); flyOff(D.rival); snd.clatter(1); rumble(.3, .5, 250); P.joy = 12; find('e-rival'); say(rivalIs() + ' gives way', otherIs() + ' is still watching. The dance is one round shorter now.', 2.7); }
function loseDuel(title) { const { q, rival: r, strong } = dance, she = otherIs(); if (strong && !staged) { P.flags.rivalLost = (P.flags.rivalLost || 0) + 1; if (P.flags.rivalLost >= STRONG.lose) P.flags.rival = 1; } endDance(); q.coy = 6; q.t = max(q.t, 70); r.site = 'rival'; r.mode = 'ground'; r.t = 9; r.show = 2; r.clat = .3; r.anchor = [r.pos.x, r.pos.z]; r.wait = 4; r.spot = r.anchor; say(title, she + (strong && !P.flags.rival ? ' stays. Catch your breath, then bow again. Your rival is getting tired too.' : ' stays. Catch your breath, then bow again.'), 4.5); }
/* the scare call ends it, but only once he wavers. It costs breath either way */
function scareRival() { const D = dance; if (D.phase !== 'duel') return; P.stam = max(0, P.stam - DUEL.scare); if (D.edge > duelBy('waver')) { winDuel(); return; } popup(rivalIs() + ' is not impressed yet'); }
function duelAsk() { const D = dance; return D.phase !== 'duel' ? '' : D.ask ? 'Answer' : P.tired ? 'Out of breath' : !D.tall ? D.his ? 'Hold W to stand tall' : rivalIs() + ' is resting' : P.stam < 22 ? 'Let go to catch your breath' : ''; }
let duelWas = '';
function drawDuel() { const D = dance, on = !!D?.duel && D.phase === 'duel', e = $('duel'); e.hidden = !on; if (on) e.children[1].firstElementChild.style.transform = `scaleX(${clamp(.5 + D.edge * .5)})`; const t = on && D.ask ? MOVES[D.ask][0] : ''; if (D?.duel || !D) { $('dance').hidden = !t; if (t !== duelWas || t) $('dance').innerHTML = t ? `<b>${t}</b>` : ''; } duelWas = t; }
