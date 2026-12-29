/* ───────── Cimi, the neighbour in the burrow ─────────
   One small mammal lives a few steps from where you hatched. It gets used to you, eats what you leave, and dives into its hole some seconds before a hunter reaches you. In each generation a descendant lives there. You may eat it: then the hole stays empty for this life, and nobody warns you.
   Nothing says so in words, and it is never needed. P.cimi is kept with the life: v the valley, at where you hatched, trust 0 to 1, day and got (trust won on that day), fed (day of the last gift), met (meetings), eaten (the day you ate it, or 0), hid (warnings so far).
   ring: metres from where you hatch at best, and at most. nest: metres to the middle of a nest site or a clutch. seen: metres from which it is there at all. near: metres within which your calm counts. calm: seconds of it for full trust, cap: most of that in one day. gift, crumb: trust for something you leave, once a day, and for a meal close by. scare: trust lost when you strike at it.
   show: trust from which it comes out of the hole, goes further, and eats beside you. roam: metres from the hole for each of these. run, trot: metres per second. sit: seconds it sits up before it runs. under: seconds in the hole after the danger has gone. names: meetings until you know it. quake: seconds before the mountain heaves. */
const CIMI = { ring: [10, 24], nest: 6.5, seen: 110, near: 17, calm: 230, cap: .4, gift: .25, crumb: .06, scare: .4, show: [.2, .5, .8], roam: [0, 3.5, 11, 24], run: 5.6, trot: 1.7, sit: .7, under: [6, 10], names: 3, quake: 5, food: 8 };
/* how quickly it takes to you in each climate, and how bold it is from the start. In dry years it is thinner and hungrier */
const CIMI_IN = { wet: [1.4, 0, 1], green: [1, 0, 1], drought: [1.1, .12, .9], dry: [1.1, .2, .84], ash: [1, .1, .88] }[CLIMATE_ID] || [1, 0, 1];
{
  const fur = C3('#54382a'), belly = C3('#cfb48e'), pale = C3('#fbf0d6'), dark = C3('#2e1d17'), earth = C3('#94784f'), damp1 = C3('#6d5439'), hole = C3('#0d0806'), ground1 = (x, y, z, k) => k.copy(damp1).lerp(earth, clamp(.62 + .22 * sin(x * 7 + z * 5) + .2 * sin(x * 13 - z * 17) + .3 * y));
  const body = [{ pts: [[0, .1, -.13, .012], [0, .1, -.1, .05, .056], [0, .115, -.02, .06, .066], [0, .125, .06, .046, .05], [0, .135, .115, .042, .044], [0, .125, .17, .022, .024], [0, .115, .215, .007]], n: 26, m: 12, col: (u, a, s, k) => k.copy(belly).lerp(fur, smooth(-.45, .05, a)).lerp(dark, .6 * smooth(.5, .7, u) * smooth(-.1, .2, a) * (1 - smooth(.35, .6, a))).lerp(pale, smooth(.5, .56, u) * smooth(.62, .8, a)) },
    { at: [0, .115, .216], r: [.009, .008, .007], col: C3('#7a3f3a'), m: 6, n: 4 }, { at: [.036, .18, .085], r: [.02, .024, .009], col: belly }, { at: [-.036, .18, .085], r: [.02, .024, .009], col: belly }, ...eye(.033, .15, .135, .0105, '#120c0a'),
    ...[[.047, .085], [-.047, .085], [.053, -.045], [-.053, -.045]].map(([x, z]) => ({ at: [x, .007, z + .012], r: [.013, .009, .024], m: 7, n: 5, col: pale })), ...spikes([[[.04, .08, .06, .015], [.045, 0, .08, .009]], [[-.04, .08, .06, .015], [-.045, 0, .08, .009]], [[.045, .08, -.07, .022], [.052, 0, -.05, .01]], [[-.045, .08, -.07, .022], [-.052, 0, -.05, .01]]], fur, 5)];
  const tail = [{ pts: [[0, 0, .02, .02], [0, -.012, -.12, .017], [0, -.02, -.27, .014], [0, .015, -.41, .011], [0, .08, -.5, .008], [0, .14, -.53, .004]], n: 24, m: 8, col: (u, a, s, k) => k.copy(fur).lerp(belly, .35 * smooth(0, -.7, a)).lerp(dark, .75 * smooth(.45, .75, sin(u * 58))).lerp(pale, smooth(.86, .9, u)) }];
  Object.assign(small, { cimiBody: bake(body), cimiTail: bake(tail), cimi: bake([...body, ...tail.map(t => ({ ...t, pts: t.pts.map(([x, y, z, ...r]) => [x, y + .1, z - .12, ...r]) }))]),
    // a low heap thrown up behind the hole, and what was scratched out in front of it
    burrow: bake([{ at: [0, -.05, -.36], r: [.74, .33, .6], m: 34, n: 20, col: ground1 }, { at: [.44, -.05, -.06], r: [.36, .19, .46], m: 26, n: 14, col: ground1 }, { at: [-.45, -.05, -.02], r: [.34, .17, .46], m: 26, n: 14, col: ground1 }, { at: [.05, -.035, .52], r: [.62, .06, .62], m: 30, n: 10, col: ground1 },
      { at: [0, .115, .1], r: [.19, .15, .09], m: 22, n: 14, col: hole }, { at: [0, .015, .2], r: [.15, .03, .16], m: 18, n: 8, col: hole }, ...Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, R = .45 + .5 * (i * .618 % 1), q = .014 + .022 * (i * .37 % 1); return { at: [sin(a) * R * .8, .012, .3 + cos(a) * R * .6], r: [q * 1.3, q, q], m: 7, n: 5, col: i % 3 ? earth : damp1 }; })]) });
}
KIND.cimi = { n: 'Small mammal', f: CIMI.food, v: CIMI.run, w: 0, hide: 0, s: 1.4, own: stepCimi, later: 9 }; // later: metres by which other animals come first for your eye and your beak
/* the hole. key: the life and valley it was worked out for, null while there is none. c: the animal while it is about */
const burrowUp = V3(0, 1, 0), burrow = { key: '', x: 0, z: 0, yaw: 0, ok: false, m: null, c: null, log: [] };

