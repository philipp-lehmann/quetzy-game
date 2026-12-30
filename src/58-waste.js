/* ───────── The wasteland ─────────
   What comes after you left your partner and lived through the strike in shelter (58-parting.js hands over here). Grey light, cold, burnt trees, no rising air. Nobody is left who could answer you.
   What died lies about for the first days. Then there are a few lost hatchlings, turtles on the banks and fish in the deep water, and less of it every day. Hunters that are left are hungry too: food you drop still draws them, what they carry can still be taken, and a rock, a ledge or a trunk still keeps the wind and the ash off you.
   It cannot be won. `left` is what is left in you, in days. Hunger, cold and falling use it up faster, food and warmth slow it down for a while. It does not depend on the difficulty, so an invincible animal gets to its end as well. Nothing kills you here: whoever is brought down gets up once more and has less left. When it has run out, an evening comes on which you lie down. The picture stays, and the end titles follow.
   Nothing is counted on the screen, and resting is always possible.

   P.flags.waste is kept with the life: day0 the day of the strike, left, at (hours, for the difference), mate where your partner lies and how it looked, bodies, hole and cimi (the burrow), seen (the day it looked out), echo, met (you were back at your partner), told.
   day: seconds of a whole day awake. slow: the same clock while the small one is out with you, and on the last evening. left: days in you at the start. need: food and water run down this much faster. worse: hungry, cold: how much faster it runs out. better: how much slower for a fed, warm animal, and from and to which day that fades. least: it does not end before this day. down: days lost by being brought down.
   cold: how far below comfortable by day and at night, and the share of it in shelter. rot: day on which the bodies are gone. young: days on which hatchlings wander about, wait: seconds between two. hunts: chance of a night on which something follows you, from: the first such night. pass: a hunter with a catch comes by this much more rarely.
   cimi: the first day on which the burrow opens, hours of the morning, stay: seconds for which the day waits for you. late: from this day on at any hour of daylight. last: hours in which the last evening may begin, wait: seconds until you lie down by yourself. lie: seconds the picture stays, up: seconds in which you can get up again. */
const WASTE = { day: 148, slow: .16, left: 6.6, need: 1.5, worse: [.75, .5], better: [.62, 5, 10], least: 5, down: 1, cold: [15, 38, .25], rot: 3, young: [1.5, 9], wait: [55, 100], hunts: .4, from: 2, pass: 2.6, cimi: 3, morning: [5.4, 11], late: 4, stay: 80, last: [16.4, 18.6], wait1: 95, lie: 17, up: 5, dim: .52, haze: 4.2 };
/* the share of each small animal that is left. Turtles and fish came through best, and so they did in truth */
const WASTE_PREY = { melv: .75, bowfin: .55, fish: .4, turtle: .45, crab: .3, mussel: .3, snail: .25, minnow: .2, lizard: .06, multi: .06 };
const waste = { on: false, w: null, stash: [], body: null, young: 20, hunt: -1, holeT: 0, look: 0, lie: 0, lieT: 0, last: 0, lastT: 0, from: 0, glow: 0, side: 1, near: 0, greetT: 0 };
G.uWaste = { value: 0 };
const laidDown = () => parting.lie || waste.lie, wasteDay = () => waste.w ? P.day - waste.w.day0 : 0, wasteHours = () => P.day * 24 + P.hour;
const wastePrey = k => (WASTE_PREY[k] || 0) * lerp(1, .3, smooth(2, 11, wasteDay()));
/* how the clock runs, in game hours per second */
const wasteRate = () => 24 / WASTE.day * (waste.last || waste.lie || waste.holeT > 0 && waste.holeT < WASTE.stay && hypot(P.pos.x - burrow.x, P.pos.z - burrow.z) < 60 ? WASTE.slow : 1);
/* how well a place keeps the wind and the ash off, 0 to 1. A thick trunk or a bank helps as well, as there is not a rock everywhere */
function wasteLee(x, z) { const a = atan2(wind.x, wind.z); if (shelterAt(x, z, a)) return 1; if (hiddenSky(x, z, a) > SHELTER.hide * .5) return .7; let by = 0; trunksNear(x, z, 4.5, () => { by = .7; }); return by; }
/* what is left in you, 1 to 0, for how you walk and how long you can fly */
const vigour = () => waste.on ? smooth(0, 3.2, waste.w.left) : 1;

