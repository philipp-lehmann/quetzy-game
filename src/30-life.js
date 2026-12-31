/* ───────── 5. Plants: araucarias, Javelinoxylon, fan palms, tree ferns. No grass: it had barely evolved. ───────── */
const leafTex = (() => { // four leaf shapes drawn once: leaf spray, conifer branch, palm fan, fern frond
  const S = 1024, Q = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }), r = rng(5);
  const lum = (a, b) => { const v = floor(a + r() * (b - a)); return `rgb(${v},${v},${v})`; };
  const leaf = (x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -w, l, 0); g.quadraticCurveTo(l * .45, w, 0, 0); g.fill(); g.restore(); };
  for (let i = 0; i < 260; i++) { const a = r() * TAU, d = sqrt(r()) * 185; g.fillStyle = lum(120 + i * .3, 190 + i * .25); leaf(Q / 2 + cos(a) * d, Q / 2 + sin(a) * d, a + (r() - .5) * 2.2, 40 + r() * 26, 10 + r() * 6); }
  const spray = (x0, y0, x1, y1, k) => { const L = hypot(x1 - x0, y1 - y0), a = atan2(y1 - y0, x1 - x0); g.strokeStyle = '#776a5a'; g.lineWidth = 6 * k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); for (let t = 0; t < L; t += 5) for (const s of [-1, 1]) { g.fillStyle = lum(120, 235); const q = t / L; leaf(x0 + cos(a) * t, y0 + sin(a) * t, a + s * (.95 - q * .4), (30 - q * 10) * k, 6 * k); } };
  for (let i = 1; i < 9; i++) for (const s of [-1, 1]) { const x = Q + 40 + i * 46; spray(x, Q / 2, x + 105 - i * 4, Q / 2 + s * (170 - i * 14), .95); } spray(Q + 20, Q / 2, Q + 490, Q / 2, 1.1);
  for (let i = 0; i < 34; i++) { const a = -PI / 2 + (i / 33 - .5) * 4.5; g.fillStyle = lum(135, 230); leaf(Q / 2, Q + Q * .56, a, 225 * (1 - .18 * abs(i / 33 - .5)), 11); }
  g.fillStyle = '#8a8a70'; g.fillRect(Q / 2 - 5, Q + Q * .55, 10, 230);
  for (let i = 0; i < 30; i++) for (const s of [-1, 1]) { const t = i / 30, y = Q * 2 - 22 - t * 470; g.fillStyle = lum(140, 235); leaf(Q * 1.5, y, -PI / 2 + s * (1.25 - t * .5), 175 * Math.pow(sin((t * .86 + .14) * PI), .8) + 12, 11); }
  g.strokeStyle = '#9a9478'; g.lineWidth = 7; g.beginPath(); g.moveTo(Q * 1.5, Q * 2 - 4); g.lineTo(Q * 1.5, Q + 25); g.stroke();
  const d = g.getImageData(0, 0, S, S).data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) d[i] = d[i + 1] = d[i + 2] = 165;
  return tex(new Uint8Array(d.buffer), S, S, THREE.RGBAFormat, THREE.UnsignedByteType, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4 });
})();

class Geo { // small mesh accumulator: position, normal, uv, colour, sway
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.s = []; this.i = []; }
  v(x, y, z, nx, ny, nz, u, v, c, s = 0) { this.p.push(x, y, z); const l = hypot(nx, ny, nz) || 1; this.n.push(nx / l, ny / l, nz / l); this.u.push(u, v); this.c.push(c.r, c.g, c.b); this.s.push(s); return this.p.length / 3 - 1; }
  // textured card: centre c, half axes a (along texture x) and b (along texture up), cell 0..3
  card(c, a, b, cell, col, nc, sway) { const cx = cell & 1, cy = cell >> 1, k = []; for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = c[0] + a[0] * s + b[0] * t, y = c[1] + a[1] * s + b[1] * t, z = c[2] + a[2] * s + b[2] * t; k.push(this.v(x, y, z, x - nc[0], (y - nc[1]) * 1.1 + .6, z - nc[2], (cx + (s * .49 + .5)) / 2, (cy + 1 - (t * .49 + .5)) / 2, col, sway)); } this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); }
  // tapered trunk through points [x,y,z,r]
  trunk(pts, seg, c0, c1) { const b = this.p.length / 3; pts.forEach((p, j) => { for (let i = 0; i <= seg; i++) { const a = i / seg * TAU; this.v(p[0] + cos(a) * p[3], p[1], p[2] + sin(a) * p[3], cos(a), .12, sin(a), .01, .01, (i + j) % 2 ? c0 : c1, p[4] || 0); } if (j) for (let i = 0; i < seg; i++) { const o = b + (j - 1) * (seg + 1) + i, q = o + seg + 1; this.i.push(o, q, o + 1, o + 1, q, q + 1); } }); }
  // frond: arched strip of a texture cell
  frond(x, y, z, yaw, len, wid, up, droop, cell, col, segs, sway) { const cx = cell & 1, cy = cell >> 1, k = []; let px = x, py = y, pz = z, e = up; for (let j = 0; j <= segs; j++) { const t = j / segs, sx = -sin(yaw) * wid, sz = cos(yaw) * wid; for (const s of [-1, 1]) k.push(this.v(px + sx * s, py, pz + sz * s, cos(yaw) * .35 * t + sx / wid * s * .2, 1, sin(yaw) * .35 * t + sz / wid * s * .2, (cx + .5 + s * .49) / 2, (cy + 1 - .01 - t * .97) / 2, col, sway * t)); const d = len / segs; px += cos(yaw) * cos(e) * d; pz += sin(yaw) * cos(e) * d; py += sin(e) * d; e -= droop / segs; if (j) { const o = k.length - 4; this.i.push(k[o], k[o + 1], k[o + 3], k[o], k[o + 3], k[o + 2]); } } }
  blob(cx, cy, cz, rx, ry, rz, d, c0, c1, r, rough = .16) { const g = new THREE.IcosahedronGeometry(1, d), a = g.attributes.position; const b = this.p.length / 3, seen = new Map(); for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), key = x.toFixed(3) + y.toFixed(3) + z.toFixed(3); let q = seen.get(key); if (q === undefined) { const m = 1 + (r() - .5) * 2 * rough; q = this.v(cx + x * rx * m, cy + y * ry * m, cz + z * rz * m, x / rx, y / ry + .15, z / rz, .01, .01, y > 0 ? c1 : c0, 0); seen.set(key, q); } this.i.push(q); } }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aSw', new THREE.Float32BufferAttribute(this.s, 1)); g.setIndex(this.i); return g; }
}
{ /* white texel for bark: trunk uv points at (.01,.01) */ const d = leafTex.image.data; for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { const k = (j * 1024 + i) * 4; d[k] = d[k + 1] = d[k + 2] = 235; d[k + 3] = 255; } leafTex.needsUpdate = true; }

