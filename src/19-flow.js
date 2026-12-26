/* ───────── Where the water runs ─────────
   A coarse map of the current, once per valley: which way and how fast the water runs, and how stony the ground is. The river runs along its bends, the side streams run into it, lakes stand still.
   The water shader draws waves along it (20-render.js), the ground and the stones in 32-stones.js read how stony it is. */
const NF = 1024, flow = new Uint8Array(NF * NF * 4).fill(128); if (land) flow.set(land.flow); // red and green: the current, 128 is still. blue: stones, 0 to 255
if (!land) {
  const D = HALF * 2 / NF; for (let i = 2; i < flow.length; i += 4) flow[i] = 0;
  const put = (k, x, z, s, stony) => { flow[k] = 128 + clamp(x * s, -1, 1) * 127; flow[k + 1] = 128 + clamp(z * s, -1, 1) * 127; flow[k + 2] = max(flow[k + 2], clamp(stony) * 255); };
  for (let j = 0; j < NF; j++) for (let i = 0; i < NF; i++) {
    const x = (i + .5) * D - HALF, z = (j + .5) * D - HALF, u = x * CA + z * SA, v = -x * SA + z * CA, rv = riverV(u); if (abs(v - rv) > 1100) continue;
    const sl = (riverV(u + 4) - riverV(u - 4)) / 8, n = 1 / sqrt(1 + sl * sl), w = riverW(u), d = abs(v - rv) * n, side = 130 * sin(u / 430 + 2), d2 = abs(v - rv - side) * n, k = (j * NF + i) * 4;
    let still = 1; for (const L of LAKES) still = min(still, smooth(.9, 1.25, hypot(x - L.x, z - L.z) / L.r));
    let U = n, V = sl * n, s = max(1 - smooth(w + 12, w + 45, d), .65 * (1 - smooth(20, 45, d2)) * smooth(2600, 1900, abs(u))), stony = s;
    if (brookNear(u, v) < 34) { const { d: bd, t, b } = brookAt, q = 1 - smooth(14, 34, bd), g = -.35 + .442 * cos(t / 95) + .324 * cos(t / 37), l = -1 / sqrt(1 + g * g), e = q * smooth(w * .6, w + 12, d); U = lerp(U, g * l, e); V = lerp(V, b.side * l, e); s = max(s, .8 * q); stony = max(stony, q); }
    if (s > 0) put(k, U * CA - V * SA, U * SA + V * CA, s * still, stony * lerp(.35, 1, still));
  }
  for (const F of falls) for (const line of [F.up, F.down]) for (const p of line) { // stones along the mountain streams. Their water is drawn in 31-falls.js
    const a = (p[0] + HALF) / D - .5, b = (p[2] + HALF) / D - .5; for (let j = floor(b); j < b + 1; j++) for (let i = floor(a); i < a + 1; i++) { const k = (clamp(j, 0, NF - 1) * NF + clamp(i, 0, NF - 1)) * 4 + 2; flow[k] = max(flow[k], 255); } }
}
const currentAt = (x, z) => { const k = (clamp(floor((z + HALF) / HALF / 2 * NF), 0, NF - 1) * NF + clamp(floor((x + HALF) / HALF / 2 * NF), 0, NF - 1)) * 4; return [(flow[k] - 128) / 127, (flow[k + 1] - 128) / 127, flow[k + 2] / 255]; };