/* ── how it begins and ends ── */
/* o: for scenes: { day, hour, left, seen, mate } */
function beginWaste(o = {}) {
  const q = parting.q || P.mateQ, f = P.flags, day0 = P.day, m = o.mate || (q && { x: q.pos.x, z: q.pos.z, yaw: q.yaw, k: q.k, sex: q.sex, crest: '#' + q.m.crest.getHexString(), body: '#' + q.m.body.getHexString(), marks: q.m.marks });
  if (m) f.mateBones = { k: +m.k.toFixed(3), look: { sex: m.sex, crest: m.crest, body: m.body, marks: m.marks } }; f.choice = 'left'; calmParting(); calmImpact(); calmHeave(); heave.wait = rand(150, 220);
  P.day += o.day || 1; P.hour = o.hour || 6.7; ontoLand(); P.hp = max(P.hp, 60); P.food = clamp(P.food, 40, 65); P.water = clamp(P.water, 45, 70); P.warm = min(P.warm, 40); P.strike = P.hold = P.call = null; P.mate = 0; P.mateQ = null;
  f.waste = { day0, left: o.left ?? WASTE.left, at: wasteHours(), mate: m ? { ...m, x: +m.x.toFixed(2), z: +m.z.toFixed(2), yaw: +m.yaw.toFixed(3), k: +m.k.toFixed(3) } : null, bodies: null, hole: null, cimi: null, seen: o.seen || 0, echo: 0, calls: 0, met: 0, told: 0 };
  enterWaste(); if (!staged) save();
}
/* out of the water, where you hid */
function ontoLand() {
  P.mode = 'ground'; P.gs = 0; P.swim = false; const { x, z } = P.pos; if (heightAt(x, z) < .35) { let at = null; for (let r = 3; r < 420 && !at; r += 3) for (let i = 0, n = max(8, round(r)); i < n; i++) { const a = i / n * TAU, X = x + sin(a) * r, Z = z + cos(a) * r, h = heightAt(X, Z); if (h > .4 && h < 9 && hypot(...gradAt(X, Z, 3)) < .45 && max(abs(X), abs(Z)) < PLAY) { at = [X, Z]; break; } } if (at) { P.pos.x = at[0]; P.pos.z = at[1]; } }
  P.pos.y = max(heightAt(P.pos.x, P.pos.z), 0) + STAND * kOf(); P.depth = -heightAt(P.pos.x, P.pos.z); P.lastGround = { x: P.pos.x, z: P.pos.z };
}
/* called for a new wasteland and for a saved one: takes away what does not live any more */
function enterWaste() {
  if (waste.on) leaveWaste(); const w = P.flags.waste; Object.assign(waste, { on: true, w, young: rand(20, 45), hunt: -1, holeT: 0, look: 0, lie: 0, lieT: 0, last: 0, lastT: 0, glow: 0, greetT: 0 }); G.uWaste.value = 1; P.mate = 0; P.mateQ = null;
  herdInfo(); calmHerd(); clearRaiders(); clearRaptors(); clearLoads(); clearSlain(); calmStalk(); greet = null; const S = waste.stash = [], hide = r => { const g = r.g || r.m?.g || r.q?.g; if (g) g.visible = false; if (r.shade) r.shade.visible = false; if (r.body?.g && r.body.of) { r.body.of = null; r.body.g.visible = false; r.body = null; } };
  const take = (list, keep = () => false) => { const all = [...list], out = all.filter((r, i) => !keep(r, i)); list.length = 0; list.push(...all.filter(r => !out.includes(r))); out.forEach(hide); S.push([list, out]); };
  for (const [k, h] of Object.entries(HERDS)) take(h.list, k === 'croc' ? (r, i) => i % 2 === 0 : undefined); for (const l of [peers, mosas, prowlers, grounds, cliff.birds]) take(l);
  for (const c in casts) for (const m of casts[c].m) m.visible = false; cliff.mood = 'calm'; for (const l of ledges) { l.nests.visible = false; for (const e of l.eggs) { e.m.visible = false; if (e.c) e.c.gone = 1; e.c = null; } }
  if (colony) { for (const m of colony.mesh || []) m.visible = false; if (colony.eggMesh) colony.eggMesh.visible = false; colony.up = 0; for (const e of colony.eggs || []) { if (e.c) e.c.gone = 1; e.c = null; } }
  for (const c of critters) if (c !== P.catch?.c) c.gone = 1; for (const b of basks) { b.left = min(b.left, 1); b.grow = 1e9; } for (const t of thermals) t.k = 0; Object.assign(weather, { kind: 0, storm: 0, rain: 0, flash: 0, next: 1e6 });
  carcass.meat = 0; carcass.end = 1e3; carcass.d.gone = 1; carcass.d.g.visible = false; P.carc = false; if (!w.bodies) w.bodies = wasteDay() < WASTE.rot ? strewBodies() : []; w.bodies.forEach((b, i) => { const d = put(new Dino(b[0], b[3]), b[1], b[2]); Object.assign(d, { yaw: b[4], dead: 1, v: 0, tm0: i * 3.7, np: -.45, jawA: .3 }); slain.push({ d, kind: b[0], food: b[5], full: b[6], t: -1e9, end: 0, by: 0, old: b }); });
  const m = w.mate; if (m) { const ash = C3('#8b8783'), g = (c, t) => '#' + C3(c).lerp(ash, t).getHexString(), Q = waste.body = new Quetz({ sex: m.sex, crest: g(m.crest, .45), body: g(m.body, .5), marks: m.marks, ash }); Object.assign(Q, { sleep: 1, dead: 0, air: 0, hy: .5, hp: .15 }); Q.pose(.016); Q.sleep = 1; Q.pose(.016); Q.put(T0.set(m.x, max(heightAt(m.x, m.z), -.2) + Q.hs * m.k, m.z), m.yaw, 0, 0, m.k); Q.g.updateMatrixWorld(true); }
  calmBurrow(); if (w.hole) { openHole(...w.hole); burrow.key = 'waste'; waste.holeT = 1e6; }
}
/* another life, a scene that is over, or the title: everything is there again */
function leaveWaste() {
  if (!waste.on) return; waste.on = false; waste.w = null; waste.near = 0; waste.lie = waste.last = 0; G.uWaste.value = 0; for (const [list, out] of waste.stash) { list.push(...out); for (const r of out) { if (r.g) r.g.visible = true; if (r.mated) { r.mated = 0; r.t = 5; } } } waste.stash = []; clearSlain(); for (const b of basks) { b.left = b.n; b.grow = BASK.regrow; } waste.body?.dispose(); waste.body = null; weather.next = 120; burrow.key = ''; burrow.c = null; if (burrow.m) burrow.m.visible = false; newCarcass(); carcass.end = 0; carcass.d.g.visible = true; growAt.x = 1e9;
}
/* what the heat and the dark have left lying, not far from where you wake */
function strewBodies() {
  const out = [], at = (lo, hi) => { for (let i = 0; i < 90; i++) { const a = rand(TAU), d = rand(lo, hi), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d, h = heightAt(x, z); let free = h > .5 && h < 160 && abs(x) < PLAY - 30 && abs(z) < PLAY - 30 && hypot(...gradAt(x, z, 4)) < .28 && !out.some(b => hypot(b[1] - x, b[2] - z) < 26); if (free) trunksNear(x, z, 5, () => { free = false; }); if (free) return [x, z]; } return null; };
  for (const [kind, k, lo, hi, food] of [['toro', .95, 34, 85, 42], ['pachy', 1, 60, 150, 26], ['toro', .6, 130, 260, 34], ['troo', 1, 30, 120, 12], ['toro', 1, 260, 480, 44], ['pachy', .9, 260, 520, 26]]) { const q = at(lo, hi); if (q) out.push([kind, +q[0].toFixed(1), +q[1].toFixed(1), k, +rand(TAU).toFixed(2), food, food]); } return out;
}

