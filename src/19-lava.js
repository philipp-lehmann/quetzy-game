/* ───────── Glowing streaks on Smoking Hill ─────────
   Only in the ash years. Streams of lava run from the rim down the gullies: each one follows the slope of the land. They are painted into a small map around the mountain, and the ground shader (20-render.js) makes them glow.
   n: pixels across. R: metres from the crater to the edge of the map. rim: where they begin. streams: how many. long: shortest and longest, in metres. wide: metres from the middle to the edge, at the top and at the end. pit: radius of the hot ground inside the crater. */
const LAVA = { n: 512, R: 1300, rim: 100, streams: 8, long: [380, 1050], wide: [13, 6], pit: 44 };
const lavaMap = CLIMATE.ash ? (() => {
  const { n, R } = LAVA, D = R * 2 / n, v = PLACES.volcano, out = new Uint8Array(n * n * 4), r = rng(41); // red: how hot, green: metres down the stream, for the flow
  const stamp = (x, z, w, heat, l) => {
    const X = (x - v.x + R) / D - .5, Z = (z - v.z + R) / D - .5, q = (w + 7) / D; for (let j = Math.ceil(Z - q); j <= Z + q; j++) for (let i = Math.ceil(X - q); i <= X + q; i++) {
      if (i < 1 || j < 1 || i > n - 2 || j > n - 2) continue; const k = (j * n + i) * 4, d = hypot(i - X, j - Z) * D, h = 255 * heat * (1 - smooth(w * .35, w + 3, d)); if (h > out[k] || !out[k + 1]) out[k + 1] = 1 + 254 * l / LAVA.long[1]; if (h > out[k]) out[k] = h; }
  };
  for (let s = 0; s < LAVA.streams; s++) {
    const a = (s + .7 * r()) / LAVA.streams * TAU, L = lerp(...LAVA.long, r()); const sway = r() * 9; let x = v.x + cos(a) * LAVA.rim, z = v.z + sin(a) * LAVA.rim, dx = cos(a), dz = sin(a);
    for (let l = 0; l < L; l += 4) {
      const [gx, gz] = gradAt(x, z, 9), ox = x - v.x, oz = z - v.z, o = hypot(ox, oz) || 1; dx = dx * 1.5 - gx * 1.8 + ox / o * .45; dz = dz * 1.5 - gz * 1.8 + oz / o * .45; const q = .3 * sin(l / 38 + sway) + .22 * sin(l / 15 + sway * 3); [dx, dz] = [dx - dz * q, dz + dx * q]; const m = hypot(dx, dz) || 1; dx /= m; dz /= m; x += dx * 4; z += dz * 4;
      const t = l / L; stamp(x, z, lerp(...LAVA.wide, t) * (1 + .3 * sin(l / 23 + sway)), 1 - .85 * t * t, l);
    }
  }
  stamp(v.x, v.z, LAVA.pit, .85, 0); return out;
})() : null;
