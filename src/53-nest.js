/* ───────── 16b. What the nest and its three places look like ─────────
   Looks only: raids, hatching and food live in 53-family.js and 53-sites.js. nestG holds the bowl first, then the six eggs. The bowl is
   a group of its own, so that hiding eggs never hides a twig. Nobody has found a nest of this animal: rim and bedding are borrowed from birds. */
const NESTLOOK = { rim: 1.18, high: .36, foot: 2.15, bare: 2.7, stages: 4, step: .19 }; // metres: where the rim is, how high, where the mound ends, how far no fern or reed grows. stages: loads of twigs that arrive during the watch, one each `step` of the time
const EARTH = { isle: ['#8d7350', '#6b553b'], shore: ['#d2b684', '#b2925f'], shelf: ['#a37f6b', '#7d5a4d'] };
const nestLook = (() => {
  const r = rng(12), T = NESTLOOK, grey = c => CLIMATE.ash ? c.lerp(C3('#a29b96'), .55) : c;
  // a grid of points: f(u, v) gives [x, y, z], col(u, v, k) the colour. back: also seen from behind
  const sheet = (nu, nv, f, col, back) => {
    const P = [], C = [], S = [], X = [], k = C3(0); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); col(i / nu, j / nv, k); C.push(k.r, k.g, k.b); S.push(i / nu * 4, j / nv); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; X.push(a, a + 1, b, b, a + 1, b + 1); }
    if (back) { const n = P.length / 3; P.push(...P); C.push(...C.map(c => c * .82)); S.push(...S); for (let i = 0, m = X.length; i < m; i += 3) X.push(X[i] + n, X[i + 2] + n, X[i + 1] + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2)); g.setIndex(X); g.computeVertexNormals(); return g;
  };
  const wob = a => .06 * sin(a * 3 + 1) + .05 * sin(a * 5 + 2.6), up = (R, a) => { const q = R / T.rim, h = T.high * (1 + .9 * wob(a + 1)); return R < T.rim ? .03 + (h - .03) * smooth(.45, 1, q) : h * (1 - smooth(1, T.foot / T.rim, q)) - .22 * smooth(1.3, T.foot / T.rim, q); };
  const mound = ([a, b]) => { const A = grey(C3(a)), B = grey(C3(b)); return sheet(56, 18, (u, v) => { const t = u * TAU, R = v * T.foot, w = R * (1 + wob(t) * smooth(.2, .6, v)); return [sin(t) * w, up(R, t) + .025 * sin(t * 13 + v * 21) * smooth(.3, .6, v), cos(t) * w]; }, (u, v, k) => k.copy(A).lerp(B, clamp(.75 * smooth(.5, .1, v) + .35 * smooth(.35, .9, sin(u * 90 + v * 17)) * smooth(.2, .5, v)))); };
  const egg = i => bake([{ at: [0, 0, 0], r: [.165, .16, .235], m: 26, n: 18, col: (x, y, z, k) => k.set('#ece2cc').lerp(C3('#a98d6b'), .6 * smooth(.86, .97, sin(x * 9 + i * 5) * sin(y * 8 + z * 5 + i) + .35 * sin(z * 23 + x * 17))).lerp(C3('#b59b78'), .45 * smooth(-.2, -.8, y)) }]);
  const wood = [C3('#7c6a57'), C3('#93806a'), C3('#5f4f41')], leaf = [C3('#8d8a4a'), C3('#a3915a'), C3('#76803f')];
  const pick3 = l => l[floor(r() * l.length)];
  const twigs = (n, lift) => bake(Array.from({ length: n }, () => { const a = r() * TAU, w = .3 + r() * .3, R = T.rim * (.9 + r() * .24), d = (r() - .5) * .3, t = .012 + r() * .016; return { pts: [-1, -.3, .35, 1].map((s, j) => [sin(a + s * w) * (R + s * d), up(R + s * d, a + s * w) + .03 + lift + (j % 2 ? .03 : 0), cos(a + s * w) * (R + s * d), t * (1 - .5 * abs(s))]), n: 7, m: 5, col: pick3(wood) }; }));
  const fronds = (n, fresh) => { const g = new Geo(); for (let i = 0; i < n; i++) { const a = i * 2.4 + r() * .6, R = fresh ? .75 + r() * .2 : .2 + r() * .2, c = pick3(leaf).clone(); if (fresh) c.lerp(C3('#6d8a40'), .6); g.frond(cos(a) * R, up(R, PI / 2 - a) + .05, sin(a) * R, a + (r() - .5) * .9, fresh ? .95 + r() * .3 : .72 + r() * .2, .17, .34, .62, 3, c.offsetHSL(0, 0, (r() - .5) * .08), 4, 0); } const m = new THREE.InstancedMesh(g.build(), nearMat, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };
  const solid = g => { const m = new THREE.Mesh(g, skinMat); m.castShadow = m.receiveShadow = true; return m; };
  const mounds = Object.fromEntries(Object.entries(EARTH).map(([k, c]) => [k, mound(c)])), bowl = new THREE.Group(), base = solid(mounds.isle), loads = [];
  bowl.add(base, fronds(15), solid(twigs(12, 0))); for (let i = 0; i < T.stages; i++) { const g = new THREE.Group(); g.add(solid(twigs(9, .015 + i * .022)), fronds(4, 1)); loads.push(g); bowl.add(g); }
  nestG.add(bowl); for (let i = 0; i < 6; i++) { const m = solid(egg(i)), a = i * 1.05, R = i % 2 ? .5 : .36; m.position.set(cos(a) * R, .11, sin(a) * R); m.rotation.set((r() - .5) * .5, r() * TAU, (r() - .5) * .5); nestG.add(m); }
  /* the empty nest you hatched from: broken shells in a flattened bowl */
  const old = new THREE.Group(), oldBase = solid(mounds.isle); oldBase.scale.y = .7; old.add(oldBase, fronds(9), solid(twigs(7, -.08))); const half = sheet(18, 8, (u, v) => { const t = u * TAU, e = v * (1.35 + .22 * sin(t * 7) + .12 * sin(t * 11)); return [sin(t) * sin(e) * .165, -.16 * cos(e), cos(t) * sin(e) * .235]; }, (u, v, k) => k.set('#ece2cc').lerp(C3('#c9b28e'), .5 * smooth(.7, .95, sin(u * 40 + v * 9))), 1);
  for (let i = 0; i < 9; i++) { const m = solid(half), a = i * 2.1, R = .25 + i * .11; m.position.set(cos(a) * R, .14 + .08 * smooth(.6, 1.1, R), sin(a) * R); m.rotation.set((r() - .5) * 1.7, r() * TAU, (r() - .5) * 1.7); m.scale.setScalar(.7 + r() * .3); old.add(m); }
  old.visible = false; scene.add(old); return { base, loads, old, oldBase, mounds };
})();
/* onto the ground, tilted with it, and nothing grows through it */
function seat(g, x, z) { const [gx, gz] = gradAt(x, z, 3); g.position.set(x, heightAt(x, z), z); g.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-gx, 1, -gz).normalize()); g.visible = true; G.uNest.value.set(x, z, NESTLOOK.bare); }
function seatNest() { nestLook.old.visible = false; nestLook.base.geometry = nestLook.mounds[NESTS[nest.site].soil || nest.site]; seat(nestG, nest.x, nest.z); nest.twigs = 0; nestLook.loads.forEach(l => { l.visible = false; }); beginCare(); }
/* the heir begins beside the nest it came from. In endless play the nest your young left stays until you lay again */
function seatOld() { G.uNest.value.set(0, 0, -9); nestLook.old.visible = false; const e = longLife(), s = e?.shells || P.gen > 1 && NESTS[bornAt]; if (!s) return; nestLook.oldBase.geometry = nestLook.mounds[e?.shells ? s.soil : bornAt]; seat(nestLook.old, s.x, s.z); }
function stepNestLook(dt) {
  const near = hypot(P.pos.x - nest.x, P.pos.z - nest.z) < 45, n = min(NESTLOOK.stages, floor(nest.t / nest.T / NESTLOOK.step) + Object.keys(nest.loads).length); if (n > nest.twigs) { nest.twigs = n; nestLook.loads.forEach((l, i) => { l.visible = i < n; }); if (near) snd.rustle(.35); }
  if (near && light > .3 && Math.random() < dt * 1.6) dust.puff(nest.x, heightAt(nest.x, nest.z) + rand(.4, 1.3), nest.z, 1, { dry: 1, spread: 1.6, v: .12, up: .12, size: .035, a: .8, life: 3.5, col: C3('#fff0c4') }); // motes in the light
}

