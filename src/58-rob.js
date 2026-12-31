/* ───────── Robbing a loaded bill ─────────
   In the later levels (row `loaded` in 49-difficulty.js) others have caught something and hold it for a while: the owner of a bank stands there with a fish, and a lone troodontid runs past with a small animal in its jaws.
   What they hold is a real catch (c.heldBy). A strike from the side or from behind takes it straight into your own bill. From the front they pull their head away. A scare call makes them drop it.
   Nobody gives it up for free. The owner walks up and attacks at once if you are small, a grown animal can drive it off as before. The troodontid comes back for its catch, and bites whoever has it.
   first: seconds in this generation before the first troodontid passes. pass: seconds between two of them. from: metres at which it appears, by: metres at which it passes you. pace: its speed with a catch, dodge: when it has seen you, chase: when it wants it back. shy: metres at which it sees you in front of it.
   hold: seconds an owner keeps a fish in its bill, rest: seconds until the next one. seen: metres up to which they carry something. back: seconds it runs from you, claim: seconds it then tries to get it back. kill: metres from you within which there is a tyrannosaur's kill each day. bite: health. front: angle off its nose that counts as the front. poor: below this much food they pass three times as often. fat: what others catch is worth this much more than what you find. */
const ROB = { first: 80, pass: [40, 70], from: 62, by: 11, pace: 2.5, dodge: 5.4, chase: 4.6, shy: 8, hold: [26, 40], rest: [8, 18], seen: 145, back: 3.5, claim: 11, bite: 6, front: 1, kill: 1500, poor: 45, fat: 1.7 };
const carriers = []; let passT = 20, killT = 3, killDay = -1;
const calmNow = () => mode === 'play' && P.hp > 0 && !dance && !nest && !brood && !heave.on;

/* something that fits its mouth, and yours */
function loadUp(r, kind) { const q = clamp((limit() * .92 - 8) / 12) * rand(.9, 1), c = addCritter(kind, r.pos.x, r.pos.z, undefined, kind === 'fish' ? q : clamp(q + .5)); c.food = max(c.food, floor(min(limit(), c.food / rung().thin * ROB.fat))); c.caught = 1; c.heldBy = r; r.prize = c; r.prizeT = rand(...ROB.hold); return c; }
/* gone: swallowed, or nobody is there to see it */
function unload(r) { const c = r.prize; r.prize = null; if (c && c.heldBy === r) { c.heldBy = null; c.gone = 1; c.m.visible = false; } }
function dropPrize(r) { const c = r.prize; if (!c) return null; r.prize = null; c.heldBy = null; c.pos.y = heightAt(c.pos.x, c.pos.z); if (heightAt(c.pos.x, c.pos.z) < 0) { c.pos.x = lerp(c.pos.x, P.pos.x, .4); c.pos.z = lerp(c.pos.z, P.pos.z, .4); } layIt(c); snd.clatter(.2); return c; }
function holdPrize(r) {
  const c = r.prize; if (!c) return; if (c.gone || !critters.includes(c)) { r.prize = null; return; } if (r.m) { r.m.g.updateMatrixWorld(true); r.m.tipWorld(c.pos); } else c.pos.set(r.pos.x + sin(r.yaw) * 1.06 * r.k, r.pos.y + .99 * r.k, r.pos.z + cos(r.yaw) * 1.06 * r.k);
  c.m.visible = true; c.m.position.copy(c.pos); c.m.rotation.set(1.3, r.yaw + PI / 2, sin(G.uTime.value * 13) * .12 * (sin(G.uTime.value * .9) > .3 ? 1 : 0)); c.yaw = r.yaw;
}
/* how far you are off the way it looks, seen from its head: 0 right in front of it */
const frontOf = r => { const o = r.m && r.prize ? r.prize.pos : r.pos, b = r.m ? 1 : 0; return abs(angDiff(r.yaw, atan2(P.pos.x - o.x + sin(r.yaw) * b, P.pos.z - o.z + cos(r.yaw) * b))); };
const robLabel = c => c.heldBy ? `${nameOf(c)} in ${c.heldBy.m ? 'its bill' : 'its jaws'}, ${frontOf(c.heldBy) < ROB.front ? 'it sees you' : 'strike now'}` : null;

