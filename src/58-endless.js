/* ───────── Endless play ─────────
   The other way to play: you stay the same animal after your eggs have hatched, in the same valley and with the same mate. Story play knows nothing of all this.
   P.play: 'endless', 'story', or '' in saves from before there was a choice. Those are played as a story and can be switched once.
   P.endless, kept with the life: v the valley it all belongs to, steps evolution steps you have not chosen yet, shells the nest your young left, brood the young that are still about, sites where you raised a clutch, seen you saw enough of a brood leave, banks how long you held each bank, mate which of the others is yours. */
const PLAYS = {
  story: { name: 'Story', what: 'When your eggs hatch, you live on as one of the young, generation after generation, each in a new valley.' },
  endless: { name: 'Endless', what: 'One long life. When your eggs hatch, you stay who you are, and your valley and your mate stay too.' },
};
let bornPlay = 'story';
/* two buttons, or more, of which one is chosen */
function drawPlays() {
  const box = $('plays'); box.textContent = ''; for (const [id, l] of Object.entries(PLAYS)) { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = l.name; b.setAttribute('aria-pressed', id === bornPlay); b.onclick = () => { bornPlay = id; for (const o of box.children) o.setAttribute('aria-pressed', o === b); $('playmsg').textContent = l.what; }; box.append(b); } $('playmsg').textContent = PLAYS[bornPlay].what;
}
/* the pause menu says how this life is played. A life from before the choice can be switched, once, after a second question */
let playAsk = false;
function drawPlay(ask = false) {
  playAsk = ask; const old = !P.play && !staged && !waste.on; $('s-pn').textContent = PLAYS[P.play || 'story'].name; $('b-long').hidden = !old; $('b-short').hidden = !ask; $('b-long').textContent = ask ? 'Yes, for good' : 'Switch to endless';
  $('s-pw').textContent = ask ? 'You stay this animal from now on, in this valley. You cannot switch back.' : yearWords();
}
$('b-long').onclick = () => { if (!playAsk) { drawPlay(true); $('b-short').focus(); return; } setEndless(); };
$('b-short').onclick = () => { drawPlay(); $('b-long').focus(); };
/* counts for the last save too, so that going back after a death keeps it */
function setEndless(sure) {
  if (P.play && !sure || staged) return; P.play = 'endless'; const s = readLife(slotNow); if (s) { s.p.play = 'endless'; writeLife(slotNow, s); } drawPlay(); $('pause').querySelector('.main').focus();
  if (s && hotOf({ ...s, tried: TRIED }) !== ERUPTS) { closePanel(); save(); travel(slotNow, VALLEY); } // the same valley again, with a quiet mountain
}
/* A story from before there was an ending (P.flags.older, set by grown()). In its last generation it is told once, and nothing happens until it has been answered. dt: called while you play such a life */
let askT = 5;
function askEnding(dt) {
  if (mode !== 'play') { askT = 5; return; } if (P.mode !== 'ground' || P.swim || talking() || asked() || hunted() || heave.on || dance || greet || P.fight || P.catch || P.hp < 20) return; if ((askT -= dt) > 0) return; askT = 5;
  const done = () => { delete P.flags.older; shut(); mode = 'play'; hits.clear(); snd.wake(); canvas.focus(); save(); };
  endPanel('The story has an ending now', `${P.name} is from before there was one. The line now ends in this generation, ${P.mate ? 'and as you have a mate, that will be soon' : 'some time after you have found a mate'}. You can stay in the story and see it. Or you change to endless play: the same animal in the same valley, and no end. You can't change back from there.`, null, [['Stay in the story', () => { done(); parting.look = 120; /* not in the same breath */ }, 'main'], ['Change to endless play', () => { done(); setEndless(true); }, 'quiet']]);
}

/* what belongs to an endless life, or null in a story. In another valley, from the test menu, nests and banks stay behind */
function longLife() {
  if (P.play !== 'endless') return null; const e = P.endless ||= { v: VALLEY, steps: 0, sites: {}, banks: {} }; if (e.v !== VALLEY) { e.v = VALLEY; e.banks = {}; delete e.brood; delete e.shells; delete e.from; delete e.through; delete e.told; delete e.fed; } return e;
}
function keepMate() { const e = longLife(), i = peers.indexOf(P.mateQ); P.mateI = P.mate && i >= 0 && i < 6 ? i : undefined; if (e) e.mate = P.mateI; }