/* ── a day out there ── instead of world1() in 60-main.js */
function wasteWorld(dt) {
  G.uTime.value += dt; stepAir(dt); setHour(P.hour); for (const r of crocs) stepCroc(r, dt); stepRaiders(dt); if (wasteHunt()) stepStalk(dt); else if (stalk) endStalk(); stepCarcass(dt); stepFalls(dt); stepForage(dt); stepSlain(dt); stepLoaded(dt); stepEyes(dt); stepImpact(dt); stepSolid(dt); stepWaste(dt);
}
/* one draw for each night. Not on the first ones, and not on the last evening */
function wasteHunt() { const n = nightNow(); if (waste.hunt !== n) { waste.hunt = n; waste.follow = Math.random() < WASTE.hunts; } return waste.follow && wasteDay() >= WASTE.from && !waste.last && !waste.lie; }
function stepWaste(dt) {
  const s = waste, w = s.w, now = wasteHours(); { const b = burrow, look = s.holeT > .4 && s.holeT < 24 && !s.lie && P.mode === 'ground' && P.gs < .6 && hypot(b.x - P.pos.x, b.z - P.pos.z) < 24; s.near = damp(s.near, look ? 1 : 0, .8, dt); if (!s.last) s.glow = damp(s.glow, look ? .42 : 0, .35, dt); } // the view comes a little closer, and for a while the light is warmer
  const dh = clamp(now - w.at, 0, 12); w.at = now; for (const t of thermals) t.k = 0; if (mode !== 'play' && mode !== 'sleep') return; const day = wasteDay(); waste.greetT -= dt;
  if (ember && (s.holeT > 0 && s.holeT < 50 || s.last)) { ember.wait = max(ember.wait, 6); heave.wait = max(heave.wait, 25); } // the mountain is quiet for these moments
  // what is left in you
  const hungry = smooth(38, 8, P.food) + .4 * smooth(25, 5, P.water), cold = smooth(38, 16, P.warm), well = smooth(42, 60, P.food) * smooth(24, 38, P.warm), [good, a, b] = WASTE.better;
  w.left -= dh / 24 * max(.3, 1 + WASTE.worse[0] * min(1, hungry) + WASTE.worse[1] * cold - good * well * smooth(b, a, day)); if (day < WASTE.least || !w.seen && day < 8) w.left = max(w.left, .35); // nobody leaves before the morning on which the burrow opens
  for (const b of slain) if (b.old) { b.old[5] = b.food; if (day >= WASTE.rot && b.t < 0) { b.t = 1e9; b.old[5] = 0; } } if (w.bodies.length && !slain.some(b => b.old)) w.bodies = [];
  if (s.lie) { stepLast(dt); return; } if (mode === 'sleep') return; wasteWords(day); wasteYoung(dt, day); wasteMate();
  // the last evening
  if (!s.last && w.left <= 0 && P.hour > WASTE.last[0] && P.hour < WASTE.last[1] && !hunted()) { s.last = 1; s.lastT = 0; endStalk(); heave.wait = 1e6; if (heave.on) calmHeave(), heave.wait = 1e6; say('You are very tired', P.mode === 'ground' ? 'Lie down where you like to be.' : 'Come down, and lie down where you like to be.', 8); }
  if (s.last) { s.glow = damp(s.glow, 1, .12, dt); s.lastT += dt; const dry = P.mode === 'ground' && !P.swim && heightAt(P.pos.x, P.pos.z) > .2; if (s.lastT > WASTE.wait1 && (dry && P.gs < 1 || s.lastT > WASTE.wait1 * 2)) { if (!dry) ontoLand(); lieForGood(); } }
}
function wasteWords(day) {
  const w = waste.w; if (waste.last || talking() || hunted()) return; if (w.told < 1) { w.told = 1; say('It is day, but it stays grey', 'It is cold. What died lies in the open. Eat, and find a rock, a ledge or a thick trunk for the night.', 9); return; }
  if (w.told < 2 && day >= WASTE.rot) { w.told = 2; say('The ash has covered the dead', 'Turtles still lie at the water, and fish stay where it is deep.', 8); return; }
  if (w.told < 3 && w.left < 2.4 && day > WASTE.least) { w.told = 3; say('You tire sooner now', '', 5); return; } if (w.told < 4 && w.left < .7 && day > WASTE.least) { w.told = 4; say('Every step is heavy', '', 5); }
}
const wasteGoal = () => { const d = wasteDay(); return waste.last || waste.lie ? ['', ''] : P.warm < 26 ? ['After the strike', 'You are cold. A rock, a ledge or a thick trunk keeps the wind off, and moving helps.'] : d < WASTE.rot ? ['After the strike', 'What died lies in the open.'] : ['After the strike', 'Turtles at the water. Fish where it is deep.']; };
const NTH = ['', 'The first morning', 'The second morning', 'The third morning', 'The fourth morning', 'The fifth morning', 'The sixth morning', 'The seventh morning', 'The eighth morning', 'The ninth morning', 'The tenth morning'];
const wakeWords = () => waste.on ? P.hour < 9 ? NTH[wasteDay()] || 'Another morning' : '' : P.hour < 9 ? 'Day ' + P.day : 'Rested';
/* a hatchling that has lost its herd */
function wasteYoung(dt, day) {
  if (day < WASTE.young[0] || day > WASTE.young[1] || P.mode !== 'ground' && P.agl > 90 || (waste.young -= dt) > 0) return; waste.young = 4; if (critters.some(c => c.kind === 'hatchling' && !c.gone)) return;
  for (let i = 0; i < 24; i++) { const a = camYaw + rand(.8, TAU - .8), d = rand(42, 85), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d, h = heightAt(x, z); if (h < .5 || h > 200 || hypot(...gradAt(x, z, 4)) > .35) continue; const D = put(new Dino('alamo', .115), x, z); D.yaw = rand(TAU); critters.push({ kind: 'hatchling', dino: D, pos: D.pos.clone(), yaw: atan2(P.pos.x - x, P.pos.z - z) + rand(-.6, .6), aware: 0, t: 5, go: true, v: 0, s: 1, ph: 0 }); waste.young = rand(...WASTE.wait) * lerp(1, 2.2, smooth(3, 9, day)); return; }
}

