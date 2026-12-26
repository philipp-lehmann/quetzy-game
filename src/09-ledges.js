/* ───────── Ledges on the cliffs ─────────
   A few level shelves, cut into high rock faces while the valley is laid down, the same for the same valley. Small pterosaurs nest on them (58-cliffers.js).
   n: how many at most. R: half their width in metres. apart: metres between two. high: least and most height. drop: metres of fall below, wall: metres of rock behind, both within 22 m. clear: metres from roosts and nests. */
const LEDGE = { n: 4, R: 8, apart: 1000, high: [45, 380], drop: 19, wall: 13, clear: 420, falls: 130 };
const shelves = [];
function cutLedges() {
  const at = (x, z) => H[Math.round((z + HALF) / CELL) * NV + Math.round((x + HALF) / CELL)], keep = Object.values(PLACES).filter(p => p.roost || p === PLACES.start), good = [];
  for (let j = 220; j < NV - 220; j += 3) for (let i = 220; i < NV - 220; i += 3) {
    const h = H[j * NV + i]; if (h < LEDGE.high[0] || h > LEDGE.high[1]) continue; const gx = H[j * NV + i + 3] - H[j * NV + i - 3], gz = H[(j + 3) * NV + i] - H[(j - 3) * NV + i], s = hypot(gx, gz); if (s < 24) continue;
    const x = i * CELL - HALF, z = j * CELL - HALF, v = -x * SA + z * CA, ux = gx / s, uz = gz / s, down = h - at(x - ux * 22, z - uz * 22), up = at(x + ux * 22, z + uz * 22) - h; if (down < LEDGE.drop || up < LEDGE.wall || v > -1250 && v < 2250) continue;
    if (hypot(x - PLACES.volcano.x, z - PLACES.volcano.z) < 1250 || keep.some(p => hypot(x - p.x, z - p.z) < LEDGE.clear) || falls.some(f => hypot(f.x - x, f.z - z) < LEDGE.falls)) continue;
    good.push([min(down, 45) / 45 + min(up, 30) / 60 - .4 * uz /* the sun stands in the south at noon */ - abs(hypot(x - PLACES.start.x, z - PLACES.start.z) - 2300) / 1800, x, z, h, ux, uz, v < 0]);
  }
  while (good.length && shelves.length < LEDGE.n) {
    good.sort((a, b) => b[0] - a[0]); const [, x, z, y, ux, uz, north] = good[0], X = x + ux * 3, Z = z + uz * 3; shelves.push({ x: X, z: Z, y, out: atan2(-uz, -ux) }); // out: the way over the edge, as an angle from +x to +z
    around(X, Z, LEDGE.R + 9, (k, d) => { const w = smooth(LEDGE.R, LEDGE.R + (H[k] > y ? 5 : 9), d); H[k] = lerp(y + .25 * gn(k % NV / 1.7, (k / NV | 0) / 1.7), H[k], w); });
    for (let i = good.length - 1; i >= 0; i--) { const g = good[i]; if (hypot(g[1] - x, g[2] - z) < LEDGE.apart) good.splice(i, 1); else if (g[6] === north) g[0] -= .35; } // some in the mountains, some along the great cliff
  }
}
