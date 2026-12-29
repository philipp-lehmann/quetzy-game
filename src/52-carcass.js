/* ───────── The carcass ─────────
   Whole at first, with drained colours. As it is eaten, by you or by the tyrannosaur, it grows thin and the ribs come out. When nothing is
   left, the bones sink into the ground and are gone. Seconds: they lie for `lie`, sink for `sink`, and `next` after the last bite there is
   a new kill elsewhere. ribs: how much has to be eaten before they show. */
const REMAINS = { full: 150, ribs: .15, lie: 6, sink: 8, next: 60 };
{ const d = carcass.d, sp = d.c.sp, bone = C3('#d3c7aa'), old = C3('#9c8a6a'), parts = [], tint = (u, a, s, k) => k.copy(bone).lerp(old, .5 * smooth(.2, -.8, a));
  const at = z => { let i = 0; while (i < sp.length - 2 && sp[i + 1].z < z) i++; const f = clamp((z - sp[i].z) / (sp[i + 1].z - sp[i].z)); return ['y', 'rx', 'ry'].map(q => lerp(sp[i][q], sp[i + 1][q], f)); };
  for (let z = -.85; z < 1.6; z += .3) { const [y, rx, ry] = at(z); for (const s of [-1, 1]) parts.push({ pts: [.12, .7, 1.3, 1.9, 2.45].map((t, i) => [s * sin(t) * rx * .84, y + cos(t) * ry * .84, z - .1 * i, .05 - .006 * i]), n: 14, m: 6, col: tint }); }
  parts.push({ pts: [-2.2, -1.4, -.6, .2, 1, 1.7, 2.1].map(z => { const [y, , ry] = at(z); return [0, y + ry * .74, z, .085, .11]; }), n: 24, m: 7, col: tint });
  const m = carcass.ribs = new THREE.Mesh(bake(parts), skinMat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; d.g.add(m);
  // its own head: the red of the frill was for show, and fades in death
  const h = d.head.children[0], c = (h.geometry = h.geometry.clone()).attributes.color, k = C3(0), dull = C3('#8f7a58'); for (let i = 0; i < c.count; i++) { k.fromBufferAttribute(c, i); const red = smooth(1.9, 3.2, k.r / max(k.g, .001)); k.lerp(dull, red * .92); c.setXYZ(i, k.r, k.g, k.b); }
  carcass.skin = d.f.geo.attributes.color.array.slice(); }
function wearCarcass(e) { // e: how much of it has been eaten, 0 to 1
  const d = carcass.d, w = [1, .75, .4, .3, .3, .42, .6], a = d.f.geo.attributes.color, raw = C3('#6a3a2e'), { n, m, o } = d.f.d[0]; carcass.shown = e; carcass.ribs.visible = e > REMAINS.ribs;
  d.c.sp.forEach((q, i) => { d.rx[i] = q.rx * lerp(1, w[i], e); d.ry[i] = q.ry * lerp(1, w[i], e); }); d.slim = lerp(1, .42, e); d.posed = 0;
  a.array.set(carcass.skin); for (let j = 0; j < n; j++) { const f = smooth(.2, .35, j / (n - 1)) * (1 - smooth(.8, .92, j / (n - 1))) * smooth(REMAINS.ribs * .6, .5, e) * .75; for (let i = 0; i <= m; i++) { const q = (o + j * (m + 1) + i) * 3; a.array[q] = lerp(a.array[q], raw.r, f); a.array[q + 1] = lerp(a.array[q + 1], raw.g, f); a.array[q + 2] = lerp(a.array[q + 2], raw.b, f); } } a.needsUpdate = true;
}
function stepCarcass(dt) {
  const d = carcass.d, e = 1 - clamp(carcass.meat / REMAINS.full); if (abs(e - (carcass.shown ?? -1)) > .015 || e === 1 && carcass.shown < 1) wearCarcass(e);
  if (carcass.meat > 0) { carcass.end = 0; P.carc = P.carc || hypot(d.pos.x - P.pos.x, d.pos.z - P.pos.z) < 320; }
  else { carcass.end += dt; if (carcass.end > REMAINS.lie + REMAINS.sink) d.gone = 1; if (carcass.end > REMAINS.next && !waste.on) { newCarcass(); carcass.end = 0; } }
  d.step(dt); d.g.position.y -= 2.6 * smooth(REMAINS.lie, REMAINS.lie + REMAINS.sink, carcass.end);
}