const TREES = (() => {
  const r = rng(77), bark = C3('#6d5a49'), bark2 = C3('#8d7860'), greyB = C3('#7d766c'), greyB2 = C3('#a39a8c'), out = {}, rf = rng(78), tf = (c, a) => c.clone().offsetHSL((rf() - .5) * .02, 0, (rf() - .5) * a); // the far shapes (second in each list) wear the same leaves on a few large cards
  const cj = (c, a) => c.clone().offsetHSL((r() - .5) * .02, 0, (r() - .5) * a);
  { const g = new Geo(), gr = C3('#4f6b35'), top = 23; // araucaria: bare trunk, tiered umbrella crown
    g.trunk([[0, -1, 0, .62], [0, 3, 0, .46], [.1, 12, 0, .36], [.1, top, 0, .1]], 7, bark, bark2);
    for (let w = 0; w < 9; w++) { const t = w / 8, y = 9.5 + t * 13.4, L = 5.6 * (1 - t * .42) * (.55 + .45 * sin(min(1, t * 1.4 + .35) * PI * .62)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + w * .5 + r() * .3, e = -.12 + t * .5, dx = cos(a) * cos(e), dz = sin(a) * cos(e), dy = sin(e), h = L / 2, c = [dx * h, y + dy * h, dz * h], col = cj(gr, .06); g.card(c, [dx * h, dy * h, dz * h], [-sin(a) * L * .4, 0, cos(a) * L * .4], 1, col, [0, y - 3, 0], .1 * L); g.card(c, [dx * h, dy * h, dz * h], [0, L * .27, 0], 1, col, [0, y - 3, 0], .1 * L); } }
    const f = new Geo(); f.trunk([[0, -1, 0, .5], [0, 12, 0, .3]], 3, bark, bark); for (let w = 0; w < 7; w++) { const t = w / 6, y = 9.9 + t * 12.7, L = 5.9 * (1 - t * .45) * (.6 + .4 * sin(min(1, t * 1.4 + .35) * PI * .62)); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + w * .8 + rf() * .3, e = -.1 + t * .5, dx = cos(a) * cos(e), dz = sin(a) * cos(e), dy = sin(e), h = L / 2, q = i % 2 ? .45 : -.45, u = L * .6; f.card([dx * h, y + dy * h, dz * h], [dx * h, dy * h, dz * h], [-sin(a) * cos(q) * u, sin(q) * u, cos(a) * cos(q) * u], 1, tf(gr, .06), [0, y - 3, 0], 0); } } out.arau = [g.build(), f.build(), .7]; }
  { const g = new Geo(), gr = C3('#5c7a33'), cl = [[0, 13.5, 0, 3.6], [3.4, 11.6, .8, 3], [-3, 11.2, 1.8, 3.1], [-.6, 11, -3.4, 3], [1.4, 10.6, 3.5, 2.8]]; // Javelinoxylon: broad crown, heavy limbs
    g.trunk([[0, -1, 0, .8], [0, 1.5, 0, .55], [.1, 6.5, 0, .45]], 7, greyB, greyB2); for (const c of cl) g.trunk([[.1, 6, 0, .34], [c[0] * .5, 8.6, c[2] * .5, .22], [c[0] * .9, c[1], c[2] * .9, .07]], 5, greyB, greyB2);
    for (const c of cl) for (let i = 0; i < 11; i++) { const a = r() * TAU, e = asin(r() * 1.7 - .7), d = c[3] * .62, x = c[0] + cos(a) * cos(e) * d, y = c[1] + sin(e) * d * .75, z = c[2] + sin(a) * cos(e) * d, s = 2 + r() * .7, t = r() * TAU, q = (r() - .5) * 1.4; g.card([x, y, z], [cos(t) * s, 0, sin(t) * s], [-sin(t) * sin(q) * s, cos(q) * s, cos(t) * sin(q) * s], 0, cj(gr, .1).multiplyScalar(.72 + .34 * (y - 8) / 8), [0, 9.5, 0], .22); }
    const f = new Geo(); f.trunk([[0, -1, 0, .7], [0, 9, 0, .4]], 3, greyB, greyB); for (const c of cl) for (let i = 0; i < 4; i++) { const a = i * 1.57 + rf(), e = i === 3 ? 1.2 : .15 + rf() * .4, d = c[3] * .5, x = c[0] + cos(a) * cos(e) * d, y = c[1] + sin(e) * d * .8, z = c[2] + sin(a) * cos(e) * d, s = c[3] * .98, t = rf() * TAU, q = i === 3 ? 1.35 : (rf() - .5) * 1.5; f.card([x, y, z], [cos(t) * s, 0, sin(t) * s], [-sin(t) * sin(q) * s, cos(q) * s, cos(t) * sin(q) * s], 0, tf(gr, .1).multiplyScalar(.74 + .34 * (y - 8) / 8), [0, 9.5, 0], 0); } out.jav = [g.build(), f.build(), .8]; }
  { const g = new Geo(), gr = C3('#6f8a3c'), dead = C3('#8c7449'); // fan palm
    g.trunk([[0, -1, 0, .34], [.15, 3, 0, .22], [.5, 7, .1, .19], [.95, 10.2, .2, .17]], 6, bark2, greyB2); for (let i = 0; i < 20; i++) { const a = i * 2.4, e = 1.25 - i / 19 * 1.75, L = 2.2, x = .95, y = 10.2, z = .2, dx = cos(a) * cos(e), dy = sin(e), dz = sin(a) * cos(e); g.card([x + dx * L * .82, y + dy * L * .82, z + dz * L * .82], [-sin(a) * L * .86, 0, cos(a) * L * .86], [dx * L * .86, dy * L * .86, dz * L * .86], 2, i > 15 ? dead : cj(gr, .08), [x, y - 1.2, z], .3); }
    const f = new Geo(); f.trunk([[0, -1, 0, .28], [.95, 10, .2, .16]], 3, bark2, bark2); for (let i = 0; i < 11; i++) { const a = i * 2.4, e = 1.2 - i / 10 * 1.7, L = 2.35, dx = cos(a) * cos(e), dy = sin(e), dz = sin(a) * cos(e); f.card([.95 + dx * L * .82, 10.2 + dy * L * .82, .2 + dz * L * .82], [-sin(a) * L * .95, 0, cos(a) * L * .95], [dx * L * .88, dy * L * .88, dz * L * .88], 2, i > 8 ? dead : tf(gr, .08), [.95, 9, .2], 0); } out.palm = [g.build(), f.build(), .3]; }
  { const g = new Geo(), gr = C3('#648238'); g.trunk([[0, -.6, 0, .3], [0, 2.6, 0, .19]], 6, bark, bark2); for (let i = 0; i < 15; i++) g.frond(0, 2.5, 0, i * 2.4, 2.7 + r() * .5, .5, .95 - (i % 3) * .3, 1.9, 3, cj(gr, .1), 4, .3); // tree fern
    const f = new Geo(); f.trunk([[0, -.6, 0, .25], [0, 2.6, 0, .18]], 3, bark, bark); for (let i = 0; i < 8; i++) f.frond(0, 2.5, 0, i * 2.4, 2.8 + rf() * .5, .75, .8 - (i % 3) * .3, 1.5, 3, tf(gr, .1), 2, 0); out.fern = [g.build(), f.build(), .25]; }
  const stone = (g, d) => { // broken edges: every face has its own normal. The colours are a little red, since the plants' green lies over them
    const a = new THREE.IcosahedronGeometry(1, d).attributes.position, r = rng(4), far = new Map(), lo = C3('#6d5b5c'), hi = C3('#a28b87'); const P = [], n = V3(), e = V3();
    for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(v => v.toFixed(2)).join(); if (!far.has(k)) far.set(k, .68 + r() * .5); const m = far.get(k); P.push(V3(a.getX(i) * 1.3 * m, .3 + clamp(a.getY(i), -.7, .62) * m, a.getZ(i) * m)); }
    for (let i = 0; i < P.length; i += 3) { n.subVectors(P[i + 1], P[i]).cross(e.subVectors(P[i + 2], P[i])).normalize(); const c = lo.clone().lerp(hi, clamp(.35 + n.y * .5 + (r() - .5) * .3)); for (let q = 0; q < 3; q++) g.i.push(g.v(P[i + q].x, P[i + q].y, P[i + q].z, n.x, n.y, n.z, .01, .01, c, 0)); }
  };
  { const mk = d => { const g = new Geo(); stone(g, d); return g.build(); }; out.rock = [mk(1), mk(0), 1.1]; }
  { const mk = s => { const g = new Geo(); g.trunk([[0, -.2, 0, .5], [.2, 0, 0, .4]], 3, greyB, greyB); const b = new Geo(); b.trunk([[0, 0, 0, .5], [0, 5, .1, .4], [.3, 10, 0, .26]], s, greyB, greyB2); const a = b.build(); a.rotateZ(-PI / 2 + .04); a.translate(-5, .35, 0); return a; }; out.log = [mk(7), mk(3), .5]; }
  return out;
})();
const SHORE = { x: 828, z: 212 }; // the nest site in 53-sites.js. It moves in a generated valley
if (VALLEY) { const s = findShore(heightAt, (x, z) => bioAt(x, z, 0)); if (s) [SHORE.x, SHORE.z] = s; }
/* Groves of palms along the water in the wetlands, dense on the islets. None where a clutch is laid */
const grove = (x, z) => { const d = hypot(x - PLACES.isle.x, z - PLACES.isle.z); if (d < 75 || hypot(x - SHORE.x, z - SHORE.z) < 40) return 0; return (d < 175 ? .8 : .55 * smooth(-.15, .5, gn(x / 75, z / 75))) * smooth(4.5, 1.5, heightAt(x, z)); };
const TYPES = Object.keys(TREES), CS = 256, NC = HALF * 2 / CS;
const cells = Array.from({ length: NC * NC }, () => TYPES.map(() => [])); let treeCount = 0;
{ const r = rng(31), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V3(), p = V3(), ST = 13;
  for (let z = -HALF + 20; z < HALF - 20; z += ST) {
    for (let x = -HALF + 20; x < HALF - 20; x += ST) {
      const X = x + r() * ST * .9, Z = z + r() * ST * .9, f = bioAt(X, Z, 0), g = bioAt(X, Z, 1), bad = bioAt(X, Z, 3), t = r(); let k = -1, sc = 1;
      if (t < f * .62) { const h = heightAt(X, Z); if (h < 1.2 - CLIMATE.rise) continue; world(X, Z); const n = gn(X / 210, Z / 210) + r() * .7 - .35; k = F.dl < 2 || CLIMATE.palms && h < 9 && r() < CLIMATE.palms ? (r() < .75 ? 2 : 3) : h > 90 ? (r() < .85 ? 0 : 3) : n > .12 ? 0 : r() < .18 ? 3 : 1; sc = .62 + r() * .62; }
      else if (CLIMATE.palms && (g > .12 || hypot(X - PLACES.isle.x, Z - PLACES.isle.z) < 175) && t < CLIMATE.palms * grove(X, Z)) { k = r() < .8 ? 2 : 3; sc = .6 + r() * .55; } // groves along the water
      else if (t < .012 && g > .2) { k = r() < .5 ? 3 : 1; sc = .6 + r() * .5; } else if (t < .02 && bad > .4 && r() < .5) { k = r() < .93 ? 4 : 5; sc = .4 + r() * r() * 2.4; } else if (t > .9965 && g > .1) { k = 4; sc = .4 + r() * .8; } else if (t > .9955 && f > .2) k = 5;
      if (k < 0 || creekAt(X, Z) || shelves.some(l => hypot(X - l.x, Z - l.z) < LEDGE.R + 6)) continue; const y = heightAt(X, Z); if (k !== 4 && y < .9 - CLIMATE.rise) continue;
      e.set((r() - .5) * .1, r() * TAU, (r() - .5) * .1); q.setFromEuler(e); m.compose(p.set(X, y - .15, Z), q, s.set(sc, sc * (.88 + r() * .24), sc));
      cells[floor((Z + HALF) / CS) * NC + floor((X + HALF) / CS)][k].push(...m.elements); treeCount++;
    } if (floor(z / ST) % 100 === 0) await progress(.84 + .1 * (z + HALF) / HALF / 2);
  }
  // boulders: a few on the bare slopes, more where they came to rest below them
  const b = rng(57), keep = Object.values(PLACES).filter(p => p.flat);
  for (let z = -HALF + 40; z < HALF - 40; z += 12) for (let x = -HALF + 40; x < HALF - 40; x += 12) {
    const X = x + b() * 12, Z = z + b() * 12, t = b(), size = b(), turn = b(), tip = b(); if (t > .36) continue; const h = heightAt(X, Z); if (h < 4 || bioAt(X, Z, 3) > .4 || creekAt(X, Z) || shelves.some(l => hypot(X - l.x, Z - l.z) < LEDGE.R + 3) || keep.some(p => hypot(X - p.x, Z - p.z) < p.flat[0] + 20)) continue;
    const [gx, gz] = gradAt(X, Z, 6), sl = hypot(gx, gz), [ax, az] = sl > .06 ? gradAt(X + gx / sl * 26, Z + gz / sl * 26, 8) : [0, 0]; if (t > (sl > .45 && sl < 1 ? .03 : sl < .45 && hypot(ax, az) > STEEP.rock[0] ? .36 : 0) * smooth(-.3, .2, gn(X / 80, Z / 80))) continue;
    const s0 = .5 + size * size * size * 3; e.set((tip - .5) * .5, turn * TAU, (size - .5) * .5); q.setFromEuler(e); m.compose(p.set(X, h - .2 * s0, Z), q, s.set(s0, s0 * (.8 + tip * .5), s0)); cells[floor((Z + HALF) / CS) * NC + floor((X + HALF) / CS)][4].push(...m.elements);
  }
  for (const c of cells) for (let k = 0; k < c.length; k++) c[k] = Float32Array.from(c[k]);
  /* The shade of every tree on the ground below, seen from above */
  { const R = [5.5, 6, 3.4, 2.8, 1.6, 2], D = [.5, .62, .42, .4, .55, .3], q = HALF * 2 / TRN, f = new Float32Array(TRN * TRN).fill(1);
    for (const c of cells) c.forEach((a, k) => { for (let i = 0; i < a.length; i += 16) { const s = hypot(a[i], a[i + 1], a[i + 2]), w = (R[k] * s + q * .8) / q, x = (a[i + 12] + HALF) / q - .5, z = (a[i + 14] + HALF) / q - .5; for (let v = Math.ceil(z - w); v <= z + w; v++) for (let u = Math.ceil(x - w); u <= x + w; u++) { const e = ((u - x) ** 2 + (v - z) ** 2) / (w * w); if (e < 1 && u >= 0 && v >= 0 && u < TRN && v < TRN) f[v * TRN + u] *= 1 - D[k] * (1 - e) * min(1, R[k] * s / q); } } });
    for (let i = 0; i < f.length; i++) shadeMap[i] = f[i] * 255; G.uTr.value.needsUpdate = true; }
}
const SWAY = { '#include <common>': '#include <common>\nattribute float aSw;uniform float uTime;uniform vec2 uWind;varying float vT;', '#include <begin_vertex>': `vec3 transformed=position;vec3 ip=instanceMatrix[3].xyz;vT=fract(sin(dot(ip.xz,vec2(12.98,78.2)))*437.5);
  float ws=length(uWind);transformed.xz+=uWind*.05*aSw*(sin(uTime*(1.1+vT)+ip.x*.3+position.y*.4)+.8);transformed.y+=.05*aSw*ws*sin(uTime*4.+position.x*2.+vT*40.)*.3;` };
