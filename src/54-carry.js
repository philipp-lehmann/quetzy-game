/* ───────── Carry food ─────────
   Hold strike until the catch is in the beak, and you keep it instead of swallowing it. It uses the same place as a mussel: P.shell, with load set. Strike lets go of it, hold E swallows it.
   What you let go of lies there (c.lies) until you come back for it. A turtle that is still shut can be carried off as well, and breaks when it falls on rock.
   Food is also a gift: for the one you would like to dance with, and for your mate on watch.
   hold: seconds strike must be held. gulp: seconds to swallow. slow: how much of your speed the heaviest catch costs. heave: the same for the jump of a launch. cost: how much more breath a launch takes.
   good, grand: food from which a gift saves a round of the dance, and from which it also makes up for a mistake. watch: food that keeps your mate on watch for a full turn. */
const CARRY = { hold: .6, gulp: .45, slow: .16, heave: .12, cost: .5, good: 8, grand: 18, watch: 16 };
const strikeHeld = () => down('KeyF', 'Strike'), loaded = () => P.shell?.load ? P.shell.c : null, limit = () => 4 + 3 * span();
const canCarry = c => !!c.m && !c.dino && !KIND[c.kind].still && !['egg', 'cegg', 'hatchling'].includes(c.kind), shutIn = c => c.kind === 'turtle' && !c.open;
const heft = () => { const c = loaded(); return c ? clamp(c.food / limit()) : 0; }; // 0: nothing to speak of, 1: as much as you can lift
const catchName = c => c.kind === 'turtle' ? 'turtle' : KIND[c.kind].n.toLowerCase();
let heldT = 0, lift = null, gift = null;

function carry(c) {
  P.catch = null; P.shell = { c, t: 0, load: 1 }; c.caught = 1; c.lies = 0; c.fleeing = 0; if (c.bask) { if (!c.open) c.bask.left--; c.bask = null; } find('e-carry'); snd.clatter(.2);
  P.flags.carried = (P.flags.carried || 0) + 1; if (P.flags.carried < 4) popup(shutIn(c) ? 'Strike lets go. Drop it on rock from high up' : 'Strike lets go, hold E swallows');
}
/* out of the beak and onto the ground */
function layIt(c) { c.caught = 0; c.v = 0; c.aware = 0; c.fleeing = 0; if (shutIn(c)) { c.shut = PECK.shut; c.hits ||= 0; } else if (c.kind !== 'turtle') { c.lies = 1; c.off = false; c.jump = 0; } }
function stepLying(c) { c.pos.y = heightAt(c.pos.x, c.pos.z); c.m.visible = true; c.m.position.copy(c.pos); c.m.position.y += .05 * c.s; c.m.rotation.set(0, c.yaw, PI * (KIND[c.kind].wet ? .5 : .62)); }
const lyingLabel = c => c.lies ? `${nameOf(c)}, ${c.food} food` : undefined;
/* a strike on what lies there. Hold it to carry it on */
function takeUp(c) { P.catch = { c, t: 0 }; c.caught = 1; c.lies = 0; snd.clatter(.2); }

/* what E does with a full beak */
function loadAct() {
  const c = loaded(); if (!c || gift) return null; if (shutIn(c)) return null; const n = catchName(c), reach = 5 + 3 * kOf(), near = q => q && q.mode === 'ground' && !q.asleep && q.pos.distanceTo(P.pos) < reach;
  if (nest && nest.role === 'guard' && nest.fed < .9 && matesNear() && near(P.mateQ)) return [`Give the ${n} to your mate`, 'tap', () => give(P.mateQ, 1)];
  if (longLife() && adult() && P.mate && !nest && !brood && near(P.mateQ)) return [`Give the ${n} to your mate`, 'tap', () => give(P.mateQ, 2)];
  if (adult() && !P.mate) for (const q of peers) if (near(q) && q.coy <= 0 && !q.gift && (q.site === 'dance' || q.came) && suitor(q)) return [`Offer the ${n}`, 'tap', () => give(q, 0)];
  return [`Swallow the ${n}`, 'hold', 'gulp'];
}
function gulpLoad() { const c = loaded(); if (!c || P.holdT < CARRY.gulp) return; P.holdT = 0; P.hold = null; P.shell = null; P.catch = { c, t: .6, down: 1 }; }