/* dry, open, level ground, clear of water, trunks, stones and nests */
function burrowFits(x, z) {
  const h = heightAt(x, z); if (h < .5 || abs(x) > PLAY - 40 || abs(z) > PLAY - 40 || hypot(...gradAt(x, z, 2)) > .25 || freshAt(x, z) || inBrook(x, z) || slabNear(x, z, 1.4)) return false;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R = i % 2 ? 1.2 : 2.6, q = heightAt(x + sin(a) * R, z + cos(a) * R); if (q < .32 || abs(q - h) > R * .27) return false; }
  if (Object.values(NESTS).some(n => hypot(n.x - x, n.z - z) < CIMI.nest) || dens.some(d => hypot(d.x - x, d.z - z) < 12) || colony && hypot(colony.x - x, colony.z - z) < 45) return false;
  let free = true; trunksNear(x, z, 3, () => { free = false; }); return free;
}
/* the same place each time for the same valley and the same place to hatch */
function burrowSpot(at) {
  const [X, Z] = bornSpot(at), r = rng((VALLEY || 11) * 19 + at.length * 7 + at.charCodeAt(0)); let best = null, top = -1e9;
  for (const far of [CIMI.ring[1], 45]) { for (let d = 6.5; d < far; d += 1.5) for (let i = 0, n = round(d * 2.5), a0 = r() * TAU; i < n; i++) { const a = a0 + i / n * TAU, x = X + sin(a) * d, z = Z + cos(a) * d, s = r() * .6 - abs(d - CIMI.ring[0]) * .14 - bioAt(x, z, 1) * 4 - hypot(...gradAt(x, z, 2)) * 5; if (s > top && burrowFits(x, z)) { top = s; best = [x, z, atan2(X - x, Z - z) + (r() - .5) * .9]; } } if (best) break; } return best;
}
/* what is known about it in this life. A life from before, or one in another valley, gets a hole of its own */
function cimiNow() {
  if (waste.on && waste.w.cimi) return waste.w.cimi; const c = P.cimi; if (c && c.v === VALLEY) return c; return P.cimi = { v: VALLEY, at: P.gen > 1 && NESTS[bornAt] ? bornAt : 'start', trust: 0, day: 0, got: 0, fed: 0, met: 0, eaten: c?.eaten || 0, hid: 0 };
}
/* called by load(): a life that was born on the way here begins at its own place, also in the first valley */
function settleCimi(s) { if (s.born && P.cimi?.v !== VALLEY) { const old = P.cimi; P.cimi = null; cimiNow(); P.cimi.at = NESTS[s.born] ? s.born : 'start'; P.cimi.eaten = old?.eaten || 0; } }
function calmBurrow() { burrow.key = ''; burrow.c = null; burrow.quake = 0; burrow.crumb = null; burrow.ate = null; if (burrow.m) burrow.m.visible = false; }
function digBurrow(e) {
  const b = burrow, q = burrowSpot(e.at); b.key = e.at + VALLEY; b.ok = !!q; b.c = null; b.away = 99; b.seenFor = 0; b.metDay = 0; if (q) openHole(...q);
}
function openHole(x, z, yaw) {
  const b = burrow; Object.assign(b, { x, z, yaw, ok: true, c: null, away: 99, seenFor: 0, metDay: 0 }); if (!b.m) { b.m = new THREE.Mesh(small.burrow, skinMat); b.m.receiveShadow = b.m.castShadow = true; scene.add(b.m); }
  const m = b.m, [gx, gz] = gradAt(b.x, b.z, 1.2); m.position.set(b.x, heightAt(b.x, b.z) - .02, b.z); m.scale.setScalar(1.25); m.quaternion.setFromUnitVectors(burrowUp, T0.set(-gx, 1, -gz).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(burrowUp, b.yaw)); m.visible = true;
}
/* a clutch is never laid on top of it: moves a point aside */
function besideBurrow(x, z) { const b = burrow, dx = x - b.x, dz = z - b.z, d = hypot(dx, dz); if (!b.ok || !b.key || d > 4.6) return [x, z]; const a = d > .1 ? atan2(dx, dz) : b.yaw; return [b.x + sin(a) * 4.6, b.z + cos(a) * 4.6]; }