const TINT = { '#include <common>': '#include <common>\nvarying float vT;', '#include <color_fragment>': '#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(' + CLIMATE.leaf[0] + '),vec3(' + CLIMATE.leaf[1] + '),vT);' + (CLIMATE.wilt ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*vec3(1.12,1.,.86),' + CLIMATE.wilt.toFixed(2) + ');' : '') + 'diffuseColor.rgb=qYear(diffuseColor.rgb);' };
/* after the strike: the leaves are gone, what stands is charred */
const CHAR = 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.032,.03)+diffuseColor.rgb*.1,uWaste);', BURNT = TINT['#include <color_fragment>'] + '\nif(uWaste>.5&&max(abs(vMapUv.x-.01),abs(vMapUv.y-.01))>.002)discard;' + CHAR;
const SOFT = 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;';
const GLOW = 'float tr=mix(mix(.5,1.,texture2D(uTr,vQ.xz/QW+.5).r),1.,uWaste);reflectedLight.indirectDiffuse*=tr;reflectedLight.indirectDiffuse+=diffuseColor.rgb*qBounce(vec3(0.,1.,0.),vQ)*tr;vec3 qd=normalize(vQ-cameraPosition);reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*LIT*(.1+.32*pow(max(dot(qd,uSun),0.),3.));\n#include <aomap_fragment>';
/* qSun() of 20-render.js, once per corner */
const VSUN = 'varying float vLit;uniform sampler2D uTS,uN;uniform vec3 uSun;uniform vec2 uDrift;uniform float uCover;float vSun(vec3 p){float sh=texture2D(uTS,p.xz/' + (HALF * 2).toFixed(1) + '+.5).r,lit=smoothstep(-5.,1.,p.y-sh+.4);vec2 q=p.xz+uSun.xz/max(uSun.y,.12)*(760.-p.y)-uDrift;float c=textureLod(uN,q*.00021,0.).r*.7+textureLod(uN,q*.0009,0.).g*.3;return lit*mix(1.,1.-smoothstep(1.-uCover-.1,1.-uCover+.12,c)*.72,step(p.y,760.));}';
const nearMat = patch(new THREE.MeshLambertMaterial({ map: leafTex, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide }), 'plant', SWAY, { ...TINT, '#include <color_fragment>': BURNT, '#include <normal_fragment_begin>': SOFT, '#include <aomap_fragment>': GLOW.replace('LIT', 'qSun(vQ)') });
// Leaves thin out in the small copies of the picture that far trees use, so their edge is moved outward to match
const FULL = '#include <map_fragment>\n{ vec2 ux=dFdx(vMapUv)*1024.,uy=dFdy(vMapUv)*1024.; diffuseColor.a*=1.+.22*max(0.,.5*log2(max(dot(ux,ux),dot(uy,uy)))); }';
const farMat = patch(new THREE.MeshLambertMaterial({ map: leafTex, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide }), 'plantfar', { '#include <common>': '#include <common>\nvarying float vT;' + VSUN, '#include <begin_vertex>': 'vec3 transformed=position;vT=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.2)))*437.5);vLit=vSun((instanceMatrix*vec4(position,1.)).xyz);' }, { ...TINT, '#include <common>': '#define LEAFY\n#include <common>\nvarying float vT,vLit;', '#include <map_fragment>': FULL, '#include <color_fragment>': BURNT, '#include <normal_fragment_begin>': SOFT, '#include <aomap_fragment>': GLOW.replace('LIT', 'vLit') });
const NEARCAP = [1500, 1500, 700, 900, 500, 120], FARCAP = [16000, 16000, 5000, 8000, 3000, 600];
const treeMesh = TYPES.map((t, k) => [0, 1].map(l => { const m = new THREE.InstancedMesh(TREES[t][l], l ? farMat : nearMat, (l ? FARCAP : NEARCAP)[k]); m.frustumCulled = false; m.castShadow = !l; m.receiveShadow = !l; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; }));
const treeLod = { near: 260, far: 2600, x: 1e9, z: 1e9, dx: 0, dz: 0 };
function placeTrees(force) {
  const cx = camera.position.x, cz = camera.position.z, e = camera.matrixWorld.elements; let fx = -e[8], fz = -e[10]; const fl = hypot(fx, fz); fx /= fl || 1; fz /= fl || 1;
  if (!force && hypot(cx - treeLod.x, cz - treeLod.z) < 24 && fx * treeLod.dx + fz * treeLod.dz > .975) return; treeLod.x = cx; treeLod.z = cz; treeLod.dx = fx; treeLod.dz = fz; const cone = fl > .55 ? .36 : -2; // skip woods well outside the view
  const n = TYPES.map(() => [0, 0]), R = treeLod.far, i0 = clamp(floor((cx - R + HALF) / CS), 0, NC - 1), i1 = clamp(floor((cx + R + HALF) / CS), 0, NC - 1), j0 = clamp(floor((cz - R + HALF) / CS), 0, NC - 1), j1 = clamp(floor((cz + R + HALF) / CS), 0, NC - 1), hi = max(0, camera.position.y - heightAt(cx, cz) - 60);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x0 = i * CS - HALF, z0 = j * CS - HALF, d = hypot(max(x0 - cx, 0, cx - x0 - CS), max(z0 - cz, 0, cz - z0 - CS)); if (d > R) continue; if (d > 280) { const ax = x0 + CS / 2 - cx, az = z0 + CS / 2 - cz; if (ax * fx + az * fz < (hypot(ax, az)) * cone - 190) continue; } const c = cells[j * NC + i], near = hypot(d, hi) < treeLod.near;
    for (let k = 0; k < TYPES.length; k++) { const a = c[k]; if (!a.length || (k > 2 && d > R * .4)) continue;
      if (!near) { const m = treeMesh[k][1], num = min(a.length / 16, FARCAP[k] - n[k][1]); if (num > 0) { m.instanceMatrix.array.set(num * 16 < a.length ? a.subarray(0, num * 16) : a, n[k][1] * 16); n[k][1] += num; } }
      else for (let q = 0; q < a.length; q += 16) { const l = hypot(a[q + 12] - cx, a[q + 14] - cz, hi) < treeLod.near * .8 ? 0 : 1, m = treeMesh[k][l]; if (n[k][l] < (l ? FARCAP : NEARCAP)[k]) m.instanceMatrix.array.set(a.subarray(q, q + 16), n[k][l]++ * 16); } }
  }
  treeMesh.forEach((p, k) => p.forEach((m, l) => { m.count = n[k][l]; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceMatrix.needsUpdate = true; }));
}
/* nearest trunks, for bumping into: calls f(x, y, z, scale, radius, type) */
function trunksNear(x, z, R, f) { for (let j = floor((z - R + HALF) / CS); j <= floor((z + R + HALF) / CS); j++) for (let i = floor((x - R + HALF) / CS); i <= floor((x + R + HALF) / CS); i++) { const c = cells[j * NC + i]; if (!c) continue; for (let k = 0; k < 5; k++) { const a = c[k]; for (let q = 0; q < a.length; q += 16) if (abs(a[q + 12] - x) < R && abs(a[q + 14] - z) < R) { const s = hypot(a[q], a[q + 1], a[q + 2]); f(a[q + 12], a[q + 13], a[q + 14], s, TREES[TYPES[k]][2] * s, k, a, q); } } } }