/* ── the young ── Pterosaur hatchlings had well formed wings, so they are on their own soon. They climb out one after the other, stay about the nest and leave it over about a day, by daylight.
   climb: seconds between two that climb out, and how long one takes. leave: hours after hatching at which the first and the last one set off. gap: seconds between two at least. near: metres within which you see one off. far: metres from which nobody looks and they simply go.
   room: metres round the nest in which they walk about. call: seconds they stay with you after a call. hear: metres. bite: seconds a raider needs, tire: seconds until it gives up. bar: metres round you that a raider does not like to pass. up: seconds of spreading the wings before the start */
const YOUNG = { climb: [1.7, 4], leave: [1.5, 22], gap: 22, near: 130, far: 650, room: [2.4, 7], call: 14, hear: 70, bite: 1.1, tire: 75, bar: 4, up: 3.5 };
let brood = null; const fledged = []; // the young at the nest, and those in the air
/* n eggs hatched in the nest `old` */
function raise(n, old) {
  const e = longLife(), now = eggDay(), q = P.mateQ, look = () => { const sex = pick(['m', 'f']); return { sex, crest: Math.random() < .6 || !q ? P.crest : '#' + q.m.crest.getHexString(), body: pick(SEX[sex].bodies), marks: youngMarks(marksOf(P), q ? q.m.marks : newMarks()), k: START_SPAN / SPAN * rand(.92, 1.06) }; };
  const h = halfNow(); e.half = h ? halfWords(h) : ''; e.steps = min(e.steps, Math.ceil(ALL_STEPS - inherited())); if (inherited() + e.steps < ALL_STEPS) e.steps++; if (['isle', 'shore', 'shelf'].includes(old.site)) e.sites[old.site] = 1;
  { const soil = NESTS[old.site]?.soil || old.site; e.shells = { x: old.x, z: old.z, soil: EARTH[soil] ? soil : 'isle' }; }
  e.from ??= now; // from here on the years change
  const [a, b] = YOUNG.leave;
  e.brood = { x: old.x, z: old.z, site: old.site, n, seen: 0, all: Array.from({ length: n }, (_, i) => ({ ...look(), st: 0, leave: now + (n < 2 ? 4 : lerp(a, b, i / (n - 1))) / 24, raid: i === 1 ? 1 : i === 3 ? 2 : 0 })) };
  seatOld(); comeBrood(); brood.ask = 6; if (q && (q.mode !== 'ground' || !matesNear())) mateTo(old.x + 3.2, old.z + 2.2); say(n > 1 ? `${n} of 6 hatched` : 'One of 6 hatched', 'They climb out of the nest. Over the next day they fly off, one by one.', 6); newsT = G.uTime.value + 7; save();
}
/* the young are here, new or from the save. st: 0 still in the nest, 1 about it, 2 gone for good, 3 lost */
function comeBrood() { const b = longLife()?.brood; brood = b ? { x: b.x, z: b.z, site: b.site, role: 'guard', fed: .8, lean: 0, t: 0, gap: 8, ask: 0, call: 0, list: b.all.map((y, i) => ({ y, i })) } : null; }
const dropBody1 = r => { r.m?.dispose(); r.m = null; };
/* another life, or this one again from its save */
function calmYoung() {
  year.day = undefined; tour.clear(); dropGuest();   for (const r of [...(brood?.list || []), ...fledged]) dropBody1(r); fledged.length = 0; brood = null; if (P.play !== 'endless') return; comeBrood(); calmBanks();
  const q = P.mateQ; if (brood && q) { const x = brood.x + 3.5, z = brood.z + 2; q.mode = 'ground'; q.anchor = [x, z]; q.pos.set(x, max(heightAt(x, z), 0) + q.m.hs * q.k, z); q.spot = null; }
}
const about = () => brood.list.filter(r => r.y.st === 1 && r.m), raidOn = () => raiders.some(r => r.prey && !(r.flee > 0) || r.bit);
function bodyYoung(r, out) {
  const y = r.y, a = r.i * 2.4 + .7, R = out ? 0 : rand(2.4, 5); r.m = new Quetz(y); Object.assign(r, { pos: V3(brood.x + sin(a) * R, 0, brood.z + cos(a) * R), yaw: a, v: 0, wait: rand(0, 3), out: out ? 0 : 9, dir: a, spread: 0, call: 0, mode: 'walk', bank: 0, vy: 0 }); r.m.tm = rand(9);
}
const broodWords = () => {
  const b = P.endless.brood, l = b.all.filter(y => y.st < 2).length, gone = b.all.filter(y => y.st === 2).length, lost = b.all.filter(y => y.st === 3).length;
  return raidOn() ? 'A raider is after them. Stand in its way, strike it, or hold Q to scare it off.' : `${l} still here, ${gone} flown${lost ? `, ${lost} lost` : ''}. They leave by day. Press Q to call them to you, and keep raiders away.`;
};
function stepYoung(dt) {
  for (let i = fledged.length - 1; i >= 0; i--) if (!flyYoung(fledged[i], dt)) { dropBody1(fledged[i]); fledged.splice(i, 1); }
  const B = brood, b = P.endless?.brood; if (!B || !b) return; const now = eggDay(), d = hypot(P.pos.x - B.x, P.pos.z - B.z), awake = mode === 'play'; B.t += dt; B.gap -= dt; B.call = max(0, B.call - dt);
  if (P.call?.kind === 'attract' && P.call.t < .2 && d < YOUNG.hear) B.call = YOUNG.call;
  for (const r of B.list) {
    const y = r.y; if (!r.m && y.st < 2) { if (y.st === 1) bodyYoung(r); else if (B.t > 1 + r.i * YOUNG.climb[0]) { y.st = 1; bodyYoung(r, 1); if (d < 40) snd.squeal(); } break; } // one body in a frame
  }
  for (const r of B.list) if (r.m && r.y.st === 1) stepOne(r, dt, d);
  if (B.ask > 0 && awake && (B.ask -= dt) <= 0) { if (hunted() || dance || P.fight || P.hp <= 0) B.ask = 2; else if (P.endless.steps && openTraits().length) askStep(b); }
  // the next one to go
  const r = B.list.find(r => r.y.st < 2); if (!r) { endBrood(b); return; }
  if (r.y.st === 1 && r.m && now >= r.y.leave && light > .45 && awake && B.gap < 0 && !raidOn() && !r.up && !(B.ask > 0)) {
    if (d > YOUNG.far) { r.y.st = 2; flown(r.y); dropBody1(r); B.gap = 2; } else if (r.y.raid && d < YOUNG.near && test.hunt.troo > 0) { sendRaid(r.y.raid); r.y.raid = 0; B.gap = 12; } else { r.up = YOUNG.up; r.mode = 'up'; if (d < 60) snd.rustle(.5); }
  }
}
/* raiders that come for the young. The more forgiving the difficulty, the fewer */
function sendRaid(n) {
  const w = brood; n = min(n, NESTS[w.site]?.most?.[0] || 2, ease().raid > 1 ? 1 : 2); for (let i = 0; i < n; i++) { const r = new Dino('troo', rand(.95, 1.1)); put(r, ...raidFrom(w)); Object.assign(r, { hp: 1, flee: 0, t: 0, prey: 1 }); raiders.push(r); } snd.squeal();
}
function huntYoung(r, dt) {
  note('troo'); const l0 = about().filter(o => !o.held && !o.up); r.hunt = (r.hunt || 0) + dt; if (!l0.length || r.off1 || r.hunt > YOUNG.tire) { r.flee = 30; return; } let to = null, low = 1e9; for (const o of l0) { const d = hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z); if (d < low) { low = d; to = o; } }
  const you = P.mode === 'ground' && P.hp > 0 && hypot(P.pos.x - r.pos.x, P.pos.z - r.pos.z) < YOUNG.bar + 3 * kOf(), l = r.walk(dt, to.pos.x, to.pos.z, you ? 1.2 : 4.2, 4); if (l < 1.3) { r.v = 0; r.np = -.6; r.grab = (r.grab || 0) + dt; if (r.grab > YOUNG.bite) { r.bit = to; to.held = r; r.flee = 26; popup('It has one of your young. Strike it, or hold Q to scare it'); snd.squeal(); } } else { r.np = 0; r.grab = max(0, (r.grab || 0) - dt); }
}
/* whatever hits or frightens a raider makes it let go, and it does not come back */
function dropYoung(r) { if (r.prey) r.off1 = 1; const o = r.bit; if (!o) return; r.bit = null; o.held = null; o.pos.y = heightAt(o.pos.x, o.pos.z); popup('It lets go. Your young one is alive'); }
/* one of them on the ground */
function stepOne(r, dt, far) {
  const B = brood, m = r.m, p = r.pos, k = r.y.k;
  if (r.held) {
    const h = r.held; if (!raiders.includes(h)) { if (h.dead) dropYoung(h); else { r.y.st = 3; r.held = null; dropBody1(r); popup('A raider took one of your young', 4); return; } }
    if (r.held) { p.set(h.pos.x + sin(h.yaw) * .75, h.pos.y + .55, h.pos.z + cos(h.yaw) * .75); m.famp = .6; m.fph += dt * 20; m.spread = .5; m.pose(dt); m.put(p, h.yaw + 1.4, 0, 0, k); return; }
  }
  let want = 0, dir = r.yaw, tuck = 0, sleep = 0; r.out += dt; const foe = raiders.find(o => o.prey && !(o.flee > 0) && hypot(o.pos.x - p.x, o.pos.z - p.z) < 26), home = hypot(p.x - B.x, p.z - B.z);
  if (r.out < YOUNG.climb[1]) { dir = r.dir; want = .55; }
  else if (r.up) { r.up -= dt; dir = r.head ??= openAir(p); r.spread = 1; m.famp = damp(m.famp, .7, 5, dt); m.fph += dt * 15; if (r.up <= 0) { goOff(r, far); return; } }
  else if (foe || B.call > 0) { // to you, or to the nest where your mate stands
    const you = P.mode === 'ground' && P.hp > 0 && far < 45, a = r.i * 1.05, x = you ? P.pos.x + sin(a) * (1.4 + 2 * kOf()) : B.x + sin(a), z = you ? P.pos.z + cos(a) * (1.4 + 2 * kOf()) : B.z + cos(a), l = hypot(x - p.x, z - p.z); dir = atan2(x - p.x, z - p.z); want = l > .7 ? foe ? 3 : 1.8 : 0; if (!want) dir = you ? atan2(P.pos.x - p.x, P.pos.z - p.z) : r.yaw;
  } else if (light < .3) { const a = r.i * 1.05, x = B.x + sin(a) * .6, z = B.z + cos(a) * .6, l = hypot(x - p.x, z - p.z); if (l > .25) { dir = atan2(x - p.x, z - p.z); want = min(1, l); } else sleep = 1; }
  else { // about the nest: a few steps, a look round, now and then a stretch of the wings
    r.wait -= dt; if (!r.to && r.wait < 0) { const a = rand(TAU), R = rand(...YOUNG.room), x = B.x + sin(a) * R, z = B.z + cos(a) * R; if (heightAt(x, z) > .15) { r.to = [x, z]; r.wait = 9; } else r.wait = .2; }
    if (r.to) { const l = hypot(r.to[0] - p.x, r.to[1] - p.z); dir = atan2(r.to[0] - p.x, r.to[1] - p.z); want = home > YOUNG.room[1] + 3 ? 1.6 : .8; if (l < .4 || r.wait < 0) { r.to = null; r.wait = rand(2, 7); r.show = Math.random() < .45 ? rand(1.5, 3) : 0; want = 0; } }
  }
  r.show = max(0, (r.show || 0) - dt); if (!r.up) { r.spread = r.show > 0 ? .9 : 0; m.famp = damp(m.famp, r.show > 0 ? .5 : 0, 5, dt); if (m.famp > .02) m.fph += dt * 12; }
  const e = angDiff(r.yaw, dir); r.yaw += clamp(e, -1, 1) * min(1, 5 * dt); r.v = damp(r.v, abs(e) < 1 ? want : want * .3, 5, dt); const nx = p.x + sin(r.yaw) * r.v * dt, nz = p.z + cos(r.yaw) * r.v * dt; if (heightAt(nx, nz) > .05) { p.x = nx; p.z = nz; } else r.to = null;
  const R = hypot(p.x - B.x, p.z - B.z); p.y = heightAt(p.x, p.z) + (R < 1.9 ? R < .8 ? .06 : .36 * smooth(1.9, 1.15, R) * smooth(.75, 1.1, R) : 0); // over the rim of the nest
  m.air = damp(m.air, 0, 6, dt); m.sleep = damp(m.sleep, sleep, 1.5, dt); m.spread = damp(m.spread || 0, r.spread, 5, dt); m.stoop = damp(m.stoop, 0, 5, dt); m.hp = damp(m.hp, sleep ? 0 : r.show > 0 ? .5 : .15 * sin(m.tm * .9 + r.i), 4, dt); m.hy = damp(m.hy, sleep ? 0 : .6 * sin(m.tm * .7 + r.i * 2), 4, dt); drawYoung(r, dt, 0);
}
function drawYoung(r, dt, pitch) {
  const m = r.m, k = r.y.k, d = camera.position.distanceTo(r.pos); m.spd = r.v / k; m.wamp = damp(m.wamp, r.mode === 'air' ? 0 : smooth(.05, .4, r.v), 6, dt); m.wph += dt * (.55 + .2 * m.spd) / 1.15 * min(1, m.wamp * 3); m.bank = r.bank; m.g.visible = d < 420; if (!m.g.visible) return;
  r.acc = (r.acc || 0) + dt; if (r.acc > (d < 30 ? 0 : d < 90 ? .04 : .1)) { m.pose(r.acc); r.acc = 0; } T3.copy(r.pos); T3.y += r.mode === 'air' ? 0 : m.hs * k; m.put(T3, r.yaw, pitch, r.bank, k);
}
/* where the land lies lowest: over the water, if there is any */
function openAir(p) { let best = 0, low = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; let h = Math.random() * 2; for (const d of [15, 40, 90, 170, 280]) h += max(heightAt(p.x + sin(a) * d, p.z + cos(a) * d), 0); trunksNear(p.x + sin(a) * 14, p.z + cos(a) * 14, 6, () => { h += 30; }); if (h < low) { low = h; best = a; } } return best; }
function goOff(r, far) {
  const b = P.endless.brood, B = brood; r.up = 0; r.y.st = 2; flown(r.y); r.mode = 'air'; r.t = 0; r.pos.y += r.m.hs * r.y.k; r.vy = 2.6; r.v = 5; fledged.push(r); B.gap = YOUNG.gap; const left = b.all.filter(y => y.st < 2).length;
  if (far < YOUNG.near && P.hp > 0) { b.seen++; snd.flap(.35); if (left) popup(b.all.filter(y => y.st === 2).length === 1 ? 'The first of your young flies off' : `Another one flies off. ${left} still here`, 3.5); }
}
/* in the air: away low over the open side, then up and out of sight. False once it is gone */
function flyYoung(r, dt) {
  const m = r.m, p = r.pos; r.t += dt; const turn = .22 * sin(r.t * .5 + r.i) * smooth(2, 7, r.t); r.yaw += turn * dt; r.bank = damp(r.bank, -turn * 1.6, 3, dt); r.v = damp(r.v, 12, .5, dt); const ground = max(heightAt(p.x, p.z), heightAt(p.x + sin(r.yaw) * 25, p.z + cos(r.yaw) * 25), 0); r.vy = damp(r.vy, clamp((ground + 5 + min(60, r.t * 2.2) - p.y) * .5, -1, 4), 1.6, dt);
  p.x += sin(r.yaw) * r.v * dt; p.z += cos(r.yaw) * r.v * dt; p.y = max(p.y + r.vy * dt, ground + .4); m.air = damp(m.air, 1, 7, dt); m.spread = 0; m.sleep = 0; m.load = 1; m.famp = damp(m.famp, r.t < 9 || sin(r.t * .8) > -.2 ? .8 : .1, 3, dt); m.fph += dt * TAU * 2.6; drawYoung(r, dt, clamp(r.vy / 14, -.3, .4)); return r.t < 70 && camera.position.distanceTo(p) < 460;
}
/* everyone has left */
function endBrood(b) {
  const e = P.endless, flew = b.all.filter(y => y.st === 2).length, enough = b.seen >= Math.ceil(b.n / 2); if (enough) e.seen = 1; delete e.brood; brood = null; for (const r of raiders) if (r.prey) r.flee = 30; snd.chime(1);
  say(flew ? 'Your young have left' : 'You lost your young', flew ? `${flew} of ${b.n} flew off. You and your mate can nest again.` : 'You and your mate can nest again.', 7); newsT = G.uTime.value + 7; if (P.hp > 0 && P.mode === 'ground') save();
}

