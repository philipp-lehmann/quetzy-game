/* ───────── Snow on the high slopes ─────────
   Invented: soils of this area point to a warm climate, and no mountain here was high enough. See ideas/mountain-snow.md.
   It is only a colour in the ground (20-render.js), worked out from height, steepness, hollows and the side away from the sun. Nothing is stored.
   One row per climate. line: metres from which it lies. hollow, shade: metres lower it reaches in hollows and on the shaded side. dirt: ash on it.
   dry, wet, ash: what a changing year does in endless play, line in metres and dirt. steep: where it slides off, 0 level ground, 1 a wall. wobble: metres its edge wanders.
   south: beyond this many metres south of the river the line rises, by up to the second number: the uplands there are low and warm, the snow belongs to the mountains.
   snowAt(x, z) is the same sum for everything that asks whether it stands in snow: change both. */
const SNOW = {
  wet: { line: 345, hollow: 110, shade: 50, dirt: 0 }, green: { line: 440, hollow: 140, shade: 65, dirt: 0 }, drought: { line: 590, hollow: 250, shade: 150, dirt: .12 }, dry: null, ash: { line: 460, hollow: 210, shade: 70, dirt: .7 },
  years: { dry: 130, wet: -75, ash: .6 }, steep: [.3, .52], wobble: [150, 60, 40], south: [300, 320], none: 1e5,
};
const snowRow = () => SNOW[CLIMATE_ID] || { line: SNOW.none, hollow: 0, shade: 0, dirt: 0 };
/* metres above its own edge, before steepness. p: place, n: normal of the ground, a1 and a2: the two broad noises of the ground */
const SNOW_GL = (() => { const f = v => v.toFixed(1), [a, b, c] = SNOW.wobble; return {
  low: `uSnow.x-uSnow.y-uSnow.z-${f((a + b + c) / 2)}`, // below this there is none anywhere
  rise: `(hh-uSnow.x+(a1.r-.5)*${f(a)}+(a2.g-.5)*${f(b)}+(a3.g-.5)*${f(c)}+clamp((.87-nm.b)*3.,-.5,1.)*uSnow.y-gN.z*1.6*uSnow.z-bi.b*600.-bi.a*200.-clamp((vQ.z*${CA.toFixed(4)}-vQ.x*${SA.toFixed(4)}-${f(SNOW.south[0])})*.4,0.,${f(SNOW.south[1])}))`,
  hold: `(1.-smoothstep(${SNOW.steep[0]},${SNOW.steep[1]},steep+(a2.r-.5)*.16+(a3.r-.5)*.14-.05*sin(hh*.9+a1.r*30.)*md-clamp(sk*.0007,0.,.14)))`,
}; })();
const snowNoise = (x, z, c) => { const S = 256, d = noiseTex.image.data, u = (x - floor(x)) * S - .5, v = (z - floor(z)) * S - .5, i = floor(u), j = floor(v), s = u - i, t = v - j, g = (a, b) => d[((b & 255) * S + (a & 255)) * 4 + c] / 255; return lerp(lerp(g(i, j), g(i + 1, j), s), lerp(g(i, j + 1), g(i + 1, j + 1), s), t); };
function snowAt(x, z) {
  const S = G.uSnow.value, h = heightAt(x, z), [a, b, c] = SNOW.wobble; if (h < S.x - S.y - S.z - (a + b + c) / 2) return 0;
  const k = (clamp(floor((z + HALF) / CELL), 0, N - 1) * N + clamp(floor((x + HALF) / CELL), 0, N - 1)) * 4, nx = nrm[k] / 127.5 - 1, nz = nrm[k + 1] / 127.5 - 1, steep = 1 - sqrt(max(.03, 1 - nx * nx - nz * nz)), a1 = .0023, a2 = .019, a3 = .13;
  const sk = h - S.x + (snowNoise(x * a1, z * a1, 0) - .5) * a + (snowNoise(x * a2, z * a2, 1) - .5) * b + (snowNoise(x * a3, z * a3, 1) - .5) * c + clamp((.87 - nrm[k + 2] / 255) * 3, -.5, 1) * S.y - nz * 1.6 * S.z - bioAt(x, z, 2) * 600 - bioAt(x, z, 3) * 200 - clamp((z * CA - x * SA - SNOW.south[0]) * .4, 0, SNOW.south[1]);
  return smooth(-22, 22, sk) * (1 - smooth(...SNOW.steep, steep + (snowNoise(x * a2, z * a2, 0) - .5) * .16 + (snowNoise(x * a3, z * a3, 0) - .5) * .14 - clamp(sk * .0007, 0, .14)));
}