/* Undergrowth: a fixed patch of clumps that wraps around the camera; the vertex shader finds the ground. */
function carpet(name, geo, L, n, seed, dens, scl, mat, look = { ...TINT, '#include <common>': '#define LEAFY\n#include <common>\nvarying float vT,vLit;', '#include <normal_fragment_begin>': SOFT, '#include <aomap_fragment>': GLOW.replace('LIT', 'vLit') }) {
  const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); const r = rng(seed), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = r() * L; a[i * 4 + 1] = r() * L; a[i * 4 + 2] = r() * TAU; a[i * 4 + 3] = r(); } g.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, patch(mat, name, { '#include <common>': `#include <common>\nattribute vec4 aO;attribute float aSw;uniform float uTime;uniform vec2 uWind,uShore;uniform vec3 uNest,uBar;uniform sampler2D uB,uFl;varying float vT;` + VSUN + HV,
    '#include <beginnormal_vertex>': `float cs=cos(aO.z),sn=sin(aO.z);mat3 rm=mat3(cs,0.,-sn,0.,1.,0.,sn,0.,cs);vec3 objectNormal=rm*normal;`,
    '#include <begin_vertex>': `vec2 w=mod(aO.xy-cameraPosition.xz,${L.toFixed(1)})-${(L / 2).toFixed(1)};float wd=length(w);w+=cameraPosition.xz;float gy=qH(w);vec4 bb=texture2D(uB,w/${(HALF * 2).toFixed(1)}+.5);vT=aO.w;
      float s=${dens};s*=smoothstep(uNest.z,uNest.z+.9,distance(w,uNest.xy))*smoothstep(uBar.z-3.,uBar.z+4.,distance(w,uBar.xy));s*=${scl}*(.65+.7*fract(aO.w*7.7))*(1.-smoothstep(${(L * .36).toFixed(1)},${(L * .49).toFixed(1)},wd))*smoothstep(1.2,3.,distance(cameraPosition,vec3(w.x,gy+.4,w.y)));
      vec3 transformed=rm*position*s;transformed.xz+=uWind*.028*aSw*s*(sin(uTime*2.1+w.x*.35+w.y*.2)+.7);transformed+=vec3(w.x,gy-.04,w.y);vLit=0.;if(s<.05)transformed=vec3(0.,-99.,0.);else vLit=vSun(transformed);` },
    look)); m.frustumCulled = false; m.receiveShadow = true; m.userData.n = n; scene.add(m); return m;
}
/* Where the taller plants stand. The same two sums in GLSL (for drawing) and in JS (for the list of finds): change both.
   They keep off the sites where a clutch is laid, and grow in loose groups, so there is always a way between them. */