/* your strike has reached what another one holds */
function snatch(c) {
  const r = c.heldBy, seen = frontOf(r) < ROB.front && !r.asleep; note('rob');
  if (seen && Math.random() < .75) { popup('It pulls its head away. Come from the side'); snd.clatter(.6, .95); angerBy(r); return; }
  r.prize = null; c.heldBy = null; c.stolen = 1; if (tooBig(c)) { layIt(c); popup('It drops it'); } else { P.catch = { c, t: 0 }; popup('Snatched'); } angerBy(r, c); stole();
}
function stole() { find('e-rob'); }
/* how it takes it */
function angerBy(r, c) {
  if (r.m) { const L = r.land; if (!L) return; L.anger = 1.6; if (!L.mood && r.mode === 'ground') { L.mood = 'come'; L.tall = 0; r.wait = 0; snd.rasp(.6); } if (c) hint('robbed', span() < BANK.small ? 'It wants it back. Get off its bank' : 'It wants it back. Hold Q to scare it off', 25); }
  else { snd.squeal(); if (c || !r.prize) { r.goal = c || r.goal; r.flee = ROB.back * .4; r.claim = ROB.claim; hint('robbed1', 'It wants it back. Get away, or swallow it fast', 25); } else r.dodge = 2.5; }
}
/* your scare call. True if somebody dropped something */
function scareLoaded(R) {
  let n = 0; for (const r of [...grounds.map(G => G.q), ...carriers]) { if (!r.prize || hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) > R + 3) continue; const c = dropPrize(r); n++; note('rob'); popup('It drops its catch'); c.robbed = 1; if (r.m) angerBy(r, c); else { r.goal = c; r.flee = ROB.back; r.claim = ROB.claim; snd.squeal(); } } return n > 0;
}

