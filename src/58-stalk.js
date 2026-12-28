/* ───────── Followed at night ─────────
   From the second level of the story on, hunters do not simply appear at night. Troodontids, or a raptor while you are small, follow you first. You hear them and see their eyes, and Cimi hides. They come closer, and only then they attack.
   Scare them, strike one, launch, swim or reach a roost, and they give up. At a roost nobody follows you, and in the open your sleep is broken once in a night at most.
   hours: from and to. wait: seconds into the night until the first, and between two. most: in one night. from: metres at which they begin. far, close: metres they keep, and seconds of it at least, the first time longer. signs: how often you must have heard them before they come closer. sound: seconds between two sounds.
   tries: attacks until they have had enough: troodontids together, a raptor. lose: seconds without you until they give up. tired: seconds an attack lasts at most. sleep: chance that they find you asleep in the open. raptor: chance that it is a raptor. call: metres at which your scare call reaches them: it ends the hunt once they are close, and only delays it before. */
const STALK = { hours: [20.8, 4.1], wait: [[14, 34], [45, 70]], most: 2, from: 64, far: [40, [9, 13], 15], close: [17, [6, 9], 9], signs: 3, sound: [1.8, 3.6], tries: { troo: 3, sauro: 2 }, lose: 7, tired: 26, sleep: .35, raptor: .4, call: 48 };
let stalk = null, stalkWait = 20, stalkNight = -1, stalkCount = 0, stalkNap = 0;
const nightNow = () => P.day - (P.hour < 12 ? 1 : 0), stalkers = () => stalk ? stalk.list.filter(r => !r.dead && !r.gone && (raiders.includes(r) || raptors.includes(r) && r.mode !== 'leave')) : [];
function calmStalk() { stalk = null; stalkWait = rand(...STALK.wait[0]); stalkNight = -1; stalkCount = 0; stalkNap = 0; }
/* where they set out: on foot from you, behind your back if it can be */
function stalkFrom(i) { const h0 = heightAt(P.pos.x, P.pos.z); for (let n = 0; n < 40; n++) { const a = camYaw + PI + rand(-1, 1) * (.5 + n * .07), d = STALK.from + rand(-6, 6) + i * 3, x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d, h = heightAt(x, z); if (h > .3 && abs(h - h0) < 12) return [x, z]; } return null; }
function startStalk(kind) {
  kind ||= P.grow < BOLD && !homeSafe(P.pos.x, P.pos.z) && !missing('sauro') && test.hunt.sauro > 0 && Math.random() < STALK.raptor ? 'sauro' : 'troo'; const s = { kind, list: [], phase: 0, t: 0, signs: 0, sound: 1.5, tries: 0, lost: 0, first: !P.flags['new-stalk'] };
  const n = kind === 'sauro' ? 1 : min(3, (P.grow < .3 ? 2 : 3) - (ease().raid > 1 ? 1 : 0)) - missing('troo');
  for (let i = 0; i < n; i++) { const at = stalkFrom(i); if (!at) continue; const r = put(new Dino(kind, rand(.95, 1.12)), ...at); Object.assign(r, { hp: kind === 'sauro' ? 2 : 1, flee: 0, t: 9, a: atan2(at[1] - P.pos.z, at[0] - P.pos.x), mode: 'shadow', cool: 0, bites: 0, open: 0, stare: 0, side: pick([-1, 1]), stalk: s, nth: i }); r.yaw = atan2(P.pos.x - at[0], P.pos.z - at[1]); (kind === 'sauro' ? raptors : raiders).push(r); s.list.push(r); }
  if (!s.list.length) return false; s.need = rand(...STALK.far[1]) + (s.first ? STALK.far[2] - STALK.far[1][0] : 0); stalk = s; return true;
}
/* they have had enough, or lost you */
function endStalk(msg) { const s = stalk; if (!s) return; s.over = 1; for (const r of stalkers()) if (r.kind === 'sauro') quitRaptor(r); else r.flee = max(r.flee, 30); stalk = null; stalkWait = rand(...STALK.wait[1]); if (msg && mode === 'play') popup(msg); }
function stepStalk(dt) {
  if (mode !== 'play' && mode !== 'sleep' || P.hp <= 0) { if (stalk && mode === 'dying') endStalk(); return; }
  const dark = between(STALK.hours), safe = P.mode !== 'ground' && P.agl > 5 || P.swim || !!roostAt(P.pos);
  if (!stalk) {
    if (!rung().stalk || staged || !dark || nest || brood || dance || P.fight || safe || P.invul > 0 && mode === 'play' || !(test.hunt.troo > 0) || raiders.length || raptors.length || rexes.some(r => r.mode !== 'roam')) return;
    if (stalkNight !== nightNow()) { stalkNight = nightNow(); stalkCount = 0; stalkNap = Math.random() < STALK.sleep / ease().raid ? rand(.6, 2.6) : 0; stalkWait = min(stalkWait, rand(...STALK.wait[0])); }
    if (stalkCount >= STALK.most) return; if (mode === 'sleep') { if (!(stalkNap > 0) || P.lay < stalkNap) return; stalkNap = 0; } else if ((stalkWait -= dt * test.hunt.troo / ease().raid) > 0) return;
    if (!startStalk()) { stalkWait = 5; return; } stalkCount++; if (mode === 'sleep') { wake('A sound wakes you'); P.invul = 0; } return;
  }
  const s = stalk, all = stalkers(); s.t += dt; if (!all.length) { endStalk(); return; } if (nest || dance || light > .4 && !staged) { endStalk(); return; } if (mode === 'sleep') wake('Something is close');
  const near = min(...all.map(r => hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z)));
  if (s.phase < 2 && all.some(r => r.flee > 0)) { endStalk('They slink away into the dark'); return; } // you were quicker
  if (P.call?.kind === 'scare' && P.call !== s.heard && near < STALK.call && s.phase < 2) { s.heard = P.call; if (s.phase) { endStalk('They slink away into the dark'); return; } s.t = 0; s.need = rand(...STALK.far[1]); popup('They stop, but they are still there'); }
  s.lost = safe ? s.lost + dt : 0; if (s.lost > STALK.lose) { endStalk(roostAt(P.pos) ? 'They do not come here' : 'They have lost you'); return; }
  if ((s.sound -= dt) < 0 && s.phase < 2 && near < 62) { // a rustle, a twig, a hiss
    s.sound = rand(...STALK.sound); s.signs++; const v = clamp(1.25 - near / 70, .3, 1); pick([() => snd.rustle(v), () => snd.tock(.7 * v), () => { snd.rustle(.6 * v); snd.rasp(.22 * v); }])();
    if (s.signs === 1) { note(s.kind); if (!firstTime('stalk', 'Something follows you', 'Listen, and look around for eyes in the dark. Hold Q when they come close to scare them off, launch, or reach a roost.', 9)) hint('stalk', 'Something follows you in the dark', 150); }
  }
  if (s.phase === 0) { if (s.t > s.need && s.signs >= STALK.signs && near < STALK.far[0] + 8) { s.phase = 1; s.t = 0; s.need = s.first ? STALK.close[2] : rand(...STALK.close[1]); } else if (s.t > 60) endStalk(); }
  else if (s.phase === 1) { if (s.t > s.need && near < STALK.close[0] + 9 && !safe) { s.phase = 2; s.t = 0; s.go = all.reduce((a, r) => hypot(a.pos.x - P.pos.x, a.pos.z - P.pos.z) < hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) ? a : r); snd.rasp(1); rumble(.25, .4, 200); hint('stalked', 'They come. Strike, or hold Q to scare them.', 60); all.forEach((r, i) => { r.t = r === s.go ? 0 : 2 + i * 1.4; }); } else if (s.t > 40) endStalk('They have lost interest'); }
  else { for (const r of all) { if (r.flee > 0 && !r.fled || r.mode === 'rush' && !r.rushed) s.tries++; r.fled = r.flee > 0 || r.mode === 'rush'; r.rushed = r.mode === 'rush' || r.flee > 0; } if (s.t > STALK.tired || s.tries >= STALK.tries[s.kind] && all.every(r => r.mode !== 'rush')) endStalk('They have had enough'); }
}
/* one of them, before the attack: keeps to your back, stands still while you look at it. False when it is let loose */
function creepUp(r, dt) {
  const s = r.stalk, p = r.pos, dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = hypot(dx, dz), dir = atan2(dx, dz); if (s.over) { if (r.kind === 'sauro') quitRaptor(r); else r.flee = 20; return true; }
  if (s.phase === 2) { if (r.kind !== 'sauro') return false; if (r.cool <= 0 && d < 34 && P.mode === 'ground') { r.mode = 'rush'; r.wind = .7; r.left = 5.5; snd.rasp(1); return true; } }
  const R = (s.phase ? STALK.close[0] : STALK.far[0]) + r.nth * 2, seen = d < 45 && abs(angDiff(camYaw, dir)) < .5; r.ny = damp(r.ny || 0, clamp(angDiff(r.yaw, dir + PI), -.9, .9), 5, dt); r.look = seen ? (r.look || 0) + dt : max(0, (r.look || 0) - dt);
  if (seen && r.look < 3.5 && d > 9) { r.v = damp(r.v, 0, 8, dt); r.yaw += clamp(angDiff(r.yaw, dir + PI), -1, 1) * 3 * dt; r.np = damp(r.np, -.2, 5, dt); return true; }
  const back = camYaw + PI + (r.nth - .5) * .7 * r.side, a = dir + clamp(angDiff(dir, back), -.5, .5), tx = P.pos.x + sin(a) * R, tz = P.pos.z + cos(a) * R, l = hypot(tx - p.x, tz - p.z);
  if (l > 1.5) { r.walk(dt, tx, tz, clamp(l * .45, 1, d > R + 12 ? 6 : 2.6), 3.5); r.np = damp(r.np, -.2, 3, dt); } else { r.v = damp(r.v, 0, 6, dt); r.yaw += clamp(angDiff(r.yaw, dir + PI), -1, 1) * 2.5 * dt; r.np = damp(r.np, .1 + .1 * sin(r.tm * 2), 3, dt); }
  if (r.kind === 'troo') { const h = heightAt(p.x, p.z); if (h < -.25) { r.a = dir; } } return true;
}