const NO_BUSH = [[PLACES.isle.x, PLACES.isle.z, 44], [SHORE.x, SHORE.z, 28], [PLACES.shelf.x, PLACES.shelf.z, 48]];
G.uBar = { value: new THREE.Vector3(0, 0, -9) }; // the same for the bird colony
G.uNest = { value: new THREE.Vector3(0, 0, -9) }; // x, z, radius: no undergrowth in a nest
G.uShore = { value: new THREE.Vector2(SHORE.x, SHORE.z) };
const GROUPS = '(.5+.5*sin(w.x*.083+2.*sin(w.y*.051))*sin(w.y*.071+2.*sin(w.x*.047)))', CLEAR = NO_BUSH.map(([x, z, R], i) => `smoothstep(${R.toFixed(1)},${(R + 8).toFixed(1)},distance(w,${i === 1 ? 'uShore' : `vec2(${x.toFixed(1)},${z.toFixed(1)})`}))`).join('*');
const groupAt = (x, z) => .5 + .5 * sin(x * .083 + 2 * sin(z * .051)) * sin(z * .071 + 2 * sin(x * .047));
const carpets = (() => {
  const r = rng(9), g = new Geo(), c = C3('#6c7b45'); for (let i = 0; i < 6; i++) g.frond(0, 0, 0, i * 2.4 + r(), 1.05 + r() * .3, .25, 1.05 - (i % 3) * .22, 1.7, 3, c.clone().offsetHSL((r() - .5) * .04, 0, (r() - .5) * .1), 3, 1);
  const h = new Geo(), b = C3('#6f8a45'), t = C3('#c2b26a'); for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r() * .28, x = cos(a) * d, z = sin(a) * d, H1 = 1 + r() * .7, lx = (r() - .5) * .35, lz = (r() - .5) * .35, w = .022, q = r() * TAU, k = [h.v(x - cos(q) * w, 0, z - sin(q) * w, 0, 1, 0, .01, .01, b, 0), h.v(x + cos(q) * w, 0, z + sin(q) * w, 0, 1, 0, .01, .01, b, 0), h.v(x + lx * .4 + cos(q) * w, H1 * .55, z + lz * .4 + sin(q) * w, 0, 1, 0, .01, .01, b, .5), h.v(x + lx * .4 - cos(q) * w, H1 * .55, z + lz * .4 - sin(q) * w, 0, 1, 0, .01, .01, b, .5), h.v(x + lx, H1, z + lz, 0, 1, 0, .01, .01, t, 1.4)]; h.i.push(k[0], k[1], k[2], k[0], k[2], k[3], k[3], k[2], k[4]); }
  const tint = (c, a) => c.clone().offsetHSL((r() - .5) * .03, 0, (r() - .5) * a), wood = C3('#6b5a48');
  const tall = new Geo(), tc = C3('#51703a'); for (let i = 0; i < 9; i++) tall.frond(0, 0, 0, i * 2.4 + r() * .5, 1.35 + r() * .4, .27, 1.42 - (i % 3) * .16, 1.5, 3, tint(tc, .08), 3, 1);
  const bush = new Geo(), bc = C3('#6a7d45'); for (let i = 0; i < 3; i++) { const a = i * 2.1 + r(); bush.trunk([[0, -.1, 0, .035], [cos(a) * .45, .75, sin(a) * .45, .015, .3]], 3, wood, wood); }
  for (let i = 0; i < 14; i++) { const a = i * 2.4, u = (i + .5) / 14, d = .8 * sqrt(1 - u * u * .9), y = .3 + u * .72, s = .4 + r() * .14, t = r() * TAU, q = (r() - .5) * 1.5; bush.card([cos(a) * d, y, sin(a) * d], [cos(t) * s, 0, sin(t) * s], [-sin(t) * sin(q) * s, cos(q) * s, cos(t) * sin(q) * s], 0, tint(bc, .07).multiplyScalar(.5 + .55 * u), [0, .2, 0], .6 * u); }
  const scrub = new Geo(), sc = C3('#a39a68'); for (let i = 0; i < 8; i++) { const a = i * 2.4 + r() * .4, e = .45 + (i % 3) * .38, L = .3 + r() * .12, x = cos(a) * cos(e) * L, y = sin(e) * L, z = sin(a) * cos(e) * L, q = L * .62; scrub.card([x, y + .02, z], [x, y, z], i % 2 ? [-sin(a) * q, 0, cos(a) * q] : [-cos(a) * sin(e) * q, cos(e) * q, -sin(a) * sin(e) * q], 1, tint(sc, .1), [0, -.2, 0], .3); }
  const mk = () => new THREE.MeshLambertMaterial({ map: leafTex, vertexColors: true, alphaTest: .4, side: THREE.DoubleSide });
  return [carpet('fern', g.build(), 140, 11000, 1, 'step(aO.w*.92+.06,bb.g*.95-.25*step(gy,' + (1.6 - CLIMATE.rise).toFixed(2) + '))', '.95+bb.r*.5', mk()),
    carpet('reed', h.build(), 140, 9000, 2, 'step(-.75,gy)*step(gy,.75)*step(.5,bb.g*.0+h21(floor(w/7.))*.62+.38*aO.w)*step(texture2D(uFl,w/' + (HALF * 2).toFixed(1) + '+.5).b,.6+.75*aO.w)', '1.25', mk()),
    // tall fern in the shade of the woods, leafy bush at their edge and in the meadows, dry scrub towards the badlands. Sparse, so prey stays visible
    carpet('tallfern', tall.build(), 140, 2600, 3, `step(aO.w,.8*smoothstep(.38,.75,bb.r)*smoothstep(.25,.6,${GROUPS})*step(${(1.6 - CLIMATE.rise).toFixed(2)},gy)*${CLEAR})`, '1.1', mk()),
    carpet('bush', bush.build(), 140, 900, 4, `step(aO.w,(.8*smoothstep(.1,.3,bb.r)*(1.-smoothstep(.45,.7,bb.r))+.34*smoothstep(.5,.8,bb.g))*smoothstep(.55,.78,${GROUPS})*step(${(1.7 - CLIMATE.rise).toFixed(2)},gy)*${CLEAR})`, '1.15', mk()),
    carpet('scrub', scrub.build(), 140, 1300, 5, `step(aO.w,.6*smoothstep(.2,.7,bb.a)*smoothstep(.3,.7,${GROUPS})*step(2.,gy)*step(gy,190.)*${CLEAR})`, '1.35', mk())];
})();
/* Which of the carpets have anything to show here. The rest are not drawn at all: reeds need a shore, scrub needs dry ground. Looser than the sums above, so nothing pops up late. */
const growing = carpets.map(() => true), growAt = { x: 1e9, z: 1e9 };
function growNear() {
  const { x, z } = camera.position; if (hypot(x - growAt.x, z - growAt.z) < 8) return; growAt.x = x; growAt.z = z; let lo = 1e9, hi = -1e9, wood = 0, green = 0, dry = 0, stony = 0;
  for (let j = -80; j <= 80; j += 5) for (let i = -80; i <= 80; i += 5) { const h = heightAt(x + i, z + j); lo = min(lo, h); hi = max(hi, h); wood = max(wood, bioAt(x + i, z + j, 0)); green = max(green, bioAt(x + i, z + j, 1)); dry = max(dry, bioAt(x + i, z + j, 3)); if (h > -1.5 && (h < 1.2 + CLIMATE.drop || h > 5)) stony = max(stony, currentAt(x + i, z + j)[2]); }
  growing[1] = lo < 1 && hi > -1; growing[2] = wood > .3; growing[3] = wood > .06 || green > .4; growing[4] = dry > .12; growing[5] = stony > 0;
}
await progress(.95, 'Warming the air');