/* ── what it is afraid of ── Only what is really there: a hunter that is after you or your eggs, one that comes close to the hole, anything that charges, large feet, and the mountain. Returns [what, where] or null */
const FLEES = { stalk: 48, sniff: 46, warn: 45, charge: 90, roam: 26, raptor: 32, night: 42, eggs: 34, pack: 22, dash: 32, lizard: 18, croc: 24, herd: 34, owner: 20, prowl: 130 };
function cimiFears(x, z) {
  const you = P.mode === 'ground' && P.hp > 0 && hypot(P.pos.x - burrow.x, P.pos.z - burrow.z) < 45, F = FLEES, me1 = r => you ? hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) : 1e9, it = r => hypot(r.pos.x - x, r.pos.z - z), eggs = nest || brood, home = eggs && hypot(eggs.x - burrow.x, eggs.z - burrow.z) < 45;
  if (heave.on || burrow.quake > 0 || impact.on && impact.shook) return ['ash', null];
  for (const r of rexes) if (!r.dead && !(r.nap > 0) && !(r.reel > 0) && (F[r.mode] && r.mode !== 'roam' && me1(r) < F[r.mode] || it(r) < F.roam)) return ['rex', r];
  for (const r of raptors) if (!r.dead && !(r.flee > 0) && (r.mode !== 'leave' && me1(r) < F.raptor || it(r) < 13)) return ['sauro', r];
  for (const r of raiders) if (!r.dead && !(r.flee > 0) && (home && hypot(r.pos.x - eggs.x, r.pos.z - eggs.z) < F.eggs || !eggs && me1(r) < F.night || it(r) < 16)) return ['troo', r];
  for (const r of troos) if (!r.dead && !(r.flee > 0) && r.mode !== 'flee' && !(r.doze > .3) && !r.asleep && (me1(r) < (r.mode === 'dash' ? F.dash : F.pack) || it(r) < 17)) return ['troo', r];
  for (const r of lizards) if (r.raid && r.mode !== 'leave' && home && hypot(r.pos.x - eggs.x, r.pos.z - eggs.z) < F.lizard || it(r) < 5) return ['mon', r];
  for (const r of crocs) if ((r.mode === 'creep' || r.mode === 'lunge') && me1(r) < F.croc || it(r) < 7) return ['croc', r];
  for (const r of toros) if (r.mode === 'charge' && me1(r) < F.herd) return ['toro', r]; for (const r of pachys) if (r.mode !== 'graze' && me1(r) < F.herd) return ['pachy', r]; if (bull?.mood && me1(bull) < F.herd + 10) return ['alamo', bull];
  for (const G of grounds) if (G.mood && G.d < F.owner && you) return ['kin', G.q]; const K = kinHunt(); if (K && (me1(K) < F.prowl || it(K) < 60)) return ['kin', K];
  for (const r of crowd) if (it(r) < bodyOf(r.kind).R * r.k + 1.6) return ['feet', r]; return null;
}
/* a few seconds before the ground trembles, if it is really about to */
function stepQuake(dt) {
  const b = burrow, h = heave; if (!ERUPTS) return; if (b.quake > 0) { b.quake -= dt; return; } if (h.on || h.wait > CIMI.quake) { b.asked = 0; return; } if (b.asked) return; b.asked = 1;
  if (mayHeave() && (P.flags.heaves || h.late >= FALL.patient || P.mode === 'ground' && shelterNear(P.pos.x, P.pos.z, FALL.near, atan2(wind.x, wind.z)))) b.quake = CIMI.quake + 4;
}