/* ── the last one ── */
/* your call goes out and nothing comes back. Once there is an echo, and for a moment it sounds like another one */
function wasteEcho() {
  const w = waste.w; if (!w) return; w.calls++; if (w.echo || w.calls < 3 && !(w.calls === 2 && Math.random() < .5)) { setTimeout(() => { if (waste.on) popup('Nobody answers'); }, 3200); return; }
  w.echo = wasteDay() || 1; const v = lerp(3.4, 1, Math.pow(P.grow, .6)); [[1900, .3], [3500, .15], [4900, .07]].forEach(([t, a]) => setTimeout(() => { if (waste.on && mode === 'play') snd.boom(a, v); }, t)); setTimeout(() => { if (waste.on) popup('Only an echo', 4); }, 6400);
}
const mateFar = () => { const m = waste.w?.mate; return m ? hypot(m.x - P.pos.x, m.z - P.pos.z) : 1e9; };
function wasteMate() { if (P.mode === 'ground' && !waste.w.met && mateFar() < 16 && !talking()) { waste.w.met = wasteDay(); say('Here lies your partner', '', 5); } }
function greetMate() { const v = lerp(2.2, 1, P.grow), m = waste.w.mate; waste.greetT = 14; P.yaw = atan2(m.x - P.pos.x, m.z - P.pos.z); P.gs = 0; P.call = { kind: 'cheer', t: 0, T: 2.4 }; P.callT = 3; snd.clatter(.5, v); setTimeout(() => { if (waste.on && mode === 'play') snd.boom(.5, v); }, 1500); setTimeout(() => { if (waste.on && mode === 'play') popup('Nothing answers', 3); }, 5200); }
/* the action on E. null: whatever else there is, undefined: nothing at all */
function wasteAct() {
  const s = waste; if (s.lie) return s.lieT > 1.2 && s.lieT < WASTE.up ? ['Get up', 'tap', () => { s.lie = 0; s.lieT = 0; s.lastT = min(s.lastT, WASTE.wait1 * .6); $('hud').classList.remove('off'); }] : undefined;
  if (P.swim || P.catch || P.strike) return null; if (s.greetT <= 0 && mateFar() < 4 + 4.5 * kOf()) return ['Greet your partner', 'tap', greetMate]; if (s.last && P.gs < 2 && heightAt(P.pos.x, P.pos.z) > .1) return ['Lie down', 'tap', lieForGood]; return null;
}