/* ───────── 6. Thermals, clouds, weather ───────── */
const HOT = []; { const r = rng(8); for (let i = 0; i < 9000 && HOT.length < 34; i++) { const x = (r() - .5) * 7600, z = (r() - .5) * 7600, h = heightAt(x, z); if (h > 2 && h < 330 && bioAt(x, z, 0) < .35 && HOT.every(p => hypot(p[0] - x, p[1] - z) > 720)) HOT.push([x, z]); } }
HOT.push([PLACES.volcano.x + 150, PLACES.volcano.z + 60], [-300, -150], [-60, 330]);
const wetShare = (x, z) => { let n = 0; for (let i = 0; i < 24; i++) n += heightAt(x + cos(i * 2.4) * (20 + i * 6), z + sin(i * 2.4) * (20 + i * 6)) < 0; return n / 24; }; // how much of the ground under a thermal is water. The two that always rise, near the start, stay strong
for (const [i, [x, z]] of HOT.entries()) thermals.push({ x, z, y: heightAt(x, z), R: 85 + (i * 37 % 50), W: (3.1 + (i * 29 % 20) / 10) * (i > 34 && CLIMATE.damp < 1 ? 1 : CLIMATE.lift * lerp(1, CLIMATE.damp, wetShare(x, z))), age: (i * .31) % 1, life: 340 + i * 11 % 160, k: 0, volcano: i === 34, always: i > 34 });
const weather = { kind: 0, storm: 0, target: 0, next: 260, rain: 0, flash: 0, bolt: 9, ang: 3.6, spd: 4 };
/* vertical and horizontal air motion at a point */
const airOut = V3();
function airAt(x, y, z, out = airOut) {
  const g = heightAt(x, z), agl = max(y - g, 0), k = .45 + .55 * smooth(0, 60, agl); out.set(wind.x * k, 0, wind.z * k);
  const [gx, gz] = gradAt(x, z, 30); let w = clamp((wind.x * gx + wind.z * gz) * 1.5, -3.5, 5) * exp(-agl / 130);
  for (const t of thermals) { if (t.k < .02) continue; const lean = max(0, y - t.y) * .35 / 3, cx = t.x + wind.x * lean, cz = t.z + wind.z * lean, d2 = (x - cx) ** 2 + (z - cz) ** 2, R = t.R * (1 + .0006 * y), q = d2 / (R * R); if (q < 7) w += t.W * t.k * (1 - q * .62) * exp(-q) * smooth(-5, 70, agl) * (1 - smooth(BASE - 60, BASE + 130, y)); }
  out.y = w; return out;
}
const cloudList = []; { const r = rng(64); for (let i = 0; i < 58; i++) { const th = i < thermals.length ? thermals[i] : null, n = th ? 20 : 18 + floor(r() * 10), S = th ? 175 : 190 + r() * 170, ps = []; for (let k = 0; k < n; k++) { const a = r() * TAU, d = sqrt(r()), hy = r() * (1 - d * .75); ps.push([cos(a) * d * S * 1.45, hy * S * .85, sin(a) * d * S * 1.45, S * (.62 + .5 * r()) * (1 - .3 * hy) * (1 - .25 * d), r(), .1 + .9 * hy]); } ps.sort((a, b) => a[5] - b[5]); cloudList.push({ th, ps, x: (r() - .5) * 11000, z: (r() - .5) * 11000, y: BASE + 40 + r() * 160, k: 0, s: .8 + r() * .5 }); } }
function drawClouds(dt) {
  const cp = camera.position, P = puffP.array, S = puffS.array; let n = 0;
  for (const c of cloudList) { if (c.th) { const lean = (BASE - c.th.y) * .35 / 3; c.x = c.th.x + wind.x * lean; c.z = c.th.z + wind.z * lean; c.k = damp(c.k, c.th.k, .3, dt); c.y = BASE; } else { c.x += wind.x * dt * 1.4; c.z += wind.z * dt * 1.4; if (c.x > 6500) c.x -= 13000; if (c.x < -6500) c.x += 13000; if (c.z > 6500) c.z -= 13000; if (c.z < -6500) c.z += 13000; c.k = damp(c.k, .25 + .75 * smooth(.2, .8, G.uCover.value), .2, dt) * smooth(6500, 5600, max(abs(c.x), abs(c.z))); } c.d = (c.x - cp.x) ** 2 + (c.y - cp.y) ** 2 + (c.z - cp.z) ** 2; }
  cloudList.sort((a, b) => b.d - a.d); let white = 0, col = ERUPTS ? plumeFar(cp) : 1e12, veil = ERUPTS ? veilFar(cp) : 1e12; // the column of ash takes its turn among the clouds, by distance
  for (const c of cloudList) { if (c.d < veil && veil < 1e12 && veil >= 0) { n = ashVeil(n); veil = -1; } if (c.d < col && ERUPTS) { n = plume(n); col = -1; } if (c.k < .03 || ERUPTS && c.th?.volcano) continue; const g = (.55 + .45 * c.k) * c.s * (1 + weather.storm * .5); for (const p of c.ps) { if (n >= NP) break; const x = c.x + p[0] * g, y = c.y + p[1] * g, z = c.z + p[2] * g, r = p[3] * g, d = hypot(x - cp.x, y - cp.y, z - cp.z); if (d < r) white = max(white, (1 - d / r) * c.k); P[n * 4] = x; P[n * 4 + 1] = y; P[n * 4 + 2] = z; P[n * 4 + 3] = r; S[n * 4] = p[4]; S[n * 4 + 1] = p[5]; S[n * 4 + 2] = smooth(.02, .5, c.k) * smooth(r * .5, r * 1.6, d) * .96 * gapHole(x - cp.x, y - cp.y, z - cp.z, r, d); S[n * 4 + 3] = max(weather.storm, CLIMATE.grey); n++; } }
  if (ERUPTS) { if (veil >= 0 && veil < 1e12 && veil > col) { n = ashVeil(n); veil = -1; } if (col >= 0) n = plume(n); if (veil >= 0 && veil < 1e12) n = ashVeil(n); } else { // the volcano breathes steam
    const v = PLACES.volcano, N = 26, big = 1; for (let i = 0; i < N && n < NP; i++) { const t = (i / N + G.uTime.value * .012) % 1, y = 672 + t * 420 * big, d = (y - 672) * .5; P[n * 4] = v.x + wind.x * d * .5 + sin(i * 9) * 20 * t; P[n * 4 + 1] = y; P[n * 4 + 2] = v.z + wind.z * d * .5 + cos(i * 7) * 20 * t; P[n * 4 + 3] = 18 + t * 125 * big; S[n * 4] = i * .37 % 1; S[n * 4 + 1] = .7; S[n * 4 + 2] = smooth(0, .1, t) * (1 - t) * .7; S[n * 4 + 3] = .25; n++; } }
  G.uWhite.value = damp(G.uWhite.value, clamp(white * 1.8), 4, dt); puffGeo.instanceCount = n; for (const a of [puffP, puffS]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
}
/* sun, moon and colours by hour */
const KEYS = [ // elevation in degrees: zenith, horizon, glow, light, sky fill, ground fill, light strength, fill strength
  [-90, '#0a1128', '#1c2a4c', '#000000', '#9fb4e4', '#48609c', '#2c2f42', 1, 1.5], [-14, '#0b132c', '#22305a', '#1a1020', '#9fb4e4', '#4a619c', '#2e3042', 1, 1.5],
  [-6, '#16244d', '#75506c', '#a8483a', '#c78f8c', '#5e6aa0', '#4a3c48', .1, 1.5], [-1, '#2c4680', '#d58a68', '#e8693a', '#ff8a4c', '#8088b0', '#6a5450', .7, 1.45],
  [5, '#3a69ab', '#f0bd90', '#f08a45', '#ffa562', '#8a9fc4', '#7a5f4c', 2.4, 1.2], [16, '#3a78c0', '#dcd8c8', '#d8a868', '#ffd7a4', '#9fc0e0', '#8a7454', 3.4, 1.25],
  [40, '#2b6cbc', '#bfdae2', '#a89a80', '#fff0d8', '#a8cbe8', '#8f7f5a', 3.9, 1.3], [90, '#2464b4', '#b4d4e2', '#9a9484', '#fff6e8', '#a8cdea', '#8f7f5a', 4, 1.3]].map(k => [k[0], ...k.slice(1, 7).map(C3), k[7], k[8]]);
const sunDir = V3(), moonDir = V3(), tmpC = C3(0), hazeC = C3(CLIMATE.haze[0]), dimC = C3(CLIMATE.dim[1]), grey = C3('#79838c'), greyD = C3('#4b545e'); let sunElev = 40, light = 1, lastShade = V3();
const NIGHT_FADE = .85; // how much of the colour is gone in the dark: 0 none, 1 all of it. Dawn and dusk keep theirs
const NIGHT_LIFT = .78; // gamma at night: 1 leaves it alone, smaller brightens the dark parts
const wetAir = CLIMATE.mist - 1;
function setHour(h) {
  const a = (h - 6) / 12 * PI; sunDir.set(cos(a), sin(a) * .87, sin(a) * .5).normalize(); moonDir.set(-sunDir.x, max(.25, -sunDir.y), -sunDir.z).normalize(); sunElev = asin(sunDir.y) * 180 / PI;
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] < sunElev) i++; const A = KEYS[i], B = KEYS[i + 1], t = clamp((sunElev - A[0]) / (B[0] - A[0])), st = weather.storm, day = smooth(-8, 10, sunElev);
  const mix = (u, k, g, m) => u.copy(A[k]).lerp(B[k], t).lerp(tmpC.copy(g).multiplyScalar(.12 + .88 * day), st * m);
  mix(G.uZen.value, 1, greyD, .85); mix(G.uHor.value, 2, grey, .8); G.uHor.value.lerp(tmpC.copy(hazeC).multiplyScalar(.08 + .92 * day), CLIMATE.haze[1] * day); mix(G.uGlow.value, 3, greyD, .9).multiplyScalar(1 - .8 * st); mix(sun.color, 4, grey, .5); mix(hemi.color, 5, grey, .6); mix(hemi.groundColor, 6, greyD, .5);
  const moon = sunElev < -4; G.uSun.value.copy(moon ? moonDir : sunDir); if (!moon) G.uSun.value.y = max(G.uSun.value.y, .012);
  sun.color.lerp(dimC, CLIMATE.dim[2] * day); G.uZen.value.lerp(tmpC.copy(hazeC).multiplyScalar(.08 + .7 * day), CLIMATE.grey * (.5 + .5 * day)); sun.intensity = lerp(A[7], B[7], t) * CLIMATE.dim[0] * (1 - .86 * st); hemi.intensity = lerp(A[8], B[8], t) * (1 - .3 * st) + weather.flash * 3; light = day; { const dark = smooth(-3, -12, sunElev); G.uFade.value = NIGHT_FADE * dark; G.uLift.value = lerp(1, NIGHT_LIFT, dark); } renderer.toneMappingExposure = .84 + .34 * (1 - smooth(-3, 9, sunElev)) + .5 * (1 - smooth(-13, -3, sunElev));
  if (heave.dim > .01) { sun.intensity *= 1 - FALL.dark * heave.dim; hemi.intensity *= 1 - .4 * FALL.dark * heave.dim; }
  impactLight(); wasteLight();
  G.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity * .32); G.uAmb.value.copy(hemi.color).multiplyScalar(hemi.intensity * .34); G.uStar.value = smooth(-3, -11, sunElev) * (1 - max(st, CLIMATE.grey)) * (1 - impact.red) * (1 - impact.dark) * (waste.on ? 0 : 1);
  if (weather.flash > .01) { G.uHor.value.addScalar(weather.flash * .5); G.uZen.value.addScalar(weather.flash * .35); }
  const dawn = smooth(4.6, 6.2, h) * (1 - smooth(7.6 + wetAir, 9.4 + wetAir * 1.4, h)); G.uMist.value = dawn * .0026 * (1 + .5 * wetAir) + wetAir * (.00012 + .0013 * smooth(17, 18.6, h) * (1 - smooth(21, 23, h))) + smooth(19, 23, h) * .0004 + (h < 4.6 ? .0004 : 0) + st * .0007; G.uFog.value = lerp(1.25e-4 * CLIMATE.fog, max(3.4e-4, 1.8e-4 * CLIMATE.fog), st) * (1 + dawn * .35) * (1 + FALL.haze * heave.dim) * (waste.on ? lerp(WASTE.haze, 1.8, waste.glow) : 1);
}