/* a troodontid on its way home with a catch */
function sendCarrier() {
  for (let i = 0, n = staged ? 90 : 14; i < n; i++) {
    const a = camYaw + PI + rand(-1.5, 1.5) * (i < 30 ? 1 : 2), x = P.pos.x + sin(a) * ROB.from, z = P.pos.z + cos(a) * ROB.from, h = heightAt(x, z); if (h < .25 || abs(h - P.pos.y) > 9 || siteSafe(x, z)) continue; const s = Math.random() < .5 ? 1 : -1, via = [P.pos.x + cos(a) * ROB.by * s, P.pos.z - sin(a) * ROB.by * s], out = [P.pos.x - sin(a) * 130, P.pos.z - cos(a) * 130]; if (heightAt(...via) < .15) continue;
    const r = Object.assign(put(new Dino('troo', rand(.92, 1.1)), x, z), { hp: 1, flee: 0, t: rand(3, 6), way: [via, out], age: 0, claim: 0, dodge: 0, stop: 0, carrier: 1 }); r.yaw = a + PI; carriers.push(r); loadUp(r, limit() > 15 && Math.random() < .5 ? 'fish' : Math.random() < .5 ? 'multi' : 'lizard'); return r;
  } return null;
}
function dropCarrier(r) { unload(r); const i = carriers.indexOf(r); if (i >= 0) carriers.splice(i, 1); scene.remove(r.g); r.f.geo.dispose(); }
function clearLoads() { while (carriers.length) dropCarrier(carriers[0]); for (const G of grounds) unload(G.q); passT = 20; killT = 3; killDay = -1; }
function stepCarrier(r, dt) {
  const p = r.pos, d = hypot(P.pos.x - p.x, P.pos.z - p.z), foot = P.mode === 'ground' && !P.swim && P.hp > 0; r.age += dt; r.np = damp(r.np, r.prize ? .12 : 0, 5, dt); r.ny = 0;
  const c = r.goal, mine = c && !c.gone && (c.caught || P.catch?.c === c || P.shell?.c === c);
  if (r.flee > 0) { r.flee -= dt; const a = atan2(p.x - P.pos.x, p.z - P.pos.z); r.walk(dt, p.x + sin(a) * 20, p.z + cos(a) * 20, 6.5, 5); }
  else if (r.claim > 0) { // back for its catch
    r.claim -= dt; if (!c || c.gone && !(r.claim > ROB.claim * .6)) r.claim = 0;
    else if (!c.gone && !mine && !(foot && d < 3)) { if (r.walk(dt, c.pos.x, c.pos.z, 4.4, 5) < 1) { c.lies = 0; c.caught = 1; c.heldBy = r; r.prize = c; r.goal = null; r.claim = 0; r.prizeT = 60; popup('It has its catch back'); } }
    else if (!foot) r.claim = 0; else { const l = r.walk(dt, P.pos.x, P.pos.z, ROB.chase, 5); r.gape = l < 5 ? .6 : 0; if (l < 1.5 + kOf() && P.invul <= 0) { hurt(ROB.bite, 'A troodontid bit you for its catch'); P.invul = max(P.invul, 1); r.claim = 0; r.gape = 0; } }
  } else {
    const to = r.way[0], front = frontOf(r) < ROB.front, hidden = P.stalk > .4; if (foot && r.prize && d < ROB.shy && front && !hidden && !(r.dodge > 0)) r.dodge = 1.6; r.dodge -= dt; if (r.stop > 0) r.stop -= dt; else if ((r.t -= dt) < 0) { r.t = rand(5, 9); r.stop = rand(2.5, 4.5); }
    if (r.dodge > 0) { const a = atan2(p.x - P.pos.x, p.z - P.pos.z); r.walk(dt, p.x + sin(a) * 9 + (to[0] - p.x) * .1, p.z + cos(a) * 9 + (to[1] - p.z) * .1, ROB.dodge, 4); }
    else if (r.stop > 0) { r.v = damp(r.v, 0, 7, dt); r.ny = .5 * sin(r.age * 1.3); } else if (r.walk(dt, ...to, r.prize ? ROB.pace : 5, 3) < 4 && r.way.length > 1) { r.way.shift(); r.stop = 4; }
    if (d > 125 || r.age > 110 || r.age > 6 && r.way.length < 2 && d > 105) { dropCarrier(r); return; }
  }
  if (r.prize && d < 40 && !parting.on) { note('troo'); if (!r.told) { r.told = 1; if (!firstTime('rob', 'It has caught something', 'A troodontid runs past with food in its jaws. Come from behind and strike, or hold Q to scare it. It will want its catch back.', 9)) hint('rob', 'A troodontid with something in its jaws', 60); } }
  r.step(dt); holdPrize(r);
}
function stepLoaded(dt) {
  const on = rung().loaded; if (!on) { if (carriers.length || grounds.some(G => G.q.prize)) clearLoads(); return; }
  for (const G of grounds) { // the owners fish, and stand there with it
    const q = G.q, ok = calmNow() && heldBy(G) && q.mode === 'ground' && q.site === 'own' && !q.asleep && light > .3 && G.d < ROB.seen; if (q.prize && (!ok && !G.mood || q.mode !== 'ground' || G.d > ROB.seen)) { unload(q); continue; }
    if (q.prize) { if (!G.mood) { q.spot ||= [q.pos.x, q.pos.z]; q.wait = 4; q.prizeT -= dt; } q.t = max(q.t, 8); G.fish = 6; if (G.d < 70 && !G.told2) { G.told2 = 1; if (!firstTime('rob1', 'A fish in its bill', 'The owner of this bank has caught something. Strike from the side to take it, or hold Q so that it drops it. Then leave quickly.', 9)) hint('rob1', 'It has a fish in its bill', 60); } holdPrize(q); if (q.prizeT < 0) { unload(q); snd.gulp(); q.restT = rand(...ROB.rest) / on; } }
    else if (ok && !G.mood) { G.told2 = 0; q.restT = (q.restT ?? rand(2, 8)) - dt; if (q.restT < 0) { loadUp(q, 'fish'); q.restT = rand(...ROB.rest) / on; snd.splash(.3 * (1 - G.d / ROB.seen)); } }
  }
  const lived = P.stats.lived?.[P.gen - 1] || 0; if (calmNow() && !staged && !carriers.length && lived > ROB.first && P.mode === 'ground' && !P.swim && light > .4 && !raiders.length && !raptors.length && !kinHunt() && !rexes.some(r => r.mode !== 'roam') && !grounds.some(G => G.mood) && test.hunt.troo > 0 && hypot(P.pos.x - PLACES.start.x, P.pos.z - PLACES.start.z) > 60) { if ((passT -= dt * (P.food < ROB.poor ? 3 : 1)) < 0) passT = sendCarrier() ? rand(...ROB.pass) / on * (waste.on ? WASTE.pass : 1) : 5; }
  for (const r of [...carriers]) stepCarrier(r, dt);
  if (!staged && !waste.on && calmNow() && killDay !== P.day && (killT -= dt) < 0) { // a kill far away is replaced by a closer one once a day
    killT = 5; const far = () => fromKill(P.pos.x, P.pos.z); if (far() < ROB.kill) killDay = P.day; else { for (let i = 0; i < 12 && far() > ROB.kill; i++) newCarcass(); killDay = P.day; }
  }
  /* once in a life, when you first run short: where the others eat */
  if (rung().lack && P.food < 48 && P.mode === 'ground' && calmNow() && !talking() && !hunted()) firstTime('lack', 'Little to find here', rung().lack, 11);
}
NOTES.rob = ['Stealing food', 'Frigatebirds, gulls and skuas chase others until they let go of their catch, and herons and storks rob each other at the water. For a large animal with a long reach it saves a hunt. Whether Quetzalcoatlus was a thief as well, no fossil shows.'];
NOTE_HINT.rob = 'In the drylands, take food from an animal that has already caught it.';
FINDS.Events.push(FIND['e-rob'] = ['e-rob', 'Out of its mouth', 'Take a catch from an animal that holds it, or make it drop it and take it up.', group([flier({ hp: .6, stoop: .3 }, {}, .3), 0, 0, 0, .4], [critter('fish'), .5, .5, .9, .5])]);