const cimiStage = () => { const t = cimiNow().trust + CIMI_IN[1]; return CIMI.show.filter(v => t >= v).length; }, cimiKnown = () => notes.has('cimi');
const cimiLabel = c => c.kind === 'cimi' ? cimiKnown() ? 'Cimi' : 'Small mammal with a pale stripe' : null;
/* trust: for calm and scraps there is a limit each day */
function winCimi(v, capped = true) { const e = cimiNow(); if (e.day !== P.day) { e.day = P.day; e.got = 0; } if (capped) { v = min(v, CIMI.cap - e.got); if (v <= 0) return; e.got += v; } e.trust = min(1, e.trust + v); }
function stepBurrow(dt) {
  if (waste.on && !wasteHole(dt)) return; const b = burrow, e = cimiNow(); if (!waste.on && b.key !== e.at + VALLEY) digBurrow(e); if (!b.ok) return; const d = hypot(P.pos.x - b.x, P.pos.z - b.z), c = b.c;
  if (c?.caught) { e.eaten = P.day; b.c = null; return; } if (c && (c.gone || !critters.includes(c))) b.c = null; if (e.eaten) return;
  if (d < 70) stepQuake(dt); b.away = d > 45 || P.mode !== 'ground' ? b.away + dt : 0;
  if (!b.c && d < CIMI.seen) { const n = addCritter('cimi', b.x, b.z), s = KIND.cimi.s; b.c = n; n.m.scale.set(s * CIMI_IN[2], s, s); Object.assign(n, { s, m2: 'in', t: rand(1, 3), slide: 0, up: 0, yaw: b.yaw, off: true, bow: 0 }); n.m.geometry = small.cimiBody; n.tail = new THREE.Mesh(small.cimiTail, skinMat); n.tail.position.set(0, .1, -.12); n.tail.castShadow = true; n.m.add(n.tail); n.m.visible = false; }
  // something you ate close by leaves scraps
  if (P.catch) b.ate = P.catch.c; else if (b.ate) { if (b.ate.gone && P.mode === 'ground' && d < 24 && b.ate.kind !== 'cimi') { const a = P.yaw + .5; b.crumb = { x: P.pos.x + sin(a) * 2.4 * kOf(), z: P.pos.z + cos(a) * 2.4 * kOf(), t: 60 }; } b.ate = null; } if (b.crumb && (b.crumb.t -= dt) < 0) b.crumb = null;
}
/* one of the things you let go of that lie close enough to the hole */
function cimiFood(c, stage) {
  const b = burrow, R = [7, 9, 14, 24][stage]; let best = b.crumb && stage > 0 && hypot(b.crumb.x - b.x, b.crumb.z - b.z) < R ? b.crumb : null, low = best ? hypot(best.x - c.pos.x, best.z - c.pos.z) : 1e9;
  for (const o of critters) if (o.lies && !o.gone && !o.caught) { const l = hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z); if (hypot(o.pos.x - b.x, o.pos.z - b.z) < R && l < low && heightAt(o.pos.x, o.pos.z) > .2) { low = l; best = o; } }
  if (!best) return null; const p = best.pos || best, you = hypot(P.pos.x - p.x, P.pos.z - p.z); return P.mode === 'ground' && you < [6, 4.5, 2, 0][stage] ? null : { x: p.x, z: p.z, o: best };
}
function hideCimi(c, why, r) {
  if (c.m2 === 'in' || c.m2 === 'run') return; if (why !== 'you') { const d = hypot(c.pos.x - burrow.x, c.pos.z - burrow.z); snd.tock(.8 * clamp(1.2 - c.pos.distanceTo(P.pos) / 45)); cimiNow().hid++; burrow.log.push({ at: G.uTime.value, why, mode: r?.mode, d: r ? round(r.pos.distanceTo(P.pos)) : 0, from: +d.toFixed(1) }); if (burrow.log.length > 40) burrow.log.shift(); } else snd.rustle(.15);
  c.why = why; c.m2 = 'run'; c.wait = why === 'you' || why === 'feet' ? 0 : CIMI.sit; c.look = r ? atan2(r.pos.x - c.pos.x, r.pos.z - c.pos.z) : null;
}
function stepCimi(c, d, dt) {
  const b = burrow, e = cimiNow(), p = c.pos; if (b.c !== c) { c.gone = 1; return; } const you = P.mode === 'ground' && P.hp > 0, k = kOf(), stage = cimiStage(), gait = gaitNow(), asleep = mode === 'sleep', dir = atan2(P.pos.x - p.x, P.pos.z - p.z), home = hypot(p.x - b.x, p.z - b.z); c.t -= dt; c.ph += dt * (4 + c.v * 5);
  if ((c.scan = (c.scan || 0) - dt) < 0) { c.scan = .2; c.fear = d < 75 || home > 1 ? cimiFears(p.x, p.z) : null; } if (c.fear) c.last = 0; else c.last = (c.last ?? 9) + dt;
  let v = 0, tx = p.x, tz = p.z, up = 0, bow = 0, slide = 1;
  // you: a strike at it, a run past it, a landing beside it, a threat call
  const struck = P.strike?.c === c && P.strike.done; if (struck && !c.hurt) { c.hurt = 1; e.trust = max(0, e.trust - CIMI.scare); c.sulk = 25; } else if (!P.strike) c.hurt = 0;
  const rude = struck || P.call?.kind === 'scare' && d < 26 || you && gait > 1 && d < [15, 11, 7, 0][stage] + k || !you && P.hp > 0 && P.agl < 14 && d < [30, 24, 14, 9][stage];
  if (c.fear) hideCimi(c, ...c.fear); else if (rude) hideCimi(c, 'you');
  if (c.m2 === 'in') { slide = 0; c.sulk = max(0, (c.sulk || 0) - dt); if (c.t < 0 && c.last > (c.why && c.why !== 'you' ? CIMI.under[0] : 0) && !rude && !(c.sulk > 0) && !(you && d < [5, 3.5, 2, 0][stage] + k)) { c.m2 = 'peek'; c.why = ''; c.t = rand(2.5, 5); } }
  else if (c.m2 === 'run') { // up on its hind legs for a moment, looking the way the danger comes from, then home
    if (c.wait > 0 && home > .7) { c.wait -= dt; up = 1; if (c.look !== null) c.yaw += clamp(angDiff(c.yaw, c.look), -9 * dt, 9 * dt); } else if (home > .45) { v = CIMI.run; tx = b.x; tz = b.z; } else { c.m2 = 'in'; slide = 0; c.t = c.why === 'you' ? rand(3, 6) : rand(...CIMI.under); }
  } else {
    const food = cimiFood(c, stage), roam = CIMI.roam[stage];
    if (c.m2 === 'peek' && waste.on && waste.holeT < 13) { slide = .9; up = waste.holeT > 7 ? .55 : 0; c.t = 1; c.yaw += clamp(angDiff(c.yaw, dir), -1.5 * dt, 1.5 * dt); } /* the morning after: it looks at you for a while */ else if (c.m2 === 'peek') { slide = .55; c.yaw += clamp(angDiff(c.yaw, b.yaw + .5 * sin(c.ph * .13)), -2 * dt, 2 * dt); if (c.t < 0) { if (food || stage > 0 && d > [0, 4, 2, 0][stage]) { c.m2 = 'out'; c.tgt = null; c.t = rand(1, 2); } else c.t = rand(3, 7); } }
    else if (food) { const l = hypot(food.x - p.x, food.z - p.z); if (l > .32) { v = l > 3 ? CIMI.trot * 1.7 : CIMI.trot; tx = food.x; tz = food.z; c.eat = 0; } else { bow = 1; c.eat = (c.eat || 0) + dt; if (c.eat > 6) { c.eat = 0; const o = food.o; if (o === b.crumb) { b.crumb = null; winCimi(CIMI.crumb); } else { if (e.fed !== P.day) { e.fed = P.day; winCimi(CIMI.gift, false); } if ((o.food -= 3) <= 2) o.gone = 1; } } } }
    else { // short dashes and long stops. Once it trusts you, the stops are at your feet
      const by = stage === 3 && you && gait < 2 && hypot(P.pos.x - b.x, P.pos.z - b.z) < roam - 3, R = 1.1 + 2 * k; if (c.tgt) { const l = hypot(c.tgt[0] - p.x, c.tgt[1] - p.z); if (l > .25 && c.t > -6) { v = l > 6 ? CIMI.trot * 1.8 : CIMI.trot; [tx, tz] = c.tgt; } else { c.tgt = null; c.t = rand(2.5, 6); c.sits = Math.random() < .3; } }
      else { if (c.sits) up = .9; else bow = sin(c.ph * .35) > -.4 ? 1 : 0; if (by && d < R + 2) c.yaw += clamp(angDiff(c.yaw, dir + 1), -1.5 * dt, 1.5 * dt); if (c.t < 0 || by && d > R + 4) { for (let i = 0; i < 8; i++) { const a = by ? dir + PI + rand(-1, 1) : waste.on ? b.yaw + rand(-1.3, 1.3) : rand(TAU), l = by ? R + rand(.8) : 1 + rand((waste.on ? min(roam, 5) : roam) - 1), x = (by ? P.pos.x : b.x) + sin(a) * l, z = (by ? P.pos.z : b.z) + cos(a) * l; if (heightAt(x, z) > .25 && !(you && !by && hypot(x - P.pos.x, z - P.pos.z) < [9, 6, 3, 0][stage])) { c.tgt = [x, z]; c.t = 0; break; } } c.t = max(c.t, 0); } }
      if (stage === 0 || you && !by && d < [6, 4, 1.6, 0][stage] + .6 * k) { v = CIMI.trot * 1.6; tx = b.x; tz = b.z; c.tgt = null; if (home < .5) { c.m2 = 'peek'; c.t = rand(3, 6); } } // too close for its taste: back to the door, without a hurry
    }
  }
  // the body
  const go = v > 0; if (go) c.yaw += clamp(angDiff(c.yaw, atan2(tx - p.x, tz - p.z)), -11 * dt, 11 * dt); c.v = damp(c.v, v, 9, dt); if (go) { const l = hypot(tx - p.x, tz - p.z), s = min(l, c.v * dt), x = p.x + sin(atan2(tx - p.x, tz - p.z)) * s, z = p.z + cos(atan2(tx - p.x, tz - p.z)) * s; if (heightAt(x, z) > .12 || home > hypot(x - b.x, z - b.z)) { p.x = x; p.z = z; } else c.tgt = null; }
  if (c.m2 === 'in' || c.m2 === 'peek') { p.x = damp(p.x, b.x, 14, dt); p.z = damp(p.z, b.z, 14, dt); if (c.m2 === 'in') c.yaw = b.yaw; }
  c.slide = damp(c.slide, slide, c.m2 === 'in' ? 12 : 3.5, dt); c.up = damp(c.up, up, 9, dt); c.bow = damp(c.bow, bow, 7, dt); c.off = c.slide < .12 && home < .6; c.fleeing = c.m2 === 'run' ? 1 : 0; c.aware = 0;
  const m = c.m, n = smooth(.9, .2, home), out = (c.slide * 1.3 - .62) * n, s = c.s, th = 1.05 * c.up + .22 * -c.bow; p.y = heightAt(p.x, p.z); m.visible = !c.off; c.tail.visible = home > .5 || c.slide > .9; const hop = abs(sin(c.ph * 1.7)) * .07 * min(1, c.v * .4);
  m.position.set(p.x + sin(b.yaw) * out, p.y + hop + .08 * s * sin(max(0, th)) + (c.bow > .1 ? .012 * sin(c.ph * 4) * c.bow : 0) + .03 * n * c.slide, p.z + cos(b.yaw) * out); m.rotation.set(-th + (c.v > .3 ? sin(c.ph * 1.7) * .1 : 0), c.yaw, 0); c.tail.rotation.set(max(0, th) * .95, (.18 + .1 * min(1, c.v)) * sin(c.ph * .5), 0);
  // getting to know each other
  if (!c.off && d < CIMI.near + 2 * k && you && !(P.strike)) { if (gait === 0 || asleep) winCimi(dt / CIMI.calm * CIMI_IN[0]); if (mode === 'play' && abs(angDiff(camYaw, dir + PI)) < .95) b.seenFor += dt; }
  if (b.away > 25 || b.metDay && b.metDay !== P.day) { b.seenFor = b.metDay ? 0 : b.seenFor; b.metDay = 0; } if (!b.metDay && b.seenFor > 2.5) { b.metDay = P.day; e.met++; if (!P.cimi?.eaten) if (e.met >= CIMI.names || cimiStage() > 2) note('cimi'); }
}
NOTES.cimi = ['Cimi', 'You have met it often enough to give it a name: Cimi, after Cimolestes, a small insect-eater from the end of the dinosaur age. Most of what is left of its kind are teeth. None is known from this valley, and that it lived in burrows is a guess. It is borrowed from multituberculates, other small mammals that nested together underground in Montana some ten million years earlier. That it stays near you, eats your scraps and hides from the same hunters is a guess too. The stripe is invented, so that you know it again.', 'cimo', 'dig'];
LINK.cimo = ['Wikipedia on Cimolestes', 'https://en.wikipedia.org/wiki/Cimolestes']; LINK.dig = ['University of Washington on mammals that nested together', 'https://www.washington.edu/news/2020/11/02/mammal-social-behavior-cretaceous/'];
NOTE_HINT.cimi = 'Visit a small neighbour more than once.';