/* ── lightning you can see ── A jagged ribbon from the clouds to the ground, and to the top of a tree if one stands there. Only a picture: what strikes you is in stepAir() (60-main.js) */
const BOLT = { near: [220, 480], far: [700, 1700], up: 520, parts: 22, sway: .09, wide: .0035, last: .5 };
const boltLook = (() => {
  const n = (BOLT.parts + 1) * 2 + 3 * 14, g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const strip = (from, k) => { for (let i = 0; i < k; i++) { const a = from + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }; strip(0, BOLT.parts); for (let b = 0; b < 3; b++) strip((BOLT.parts + 1) * 2 + b * 14, 6); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#e8ecff', transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.visible = false; m.renderOrder = 6; scene.add(m); return { m, t: 9 };
})();
function throwBolt(near) {
  const a = camYaw + rand(-1, 1) * (near ? .9 : .7), d = rand(...(near ? BOLT.near : BOLT.far)); let x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d, y = max(heightAt(x, z), 0), top = y; trunksNear(x, z, 45, (X, Y, Z, s, R, t) => { const h = Y + [24, 15.5, 12, 3.6][t > 3 ? 3 : t] * s * .85; if (t <= 3 && h > top) { top = h; x = X; z = Z; } });
  const c = camera.position, q = boltLook.m.geometry.attributes.position, sx = z - c.z, sz = c.x - x, sl = hypot(sx, sz) || 1, ux = sx / sl, uz = sz / sl, w = BOLT.wide * hypot(x - c.x, z - c.z), path = []; let off = 0, n = 0; const put1 = (o, h, wide) => { q.setXYZ(n++, x + ux * (o - wide), h, z + uz * (o - wide)); q.setXYZ(n++, x + ux * (o + wide), h, z + uz * (o + wide)); };
  for (let i = 0; i <= BOLT.parts; i++) { const u = i / BOLT.parts; path.push([off, top + BOLT.up * u]); put1(off, top + BOLT.up * u, w * (.45 + .55 * u)); off += rand(-1, 1) * BOLT.up * BOLT.sway * .6; }
  for (let b = 0; b < 3; b++) { let [o, h] = path[6 + b * 5 + floor(rand(3))]; const s = pick([-1, 1]); for (let i = 0; i < 7; i++) { put1(o, h, w * .5 * (1 - i / 7)); o += s * rand(4, 20); h -= rand(8, 24); } }
  q.needsUpdate = true; boltLook.t = 0;
}
function stepThrown(dt) { const b = boltLook; if (b.t > BOLT.last) { if (b.m.visible) b.m.visible = false; return; } b.t += dt; b.m.visible = true; b.m.material.opacity = (1 - smooth(.12, BOLT.last, b.t)) * (steady.matches ? .7 : b.t > .08 && b.t < .13 ? .35 : 1); }
