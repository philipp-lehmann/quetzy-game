/* ───────── Nights of the plant-eaters ─────────
   At dusk every herd gathers at its bed and lies down until dawn. One adult stays on its feet and keeps watch, and they take turns.
   The giants lie in a wide round, and sauropod hatchlings hide in the grass and woods nearby. All the others huddle flank to flank, with the young in the gaps between them.
   Nodosaurs sleep side by side. Other Quetzalcoatlus land and sleep on the ground.
   Creep, and you can pass between them. Walk or run close by, and the one on watch wakes the rest.
   gather, sleep, land: hours from and to. land: when the other Quetzalcoatlus come down. hears: metres at which a sleeper wakes while you stand or stalk, walk, run. watch: the same for the one on watch, straight ahead of it. Behind its back it notices far less. up: seconds they stay awake. turn: hours a watch lasts.
   round: metres from the middle for the giants. flank: metres from one sleeper to the next in a huddle. pace: speed on the way to bed. den: metres from the herd where hatchlings hide. find: metres from which you see a hidden one. */
const NIGHT = { gather: [18.9, 5.6], land: [17.7, 5.6], sleep: [19.9, 5.2], hears: [1, 8, 19], watch: [4.8, 14, 30], up: [11, 18], turn: .8, round: 20, flank: { salta: 3.7, opi: 4.6, trio: 2.2, toro: 3.1, pachy: 1.6 }, pace: { alamo: 2, salta: 1.7, opi: 1.9, trio: 1.6, toro: 2, pachy: 1.8, nodo: 1.3 }, den: [16, 55], find: 5 };
const between = ([a, b]) => P.hour > a || P.hour < b, dusk = () => between(NIGHT.gather), homeward = () => between(NIGHT.land), bedtime = () => between(NIGHT.sleep);
/* how you move: 0 standing or stalking, 1 walking, 2 running */
const gaitNow = () => P.gs > 3.4 * (.66 + .34 * kOf()) ? 2 : P.gs > 1.2 && !(P.stalk > .5) ? 1 : 0;
/* a dry, open and fairly flat place for a bed near x, z. Looked for once for each herd and evening */
const beds = new Map(); let bedsDay = -1;
function bedNear(key, x, z, R, wide) {
  const day = P.day + (P.hour < 12 ? -1 : 0); if (day !== bedsDay) { beds.clear(); bedsDay = day; } if (beds.has(key)) return beds.get(key); let best = [x, z], top = -1e9;
  for (let i = 0; i < 40; i++) { const q = i ? openSpot(x, z, R, .8, 60) : [x, z]; let s = -hypot(q[0] - x, q[1] - z) / R - (siteSafe(...q) || colony && hypot(q[0] - colony.x, q[1] - colony.z) < 70 ? 9 : 0), lo = 1e9, hi = -1e9; for (let a = 0; a < TAU; a += .79) for (const l of [wide * .5, wide]) { const h = heightAt(q[0] + cos(a) * l, q[1] + sin(a) * l); lo = min(lo, h); hi = max(hi, h); } s -= (lo < .3 ? 6 : 0) + (hi - lo) / wide * 5; trunksNear(q[0], q[1], wide, () => { s -= .5; }); if (s > top) { top = s; best = q; } }
  beds.set(key, best); return best;
}
/* who is on its feet. They take turns */
const watcher = list => list.length > 1 ? list[floor(P.hour / NIGHT.turn) % list.length] : null;
/* wakes it if you are too loud, too close, or call. The one on watch wakes them all */
function listen(r, list, dt, watch) {
  r.woke = max(0, (r.woke || 0) - dt); const p = r.pos, d = hypot(P.pos.x - p.x, P.pos.z - p.z); r.near = d; if (mode !== 'play' || P.hp <= 0 || d > 60) return;
  const loud = P.call?.kind === 'scare' ? 45 : P.mode === 'ground' ? (watch ? NIGHT.watch : NIGHT.hears)[gaitNow()] * (watch && gaitNow() < 2 ? lerp(.3, 1, smooth(-.3, .5, cos(angDiff(r.yaw + (r.ny || 0), atan2(P.pos.x - p.x, P.pos.z - p.z))))) : 1) + .6 * kOf() + (r.c ? bodyOf(r.kind).r * r.k : 0) : P.agl < 12 ? 12 : 0; if (d > loud * (watch ? .7 + .3 * ease().sight : 1)) return;
  if (!(r.woke > 0) && d < 40) { snd.growl(.25 * clamp(1.2 - d / 40)); if (watch && list.length > 1) hint('watch', 'The one on watch has noticed you, and the others wake.', 60); }
  if (watch) for (const o of list) o.woke = max(o.woke || 0, rand(...NIGHT.up)); else r.woke = max(r.woke, rand(...NIGHT.up));
}
/* up on its feet again. Every step that is not spent in bed goes through here */
function rise(r, dt) { r.asleep = r.abed = r.late = 0; if (r.doze) { r.doze = damp(r.doze, 0, 1.8, dt); if (r.doze < .01) r.doze = 0; } }
/* walks to its place in the bed, shuffles the last metre and lies down there. lie: how far it goes down */
function toBed(r, x, z, face, dt, { watch = false, pace = 1.4, lie = 1 } = {}) {
  const p = r.pos, l = hypot(x - p.x, z - p.z), near = 1.1 + .5 * r.k + max(0, (r.late || 0) - 9) * .15; r.late = r.abed ? r.late : l < 7 ? (r.late || 0) + dt : 0; /* somebody lies in the way: then it settles where it is */ if (l > (r.abed ? near + 1.4 : near)) { r.asleep = r.abed = 0; r.doze = damp(r.doze || 0, 0, 1.8, dt); if (r.doze > .3) r.v = 0; else r.walk(dt, x, z, l > 8 ? pace : max(.6, pace * .5), .9); r.np = damp(r.np, 0, 1.2, dt); r.ny = damp(r.ny, 0, 2, dt); return; }
  const up = watch || r.woke > 0, e = angDiff(r.yaw, face), low = r.doze > .15; r.abed = 1; r.v = damp(r.v, 0, 4, dt); if (!low) { if (l > .1 && !(r.late > 9)) { const q = min(l, .55 * dt) / l; p.x += (x - p.x) * q; p.z += (z - p.z) * q; } if (abs(e) > .04) r.yaw += clamp(e, -.6, .6) * dt; }
  r.asleep = !up && bedtime() ? 1 : 0; r.doze = damp(r.doze || 0, r.asleep && (low || abs(e) < .35 && (l < .5 || r.late > 9)) ? lie : 0, r.asleep ? .7 : 1.8, dt); if (r.doze < .004) r.doze = 0;
  if (!(r.woke > 0)) r.ear = null; const to = r.woke > 0 && (r.ear || r.near < 60) ? clamp(angDiff(r.yaw, r.ear ? atan2(r.ear[0] - p.x, r.ear[1] - p.z) : atan2(P.pos.x - p.x, P.pos.z - p.z)), -.9, .9) : sin(r.tm * .23) * .8; r.np = damp(r.np, r.asleep ? 0 : .16, 1, dt); r.ny = damp(r.ny, r.asleep ? 0 : to, 1, dt);
}
/* a place in the round, one behind the other */
const placeIn = (i, n, c, R) => { const a = i / max(1, n) * TAU + .4; return [c[0] + sin(a) * R, c[1] + cos(a) * R, a + PI / 2]; };
/* a place in the huddle: flank to flank, all heads roughly one way, the young in the gaps. More than five start a second row */
const askew = [.12, -.2, .26, -.08, .18], ahead = [.1, -.35, .3, -.15, .4];
function huddle(i, n, c, w, kid) {
  const row = floor(i / (kid ? max(1, min(n, 5) - 1) : 5)), wide = kid ? max(1, min(n, 5) - 1) : min(5, n - row * 5), x = (i % (kid ? wide : 5) - (wide - 1) / 2) * w, z = (kid ? -.35 * w * (1 + row) : -row * w * 2.4) + ahead[i % 5] * w * .5, a = .6; return [c[0] + x * cos(a) + z * sin(a), c[1] - x * sin(a) + z * cos(a), a + askew[(i + (kid ? 2 : 0)) % 5]];
}
/* one evening for a member of a herd. False: it has something better to do */
function nightOf(r, dt, { id, list, young = [], bed }) {
  if (!dusk()) { rise(r, dt); return false; } const kid = young.includes(r), w = kid ? null : watcher(list), i = (kid ? young : list).indexOf(r), wide = NIGHT.flank[id]; listen(r, [...list, ...young], dt, r === w); r.side2 = 1;
  if (r.woke > 0 && r.near < 24 && !kid) { rise(r, dt); return false; } const [x, z, face] = wide ? huddle(i, list.length, bed, wide, kid) : placeIn(i, list.length, bed, NIGHT.round * max(1, list.length / 5)); toBed(r, x, z, face, dt, { watch: r === w, pace: NIGHT.pace[id] * (l0(r, x, z) > 40 ? 1.5 : 1) }); return true;
}
const l0 = (r, x, z) => hypot(r.pos.x - x, r.pos.z - z);

