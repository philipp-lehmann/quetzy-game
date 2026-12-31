/* ───────── Fighting back ─────────
   A strike always frightened small hunters off. Now it hurts them too. Courage (hp) and life are two things: a hurt animal runs, limping, and dies only if you follow it and strike again.
   Its body stays where it falls, and you can eat it. Driving it off is worth as much to your nest.
   life: strikes it takes at five metres of span. food: what its body gives. blow: your strength against your span, as [metres, strength]: below the first a strike only startles.
   open: how much more a strike does while a raptor picks itself up after a leap, slip: how many seconds that takes. lame: how slow a badly hurt one still is.
   Two larger ones take a trick. A pachycephalosaur is open to you only while it is dazed, after running into a tree. A crocodilian can be hurt on dry land, and only its head is soft.
   daze: seconds after the tree. body: what a strike behind the head of a crocodilian is worth. scared: below this share of its life a pachycephalosaur runs. heal: seconds until all wounds are gone.
   snap: a crocodilian on land snaps back, as [chance, seconds of warning, metres it reaches further, damage to a flapling, to a full-grown animal].
   back: days until another one lives in its place. lie: seconds a body stays, sink: seconds until it is gone, most: bodies at once. */
const FIGHT = { life: { troo: 2, sauro: 4, pachy: 7, croc: 8 }, food: { troo: 26, sauro: 20, pachy: 60, croc: 45 }, blow: [[4, .5], [5, 1], [8, 2]], open: 2, slip: 1, lame: .5, daze: 6, body: .3, scared: .6, heal: 150, snap: [.6, .6, .7, 34, 16], back: 1, lie: 300, sink: 7, most: 5 };
const PREYNAME = { troo: ['troodontid', 'troodontids'], sauro: ['raptor', 'raptors'], pachy: ['pachycephalosaur', 'pachycephalosaurs'], croc: ['crocodilian', 'crocodilians'], toro: ['Torosaurus', 'Torosaurus'] }, slain = []; // slain: the bodies
test.use.blow = 1; TESTS['How strong you are'] = [factor(test.use, 'blow', 'Your strikes against hunters')];
function blowNow() {
  const s = span(), B = FIGHT.blow; if (s < B[0][0]) return 0; let i = 1; while (i < B.length - 1 && s > B[i][0]) i++;
  return lerp(B[i - 1][1], B[i][1], clamp((s - B[i - 1][0]) / (B[i][0] - B[i - 1][0]))) * test.use.blow;
}
/* how many of a kind you have killed within the last day. Nobody has taken their place yet */
const missing = kind => { const t = P.flags.slain?.[kind], now = eggDay(); return t ? t.filter(d => now >= d && now - d < FIGHT.back).length : 0; };
/* your strike lands on a troodontid or a raptor */
function strikeHunter(c) {
  const open = c.slip > 0, b = blowNow() * (open ? FIGHT.open : 1), full = FIGHT.life[c.kind]; snd.squeal(); dropYoung(c); if (c.egg) { c.egg = 0; if (nest) nest.eggs++; }
  if (c.pack) packStruck(c); c.hp--; c.flee = c.hp > 0 ? 2.5 : 30; c.slip = 0; wear(c, b);
}
/* takes b from its life. True if that was the end of it */
function wear(c, b) {
  if (!b) return false; const full = FIGHT.life[c.kind]; c.life = (c.life ?? full) - b; snd.thud(.3); scratch(c); if (c.life <= 0) { slay(c); return true; }
  const left = c.life / full; c.lame = lerp(FIGHT.lame, .85, left); if (!c.told2) { c.told2 = 1; popup(left > .5 ? 'It is hurt' : 'It limps'); hint('limps', 'A hurt hunter is slow. Follow it and strike again, or let it go.', 60); } return false;
}
/* wounds close again if you leave it alone */
function healUp(dt) { for (const l of [pachys, crocs, troos]) for (const r of l) if (r.life !== undefined) { const full = FIGHT.life[r.kind]; r.life += full / FIGHT.heal * dt; if (r.life >= full) { r.life = undefined; r.lame = 0; r.told2 = 0; } else r.lame = lerp(FIGHT.lame, .85, r.life / full); } }

