/* ───────── 16a. Male and female, and two parents at one nest ───────── */
const SEX = {
  m: { name: 'Male', what: 'Tall, bright crest and a coloured throat. Blue-grey body.', bodies: ['#4f5b6c', '#59606e', '#565a70', '#4c6168'] },
  f: { name: 'Female', what: 'Low, dull crest and a pale throat. Brown body, broader hips.', bodies: ['#7b6551', '#6e5d50', '#857058', '#746a58'] },
};
const other = s => s === 'm' ? 'f' : 'm', suitor = q => q.sex !== P.sex && !q.mated;
const myLook = () => ({ crest: P.crest, sex: P.sex, body: P.body || SEX[P.sex].bodies[0], marks: P.marks = marksOf(P) });
/* choose who hatches; go(sex) starts the life */
let bornGo = null, bornKind = [];
function chooseSex(go) {
  bornGo = go; bornLevel = 'normal'; bornPlay = 'story'; drawLevels(); drawPlays(); const box = $('bornlist'); box.textContent = ''; bornKind = ['f', 'm'].map(sex => {
    const crest = pick(CRESTS), body = pick(SEX[sex].bodies), marks = newMarks(), b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('span'), c = shoot(flier({ hy: .35 }, { sex, crest, body, marks })); n.textContent = SEX[sex].name; s.textContent = SEX[sex].what; c.setAttribute('aria-hidden', 'true'); b.append(c, n, s); b.onclick = () => { snd.init(); $('born').hidden = true; openId = null; bornGo({ sex, crest, body, marks, level: bornLevel, play: bornPlay }); }; box.append(b); return b;
  }); openPanel('born'); bornKind[0].focus({ preventScroll: true }); $('born').scrollTop = 0;
}

/* ── the nest: one guards, one hunts, and you can swap ──
   role: 'coming' (mate still on its way), 'guard' (mate at the nest, you are free), 'hunt' (mate away, you guard). fed runs down while it guards */
const NEST_T = 150, GUARD_T = 80;
function mateToNest() { mateTo(nest.x + 3.2, nest.z + 2.2); }
function matesNear() { const q = P.mateQ, w = nest || brood; return q && q.mode === 'ground' && hypot(q.pos.x - w.x, q.pos.z - w.z) < 34; }
/* it says goodbye first */
function sendMate() { if (greet) return; if (mayGreet(P.mateQ)) startGreet(P.mateQ, GREET.bye, sendOff); else sendOff(); }
function sendOff() { const q = P.mateQ; if (!nest || !q) return; nest.role = 'hunt'; nest.away = NESTS[nest.site].away; nest.back = 0; nest.called = 0; nest.swaps = (nest.swaps || 0) + 1; q.mode = 'air'; q.up = 4.5; q.vy = 7; q.v = 9; q.t = 999; q.dest = q.anchor = null; q.th = [...thermals].sort((a, b) => hypot(a.x - nest.x, a.z - nest.z) - hypot(b.x - nest.x, b.z - nest.z))[0]; snd.boom(.6, 1.15); say('Your mate goes hunting', 'You guard now. It comes back with food.', 4); find('e-swap'); }
function driveOff(r) {
  if (r.kind === 'mon') { peckLizard(r, 'mate'); return; }
  r.hp = 0; r.flee = 30; dropYoung(r); if (r.egg) { r.egg = 0; if (nest) { nest.eggs++; popup('The egg is back'); } } snd.squeal(); }
