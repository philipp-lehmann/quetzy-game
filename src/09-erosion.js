/* ───────── Erosion and waterfalls: what running water does to the land ─────────
   Both work on the finished height map H, once while the valley is laid down, and are the same every time for the same valley.
   Rain runs downhill from every spot. The more water comes together and the steeper it runs, the deeper it cuts: gullies with ridges between them, the way stream power is worked out in landscape models.
   steps: rounds of rain. cut: how fast it cuts. deep: most metres it may take away. from: slopes on which it begins and works in full, metres up per metre along. creep: how much the ground slumps back, which rounds the ridges. */
const EROSION = { steps: 7, cut: .034, deep: 26, from: [.1, .32], creep: .07 };
/* The falls. n: how many at most, by climate. apart: metres between two. drop: metres of steep ground a place needs. back: how far the pool has eaten into the rock. wall: metres up per metre along of the rock behind it.
   pool: radius. far: metres of stream until the next river or lake at most. sill: deepest cut through a rise on the way. clear: metres from nests, roosts and the place where a life begins. */
const FALLS = { n: { wet: 6, green: 5, drought: 3, dry: 2, ash: 3 }, apart: 800, drop: 24, back: 12, wall: 3.2, pool: 8.5, far: 3200, sill: 6, clear: 170 };
const falls = [], CREEK = new Uint8Array(2049 * 2049); // 1: a mountain stream or its pool

function erode() {
  const S = 2, W = N / S + 1, D = CELL * S, L = W * W, z = new Float32Array(L), was = new Float32Array(L), soft = new Float32Array(L), rec = new Int32Array(L), area = new Float32Array(L), order = new Uint32Array(L), near = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1];
  const keep = FLATS.map(p => [p.x, p.z, p.flat[0]]);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) z[j * W + i] = was[j * W + i] = H[j * S * NV + i * S];
  for (let j = 2; j < W - 2; j++) for (let i = 2; i < W - 2; i++) {
    const k = j * W + i, h = z[k]; if (h < STEEP.high[0]) continue; const s = hypot(z[k + 2] - z[k - 2], z[k + 2 * W] - z[k - 2 * W]) / (4 * D); if (s < EROSION.from[0]) continue;
    const x = i * D - HALF, y = j * D - HALF; let m = smooth(...EROSION.from, s) * smooth(...STEEP.high, h) * (1 - .6 * (1 - smooth(700, 1300, hypot(x - PLACES.volcano.x, y - PLACES.volcano.z)))); for (const [a, b, r] of keep) m *= smooth(r + 5, r + 50, hypot(x - a, y - b)); soft[k] = m;
  }
  for (let k = 0; k < L; k++) if (soft[k]) z[k] += 1.3 * soft[k] * gn(k % W / 3.1, (k / W | 0) / 3.1); // a little roughness, or the water runs in straight lines
  const top = 1400, Q = 6, count = new Uint32Array(top * Q + 2);
  for (let t = 0; t < EROSION.steps; t++) {
    count.fill(0); const bin = k => clamp((z[k] + 10) * Q, 0, top * Q) | 0; for (let k = 0; k < L; k++) count[bin(k) + 1]++; for (let b = 1; b < count.length; b++) count[b] += count[b - 1]; for (let k = 0; k < L; k++) order[count[bin(k)]++] = k; // lowest first
    area.fill(1); for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; let best = 0, r = -1; if (z[k] > 1) for (let q = 0; q < 8; q++) { const s = (z[k] - z[k + near[q]]) * (q > 3 ? .7071 : 1); if (s > best) { best = s; r = k + near[q]; } } rec[k] = r; }
    for (let q = L - 1; q >= 0; q--) { const k = order[q]; if (rec[k] > 0) area[rec[k]] += area[k]; }
    for (let q = 0; q < L; q++) { const k = order[q], r = rec[k], m = soft[k]; if (r <= 0 || !m) continue; const f = EROSION.cut * m * sqrt(max(0, area[k] - 2)); if (f > 0) z[k] = max((z[k] + f * z[r]) / (1 + f), was[k] - EROSION.deep * m); }
    for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (soft[k]) z[k] += EROSION.creep * soft[k] * ((z[k - 1] + z[k + 1] + z[k - W] + z[k + W]) / 4 - z[k]); }
  }
  for (let k = 0; k < L; k++) z[k] -= was[k];
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) { const a = min(i / S | 0, W - 2), b = min(j / S | 0, W - 2), u = i / S - a, v = j / S - b, k = b * W + a, d = (z[k] * (1 - u) + z[k + 1] * u) * (1 - v) + (z[k + W] * (1 - u) + z[k + W + 1] * u) * v; if (d) H[j * NV + i] += d; }
}