/* ── one evolution step for yourself, for each clutch, until the tree is full ── */
function takeStep(t) { if (!(P.endless?.steps > 0)) return; P.traits = withStep(t); P.endless.steps = min(P.endless.steps - 1, Math.ceil(ALL_STEPS - inherited())); save(); }
function askStep(b) {
  const back = () => { shut(); mode = 'play'; hits.clear(); snd.wake(); canvas.focus(); };
  endPanel('A step for yourself', `${b.n} of 6 hatched, and you stay who you are. Choose one step now, or later in the pause menu under Evolution.${longLife()?.half || ''}`, t => { takeStep(t); back(); say(stepName(t), stepGain(t), 6); }, [['Choose later', back, 'quiet']]);
}
const openSteps = () => longLife()?.steps > 0 && openTraits().length > 0;

/* ── banks ── In endless play an owner you drive off stays away longer each time, and the days add up. days: at most. goal: days for the task */
const HOLD = { days: 2, goal: 5 };
function ownBank(G) { const e = longLife(); if (!e) return BANK.yours; const b = e.banks[G.i] ||= { n: 0, held: 0 }; b.n++; b.at = eggDay(); b.free = b.at + min(HOLD.days, BANK.yours * b.n); return b.free - b.at; }
const heldDays = () => Math.max(0, ...Object.values(longLife()?.banks || {}).map(b => b.held));
function stepBanks() {
  const now = eggDay(); for (const i in P.endless.banks) { const b = P.endless.banks[i]; if (!(b.at < b.free)) continue; b.held += max(0, min(now, b.free) - b.at); b.at = min(max(now, b.at), b.free); if (b.at >= b.free && b.held < HOLD.goal - 1e-6 && taskNow()?.id === 'bank') say('The owner comes back to your bank', 'Drive it off again. It stays away longer each time.', 6); }
}
/* after a reload: whoever you drove off is still away */
function calmBanks() { const e = longLife(), now = eggDay(); for (const G of grounds) { const b = e.banks[G.i], q = G.q; if (!b || !(b.free > now) || q.mated) continue; G.free = b.free; const t = thermals[G.i % thermals.length]; Object.assign(q, { mode: 'air', up: 0, vy: 0, v: 17, th: t, t: 90, anchor: null, dest: null, spot: null, site: 'air' }); q.pos.set(t.x + 60, max(heightAt(t.x, t.z), 0) + 180, t.z); q.m.air = 1; } }
const freeBanks = () => grounds.filter(G => !G.q.mated);