/* ── a gift ── you lay it down, the other one takes it up. mate: 1 for your mate at the nest */
function give(q, mate) { const c = loaded(); if (!c) return; P.shell = null; me.g.updateMatrixWorld(true); gift = { q, c, mate, t: 0, from: me.tipWorld(V3()), at: V3() }; const a = atan2(P.pos.x - q.pos.x, P.pos.z - q.pos.z), r = 2.3 * q.k; gift.at.set(q.pos.x + sin(a) * r, 0, q.pos.z + cos(a) * r); gift.at.y = heightAt(gift.at.x, gift.at.z) + .06; P.yaw = a + PI; P.gs = 0; P.busy = max(P.busy, 1); }
const givenTo = q => gift && gift.q === q ? gift : null, bowing = () => gift && gift.t < .8;
const giftBow = g => g.t > .5 && g.t < 1.35 ? 1 : 0;
function stepGift(dt) {
  const g = gift; if (!g) return; const { q, c } = g, m = q.m; if (c.gone || !critters.includes(c)) { gift = null; return; } if (q.mode !== 'ground') { gift = null; c.pos.copy(g.at); layIt(c); return; }
  g.t += dt; c.pos.copy(P.pos); q.v = damp(q.v, 0, 6, dt); q.yaw += clamp(angDiff(q.yaw, atan2(g.at.x - q.pos.x, g.at.z - q.pos.z)), -1, 1) * 4 * dt; if (!g.mate) { m.stoop = damp(m.stoop, giftBow(g), 9, dt); m.hp = damp(m.hp, 0, 5, dt); m.hy = damp(m.hy, 0, 5, dt); }
  if (g.t < 1.2) { c.m.position.lerpVectors(g.from, g.at, smooth(.25, .75, g.t)); c.m.rotation.set(0, c.yaw, PI * .5 * smooth(.3, .75, g.t)); return; }
  if (!g.up) { g.up = 1; snd.peck(); } m.g.updateMatrixWorld(true); m.tipWorld(c.m.position).lerp(T1.copy(m.head.position).applyMatrix4(m.g.matrixWorld), smooth(2.1, 2.5, g.t)); c.m.rotation.set(1.2, q.yaw + 1.4, 0);
  if (g.t > 2.5) { gift = null; c.m.visible = false; c.gone = 1; foraged(c, c.food); snd.gulp(); thanks(q, c, g.mate); }
}
function thanks(q, c, mate) {
  q.show = 1.6; snd.boom(.6, 1.15); note('gift'); find('e-gift'); P.joy = 12; q.t = max(q.t, 30);
  if (mate === 2) { const feast = c.food >= CARRY.grand; if (feast && longLife()) P.endless.fed = eggDay(); say(feast ? 'A feast' : c.food >= CARRY.good ? 'A fine gift' : 'A small gift', feast ? 'Your mate is full. A good time to nest.' : 'Your mate eats it at once.', 4); return; }
  if (mate) { if (!nest) return; nest.fed = min(1, nest.fed + c.food / CARRY.watch); if (nest.fed > .3) nest.called = 0; popup(nest.fed > .85 ? 'Your mate is full and stays on watch' : 'Your mate stays a while longer'); return; }
  q.gift = { rounds: c.food >= CARRY.good ? 1 : 0, spare: c.food >= CARRY.grand || c.food < CARRY.good ? 1 : 0 };
  say(c.food >= CARRY.grand ? 'A feast' : c.food >= CARRY.good ? 'A fine gift' : 'A small gift', c.food >= CARRY.grand ? 'The dance is a round shorter, and you may slip up once more.' : c.food >= CARRY.good ? 'The dance is a round shorter.' : 'You may slip up once more in the dance.', 4);
}

function stepCarry(dt) {
  heldT = strikeHeld() && mode === 'play' ? heldT + dt : 0; if (heldT > 5) heldT = 5;
  if (P.catch && !P.catch.down && P.catch.t < .85 && heldT > CARRY.hold && canCarry(P.catch.c)) carry(P.catch.c);
  if (lift) { const c = lift; if (!heldT || c.gone || c.caught || c.open || P.mode !== 'ground' || P.shell) lift = null; else if (!P.strike && heldT > CARRY.hold) { lift = null; if (c.food > limit()) popup('Too heavy to lift yet'); else carry(c); } }
  stepGift(dt);
}