/* Finds steep places in the course of the water, cuts pool and stream, and remembers both for drawing */
function carveFalls() {
  const S = 4, W = N / S + 1, D = CELL * S, L = W * W, z = new Float32Array(L), lev = new Float32Array(L).fill(1e9), down = new Int32Array(L).fill(-1), way = new Float32Array(L), rain = new Float32Array(L).fill(1), done = new Uint8Array(L), order = [];
  const at = (x, y) => { const a = clamp((x + HALF) / CELL, 0, N - .001), b = clamp((y + HALF) / CELL, 0, N - .001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NV + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + NV] * (1 - u) + H[k + NV + 1] * u) * v; };
  const X = k => k % W * D - HALF, Y = k => (k / W | 0) * D - HALF, quiet = [...FLATS.map(p => [p.x, p.z, p.flat[0] + FALLS.clear * (p === PLACES.start ? 1 : .35)]), [828, 212, 90]], bins = Array.from({ length: 6000 }, () => []);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i; z[k] = H[j * S * NV + i * S]; const x = X(k), y = Y(k); if (abs(x) > PLAY || abs(y) > PLAY || quiet.some(q => hypot(x - q[0], y - q[1]) < q[2])) done[k] = 1; else if (z[k] < CLIMATE.drop - .3 || z[k] < -.3) { lev[k] = 0; bins[0].push(k); } }
  // from the water upwards: every spot learns which way leads down to it, over the lowest rise
  for (let b = 0; b < bins.length; b++) for (let q = 0; q < bins[b].length; q++) { const k = bins[b][q]; if (done[k]) continue; done[k] = 1; order.push(k); const i = k % W; if (i < 1 || i > W - 2 || k < W || k >= L - W) continue; for (const o of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const n = k + o; if (done[n]) continue; const len = D * (abs(o) === 1 || abs(o) === W ? 1 : 1.414), l = max(lev[k] + len * .0015, z[n]); if (l < lev[n] - .001) { lev[n] = l; down[n] = k; way[n] = way[k] + len; bins[clamp(Math.ceil(l * 5), b, bins.length - 1)].push(n); } } }
  for (let q = order.length - 1; q >= 0; q--) if (down[order[q]] >= 0) rain[down[order[q]]] += rain[order[q]];
  const spots = []; for (const k of order) {
    if (z[k] < 9 || way[k] > FALLS.far || rain[k] < 9 || hypot(X(k) - PLACES.volcano.x, Y(k) - PLACES.volcano.z) < 1250) continue; let up = k; for (let i = 0; i < 2; i++) { let m = -1; for (const o of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) if (down[up + o] === up && (m < 0 || rain[up + o] > rain[m])) m = up + o; if (m < 0) break; up = m; }
    const dn = down[k], drop = z[up] - z[k], after = dn >= 0 ? z[k] - z[dn] : 0; if (drop < FALLS.drop || drop > 75) continue; spots.push([drop * min(1, .45 + rain[k] / 90) - after * 1.6 - way[k] * .004 - hypot(X(k), Y(k)) * .004, k, up]);
  }
  const most = FALLS.n[CLIMATE_ID] ?? 4; let left = spots, had = -1;
  while (left.length && falls.length < most) { // the best place left. Every new fall makes the places in its part of the valley less wanted, so they spread out
    if (had !== falls.length) { had = falls.length; const f = falls[had - 1]; if (f) left = left.filter(s => { const d = hypot(f.x - X(s[1]), f.z - Y(s[1])); s[0] -= 26 * (1 - smooth(1500, 4500, d)); return d > FALLS.apart; }); left.sort((a, b) => b[0] - a[0]); }
    const next = left.shift(); if (!next) break; const [, k, up0] = next;
    let sill = 0; const low = []; for (let q = k; q >= 0; q = down[q]) { low.push(q); sill = max(sill, z[q] - z[k]); if (down[q] >= 0) sill = max(sill, lev[q] - z[q]); } if (sill > FALLS.sill) continue;
    const high = []; for (let q = up0, i = 0; i < 9 && q >= 0; i++) { high.unshift(q); let m = -1; for (const o of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) if (down[q + o] === q && (m < 0 || rain[q + o] > rain[m])) m = q + o; q = m; }
    cutFall(low.map(q => [X(q), Y(q)]), high.map(q => [X(q), Y(q)]), at);
  }
}
/* corners rounded off, then a point every few metres */
function soften(p, step = 5) {
  for (let r = 0; r < 3; r++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(p[p.length - 1]); p = o; }
  const out = [p[0]]; let left = step; for (let i = 1; i < p.length; i++) { let [ax, ay] = p[i - 1]; const [bx, by] = p[i]; let l = hypot(bx - ax, by - ay); while (l >= left) { ax += (bx - ax) / l * left; ay += (by - ay) / l * left; l -= left; out.push([ax, ay]); left = step; } left -= l; } return out;
}
const around = (x, y, r, f) => { for (let j = max(0, Math.ceil((y - r + HALF) / CELL)); j <= min(N, (y + r + HALF) / CELL); j++) for (let i = max(0, Math.ceil((x - r + HALF) / CELL)); i <= min(N, (x + r + HALF) / CELL); i++) { const d = hypot(i * CELL - HALF - x, j * CELL - HALF - y); if (d <= r) f(j * NV + i, d); } };
function cutFall(low, high, at) {
  const [fx, fz] = low[0], head = high[high.length - 1], l = hypot(head[0] - fx, head[1] - fz), ux = (head[0] - fx) / l, uz = (head[1] - fz) / l, x = fx + ux * FALLS.back, z = fz + uz * FALLS.back, y = at(fx, fz) - .6, R = FALLS.pool, wall = d => d < R ? -.9 + .6 * smooth(R * .5, R, d) : -.3 + (d - R) * FALLS.wall;
  let lip = R; while (lip < 45 && at(x + ux * lip, z + uz * lip) > y + wall(lip)) lip += .5; const lx = x + ux * lip, lz = z + uz * lip; if (at(lx, lz) - y < 13 || lip >= 45) return;
  around(x, z, 48, (k, d) => { const rough = 1 + .25 * gn(k % NV / 2.3, (k / NV | 0) / 2.3), h = y + (d < R ? wall(d) : -.3 + (d - R) * FALLS.wall * rough); if (H[k] > h) H[k] = h; else if (d < R + 5) H[k] = max(H[k], d < R ? h : y + .25); if (d < R + 2) CREEK[k] = 1; });
  const run = (pts, y0, deep) => { let b = y0; return pts.map(([a, c], i) => { if (y0 > 1e8 || i > 3) b = min(b - .004, max(at(a, c) - deep, -.35)); // the first steps lead level out of the pool
    return [a, b, c]; }); }, trench = (pts, w, level = 0) => {
    for (let i = 0; i < pts.length; i++) { const [a, b, c] = pts[i], bank = .55 + 1.5 * max(0, (pts[max(0, i - 1)][1] - pts[min(pts.length - 1, i + 1)][1]) / 10); around(a, c, 16, (k, d) => { const h = b + max(0, d - w) * bank; if (H[k] > h) H[k] = h; if (d < w + 4) CREEK[k] = 1; }); }
    let low = 1e9; pts.forEach((p, i) => { if (i >= level) p[1] = low = min(low, max(at(p[0], p[2]), p[1] - 1)); }); // the water lies on the ground as it is now
  };
  const out = [x - ux * R * .2, z - uz * R * .2], rim = [x - ux * (R + 3), z - uz * (R + 3)], b = run(soften([out, rim, ...low.slice(1)]), y - .33, .5); trench(b, 2.6, 4);
  const rest = high.filter(p => (p[0] - lx) * ux + (p[1] - lz) * uz > 12), a = rest.length ? run(soften([...rest, [lx + ux * 9, lz + uz * 9], [lx + ux * 5, lz + uz * 5], [lx, lz]]), 1e9, .4) : [[lx + ux * 8, at(lx + ux * 8, lz + uz * 8) - .3, lz + uz * 8], [lx, at(lx, lz) - .35, lz]]; trench(a, 2);
  falls.push({ x, y, z, ux, uz, lip, lx, ly: a[a.length - 1][1] + .3, lz, up: a, down: b });
}
const creekAt = (x, z) => !!CREEK[clamp(floor((z + HALF) / CELL + .5), 0, N) * NV + clamp(floor((x + HALF) / CELL + .5), 0, N)];
