/* ───────── 17e. Flights on the way into another valley ─────────
   Out: the old valley stays in view while the next one is made. A new generation: slowly around the nest and the parent beside it. Everything else: along the river behind a grown animal.
   In: the new valley from above, or around the nest, down to where the camera stands when you play. Any key or touch hurries it.
   A key or touch on the way out counts as well: then it goes on as soon as the land is there, and the flight in is left out.
   least: shortest flight out in seconds. nest, valley: seconds of the flight in. Both about half as long since 29 December 2026, as Philipp asked. */
const FLIGHT = { least: 2.2, nest: 3.2, valley: 3.7, hurry: 7, speed: 24, high: 46 };
const voyage = { on: '', kind: '', skip: 0, go: null, t: 0, T: 0, fast: 1, x: 0, z: 0, u: 0, from: 0, end: { p: V3(), q: V3() }, then: null }, calmEyes = matchMedia('(prefers-reduced-motion:reduce)').matches;
function flyOut(kind) {
  Object.assign(voyage, { on: 'out', kind, skip: 0, go: null, t: 0, fast: 1, from: rand(TAU) }); mode = 'title'; dropPair(); P.death = null; camera.fov = 52; camera.updateProjectionMatrix();
  freshLife({ grow: 1, max: TYPICAL, hour: kind === 'nest' ? 16.6 : 7.1, crest: P.crest, sex: P.sex, body: P.body, marks: P.marks, gen: 1, pos: P.pos.clone() }); $('hud').classList.add('off'); $('title').hidden = true;
  if (kind === 'nest') {
    const S = NESTS[bornAt]; P.pos.set(S.x - 3.1, 0, S.z + 1.2); P.yaw = 1.9; embody(); nestLook.base.geometry = nestLook.mounds[bornAt]; seat(nestG, S.x, S.z); nestG.children.forEach(c => { c.visible = true; }); nestLook.loads.forEach(l => { l.visible = true; }); voyage.x = S.x; voyage.z = S.z;
  } else { embody(); me.air = 1; voyage.u = PLACES.start.u - 620; }
}
/* the camera must already stand where it will play from: begin() comes first */
function flyIn(kind, then) {
  if (calmEyes) { then(); return; } for (let i = 0; i < 40; i++) chase(.1);
  const v = voyage, e = v.end; e.p.copy(camera.position); e.q.copy(camera.getWorldDirection(T0)).multiplyScalar(camDist).add(e.p); Object.assign(v, { on: 'in', kind, t: 0, T: FLIGHT[kind], fast: 1, then }); if (kind === 'nest') { const S = NESTS[bornAt]; v.x = S.x; v.z = S.z; }
  mode = 'title'; $('hud').classList.add('off'); hushAll(); $('say').classList.remove('on'); hits.clear();
}
function landHere() { const f = voyage.then; voyage.on = ''; voyage.then = null; tripScreen.hide(); mode = 'play'; $('hud').classList.remove('off'); hits.clear(); f?.(); }
function hurry() { if (voyage.on === 'in') voyage.fast = FLIGHT.hurry; else if (voyage.on === 'out') { voyage.skip = 1; voyage.go?.(); } }
/* the flight out lasts at least `ms` more, or until someone is in a hurry */
const outFor = ms => new Promise(done => { if (voyage.skip || ms <= 0) { done(); return; } voyage.go = done; setTimeout(done, ms); });
function stepVoyage(dt) {
  const v = voyage; v.t += dt * v.fast; const t = calmEyes ? 0 : v.t; if (v.on === 'in') flightIn(clamp(v.t / v.T)); else if (v.kind === 'nest') aroundNest(t, dt); else alongRiver(t, dt);
  if (v.on === 'in') { P.gs = 0; animateMe(dt); if (v.t > v.T * .62) tripScreen.quiet(); if (v.t >= v.T) landHere(); }
}
const overGround = (p, h) => { p.y = max(p.y, max(0, heightAt(p.x, p.z)) + h); return p; };
function aroundNest(t, dt) {
  const v = voyage, y = heightAt(v.x, v.z), a = v.from + t * .11, d = 9.5 + 1.5 * cos(t * .13); P.hour = min(18.5, 16.6 + t * .1); P.gs = 0; animateMe(dt);
  overGround(camera.position.set(v.x - 1 + sin(a) * d, y + 2.9 + .9 * sin(t * .17), v.z + cos(a) * d), 1); camera.lookAt(v.x - 1, y + 1.15, v.z + .4);
}
function alongRiver(t, dt) {
  const u = voyage.u + t * FLIGHT.speed, at = w => toXZ(w, (riverV(w - 70) + riverV(w) + riverV(w + 70)) / 3), [x, z] = at(u), [x1, z1] = at(u + 8), [x2, z2] = at(u + 40), yaw = atan2(x1 - x, z1 - z), turn = angDiff(yaw, atan2(x2 - x1, z2 - z1));
  P.mode = 'air'; P.nz = 1.1; P.V = 18; P.vel.set(0, 0, 0); P.agl = 40; P.pitch = .04; P.yaw = yaw; P.bank = damp(P.bank, clamp(-turn * 1.2, -.5, .5), 1.5, dt); P.flap = damp(P.flap, sin(t * .7 + .6) > .4 ? .8 : 0, 3, dt); P.pos.set(x, 0, z); P.pos.y = max(0, heightAt(x, z)) * .4 + FLIGHT.high + 5 * sin(t * .31); camYaw = yaw; animateMe(dt);
  const tall = innerWidth < innerHeight, a = yaw + PI + (tall ? .3 : .75) * cos(t * .12), d = 19, far = tall ? 9 : 26; overGround(camera.position.set(x + sin(a) * d, P.pos.y + 6.5 + 1.5 * sin(t * .21), z + cos(a) * d), 6); T0.set(x + sin(yaw) * far, P.pos.y - 6, z + cos(yaw) * far); camera.lookAt(T0);
}
function flightIn(s) {
  const v = voyage, e = v.end, k = smooth(0, 1, s), left = 1 - k, p = camera.position, dx = e.q.x - e.p.x, dz = e.q.z - e.p.z, l = hypot(dx, dz) || 1;
  if (v.kind === 'nest') { // a turn around the nest that closes in on the one that hatched
    const r = hypot(e.p.x - e.q.x, e.p.z - e.q.z), a = atan2(-dx, -dz) - 2.5 * left, R = lerp(r, 7.5, left), w = left * .8, cx = lerp(e.q.x, v.x, w), cz = lerp(e.q.z, v.z, w); p.set(cx + sin(a) * R, e.p.y + 1.7 * left, cz + cos(a) * R); T0.set(cx, e.q.y - .2 * left, cz);
  } else { const far = left ** 1.25, side = 130 * sin(PI * .5 * left) * left; p.set(e.p.x - dx / l * 560 * far + dz / l * side, e.p.y + 118 * left ** 1.5, e.p.z - dz / l * 560 * far - dx / l * side); T0.copy(e.q); T0.x += dx / l * 90 * left; T0.z += dz / l * 90 * left; }
  if (left > .02) overGround(p, v.kind === 'nest' ? .6 : min(9, 60 * left)); camera.fov = lerp(58, 52, left); camera.updateProjectionMatrix(); camera.lookAt(T0);
}
/* the last picture of the old valley, to look at while the page reloads */
function lastLook() { try { camera.updateMatrixWorld(); renderer.render(scene, camera); const c = document.createElement('canvas'), k = min(1, 1600 / canvas.width); c.width = canvas.width * k; c.height = canvas.height * k; c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .85); } catch (e) { return ''; } }
for (const type of ['keydown', 'pointerdown']) addEventListener(type, e => { if (!voyage.on) return; e.stopPropagation(); if (e.code === 'Space' || e.code === 'Tab') e.preventDefault(); if (!e.repeat) hurry(); }, true);