/* ───────── 7. Particles, rain, birds ───────── */
const dust = (() => { const N1 = 240, P = new Float32Array(N1 * 3), A = new Float32Array(N1 * 4), C = new Float32Array(N1 * 3), d = Array.from({ length: N1 }, () => ({ t: 9, T: 1, v: V3(), p: V3(), s: 1, g: 0, c: C3(0) })); let i0 = 0;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 4)); g.setAttribute('aC', new THREE.BufferAttribute(C, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...G, uPx: { value: 900 } }, vertexShader: 'attribute vec4 aA;attribute vec3 aC;varying vec3 vQ,vc;varying vec2 va;uniform float uPx;void main(){vQ=position;vc=aC;va=aA.yz;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(aA.x*uPx/max(-p.z,.5),400.);}',
    fragmentShader: PARS + 'varying vec3 vc;varying vec2 va;void main(){vec2 p=gl_PointCoord-.5;float a=smoothstep(.5,.08,length(p)+(texture2D(uN,p*.5+va.y).r-.5)*.5)*va.x;if(a<.01)discard;gl_FragColor=vec4(qFog(vc*(uAmb*1.1+uSunC*.7*qSun(vQ)),vQ),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 4; scene.add(m);
  const SAND = C3(CLIMATE.ash ? '#a39b95' : '#c9b08a'), WATER = C3('#dfeeea'), FERN = C3(CLIMATE.ash ? '#8d8782' : CLIMATE.drop ? '#a8935c' : '#7d8a4a');
  return { mesh: m, puff(x, y, z, n, o = {}) { for (let k = 0; k < n; k++) { const q = d[i0 = (i0 + 1) % N1], s = o.spread || .5, wet = !o.dry && (o.water || y < .6 && heightAt(x, z) < .15); q.t = 0; q.T = (o.life || 1) * rand(.6, 1.2); q.p.set(x + rand(-s, s), y + rand(0, .2), z + rand(-s, s)); q.v.set(rand(-1, 1) * (o.v || 1), rand(.2, 1) * (o.up || 1), rand(-1, 1) * (o.v || 1)); q.s = (o.size || .6) * rand(.6, 1.3) * (wet ? .55 : 1); q.g = wet ? 7 : -.1; q.a = o.a || (wet ? .7 : .35); q.c.copy(o.col || (wet ? WATER : bioAt(x, z, 1) > .5 ? FERN : SAND)); } },
    step(dt) { d.forEach((q, i) => { q.t += dt; const t = q.t / q.T; if (t < 1) { q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - (q.g > 1 ? .5 : 1.8) * dt); } P[i * 3] = q.p.x; P[i * 3 + 1] = q.p.y; P[i * 3 + 2] = q.p.z; A[i * 4] = t < 1 ? q.s * (q.g > 1 ? 1 : 1 + t * 2.4) : 0; A[i * 4 + 1] = t < 1 ? (1 - t) * q.a : 0; A[i * 4 + 2] = i * .37; C[i * 3] = q.c.r; C[i * 3 + 1] = q.c.g; C[i * 3 + 2] = q.c.b; }); for (const k in g.attributes) g.attributes[k].needsUpdate = true; } }; })();
