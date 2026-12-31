/* ───────── Big ones clear their space ─────────
   A charge, a stamp, the tail and a stampede hit whoever stands in the way, not only you. So a hunter can be led into something larger.
   Torosaurus goes further: grown ones charge a tyrannosaur that hunts close to them. The first hit makes it reel, a second one while it reels kills it.
   Nothing of this happens beyond `near` metres from you: the valley does not empty itself while you are elsewhere.
   force: how hard each one hits. fast: metres per second below which it only pushes. tough: up to which force a kind is only hurt, anything above kills it. again: seconds until the same animal can be hit once more.
   stand: metres at which a Torosaurus takes on a tyrannosaur. brace: seconds with its head down first. run: speed. give: seconds until it gives up. rest: seconds after a hit. most: how many go for one at a time.
   reel: seconds a tyrannosaur staggers. sore: seconds it limps after that, and leaves you alone. */
const CRASH = { near: 150, fast: 3.4, force: { toro: 3, rex: 2, rexy: 1, pachy: 1, krito: 2, solo: 2, lamb: 2, stamp: 5, tail: 3 }, tough: { troo: 1, sauro: 1, pachy: 2, croc: 2, rexy: 2, rex: 3 }, again: 1.5, stand: 27, brace: .7, run: 8, give: 5, rest: 11, most: 2, reel: 5.5, sore: 70 };
Object.assign(FIGHT.life, { rex: 1e3, rexy: 1e3 }); Object.assign(FIGHT.food, { rex: 160, rexy: 80 }); Object.assign(PREYNAME, { rex: ['tyrannosaur', 'tyrannosaurs'], rexy: ['young tyrannosaur', 'young tyrannosaurs'] });
const BIGNAME = { toro: 'A Torosaurus', rex: 'A tyrannosaur', rexy: 'A young tyrannosaur', pachy: 'A pachycephalosaur', alamo: 'An Alamosaurus', krito: 'The herd', solo: 'The herd', lamb: 'The herd' };
const inTheWay = () => [...troos, ...raiders, ...raptors, ...pachys, ...crocs.filter(ashore), ...rexes].filter(v => v.kind in CRASH.tough);
/* was this one after you, or after your eggs? */
const afterYou = v => v.kind === 'rex' || v.kind === 'rexy' ? v.mode === 'charge' || v.mode === 'stalk' || v.reel > 0 && v.chased : v.kind === 'sauro' ? v.mode !== 'leave' : v.kind === 'troo' ? raiders.includes(v) || v.mode === 'dash' || v.pack?.angry > 0 : v.kind === 'pachy' ? v.mode !== 'graze' : v.mode === 'creep' || v.mode === 'lunge';
/* v is hit with a force by a larger animal at x, z */
function knock(v, force, by, x, z) {
  if (v.dead || v.hitBy > G.uTime.value) return; v.hitBy = G.uTime.value + CRASH.again; const p = v.pos, d = hypot(p.x - P.pos.x, p.z - P.pos.z), mine = afterYou(v), big = v.kind === 'rex' || v.kind === 'rexy';
  snd.thud(clamp(1 - d / 110)); if (d < 60) shake = max(shake, .3 * (1 - d / 60)); dust.puff(p.x, max(p.y, 0) + .5, p.z, 12, { spread: .8, v: 2.4, up: 1.2, size: big ? 1.2 : .7 });
  if (mine && d < 90) { find('e-horns'); note('horns'); }
  if (big && v.kill && mine && force > 2) ousted();
  if (force > CRASH.tough[v.kind] || v.reel > 0 && force > 2) { if (v.egg) { v.egg = 0; if (nest) { nest.eggs++; popup('The egg is back'); } } slay(v, by); return; }
  if (big) { if (force < 3) return; Object.assign(v, { reel: CRASH.reel, sore: CRASH.sore, chased: mine ? 1 : 0, mode: 'roam', kill: 0, meal: 0, nap: 0, sip: 0, after: '', lair: null, roar: 0 }); snd.roar(.6); if (d < 90) popup('The tyrannosaur staggers'); return; }
  const a = atan2(p.x - x, p.z - z); snd.squeal(); if (v.kind === 'pachy') { endCharge(v, 6); daze(v); } else if (v.kind === 'croc') { v.mode = 'back'; v.t = 6; v.cool = 15; } else { v.flee = 6; v.veer = 0; v.yaw = a; v.slip = 0; } const b = FIGHT.life[v.kind] * .45; if ((v.life ?? FIGHT.life[v.kind]) <= b) slay(v, by); else wear(v, b);
}
/* everyone within R of a place */
function crush(x, z, R, force, by) { for (const v of inTheWay()) if (v !== by && hypot(v.pos.x - x, v.pos.z - z) < R + bodyOf(v.kind).r * v.k) knock(v, force, by, x, z); }
/* the tail of an Alamosaurus, across everything behind it */
function swept(r) { for (const v of inTheWay()) { const dx = v.pos.x - r.pos.x, dz = v.pos.z - r.pos.z; if (hypot(dx, dz) < TAIL.reach * r.k && abs(angDiff(r.yaw + PI, atan2(dx, dz))) < TAIL.half) knock(v, CRASH.force.tail, r, r.pos.x, r.pos.z); } }
const herdMates = (a, b) => a.kind === b.kind || a.kind.startsWith('rex') && b.kind.startsWith('rex');
function stepCollide(dt) {
  if (mode === 'title') return; const run = [], close = r => hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) < CRASH.near && r.v > CRASH.fast && !r.dead;
  for (const l of [toros, rexes, pachys]) for (const r of l) if (r.mode === 'charge' && close(r)) run.push(r); if (ducks.wild > 0) for (const m of ducks.list) if (m.mode === 'bolt' && m.k > .6 && close(m)) run.push(m);
  if (!run.length) return; const all = inTheWay();
  for (const r of run) { const B = bodyOf(r.kind), x = r.pos.x + sin(r.yaw) * B.R * r.k, z = r.pos.z + cos(r.yaw) * B.R * r.k; for (const v of all) if (!herdMates(r, v) && !v.dead && (hypot(v.pos.x - x, v.pos.z - z) < B.r * r.k + bodyOf(v.kind).R * v.k * .7 || overlap(r, v))) { if (r.kind === 'toro' && r.roused > 0 && r.foe === v && !v.kind.startsWith('rex')) scareRest(v); knock(v, CRASH.force[r.kind], r, x, z); if (r.kind === 'toro' && r.foe === v) { r.foe = null; r.mode = 'graze'; r.cool = CRASH.rest; r.t = 3; } } }
}
/* true while a Torosaurus faces a tyrannosaur */
function toroStand(r, dt) {
  const p = r.pos; let v = r.foe;
  if (!v) { if (r.k < .7 || r.mode !== 'charge' && r.cool > 0 && !(r.roused > 0) || (r.look = (r.look || 0) - dt) > 0) return false; r.look = .25; if (hypot(p.x - P.pos.x, p.z - P.pos.z) > CRASH.near) return false;
    v = rexes.find(o => (o.mode === 'charge' || o.mode === 'stalk' || o.reel > 0) && hypot(o.pos.x - p.x, o.pos.z - p.z) < CRASH.stand && toros.filter(t => t.foe === o).length < CRASH.most) || r.roused > 0 && intruder(r); if (!v) return false; r.foe = v; r.brace = CRASH.brace; r.mode = 'graze'; snd.growl(.7); note('toro'); hint('stand', `Torosaurus lowers its horns at the ${v.kind.startsWith('rex') ? 'tyrannosaur' : 'hunters'}`, 20); }
  const a = atan2(v.pos.x - p.x, v.pos.z - p.z), d = hypot(v.pos.x - p.x, v.pos.z - p.z);
  rise(r, dt); if (v.dead || ![rexes, raiders, troos, raptors].some(l => l.includes(v)) || d > CRASH.stand + 14 || r.brace <= 0 && (r.t -= dt) < 0) { r.foe = null; r.mode = 'graze'; r.cool = 6; r.t = 3; return false; }
  r.ny = 0; if (r.brace > 0) { r.brace -= dt; r.v = damp(r.v, 0, 5, dt); r.yaw += clamp(angDiff(r.yaw, a), -1, 1) * 3 * dt; r.np = damp(r.np, -.3 + .12 * sin(r.tm * 8), 6, dt); if (r.brace <= 0) { r.mode = 'charge'; r.t = CRASH.give; } }
  else { r.np = damp(r.np, -.35, 6, dt); r.walk(dt, v.pos.x, v.pos.z, CRASH.run, 1.9); if (Math.random() < dt * 9) dust.puff(p.x, p.y + .1, p.z, 1, { size: 1.1, spread: .7, v: 1 }); }
  return true;
}
/* true while a tyrannosaur staggers. Then it limps home */
function reeling(r, dt) {
  if (r.sore > 0 && !(r.reel > 0)) { r.sore -= dt; r.lame = r.sore > 0 ? .6 : 0; r.cool = max(r.cool, 2); }
  if (!(r.reel > 0)) return false; r.reel -= dt; r.v = damp(r.v, 0, 3, dt); r.jawA = damp(r.jawA, .5, 5, dt); r.np = damp(r.np, -.45 + .12 * sin(r.tm * 2.1), 4, dt); r.ny = damp(r.ny, .45 * sin(r.tm * 1.5), 4, dt); r.yaw += .3 * sin(r.tm * 1.2) * dt;
  if (r.reel <= 0) { r.ny = 0; calmRex(r, CRASH.sore); } r.step(dt); r.pd = hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z); return true;
}
NOTES.horns = ['Horns against teeth', 'One Triceratops horn was bitten off by a tyrannosaur and healed afterwards, so its owner got away. Wounds on the frills show that horned dinosaurs also fought each other. That Torosaurus went for a tyrannosaur, and that a clever animal could make use of it, is a guess.', 'horns'];
LINK.horns = ['Smithsonian on tyrannosaur against Triceratops', 'https://www.smithsonianmag.com/science-nature/did-tyrannosaurus-ever-battle-triceratops-95464192/'];
FINDS.Events.push(FIND['e-horns'] = ['e-horns', 'Someone else\'s fight', 'Lead a hunter into the way of something larger.', group([animal('toro', { np: -.35 }), 0, 0, 0], [lying('troo', { np: -.45, jaw: .35 }), .4, 0, 4.2, 1.4])], FIND['e-free'] = ['e-free', 'A free meal', 'Eat what another animal has killed for you.', group([lying('rexy', { np: -.45, jaw: .35 }), 0, 0, 0], [flier({ stoop: .6 }, {}, .6), -2.4, 0, .6, 1.4])]);