/* ── the burrow ── The small one you know lives far away at times, so the hole opens near you, on a morning, wherever you are. Its kind digs everywhere. If you ate it, another one looks out. It cannot be caught any more */
function holeSpot() {
  const near = 6.5, p = P.pos, h0 = heightAt(p.x, p.z), clear = (x, z) => { for (let u = .2; u < .95; u += .15) if (heightAt(lerp(p.x, x, u), lerp(p.z, z, u)) > lerp(h0 + 1.6 * kOf(), heightAt(x, z) + .3, u)) return false; return true; };
  if (P.cimi?.v === VALLEY) { const q = burrowSpot(P.cimi.at); if (q && hypot(q[0] - p.x, q[1] - p.z) < 26) return q; } // you sleep beside the old one
  for (const [far, turn] of [[10, .8], [16, 1.3], [26, PI], [60, PI]]) for (let d = near; d < far; d += 1.5) for (let i = 0; i < 14; i++) { const a = camYaw + (i % 2 ? 1 : -1) * turn * i / 14, x = p.x + sin(a) * d, z = p.z + cos(a) * d; if (burrowFits(x, z) && abs(heightAt(x, z) - h0) < 1.5 + d * .3 && clear(x, z)) return [x, z, atan2(p.x - x, p.z - z) + rand(-.35, .35)]; } return null;
}
function openWasteHole(q) { const w = waste.w; w.hole = q.map(v => +v.toFixed(2)); w.cimi = { v: VALLEY, at: 'waste', trust: max(.55, P.cimi?.eaten ? 0 : P.cimi?.trust || 0), day: 0, got: 0, fed: 0, met: 0, eaten: 0, hid: 0 }; openHole(...w.hole); burrow.key = 'waste'; waste.holeT = .001; waste.look = 0; waste.side = angDiff(camYaw, atan2(q[0] - P.pos.x, q[1] - P.pos.z)) > 0 ? -1 : 1; }
/* called by stepBurrow(). True while there is a hole */
function wasteHole(dt) {
  const s = waste, w = s.w, b = burrow, day = wasteDay(), c = b.c;
  if (!w.hole) { if (day < WASTE.cimi || (s.look -= dt) > 0) return false; s.look = .5; const [lo, hi] = WASTE.morning; if (mode !== 'play' || P.mode !== 'ground' || P.swim || P.gs > 3.3 || P.catch || hunted() || heave.on || P.hour < lo || P.hour > (day >= WASTE.late ? 16 : hi)) return false; const q = holeSpot(); if (!q) return false; openWasteHole(q); snd.rustle(.5); snd.tock(.25); popup('Something moves in the ash', 4); dust.puff(b.x, heightAt(b.x, b.z) + .1, b.z, 10, { dry: 1, spread: .5, v: .8, up: .9, size: .5 }); return true; }
  s.holeT += dt; const m = b.m; if (s.holeT < 4) m.scale.setScalar(1.25 * smooth(-.4, 2.4, s.holeT)); else m.scale.setScalar(1.25);
  const d = hypot(b.x - P.pos.x, b.z - P.pos.z); if (s.holeT < 9 && !s.lie && mode === 'play' && P.mode === 'ground' && lookT <= 0 && P.gs < .6 && d < 60) camYaw += angDiff(camYaw, atan2(b.x - P.pos.x, b.z - P.pos.z) + s.side * .42) * (1 - exp(-1.1 * dt)); // the view turns, so that it is beside you and not behind you, unless you look elsewhere
  if (c && !c.off && !w.seen && d < 60) { w.seen = day; const e = P.cimi, known = cimiKnown(); if (e && !e.eaten) e.met++; say(e?.eaten ? 'Another one looks out' : known ? 'Cimi looks out' : 'A small mammal looks out', e?.eaten ? 'From the same burrow. It has the same pale stripe.' : '', 7); if (!staged && known) save(); }
  const night = P.hour > 18.4 && !s.last && !s.lie || P.hour < 5.3; if (c && night) { if (c.m2 !== 'in') hideCimi(c, 'you'); else c.t = max(c.t, 1); } return true;
}