/* ── tasks ── One at a time, in the place of the goals, once those are through. None of them has to be done, and none has a time limit. [title, text, done] */
const SITE3 = ['isle', 'shore', 'shelf'], raised = () => longLife()?.sites || {}, raisedAt = k => taskNow()?.id === 'sites' && !!raised()[k];
const TASKS = [
  { id: 'seen', 0: 'See your young off', 1: () => 'Nest again, and stay close when the young leave the nest. At least half of them should get away safely.', done: e => e.seen },
  { id: 'sites', 0: 'Three nest sites', 1: () => { const l = SITE3.filter(k => !raised()[k]).map(k => NESTS[k].name); return `Raise a clutch at each of the three nest sites. Still to do: ${l.join(l.length > 2 ? ', ' : ' and ')}.`; }, done: e => SITE3.every(k => e.sites[k]) },
  { id: 'bank', 0: 'A bank of your own', 1: () => `Walk up to the owner of a bank and hold Q to scare it off. ${heldDays() ? `You have held one for ${(floor(heldDays() * 10) / 10).toFixed(1)} of ${HOLD.goal} days.` : `Hold one for ${HOLD.goal} days. They need not be in a row.`}`, done: () => heldDays() >= HOLD.goal - 1e-6, can: () => freeBanks().length > 0 },
  { id: 'feast', 0: 'A feast before the eggs', 1: (e = P.endless) => `Bring your mate a catch of at least ${CARRY.grand} food in your bill, a large fish or an opened turtle, and lay within a day.${e.fed && eggDay() - e.fed < FEAST ? ' It has eaten. Now nest.' : ''}`, done: e => e.feast },
  { id: 'tour', 0: 'Across the valley in one flight', 1: () => `Pass ${TOUR} landmarks without coming down. ${tour.size ? `${tour.size} so far on this flight.` : 'Eat and drink first. Warm air carries you from one to the next.'}`, done: e => e.tour },
  { id: 'years', 0: 'Good years and bad', 1: (e = P.endless) => `Live through a drought and through ash in the same valley. ${['dry', 'ash'].filter(k => !throughIt(e, k)).map(k => ({ dry: 'the drought', ash: 'the ash' }[k])).join(' and ').replace(/^t/, 'T')} ${['dry', 'ash'].every(k => !throughIt(e, k)) ? 'are' : 'is'} still to come or not over yet.`, done: e => throughIt(e, 'dry') && throughIt(e, 'ash'), can: e => !!e.from },
];
const taskNow = () => { const e = longLife(); return e && P.goal >= GOALS.length ? TASKS.find(t => !e.done?.[t.id] && (!t.can || t.can(e))) : undefined; };
/* where the mark on the compass points: your own bank, or the nearest one */
function taskSpot() { if (trickNow()) return carcass.meat > 0 ? carcass.d.pos : null; if (taskNow()?.id !== 'bank' || nest || brood) return null; const b = P.endless.banks, far = G => hypot(G.x - P.pos.x, G.z - P.pos.z); return freeBanks().sort((a, c) => (b[c.i]?.held || 0) - (b[a.i]?.held || 0) || far(a) - far(c))[0]; }
const taskDone = { seen: ['Off they go', 'Your young are on their own now.'], sites: ['You know them all', 'You raised a clutch at each of the three nest sites.'], bank: ['Your bank', 'You held it for five days. The others know you now.'], feast: ['Well fed', 'Your mate begins the nest with a full belly.'], tour: ['All in one flight', 'Six landmarks, and not once on the ground.'], years: ['Good years and bad', 'You have seen the valley yellow, green and grey, and you are still here.'] };
/* a day in which the feast counts. The landmarks passed since you last stood on the ground */
const FEAST = 1, TOUR = 6, tour = new Set(), throughIt = (e, k) => (e.through?.[k] || 0) >= YEARS[k];
function stepTour() {
  if (P.mode !== 'air') { tour.clear(); return; } if (P.endless.done?.tour) return;
  for (const [k, p] of Object.entries(PLACES)) if (!tour.has(k) && hypot(P.pos.x - p.x, P.pos.z - p.z) < 260 + min(P.agl || 0, 300)) { tour.add(k); if (taskNow()?.id === 'tour') popup(`${p.name}. ${min(tour.size, TOUR)} of ${TOUR}`, 3); if (tour.size >= TOUR) P.endless.tour = 1; }
}
function stepTasks() {
  if (nest || mode !== 'play' || G.uTime.value < newsT) return; const t = taskNow(); if (!t || !t.done(P.endless)) return; (P.endless.done ||= {})[t.id] = 1; snd.chime(1); newsT = G.uTime.value + 7; say(...taskDone[t.id], 6); if (P.mode === 'ground') save();
}
function stepEndless(dt) { stepYears(dt); stepYoung(dt); stepReturn(dt); if (!longLife()) return; stepTour(); stepTrick(dt); if (nest && P.endless.fed && eggDay() - P.endless.fed < FEAST) P.endless.feast = 1; stepBanks(); stepTasks(); }