/* ── the dome-headed ones ── */
const openPachys = () => pachys.filter(r => r.dazed > 0 || r.life !== undefined); // only these can be aimed at
function strikePachy(r) {
  if (!blowNow()) { popup('It does not even notice'); return; } snd.growl(.4); r.angry = 0;
  if (!wear(r, blowNow() * (r.dazed > 0 ? 1 : .5)) && !(r.dazed > 0) && r.mode === 'graze') r.cool = max(r.cool, 1);
}
function daze(r) { r.dazed = FIGHT.daze; r.angry = 0; if (P.mode === 'ground' && r.pd < 40) hint('dazed', 'It is dazed. Strike now, before it clears its head.', 30); }
/* true while it is dazed, or running from you */
function pachyHurt(r, dt, d, dir) {
  const p = r.pos;
  if (r.dazed > 0) { r.dazed -= dt; r.v = damp(r.v, 0, 5, dt); r.np = damp(r.np, -.55 + .1 * sin(r.tm * 2.3), 4, dt); r.ny = damp(r.ny, .5 * sin(r.tm * 1.7), 4, dt); r.yaw += .25 * sin(r.tm * 1.3) * dt; if (r.dazed <= 0) { r.ny = 0; r.cool = max(r.cool, 2); } return true; }
  if (r.life === undefined || r.life > FIGHT.life.pachy * FIGHT.scared || d > 45 || r.mode === 'charge' || P.hp <= 0) return false;
  r.mode = 'graze'; r.np = damp(r.np, 0, 4, dt); r.walk(dt, p.x - sin(dir + (r.veer || 0)) * 20, p.z - cos(dir + (r.veer || 0)) * 20, 5.6, 2.2); return true;
}