/* ── the end ── */
function lieForGood() {
  const s = waste, w = s.w; if (s.lie) return; if (P.shell) letGo(); Object.assign(s, { lie: 1, lieT: 0, last: 1, from: camYaw }); P.strike = P.hold = P.call = null; P.crouch = P.gs = 0; if (calling) { calling = null; $('calls').hidden = true; }
  // the small one is there as well, if it ever looked out
  if (w.seen && !(w.hole && hypot(w.hole[0] - P.pos.x, w.hole[1] - P.pos.z) < 15)) { const back = camYaw; camYaw += PI * .8; const q = holeSpot(); camYaw = back; if (q && hypot(q[0] - P.pos.x, q[1] - P.pos.z) < 20) { const seen = w.seen; if (burrow.c) burrow.c.gone = 1; burrow.c = null; openWasteHole(q); w.seen = seen; w.cimi.trust = 1; waste.holeT = 1e3; } }
}
function stepLast(dt) {
  const s = waste, L = WASTE.lie; s.lieT += dt; s.glow = damp(s.glow, 1, .3, dt); P.hp = max(P.hp, 5); P.invul = 2; if (s.lieT > WASTE.up) $('hud').classList.add('off'); const u = smooth(2, L, s.lieT); if (!steady.matches) camYaw += dt * .045 * smooth(1, 5, s.lieT); camPitch = damp(camPitch, -.2, .5, dt); zoom = lerp(zoom, 1 + 1.1 * u, 1 - exp(-.7 * dt));
  if (s.lieT > L) veil('#4a4744', smooth(L, L + 4.5, s.lieT)); if (s.lieT > L + 4.6) { zoom = 1; P.flags.end = 'quiet'; endLine('left', wasteDay()); }
}
function restPose(m, dt) { if (waste.lie) { m.hy = lerp(m.hy, .35 * smooth(2, 6, waste.lieT), 1 - exp(-2 * dt)); } }
/* instead of die(): you are left lying, and get up once more */
function wasteDown() {
  const w = waste.w; P.hp = 30; P.invul = 8; P.tumble = null; P.hurtT = 1; if (P.mode === 'air') { P.vel.multiplyScalar(.6); } w.left -= WASTE.down; endStalk(); for (const r of raiders) { r.flee = 30; r.hp = 0; } for (const r of crocs) if (r.mode !== 'lurk') { r.mode = 'back'; r.t = 8; r.cool = 60; } for (const r of [...carriers]) { r.claim = 0; r.flee = 9; }
  if (!talking()) say('It has let go of you', 'You get up once more.', 5);
}

/* ── how it looks ── the light, called by setHour() */
const wasteGrey = C3(0);
function wasteLight(h) {
  if (!waste.on) return; const g = waste.glow, day = smooth(-7, 14, sunElev), b = lerp(lerp(.5, WASTE.dim, day), .8, g), dull = lerp(.9, .3, g);
  for (const u of [G.uZen, G.uHor, G.uGlow]) { const c = u.value, l = .3 * c.r + .55 * c.g + .15 * c.b; c.lerp(wasteGrey.setRGB(l, l * .975, l * .95), dull).multiplyScalar(b); } G.uZen.value.lerp(G.uHor.value, .55 * (1 - g));
  for (const c of [sun.color, hemi.color, hemi.groundColor]) { const l = .3 * c.r + .55 * c.g + .15 * c.b; c.lerp(wasteGrey.setRGB(l, l * .98, l * .96), dull); } sun.intensity *= lerp(.13, .6, g); hemi.intensity *= lerp(1.7, 1.15, g) * lerp(1, .78, day);
}