function stepNest(dt) {
  if (!nest || mode === 'dying') return; const q = P.mateQ; nest.t += dt * careSpeed(); nest.next -= dt * test.hunt.troo;
  if (nest.next < 0 && lizardRaid()) nest.next = 24 * ease().raid * NESTS[nest.site].raid; // the lizard takes the place of one of them
  // raids: far apart, two at a time, a third only towards the end
  if (nest.next < 0 && nest.t < nest.T - 10 && raiders.filter(r => !(r.flee > 0)).length < NESTS[nest.site].most[nest.t > nest.T * .65 && nest.role === 'guard' ? 1 : 0]) { nest.next = lerp(21, 14, nest.t / nest.T) * rand(.85, 1.2) * ease().raid * NESTS[nest.site].raid; const r = new Dino('troo', rand(.95, 1.15)); put(r, ...raidFrom()); Object.assign(r, { hp: 1, flee: 0, t: 0 }); raiders.push(r); if (!P.flags.raid) { P.flags.raid = 1; snd.squeal(); } }
  if (q) {
    if (nest.role === 'coming' && matesNear()) { nest.role = 'guard'; nest.fed = 1; popup('Your mate takes the first watch'); }
    else if (nest.role === 'guard') { nest.fed = max(0, nest.fed - dt / GUARD_T); if (nest.fed < .3 && !nest.called) { nest.called = 1; snd.boom(.8, 1.15); q.show = 2; say('Your mate is hungry', 'Go to the nest and swap, so it can hunt.', 5); } }
    else if (nest.role === 'hunt') { nest.away -= dt; if (nest.away < 0 && !nest.back) { nest.back = 1; mateToNest(); } if (nest.back && matesNear()) { nest.role = 'guard'; nest.fed = 1; nest.back = 0; if (hypot(P.pos.x - nest.x, P.pos.z - nest.z) < 60) { eat(28); markMeal('gift'); say('Your mate is back', 'It brought food for you and takes over the watch.', 5); } else popup('Your mate is back at the nest'); snd.clatter(.5); } }
  }
  stepNestLook(dt); nestG.children.forEach((c, i) => { if (i) c.visible = i <= nest.eggs; }); if (nest.eggs <= 0 && !raiders.some(r => r.egg)) { nest = null; nestG.visible = false; say('The nest is empty', 'Lay again when you are ready.', 6); clearRaiders(); return; }
  if (nest.t > nest.T) { const n = nest.eggs, old = nest; if (nest.site === 'free') find('e-own'); nest = null; nestG.visible = false; clearRaiders(); hatch(n, old); }
}
/* the mate on watch, over the eggs or the young: meets each raider between it and the eggs. A hungry one is slow and misses more */
function guardNest(q, dt) {
  const w = nest || brood; if (!w || q !== P.mateQ || w.role !== 'guard' || !matesNear()) return false; if (greetPose(q, dt)) return true; const m = q.m, p = q.pos; q.hit = max(0, (q.hit || 0) - dt); q.cd = max(0, (q.cd || 0) - dt);
  let foe = null, fd = 30; for (const r of raiders) if (!(r.flee > 0) || r.egg || r.bit) { const d = hypot(r.pos.x - w.x, r.pos.z - w.z); if (d < fd) { fd = d; foe = r; } }
  { const r = lizardRaider(); if (r) { const d = hypot(r.pos.x - w.x, r.pos.z - w.z); if (d < min(fd, 16)) { fd = d; foe = r; } } }
  let tx, tz, look; if (foe) { const a = atan2(foe.pos.x - w.x, foe.pos.z - w.z), R = clamp(fd - 2.4, 2.4, 13); tx = w.x + sin(a) * R; tz = w.z + cos(a) * R; look = foe.pos; } else { const a = m.tm * .12; tx = w.x + sin(a) * 3; tz = w.z + cos(a) * 3; look = w.lean > 0 ? nestG.position : null; if (look) { tx = p.x; tz = p.z; } }
  const l = hypot(tx - p.x, tz - p.z), go = l > (foe ? .7 : 1.6), a = go ? atan2(tx - p.x, tz - p.z) : look ? atan2(look.x - p.x, look.z - p.z) : q.yaw; q.yaw += clamp(angDiff(q.yaw, a), -1, 1) * (foe ? 5 : 1.4) * dt; q.gv = go ? min(l * 1.6, foe ? lerp(3.4, 6.4, w.fed) : 1.3) * (abs(angDiff(q.yaw, a)) < 1 ? 1 : .25) : 0;
  if (foe) { const d = hypot(foe.pos.x - p.x, foe.pos.z - p.z); if (d < 4.2 && q.cd <= 0) { q.cd = lerp(3.4, 1.5, w.fed); q.hit = .4; q.yaw = atan2(foe.pos.x - p.x, foe.pos.z - p.z); snd.clatter(.5 * clamp(1 - p.distanceTo(P.pos) / 130)); if (Math.random() < lerp(.5, .95, w.fed)) driveOff(foe); } }
  const g = givenTo(q); if (g) q.gv = 0;
  m.stoop = damp(m.stoop, q.hit > 0 || w.lean > 0 && !foe || g && giftBow(g) ? 1 : foe && fd < 14 ? .35 : 0, 14, dt); m.jawA = q.hit > 0 ? .7 : foe && fd < 12 ? .35 : 0; m.spread = damp(m.spread || 0, foe && fd < 11 ? .3 : 0, 5, dt); m.hp = damp(m.hp, 0, 4, dt); m.hy = damp(m.hy, foe ? 0 : sin(m.tm * .6) * .7, 4, dt); return true;
}
function nestAct() { return nest && !greet && nest.role === 'guard' && nest.fed < .8 && matesNear() && hypot(P.pos.x - nest.x, P.pos.z - nest.z) < 7 + 3 * kOf() ? ['Swap: let your mate hunt', 'tap', sendMate] : null; }
function nestWords() { const s = Math.ceil(nest.T - nest.t), w = nest.role === 'guard' ? nest.fed > .3 ? 'Your mate is on watch. You are free to hunt.' : 'Your mate is hungry. Swap at the nest.' : nest.role === 'hunt' ? 'Your mate is hunting. Guard the nest.' : 'Your mate is on its way. Guard the nest.'; return `${nest.eggs} eggs, hatching in ${s} s. ${careWords()}${careWords() && ' '}${w}`; }
/* a word to say why nobody bows: two of the same sex */
let sexT = 0;
function stepFamily(dt) { sexT -= dt; if (sexT > 0 || !adult() || P.mate || P.mode !== 'ground' || dance) return; sexT = .5; const by = peers.filter(q => q.mode === 'ground' && q.pos.distanceTo(P.pos) < 13); if (by.length && !by.some(suitor)) { popup(P.sex === 'm' ? 'Another male. Look for a low crest' : 'Another female. Look for a tall crest'); sexT = 25; } }