/* ── crocodilians on land ── */
const HEADP = V3();
/* where a strike goes: the middle of an animal, or the head of a crocodilian on land if that is closer to you */
function aimAt(c) {
  if (c.kind !== 'croc' || !ashore(c)) return c.pos; const p = c.pos, x = p.x + sin(c.yaw) * 1.5 * c.k, z = p.z + cos(c.yaw) * 1.5 * c.k; return hypot(P.pos.x - x, P.pos.z - z) < hypot(P.pos.x - p.x, P.pos.z - p.z) + .3 ? HEADP.set(x, p.y, z) : p;
}
const ashore = r => heightAt(r.pos.x, r.pos.z) > -.15;
function strikeCroc(r) { // false: it is in the water, where nothing has changed
  if (!ashore(r) || !blowNow()) return false; const head = aimAt(r) !== r.pos;
  if (!head) hint('hide', 'Its back is armour. Aim for the head, and watch the jaws.', 25); snd.rasp(.7); if (wear(r, blowNow() * (head ? 1 : FIGHT.body))) return true;
  if (r.mode !== 'lunge') { r.mode = 'back'; r.t = 6; r.cool = 15; } if (head && !(r.snap > 0) && Math.random() < FIGHT.snap[0]) { r.snap = FIGHT.snap[1]; snd.hiss(.7); } return true;
}
/* true while it turns on you, mouth open */
function crocSnap(r, dt) {
  if (!(r.snap > 0)) return false; const p = r.pos, dx = P.pos.x - p.x, dz = P.pos.z - p.z, dir = atan2(dx, dz), [, T, far, young, old] = FIGHT.snap; r.snap -= dt; r.jawA = damp(r.jawA, 1, 14, dt); r.np = damp(r.np, .22, 9, dt); r.v = damp(r.v, 0, 8, dt); r.yaw += clamp(angDiff(r.yaw, dir), -1.5 * dt, 1.5 * dt);
  if (r.snap <= 0) { r.snap = 0; r.np = 0; snd.chomp(); if (P.mode === 'ground' && P.hp > 0 && P.invul <= 0 && abs(angDiff(r.yaw, dir)) < .6 && hypot(dx, dz) < 1.75 * r.k + .75 * kOf() + far) { hurt(lerp(young, old, P.grow), 'A crocodilian bit you on the bank'); P.invul = max(P.invul, 1); } }
  r.step(dt); return true;
}
/* a dark mark where the beak went in */
function scratch(d) {
  const a = d.f.geo.attributes.color, { n, m, o } = d.f.d[0], j0 = round(n * rand(.4, .62)), i0 = round(m * rand()), raw = C3('#4a1f1a');
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = 0; i <= m; i++) { const far = min(abs(i - i0), m - abs(i - i0)) / m * 5 + abs(j - j0) * .45, f = .8 * (1 - smooth(.3, 1.2, far)), q = (o + clamp(j, 0, n - 1) * (m + 1) + i) * 3; a.array[q] = lerp(a.array[q], raw.r, f); a.array[q + 1] = lerp(a.array[q + 1], raw.g, f); a.array[q + 2] = lerp(a.array[q + 2], raw.b, f); }
  a.needsUpdate = true;
}
/* by: the animal that did it, if it was not you */
function slay(c, by) {
  const list = { troo: raiders.includes(c) ? raiders : troos, sauro: raptors, pachy: pachys, croc: crocs, rex: rexes, rexy: rexes }[c.kind], i = list.indexOf(c); if (i >= 0) list.splice(i, 1); if (c.kind === 'sauro') raptorWait = rand(80, 150);
  const home = HERDS[c.kind]?.home(c); if ((home || c.kind === 'rexy') && !c.placed) lost.push({ kind: c.kind, home: home || c.home, at: eggDay() }); if (c.pack) c.pack.shy = eggDay() + PACK.shy; if (c.kind === 'pachy') c.herd.wait = 90;
  slain.push({ d: c, kind: c.kind, food: FIGHT.food[c.kind], full: FIGHT.food[c.kind], t: 0, end: 0, by: by ? 1 : 0 }); if (slain.length > FIGHT.most) dropBody(slain.shift());
  Object.assign(c, { dead: .01, v: 0, lame: 0, dazed: 0, snap: 0, sit: 0, doze: 0, ny: 0, rear: 0, sw: 0, tm0: c.tm }); dust.puff(c.pos.x, max(c.pos.y, 0) + .1, c.pos.z, 8, { spread: .5, v: 1.2, size: .4, water: c.pos.y < -.05 });
  const s = (P.flags.slain ||= {}), k = (P.stats.kills ||= {}); s[c.kind] = [...(s[c.kind] || []).filter(d => eggDay() - d < FIGHT.back), eggDay()];
  if (by) { if (hypot(c.pos.x - P.pos.x, c.pos.z - P.pos.z) < 90) say(`${BIGNAME[by.kind]} killed a ${PREYNAME[c.kind][0]}`, 'A free meal, if you dare. Hold E beside it to eat.', 5); return; }
  k[c.kind] = (k[c.kind] || 0) + 1;
  say(`You killed a ${PREYNAME[c.kind][0]}`, k[c.kind] > 1 ? '' : 'Hold E beside it to eat.', 4); P.flags.hunted = 1; note('fight'); find({ troo: 'e-fight', sauro: 'e-turned', pachy: 'e-dome', croc: 'e-bank' }[c.kind]);
  if (!nest) for (const r of raiders) if (hypot(r.pos.x - c.pos.x, r.pos.z - c.pos.z) < 30) { r.flee = max(r.flee, 9); r.t = rand(8, 14); } // the others have seen it
}
const dropBody = b => { scene.remove(b.d.g); b.d.f.geo.dispose(); };
const clearSlain = () => { while (slain.length) dropBody(slain.pop()); while (lost.length) comeBack(lost.pop()); for (const r of [...pachys, ...crocs, ...troos, ...toros, ...rexes]) { r.life = undefined; r.lame = r.dazed = r.snap = r.reel = r.sore = 0; if (r.bait) r.meal = 0; r.bait = r.foe = r.ear = null; r.roused = r.hark = r.deaf = r.spyFor = r.bursts = 0; r.spy = null; } };
/* another one moves in a day later, where you can't see it arrive */
const lost = []; let lostT = 0;
const comeBack = l => l.kind === 'rexy' ? addYoungRex() : HERDS[l.kind].list.push(HERDS[l.kind].make(l.home));
function stepLost(dt) {
  if ((lostT -= dt) > 0) return; lostT = 2; for (let i = lost.length - 1; i >= 0; i--) { const l = lost[i], h = l.home.home || l.home, now = eggDay(); if (now < l.at) l.at = now; if (now - l.at >= FIGHT.back && hypot(h[0] - P.pos.x, h[1] - P.pos.z) > 170) { comeBack(l); lost.splice(i, 1); } }
}
function stepSlain(dt) {
  healUp(dt); stepLost(dt);
  for (let i = slain.length - 1; i >= 0; i--) {
    const b = slain[i], d = b.d, eaten = 1 - clamp(b.food / b.full); b.t += dt; if (d.dead < 1) { d.dead = min(1, d.dead + dt * (1.2 + d.dead * 3)); if (d.dead === 1) { snd.thud(.25); d.jawA = .35; } }
    d.np = damp(d.np, -.45, 5, dt); d.tm = d.tm0; if (abs(eaten - (b.shown || 0)) > .04 || eaten === 1 && b.shown < 1) { b.shown = eaten; d.slim = lerp(1, .55, eaten); d.c.sp.forEach((q, j) => { const w = j > 1 && j < d.c.neck + 1 ? lerp(1, .5, eaten) : 1; d.rx[j] = q.rx * w; d.ry[j] = q.ry * w; }); d.posed = 0; }
    if (b.food <= 0 || b.t > FIGHT.lie) b.end += dt; d.step(dt); d.g.position.y -= .9 * smooth(0, FIGHT.sink, b.end); if (b.end > FIGHT.sink || b.t > 40 && d.d > 500) { dropBody(b); slain.splice(i, 1); }
  }
}
/* eating it, bite by bite */
const mealAt = () => { const k = kOf(); let best = null, low = 1.4 + 2.6 * k; for (const b of slain) if (b.food > 0 && b.d.dead === 1) { const d = hypot(b.d.pos.x - P.pos.x, b.d.pos.z - P.pos.z) - (FIGHT.food[b.kind] > 40 ? .9 : 0); if (d < low) { low = d; best = b; } } return best; };
function eatSlain(dt) { const b = P.meal; if (!b) return; const m = min(b.food, (FIGHT.food[b.kind] > 40 ? 7 : 5.5) * dt); b.food -= m; eat(m); markMeal('carcass'); if (b.by) { spoils(m); find('e-free'); way('scav', 'carcass', m / TALLY.food, m); } if (P.holdT > .9) { P.holdT = 0; snd.peck(); } if (b.food <= 0) say('Nothing left', '', 2); }
const killWords = s => { const k = Object.entries(s?.kills || {}).filter(([id]) => PREYNAME[id]); return k.length ? k.map(([id, n]) => `${n} ${PREYNAME[id][n > 1 ? 1 : 0]}`).join(' and ') : ''; };
/* its place in the lists */
NOTES.fight = ['A fair fight', 'Studies see animals like Quetzalcoatlus as stalkers of small prey, which they swallowed whole. The jaws were poorly suited to anything large that struggles. Hunters of 35 kilos are at the upper end of what is thinkable, so killing them is a guess. Hatzegopteryx, a stocky relative from Romania with a short, strong neck, may have taken larger prey. Grown dome-heads and crocodilians are really out of reach, so the game asks for a tree or dry land.', 'wn', 'hatz'];
LINK.hatz = ['Its discoverers on Hatzegopteryx', 'https://blogs.scientificamerican.com/tetrapod-zoology/some-azhdarchid-pterosaurs-were-robust-necked-top-tier-predators/'];
const lying = (kind, o) => () => { const [g, off] = animal(kind, o)(), top = new THREE.Group(); g.rotation.z = 1.35; top.add(g); return [top, off]; };
FINDS.Events.push(FIND['e-fight'] = ['e-fight', 'Fair fight', 'Kill a troodontid. Hurt ones limp.', group([lying('troo', { np: -.45, jaw: .35 }), 0, 0, 0], [flier({ stoop: .5 }, {}, .3), -1.1, 0, -.5, 1])]);
FINDS.Events.push(FIND['e-turned'] = ['e-turned', 'The tables turned', 'Kill the raptor that follows you. After a leap it needs a moment to get up.', lying('sauro', { np: -.45, jaw: .35 })]);
FINDS.Events.push(FIND['e-dome'] = ['e-dome', 'Harder than wood', 'Kill a pachycephalosaur. Let it run into a tree first.', lying('pachy', { np: -.45 })]);
FINDS.Events.push(FIND['e-bank'] = ['e-bank', 'Out of its element', 'Kill a crocodilian on dry land.', animal('croc', { jaw: .8 })]);