const rain = (() => { const n = 5000, L = 46, p = new Float32Array(n * 6), e = new Float32Array(n * 2), r = rng(2); for (let i = 0; i < n; i++) { const x = r() * L, y = r() * L, z = r() * L; p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aE', new THREE.BufferAttribute(e, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: G, vertexShader: `attribute float aE;uniform float uTime;uniform vec2 uWind;void main(){vec3 v=vec3(uWind.x*.9,-17.,uWind.y*.9);vec3 p=mod(position+v*uTime-cameraPosition,${L}.)-${L / 2}.+cameraPosition-v*aE*.035;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'uniform vec3 uAmb;uniform float uWet;void main(){gl_FragColor=vec4(uAmb*1.8+.05,.32*uWet);}' })); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m); return m; })();
const flock = (() => { // small pterosaur-like fliers circling in lift: follow them to rising air
  const n = 130, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .5, -1.2, .1, -.05, -.1, 0, -.35, 0, 0, .5, .1, 0, -.35, 1.2, .1, -.05, 0, 0, .9, -.09, 0, 0, .09, 0, 0], 3)); g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, patch(new THREE.MeshLambertMaterial({ color: '#4a3a3c', side: THREE.DoubleSide }), 'flock', { '#include <common>': '#include <common>\nuniform float uTime;', '#include <begin_vertex>': 'vec3 transformed=position;float fp=float(gl_InstanceID);transformed.y+=abs(position.x)*(.1+.42*sin(uTime*7.+fp*1.7)*smoothstep(.3,.9,sin(uTime*.35+fp*2.1)));' }), n); m.frustumCulled = false; scene.add(m); const o = new THREE.Object3D(); o.rotation.order = 'YXZ';
  return { mesh: m, step(t) { let i = 0; const act = thermals.filter(q => q.k > .35).sort((a, b) => (a.x - camera.position.x) ** 2 + (a.z - camera.position.z) ** 2 - (b.x - camera.position.x) ** 2 - (b.z - camera.position.z) ** 2).slice(0, 10); for (const [j, h] of act.entries()) for (let k = 0; k < 13 && i < n; k++, i++) { const y = h.y + 60 + ((k * 53 + t * 2.4 + j * 31) % 560), R = h.R * (.35 + .35 * (k * .37 % 1)), a = t * 11 / R * (j % 2 ? 1 : -1) + k * 2.4, l = max(0, y - h.y) * .35 / 3; o.position.set(h.x + wind.x * l + cos(a) * R, y, h.z + wind.z * l + sin(a) * R); o.rotation.set(0, j % 2 ? -a : PI - a, (j % 2 ? 1 : -1) * .45); o.scale.setScalar(.9 + k % 3 * .35); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = i; m.instanceMatrix.needsUpdate = true; } }; })();