/* a low flowering herb. Flowers were common by then, this one is invented */
function flowers() {
  const r = rng(6), g = new Geo(), leaf = C3('#6f8a45'), stem = C3('#7d8f52'); for (let i = 0; i < 9; i++) { const a = i * 2.4, s = .11 + r() * .05; g.card([cos(a) * .13, .05 + r() * .05, sin(a) * .13], [cos(a) * s, .03, sin(a) * s], [-sin(a) * s * .8, .02, cos(a) * s * .8], 0, leaf.clone().offsetHSL(0, 0, (r() - .5) * .1), [0, -.3, 0], .1); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + .8, d = .06 + r() * .24, x = cos(a) * d, z = sin(a) * d, h = .16 + r() * .16; g.trunk([[x * .5, 0, z * .5, .008, 0], [x, h, z, .006, .3]], 3, stem, stem); g.blob(x, h, z, .042, .022, .042, 0, C3('#e9d9a8'), C3(CLIMATE.ash ? '#cfc9bd' : '#fbf3d6'), r, .2); g.blob(x, h + .017, z, .016, .014, .016, 0, C3('#d99a2f'), C3('#e8b23c'), r, .1); } return g.build();
}
/* ── the three places ── Around the middle everything stays lower than a raider's hip. Only a palm or two stands taller, thin and alone. */
function dressSites() {
  const r = rng((VALLEY || 0) + 5), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), low = [[], [], []], R = (a, b) => a + r() * (b - a), hue = C3(0);
  const plant = (type, x, z, s, yaw = r() * TAU, lean = 0, dy = -.15) => { const k = TYPES.indexOf(type), c = cells[floor((z + HALF) / CS) * NC + floor((x + HALF) / CS)]; q.setFromEuler(e.set(0, yaw, lean, 'YXZ')); m.compose(V3(x, heightAt(x, z) + dy, z), q, V3(s, s, s)); const a = new Float32Array(c[k].length + 16); a.set(c[k]); a.set(m.elements, c[k].length); c[k] = a; };
  const bush = (i, x, z, s) => { q.setFromEuler(e.set(0, r() * TAU, 0)); low[i].push(m.clone().compose(V3(x, heightAt(x, z) - .05, z), q, V3(s, s, s))); };
  const ring = (S, a, d) => [S.x + sin(a) * d, S.z + cos(a) * d], shoreAt = (S, a, top = 95) => { for (let d = 14; d < top; d += 1.5) if (heightAt(...ring(S, a, d)) < .35) return d; return 0; }, fits = (x, z, lo = .5) => heightAt(x, z) > lo;
  const stones = (x, z, n, s) => { for (let i = 0; i < n; i++) { const X = x + R(-1.5, 1.5), Z = z + R(-1.5, 1.5); if (fits(X, Z, .1)) plant('rock', X, Z, s * R(.5, 1.1), undefined, 0, -.1 * s); } };
  { const S = NESTS.isle, a0 = r() * TAU; for (const [a, d, s, l] of [[a0, 17, .62, .2], [a0 + .13, 19.5, .48, -.12]]) { const p = ring(S, a, d); if (fits(...p)) plant('palm', ...p, s, a, l); }
    for (let i = 0; i < 3; i++) { const a = a0 + 1.4 + i * 1.9 + R(-.3, .3), d = shoreAt(S, a); if (d) { plant('log', ...ring(S, a, d - 1), R(.42, .62), a + R(-.5, .5), 0, -.05); stones(...ring(S, a + .06, d - 2.5), 4, .34); } }
    for (let i = 0; i < 46; i++) { const a = i * 2.4, p = ring(S, a, R(31, 46)); if (fits(...p, .8) && sin(a * 3 + a0) > -.35) bush(0, ...p, R(.55, 1.05)); } for (let i = 0; i < 4; i++) stones(...ring(S, r() * TAU, R(8, 24)), 3, .36); plant('log', ...ring(S, a0 + 2.6, 11), .42, a0 + 1, 0, -.05); for (let i = 0; i < 70; i++) { const a = i * 2.4, d = R(5, 40), p = ring(S, a, d); if (fits(...p, .9) && sin(a * 2 + d * .18) > .1) bush(2, ...p, R(.8, 1.4)); } }
  { const S = NESTS.shore; for (let i = 0; i < 5; i++) { const a = i * 1.26 + R(-.3, .3), d = shoreAt(S, a, 45) || R(12, 24), p = ring(S, a, d - 1); if (fits(...p, .1)) plant('log', ...p, R(.26, .48), r() * TAU, 0, -.05); }
    for (let i = 0; i < 7; i++) stones(...ring(S, i * .9 + r(), R(7, 24)), 4, i % 3 ? .26 : .42); for (let i = 0; i < 44; i++) { const p = ring(S, i * 2.4, R(5, 32)); if (fits(...p, .45)) bush(2, ...p, R(.7, 1.15)); } plant('log', ...ring(S, 2.2 + r(), 9.5), .4, r() * TAU, 0, -.04); for (let i = 0; i < 24; i++) { const p = ring(S, i * 2.4, R(22, 36)); if (fits(...p, .55)) bush(0, ...p, R(.45, .8)); } }
  { const S = NESTS.shelf, wind = r() * TAU; for (let i = 0; i < 15; i++) { const a = wind + (i / 14 - .5) * 1.9, d = 11.5 + sin(i * 2.3) * 1.4, p = ring(S, a, d), s = R(.5, .85); plant('rock', ...p, s, undefined, R(-.3, .3), -.2 * s); if (i % 2) stones(...p, 3, .3); }
    for (let i = 0; i < 9; i++) stones(...ring(S, r() * TAU, R(9, 34)), 3, .45); for (let i = 0; i < 60; i++) bush(1, ...ring(S, i * 2.4, R(5, 40)), R(1, 1.8)); for (let i = 0; i < 26; i++) bush(2, ...ring(S, i * 2.4 + 1, R(5, 30)), R(.6, 1.1)); const p = ring(S, wind + 2.6, 13); plant('log', ...p, .3, r() * TAU, 0, -.02); }
  low.forEach((l, i) => { if (!l.length) return; const src = i < 2 ? carpets[3 + i].geometry : flowers(), g = new THREE.BufferGeometry(); g.setIndex(src.index); for (const k in src.attributes) if (k !== 'aO') g.setAttribute(k, src.attributes[k]); const w = new THREE.InstancedMesh(g, nearMat, l.length); l.forEach((a, j) => w.setMatrixAt(j, a)); w.castShadow = w.receiveShadow = true; w.computeBoundingSphere(); scene.add(w); });
  treeLod.x = 1e9;
}