/* Torosaurus: the grown ones around the young */
function toroNight(r, dt) {
  if (r.mode === 'charge') { rise(r, dt); return false; } if (!dusk()) { rise(r, dt); return false; } const all = toros.filter(o => o.home[0] === r.home[0] && o.home[1] === r.home[1]);
  return nightOf(r, dt, { id: 'toro', list: all.filter(o => o.k > .7), young: all.filter(o => o.k <= .7), bed: bedNear('toro' + r.home, ...r.home, 45, 9) });
}
const pachyBed = g => bedNear('pachy' + g.home, ...g.home, 40, 6);
function pachyNight(r, dt) { return nightOf(r, dt, { id: 'pachy', list: pachys.filter(o => o.herd === r.herd), bed: dusk() && pachyBed(r.herd) }); }
/* the giants lie one behind the other in a wide round */
function alamoNight(r, dt) { const h = r.herd; return nightOf(r, dt, { id: 'alamo', list: alamos.filter(o => o.herd === h), bed: [h.x, h.z] }); }
/* the herd walks to its bed and stays. True while it does */
function herdNight(h, dt) { if (!dusk()) return false; const [x, z] = bedNear('alamo', h.x, h.z, 80, 24), l = hypot(x - h.x, z - h.z); if (l > .5) { h.x += (x - h.x) / l * min(l, 2.2 * dt); h.z += (z - h.z) / l * min(l, 2.2 * dt); } return true; }
function titanGroupNight(g, dt) { if (!dusk() || g.guard > 0 || g.bolt > 0) return false; const b = bedNear(g.id + (g.placed ? g.home : ''), g.x, g.z, 45, NIGHT.flank[g.id] * 2.5), l = hypot(b[0] - g.x, b[1] - g.z); if (l > .3) { g.x += (b[0] - g.x) / l * min(l, 1.6 * dt); g.z += (b[1] - g.z) / l * min(l, 1.6 * dt); } g.to = [g.x, g.z]; return true; }
function titanNight(r, dt) {
  const g = r.group, all = titans[g.id].filter(o => o.group === g); if (g.guard > 0 || g.bolt > 0 || r.tree) { rise(r, dt); return false; } if (!dusk()) { rise(r, dt); return false; } r.bip = damp(r.bip, 0, 3, dt); r.rear = damp(r.rear || 0, 0, 5, dt);
  return nightOf(r, dt, { id: g.id, list: all.filter(o => !o.young), young: all.filter(o => o.young), bed: [g.x, g.z] });
}
/* Nodosaurs live in pairs. The second one keeps to the side of the first */
const partnerOf = r => { const l = nodos.filter(o => o.home[0] === r.home[0] && o.home[1] === r.home[1]), i = l.indexOf(r); return l[i % 2 ? i - 1 : i + 1]; }, leads = r => { const o = partnerOf(r); return !o || nodos.indexOf(r) < nodos.indexOf(o); };
function nodoNight(r, dt) {
  if (r.mode !== 'graze') { rise(r, dt); return false; } if (!dusk()) { rise(r, dt); return false; } const o = partnerOf(r), first = leads(r), b = bedNear('nodo' + r.home, ...r.home, 40, 5); listen(r, o ? [r, o] : [r], dt, false);
  if (r.woke > 0 && r.near < 20) { rise(r, dt); return false; } r.rear = damp(r.rear || 0, 0, 5, dt); toBed(r, b[0] + (o ? first ? -1.9 : 1.9 : 0), b[1], first ? 0 : PI, dt, { pace: NIGHT.pace.nodo * (l0(r, ...b) > 40 ? 1.4 : 1) }); return true;
}
/* by day the second one walks beside the first, a little behind */
function nodoBeside(r, dt) {
  if (leads(r)) return false; const o = partnerOf(r), x = o.pos.x + cos(o.yaw) * 4.2 - sin(o.yaw) * 1.5, z = o.pos.z - sin(o.yaw) * 4.2 - cos(o.yaw) * 1.5, l = hypot(x - r.pos.x, z - r.pos.z); r.tgt = [r.pos.x, r.pos.z];
  if (l < (r.v > .3 ? 1.2 : 3.2)) return false; if (l < 7 && o.v > .3) { r.walk(dt, x + sin(o.yaw) * 6, z + cos(o.yaw) * 6, o.v * (1 + .05 * l), .6); } else r.walk(dt, x, z, l > 12 ? 1.7 : 1, .8); r.np = damp(r.np, -.15, 1.5, dt); r.ny = damp(r.ny, 0, 2, dt); return true;
}
/* a hatchling's night: it slips into cover near the herd, lies flat and does not stir until you almost step on it */
function denFor(c) {
  const h = c.src; let best = null, top = -9; for (let i = 0; i < 46; i++) { const a = rand(TAU), d = rand(...NIGHT.den) + (h.kind === 'alamo' ? 10 : 0), x = h.x + cos(a) * d, z = h.z + sin(a) * d, y = heightAt(x, z); if (y < .5 || critters.some(o => o !== c && o.den && hypot(o.den[0] - x, o.den[1] - z) < 5)) continue; let wood = 0; trunksNear(x, z, 4, (X, Y, Z, s, R) => { if (hypot(X - x, Z - z) > R + .5) wood = 1; else wood = -4; }); const s = max(bioAt(x, z, 1), .9 * bioAt(x, z, 0)) * 2 + wood * .8 - hypot(x - c.pos.x, z - c.pos.z) / 60 + rand(.2); if (s > top) { top = s; best = [x, z]; } }
  return best;
}
function hatchlingNight(c, v, dt) { // null: it is day, or it has been found
  if (!dusk()) { c.den = null; c.hid = 0; if (c.dino) rise(c.dino, dt); return null; } if (!(c.den ||= denFor(c))) return null; const x = c.den[0] - c.pos.x, z = c.den[1] - c.pos.z, l = hypot(x, z), d = hypot(P.pos.x - c.pos.x, P.pos.z - c.pos.z);
  if (l > (c.hid ? 2.5 : .7)) { c.hid = 0; rise(c.dino, dt); c.t = max(c.t, 1); if (c.detour > 0) { c.detour -= dt; return .9; } c.yaw += clamp(angDiff(c.yaw, atan2(x, z)), -1, 1) * 3 * dt; return min(1.7, .4 + l * .5); }
  c.hid = 1; c.t = max(c.t, 1); c.dino.doze = damp(c.dino.doze || 0, 1, 1.5, dt); if (d > 1.6 + 1.2 * kOf() || gaitNow() === 0) c.aware = min(c.aware, .3); return 0;
}
/* the young pachycephalosaurs go to the middle of the ring */
function youngNight(c, v, dt) {
  if (!dusk() || c.fleeing > 0) { if (c.dino) rise(c.dino, dt); return v; } const n = pachys.filter(o => o.herd === c.herd).length, i = critters.filter(o => o.herd === c.herd && o.kind === 'pachy').indexOf(c), [tx, tz, face] = huddle(max(0, i), n, pachyBed(c.herd), NIGHT.flank.pachy, true), x = tx - c.pos.x, z = tz - c.pos.z, l = hypot(x, z);
  if (l > (c.hid ? 1.4 : .5)) { c.hid = 0; rise(c.dino, dt); c.t = max(c.t, 1); c.yaw += clamp(angDiff(c.yaw, atan2(x, z)), -1, 1) * 3 * dt; return min(2, .3 + l * .6); } c.hid = 1; c.t = max(c.t, 1); c.yaw += clamp(angDiff(c.yaw, face), -1, 1) * dt; c.dino.doze = damp(c.dino.doze || 0, bedtime() ? 1 : 0, 1.2, dt); return 0;
}
/* the landing place that is closest at dusk */
const nearBed = p => ['dance', 'palm', 'lake', 'needle'].map(k => [k, hypot(PLACES[k].x - p.x, PLACES[k].z - p.z)]).sort((a, b) => a[1] - b[1])[0][0];
/* another Quetzalcoatlus: folds up where it stands. Walk up to it and it looks up, so that you can still bow to it */
function peerNight(q, dt, busy) {
  const m = q.m; if (!busy && dusk()) listen(q, [q], dt, false); const on = !busy && bedtime() && !(q.woke > 0) && q.show <= 0; q.asleep = on ? 1 : 0; m.sleep = damp(m.sleep, on ? 1 : 0, on ? .9 : 2, dt); if (!on) return dusk() && !busy && m.sleep > .2;
  q.v = damp(q.v, 0, 4, dt); q.call = max(q.call, 6); m.stoop = damp(m.stoop, 0, 2, dt); m.hy = damp(m.hy, 0, 1, dt); m.hp = damp(m.hp, 0, 1, dt); return true;
}
const wakeAll = () => { beds.clear(); for (const l of [toros, alamos, pachys, nodos, ...Object.values(titans)]) for (const r of l) r.woke = 0; };
/* you walk between sleepers without waking them */
let slept = 0;
function stepNights(dt) {
  if (mode !== 'play' || P.mode !== 'ground' || !bedtime()) { slept = 0; return; } let n = 0, m = 0; for (const l of [toros, alamos, pachys, nodos, ...Object.values(titans)]) for (const r of l) if (abs(r.pos.x - P.pos.x) < 12 && abs(r.pos.z - P.pos.z) < 12 && r.abed) { if (r.asleep) n++; if (r.woke > 0) m++; }
  if (n) { note('beds'); hint('beds', 'They are asleep. Stalk, and they will not hear you.', 90); } slept = n > 1 && !m ? slept + dt : 0; if (slept > 6) find('e-beds');
}
NOTES.beds = ['Asleep in a huddle', 'How dinosaurs slept is hardly known. Two small meat-eaters from China were found curled up like birds. Whether giants lay down, and whether herds set a watch, no fossil shows. Elephants mostly doze on their feet, cattle fold their legs and lie close together. The nights here are borrowed from cattle.', 'mei'];
LINK.mei = ['Wikipedia on Mei, a dinosaur found asleep', 'https://en.wikipedia.org/wiki/Mei_long'];
FINDS.Events.push(FIND['e-beds'] = ['e-beds', 'On tiptoe', 'Stay among sleeping plant-eaters at night without waking one.', animal('toro', { doze: 1 })]);
