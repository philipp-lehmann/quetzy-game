/* ───────── 17c. Portraits: the animal of a saved life, and your largest beside a grown one ───────── */
/* Saved lives: the chosen slot's animal stands on the sand at Heron Bend, next to the sheet. The camera never moves closer, so size shows. */
const port = { on: false, n: 0, q: null, look: null, key: '', at: null, cam: null, wide: true, t: 0, turn: 0 }, PORT = { a: 2.55, d: 11.8, up: 2.2, fov: 40 };
const lookOf = p => ({ sex: p.sex || 'm', crest: p.crest, body: p.body || SEX[p.sex || 'm'].bodies[0], marks: marksOf(p) });
function showLife(n) { // which slot to look at
  port.n = n; const s = readLife(n); port.look = s ? { ...lookOf(s.p), k: spanOf(s.p) / SPAN } : null; [...$('lives').querySelector('ul').children].forEach((li, i) => li.classList.toggle('sel', i + 1 === n));
}
function portSpot() { // flat, bare and dry
  let best = [PLACES.start.x, PLACES.start.z], low = 1e9; for (let i = 0; i < 300; i++) { const a = i * 2.4, d = sqrt(i / 300) * 60, x = PLACES.start.x + cos(a) * d, z = PLACES.start.z + sin(a) * d, h = heightAt(x, z), [gx, gz] = gradAt(x, z, 6); if (h < .5) continue; let s = hypot(gx, gz) * 20 + (bioAt(x, z, 0) + bioAt(x, z, 1)) * 5 + d * .02; trunksNear(x, z, 13, () => { s += 4; }); if (s < low) { low = s; best = [x, z]; } }
  return V3(best[0], heightAt(...best), best[1]);
}
function stepPortrait(dt) {
  const open = mode === 'panel' && openId === 'lives' && slideKey === 'lives' + innerWidth; if (open && port.wide !== slideTo > 0) { port.wide = slideTo > 0; drawLives($('lives').querySelector('ul').contains(document.activeElement) ? port.n : 0); }
  if (!open || !port.wide) { if (port.on) endPortrait(); return; }
  if (!port.on) { port.on = true; port.at ||= portSpot(); port.cam = { p: camera.position.clone(), q: camera.quaternion.clone(), f: camera.fov }; }
  const L = port.look, key = L ? port.n + L.sex + L.crest + L.body + L.marks + L.k : ''; if (key !== port.key) { port.q?.dispose(); port.q = L ? new Quetz(L) : null; port.key = key; port.turn = .9; }
  me.g.visible = false; if (pair.q) pair.q.g.visible = false; port.t += dt; port.turn = damp(port.turn, 0, 5, dt); const p = port.at, t = port.t, A = PORT.a;
  if (port.q) { const m = port.q, k = L.k; m.hy = damp(m.hy, sin(t * .5) * .7 + sin(t * .23) * .3, 2, dt); m.hp = damp(m.hp, .12 * sin(t * .37), 2, dt); m.pose(dt); T0.copy(p); T0.y += m.hs * k; m.put(T0, A + .75 + .45 * sin(t * .22) + port.turn, 0, 0, k); }
  const D = clamp(11.2 * innerHeight / max(200, innerWidth - 2 * slideTo), PORT.d, 24); // far enough for a grown one, the same for every slot
  setHour(clamp(P.hour, 7, 18)); camera.position.set(p.x + sin(A) * D, p.y + 2.4, p.z + cos(A) * D); camera.position.y = max(camera.position.y, max(0, heightAt(camera.position.x, camera.position.z)) + 1); camera.fov = PORT.fov; camera.updateProjectionMatrix(); camera.lookAt(p.x, p.y + PORT.up, p.z);
}
function endPortrait() { port.on = false; port.q?.dispose(); port.q = null; port.key = ''; me.g.visible = true; if (pair.q) pair.q.g.visible = true; if (mode === 'panel') { const c = port.cam; camera.position.copy(c.p); camera.quaternion.copy(c.q); camera.fov = c.f; camera.updateProjectionMatrix(); setHour(P.hour); } }

/* Title: your largest flies beside the grown one, both equally far from the camera, so the sizes compare */
const pair = { q: null, key: '', at: V3(), side: V3(), mid: V3() };
const pairLook = () => bestLook ? bestLook.marks ? bestLook : { ...bestLook, marks: sameLook(bestLook) } : (() => { const s = allLives().filter(l => l.s).sort((a, b) => b.s.p.gen - a.s.p.gen || b.s.p.grow - a.s.p.grow)[0]; return s ? lookOf(s.s.p) : { sex: 'f', crest: CRESTS[1], body: SEX.f.bodies[0] }; })(); // records from before looks were kept: the colours of the family
/* a record from before the wing patterns: those of the saved life with the same colours, if it is still there */
function sameLook(L) { const s = allLives().find(({ s }) => s && s.p.crest === L.crest && (s.p.sex || 'm') === L.sex && (!s.p.body || s.p.body === L.body))?.s; return s ? marksOf(s.p) : undefined; }
function dropPair() { if (!pair.q) return; pair.q.dispose(); pair.q = null; pair.key = ''; }
function callPair() { // after the record or the lives changed
  if (!best) { dropPair(); return; } const L = pairLook(), key = L.sex + L.crest + L.body + L.marks; if (key === pair.key) return; dropPair(); pair.q = new Quetz(L); pair.q.air = 1; pair.key = key;
}
function stepPair(dt, right, gap) {
  const m = pair.q, k = clamp(best, START_SPAN, 12.5) / SPAN, t = show.t, p = pair.at.copy(P.pos).addScaledVector(right, gap); p.y += .5 * sin(t * .5 + 1) - .2; m.famp = damp(m.famp, sin(t * .31 + 2) > .4 ? .55 : 0, 3, dt); m.fph += dt * TAU * lerp(2.3, 1.35, k); m.load = 1.1; m.bank = P.bank; m.hy = .25 * sin(t * .4); m.pose(dt); m.put(p, P.yaw, P.pitch, P.bank + .05 * sin(t * .6), k);
}
/* the labels stay above the text of the title. In a wide window it stands beside them */
let lidT = 0, lidY = 1e9; const pairLid = () => { const t = performance.now(); if (t > lidT) { lidT = t + 700; const p = $('title').querySelector('p'); lidY = p && innerWidth < innerHeight ? p.getBoundingClientRect().top : 1e9; } return lidY; };
function pairTags() { // names under the two
  const on = !!pair.q && mode === 'title', e = $('pair'); e.hidden = !on; if (!on) return; const put = (b, p, k) => { T0.copy(p); T0.y -= .3 + 1.2 * k; T0.project(camera); b.style.transform = `translate(${((T0.x * .5 + .5) * innerWidth).toFixed(1)}px,${min((-T0.y * .5 + .5) * innerHeight, pairLid() - (b === e.children[0] ? 64 : 32)).toFixed(1)}px) translate(-50%,0)`; }; put(e.children[0], P.pos, kOf()); put(e.children[1], pair.at, best / SPAN); const s = `Your largest, ${best.toFixed(1)} m`; if (e.children[1].textContent !== s) e.children[1].textContent = s;
}
