/* ───────── 1. Basics ───────── */
const $ = id => document.getElementById(id);
const progress = async (p, msg) => { tripScreen.at(p); $('bar').firstElementChild.style.width = p * 100 + '%'; if (msg) $('loadmsg').textContent = msg; await new Promise(r => setTimeout(r)); };

const { PI, sin, cos, abs, min, max, sqrt, exp, floor, hypot, atan2, asin } = Math, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[floor(Math.random() * a.length)];

/* Gradient noise, roughly -1..1. `per` makes it tile. */
const PERM = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256);
function seedNoise(seed) { const r = rng(seed), p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
  for (let i = 0; i < 256; i++) { const a = r() * TAU; GX[i] = cos(a); GY[i] = sin(a); } }
function gn(x, y, per = 256) {
  const fx = floor(x), fy = floor(y), u = x - fx, v = y - fy;
  const x0 = ((fx % per) + per) % per & 255, y0 = ((fy % per) + per) % per & 255, x1 = (x0 + 1) % per & 255, y1 = (y0 + 1) % per & 255;
  const a = PERM[PERM[x0] + y0], b = PERM[PERM[x1] + y0], c = PERM[PERM[x0] + y1], d = PERM[PERM[x1] + y1];
  const su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
  const n0 = GX[a] * u + GY[a] * v, n1 = GX[b] * (u - 1) + GY[b] * v, n2 = GX[c] * u + GY[c] * (v - 1), n3 = GX[d] * (u - 1) + GY[d] * (v - 1);
  const p = n0 + (n1 - n0) * su; return (p + (n2 + (n3 - n2) * su - p) * sv) * 1.5;
}
const fbm = (x, y, o, per = 256) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * gn(x * f + i * 17, y * f - i * 9, per * f > 256 ? 256 : per * f); a *= .5; f *= 2; } return s; };

/* ───────── 2. The valley ─────────
   A broad south-east trending inland valley with streams and shallow lakes, after Lehman's (2021)
   reconstruction of the Javelina Formation. x is east, z is south, water is y = 0. */
const HALF = 5120, N = 2048, CELL = HALF * 2 / N, NV = N + 1, PLAY = 4050;
const CA = cos(.6), SA = sin(.6), toXZ = (u, v) => [u * CA - v * SA, u * SA + v * CA];
const place = (name, u, v, extra) => { const [x, z] = toXZ(u, v); return { name, u, v, x, z, ...extra }; };
/* Which valley: 0 is the one laid out by hand, every other number makes its own hills, river, streams and forests.
   A trip is a reload into another valley (see travel in 58-valleys.js). Without one, the valley of the last life is laid down. */
const TRIP = 'quetzal-trip'; let trip = null; try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); sessionStorage.removeItem(TRIP); } catch (e) { }
const RIVER = { a: 420, l: 820, p: .6, b: 170, m: 310, q: 1.3 }; let VALLEY = 0; // two long bends on top of each other: width, length, phase
const riverV = u => RIVER.a * sin(u / RIVER.l + RIVER.p) + RIVER.b * sin(u / RIVER.m + RIVER.q) + 60 * gn(u / 200, 7.3);
seedNoise(6909);
const riverW = u => 25 + 11 * gn(u / 500, 3.1);
const PLACES = {
  start: place('Heron Bend', -760, riverV(-760) + 62, { flat: [36, 1.0] }),
  dance: place('The Dancing Bar', 420, riverV(420) + 105, { flat: [85, 1.2] }),
  lake: place('The Long Shallows', 1050, -760, { r: 470 }),
  isle: place('Egg Island', 1090, -790, { flat: [46, 2.2] }),
  palm: place('Palm Lakes', -1650, 620, { r: 260 }),
  volcano: place('Smoking Hill', -1500, -2350),
  bad: place('The Mauve Badlands', -150, 1650),
  needle: place('Needle Roost', -420, 1010, { flat: [27, 104], roost: 1 }),
  shelf: place('High Shelf', 900, 2360, { flat: [52, 158], roost: 1 }),
  timber: place('The Dark Timber', 300, -1350),
  crag: place('Condor Crag', 2150, -1650, { flat: [40, 178], roost: 1 }),
};
const LAKES = [PLACES.lake, PLACES.palm, place('', -1290, 860, { r: 170 }), place('', -1980, 900, { r: 190 }), place('', 2150, 760, { r: 300 }), place('', -2700, -700, { r: 240 }), place('', 2700, -900, { r: 210 })];
const FLATS = Object.values(PLACES).filter(p => p.flat);

/* Side streams: ankle-deep, winding through low ground into the river. u: where they join it, side: 1 for south, -1 for
   north, len: metres from the river, spring: the bed rises to the surface at the far end. The Long Shallows feed the third one. */
const BROOKS = [{ u: -960, side: 1, len: 640, spring: 1 }, { u: -400, side: -1, len: 860, spring: 1 }, { u: 1200, side: -1, len: 520 }].map(b => ({ ...b, v: riverV(b.u) })), DRAIN = 520 - riverV(1200); // DRAIN: the third one always ends at the lake
const brookU = (b, t) => b.u - .35 * t + 42 * sin(t / 95) + 12 * sin(t / 37); // t: metres from the middle of the river
const brookAt = { d: 1e9, t: 0, b: null }; // scratch: the nearest stream
function brookNear(u, v) {
  brookAt.d = 1e9;
  for (const b of BROOKS) {
    const t = (v - b.v) * b.side; if (t < 0 || t > b.len) continue; const du = abs(u - brookU(b, t)); if (du > 260) continue;
    const sl = -.35 + .442 * cos(t / 95) + .324 * cos(t / 37), d = du / sqrt(1 + sl * sl); if (d < brookAt.d) { brookAt.d = d; brookAt.t = t; brookAt.b = b; }
  }
  return brookAt.d;
}

const ISLETS = [[.5, 138, 21], [2.7, 146, 17], [4.6, 134, 24]]; // small islands around Egg Island in high water: direction, distance, size
const F = {}; // scratch: fields of the last sample
function world(x, z) {
  const u = x * CA + z * SA, v = -x * SA + z * CA;
  const rv = riverV(u), sl = RIVER.a / RIVER.l * cos(u / RIVER.l + RIVER.p) + RIVER.b / RIVER.m * cos(u / RIVER.m + RIVER.q), k = 1 / sqrt(1 + sl * sl), w = riverW(u);
  const d1 = abs(v - rv) * k, d2 = abs(v - rv - 130 * sin(u / 430 + 2)) * k;
  const dr = min(d1, d2 + 14), n1 = fbm(x / 420, z / 420, 3), n2 = gn(x / 70, z / 70);
  let h = 1.5 + 9 * smooth(60, 1500, dr) + smooth(20, 260, dr) * (n1 * 7 + n2 * .7) + 1.4; if (h < .7) h = .7 + (h - .7) * .15;
  let bad = 0, volc = 0;
  // north-east: forested foothills, then mountains
  const vd = hypot(x - PLACES.volcano.x, z - PLACES.volcano.z), near = exp(-((vd / 1500) ** 2)); // the range reaches out to the volcano
  const mt = clamp(smooth(1450, 3700, -v + n1 * 500) + near * (.3 + .35 * n1) * smooth(700, 1900, -v));
  if (mt > 0) {
    const wx = u / 2100 + n1 * .22, wz = v / 1150 - n1 * .2; let r = 0, a = .62, f = 1, pr = 1;
    for (let i = 0; i < 6; i++) { let s = 1 - abs(gn(wx * f + i * 5, wz * f + i * 3)); s *= s; r += a * s * pr; pr = clamp(s * 1.3); a *= .43; f *= 2.13; }
    h += mt * (60 + 700 * mt * r * r);
  }
  // south-west: badlands, then the escarpment
  const bm = smooth(720, 1050, v + n1 * 420) * (1 - smooth(1500, 2100, abs(u + 150) + n1 * 700)) * (1 - smooth(1950, 2300, v));
  if (bm > 0) {
    bad = bm; const q = 1 - abs(gn(x / 520 + n1 * .5, z / 520)), q2 = 1 - abs(gn(x / 130, z / 130 + n1));
    const t = clamp((q - .42) * 1.25 + q2 * .2 - .12 + .5 * gn(x / 700, z / 700)) * 5, ft = t - floor(t);
    h += bm * (19 * (floor(t) + smooth(.45, .95, ft)) + 5 * smooth(0, .8, t) * (q2 * q2 - .4));
  }
  const ev = v + 190 * gn(u / 520, 11) + 55 * gn(u / 130, 5) + 14 * gn(x / 40, z / 40);
  const es = smooth(2290, 2390, ev) * .72 + smooth(2440, 2500, ev) * .28;
  if (es > 0) { h += es * (190 + 40 * n1); bad = max(bad, es * .55); }
  h += smooth(2600, 4300, v) * 240 * (.6 + n1);
  // the volcano: a cone with spurs and gullies that grows out of the hills around it
  if (vd < 2300) {
    const ang = atan2(z - PLACES.volcano.z, x - PLACES.volcano.x), g = gn(cos(ang) * 2.6 + vd / 900, sin(ang) * 2.6) + .5 * gn(cos(ang) * 7, sin(ang) * 7 + vd / 400), out = smooth(150, 900, vd);
    const lobe = gn(cos(ang) * 1.3 + 40, sin(ang) * 1.3), D = vd * (1 - out * (.24 * lobe + .1 * n1)), t = max(0, 1 - D / 1900); // D: distance, longer on some sides than on others
    let c = 690 * (.8 * Math.pow(max(0, 1 - D / 1230), 1.65) + .2 * t * t) * (1 + g * .13 * smooth(80, 400, vd)) + out * n2 * 6 * t;
    c -= 95 * (1 - smooth(45, 115, vd)); const core = 1 - smooth(250, 800, D); c += 60 * core; h *= 1 - .85 * core; // the hills fade towards the top, so the crater stays clean
    const k = 1 + 70 * smooth(20, 200, c), m = max(k - abs(h - c), 0) / k; h = max(h, c) + m * m * k / 4 * (1 - core) * smooth(0, 60, c); // a soft join instead of a crease, only on the slopes
    volc = (1 - smooth(560, 1180, D + g * 170 + n2 * 60)) * smooth(-90, 40, c - h + 60 * core + 40);
  }
  // water: river, side channel, lakes
  const bed = -1.25 + 1.75 * gn(x / 48, z / 48) + (CLIMATE.bars && CLIMATE.bars * smooth(-.16, .06, gn(u / 330, 21.4)));
  let c = 1 - smooth(w * .6, w + 24, d1); if (c > 0) h = lerp(h, bed - .7 * c, c);
  c = (1 - smooth(8, 34, d2)) * smooth(2600, 1900, abs(u)); if (c > 0) h = lerp(h, bed * .7 - .3, c);
  let dl = 9;
  for (const L of LAKES) {
    const dx = x - L.x, dz = z - L.z; if (abs(dx) > L.r * 2.4 || abs(dz) > L.r * 2.4) continue;
    const q = hypot(dx, dz) / L.r * (1 + .34 * gn(x / 230, z / 230) + .06 * n2); if (q < dl) dl = q;
    if (q < 1.7) { const s = smooth(.96, 1.7, q); h = lerp(q < .96 ? -.02 - 2.5 * Math.pow(1 - q / .96, .8) * 1.1 : (q - .96) * 5, h, s); }
  }
  let pool = 0;
  if (CLIMATE.rise) { // more water: the land sinks before the streams are cut, so those stay ankle-deep
    h -= CLIMATE.rise;
    const near = (1 - smooth(500, 1150, dr)) * (1 - bad) * (1 - mt) * smooth(95, 210, hypot(x - PLACES.start.x, z - PLACES.start.z)) * smooth(115, 200, hypot(x - PLACES.dance.x, z - PLACES.dance.z));
    if (near > 0) { const s = smooth(-CLIMATE.pools, .16 - CLIMATE.pools, gn(x / 230 + 31, z / 230) + .45 * gn(x / 90, z / 90 + 17)) * near, d = lerp(h, -.2 + .1 * n2, s); if (d < h) { h = d; pool = s; } }
    for (const [a, d, r] of ISLETS) { const q = hypot(x - PLACES.isle.x - cos(a) * d, z - PLACES.isle.z - sin(a) * d) / r; if (q < 1.7) h = max(h, 1.35 - 1.5 * q * q); }
    if (!VALLEY) h = lerp(.8 + n2 * .1, h, smooth(20, 34, hypot(x - 828, z - 212))); // a low sandbank keeps the West Shore of the first valley dry
  }
  const db = brookNear(u, v);
  if (db < 120) { // cut the stream into the ground, with gentle banks
    const { b, t } = brookAt, e = max(db - 5, 0), cut = -.21 + .05 * gn(x / 30, z / 30) + (b.spring ? 9 * smooth(b.len - 150, b.len, t) : 0) + e * .2 + e * e * .0035;
    const s = 1.6 * smooth(6, 16, db), m = s > 0 ? max(s - abs(h - cut), 0) / s : 0; h = min(h, cut) - m * m * s / 4;
  }
  h += CLIMATE.drop; // less water: the whole land stands higher above it
  for (const p of FLATS) {
    const dx = x - p.x, dz = z - p.z, R = p.flat[0]; if (abs(dx) > R * 2 || abs(dz) > R * 2) continue;
    const q = hypot(dx, dz) + 6 * n2, tall = p.roost; h = lerp(p.flat[1] + CLIMATE.drop + n2 * .25, h, tall ? smooth(R, R + (p === PLACES.needle ? 26 : 38), q) : smooth(R * .7, R * 1.5, q));
    if (p === PLACES.needle) bad = max(bad, 1 - smooth(R, R + 40, q));
  }
  F.u = u; F.v = v; F.dr = min(dr, db + 22); F.dl = dl; F.bad = bad; F.volc = volc; F.n1 = n1; F.mt = mt; F.pool = pool; return h;
}
/* Steep ground is bare. As metres up per metre along: where trees and ferns thin out, where the soil dries out, and where bare rock begins.
   high: metres above the river at which this counts in full. Banks and terraces below it keep their green unless they are really steep.
   The ground shader (rk in 20-render.js), the plants, the boulders and the map all read these numbers. */
const STEEP = { tree: [.42, .68], fern: [.45, .72], dry: [.4, .56], rock: [.6, .82], high: [3, 14] };
const upland = h => smooth(...STEEP.high, h), rockAt = (x, z) => { const [a, b] = gradAt(x, z, 6); return smooth(...STEEP.rock, hypot(a, b)) * upland(heightAt(x, z)) * (1 - bioAt(x, z, 3)); };
/* What grows: called after world() */
function grows(x, z, h, slope) {
  h += CLIMATE.rise; const { u, v, dr, dl, bad, volc, n1 } = F, f0 = fbm(x / 300 + 90, z / 300, 2), dt = hypot((u - 500) / 1700, (v + 1300) / 560);
  let f = -.12 + f0 * 1.9 + .95 * (1 - smooth(.5, 1.15, dt)) + .5 * smooth(30, 60, dr) * (1 - smooth(110, 300, dr)) + .42 * smooth(1000, 1700, -v) + .55 * (1 - smooth(1.15, 1.6, dl)) * smooth(1, 1.12, dl);
  const up = upland(h), thin = (a, b, to) => 1 - lerp(smooth(a, b, slope), smooth(...to, slope), up);
  f *= (1 - bad * .97) * thin(.55, .85, STEEP.tree) * (1 - smooth(330, 470, h)) * smooth(1.3, 2.6, h) * (1 - volc * smooth(150, 330, h));
  for (const p of FLATS) f *= smooth(p.flat[0] * .9, p.flat[0] * 1.5, hypot(x - p.x, z - p.z));
  let g = (.72 + n1 * .9 + f0 * .4) * (1 - bad * .93) * thin(.6, .9, STEEP.fern) * smooth(.5, 1.7, h) * (1 - smooth(380, 520, h)) * (1 - volc * smooth(120, 260, h));
  for (const p of FLATS) if (!p.roost && p !== PLACES.isle) g *= smooth(p.flat[0] * .6, p.flat[0] * 1.1, hypot(x - p.x, z - p.z));
  return [clamp(f) * CLIMATE.trees, clamp(g) * CLIMATE.ferns];
}

/* Lays out a valley by its number. Landmarks keep their places for now, except for the two beside the river */
function layOut(seed) {
  VALLEY = seed; if (!seed) return; seedNoise(seed); const r = rng(seed ^ 0x5f3759df), pull = (a, b) => lerp(a, b, r());
  Object.assign(RIVER, { a: pull(260, 470), l: pull(700, 960), p: r() * TAU, b: pull(90, 185), m: pull(270, 360), q: r() * TAU });
  for (const [k, u, dv] of [['start', -760, 62], ['dance', 420, 105]]) { const v = riverV(u) + dv, [x, z] = toXZ(u, v); Object.assign(PLACES[k], { v, x, z }); }
  BROOKS[0].u = pull(-1020, -930); BROOKS[1].u = pull(-560, -150); BROOKS[0].len = pull(480, 760); BROOKS[1].len = pull(620, 980); for (const b of BROOKS) b.v = riverV(b.u); BROOKS[2].len = DRAIN + BROOKS[2].v;
}
/* The sandy nest site beside the Long Shallows: the first dry, gentle spot. In dry times it may lie lower and farther from the water */
function findShore(at, wood) {
  const L = PLACES.lake, t = CLIMATE.drop / 1.1, D = lerp(28, 75, t), low = lerp(.45, .25, t), dry = (x, z) => { const h = at(x, z); return h > low && h < 3.5 && hypot((at(x + 8, z) - at(x - 8, z)) / 16, (at(x, z + 8) - at(x, z - 8)) / 16) < .12; };
  for (let i = 0; i < 48; i++) for (let R = Math.round(lerp(330, 190, t)); R < 760; R += 12) { const a = 2.06 + (i % 2 ? 1 : -1) * ((i + 1) >> 1) * .13, x = L.x + cos(a) * R, z = L.z + sin(a) * R; if (at(x - cos(a) * D, z - sin(a) * D) < -.1 && dry(x, z) && dry(x - 8, z + 6) && dry(x + cos(a) * 18, z + sin(a) * 18) && wood(x, z) < .4 && (!CLIMATE.rise || [0, 1, 2, 3, 4, 5, 6, 7].every(q => at(x + cos(q * .785) * 7, z + sin(q * .785) * 7) > .2 && at(x + cos(q * .785) * 13, z + sin(q * .785) * 13) > .1))) return [x, z]; }
  return null;
}
/* What a valley must offer. Returns the first thing that is wrong, or '' */
function flaw() {
  const ring = (p, R, n, f) => { let s = 0; for (let i = 0; i < n; i++) s += f(p.x + cos(i / n * TAU) * R, p.z + sin(i / n * TAU) * R); return s / n; }, river = (p, d) => { for (let u = p.u - d; u <= p.u + d; u += 15) if (hypot(u - p.u, riverV(u) - p.v) < d) return true; return false; };
  if (BROOKS[2].len < 260 || BROOKS[2].len > 900) return 'lake and river';
  if (river(PLACES.isle, 330) || river(PLACES.needle, 170) || river(PLACES.palm, 330)) return 'river too close';
  for (const p of [PLACES.start, PLACES.dance]) {
    if ((!CLIMATE.bars || p === PLACES.start) && ring(p, p.flat[0] + 35, 16, (x, z) => +(world(x, z) < -.25)) < .1) return 'no water';
    if (ring(p, 150, 16, (x, z) => +(world(x, z) > 16)) > .1) return 'walled in';
  }
  if (ring(PLACES.start, 110, 20, (x, z) => { const h = world(x, z); return grows(x, z, h, .1)[1]; }) < .28 * CLIMATE.ferns) return 'bare start';
  if (ring(PLACES.needle, 75, 12, (x, z) => +(world(x, z) > 85)) > .1) return 'needle hidden';
  if (ring(PLACES.isle, 85, 24, (x, z) => +(world(x, z) > -.4)) > 0) return 'no island';
  if (CLIMATE.rise) { // dry ground to walk and launch on
    if (ring(PLACES.start, 28, 16, (x, z) => +(world(x, z) > .3)) < .9 || ring(PLACES.start, 90, 24, (x, z) => +(world(x, z) > .15)) < .45) return 'wet start';
    if (ring(PLACES.dance, 60, 24, (x, z) => +(world(x, z) > .3)) < .9) return 'wet bar';
    if (!findShore(world, (x, z) => { const h = world(x, z); return grows(x, z, h, .05)[0]; })) return 'no shore';
  }
  return '';
}

{ // the valley of the trip, or of the life played last
  let life = null, seed = trip?.seed || 0; try { for (let n = 1; n <= (trip ? 6 : 4); n++) { /* 5 and 6 are copies, see 58-trial.js */ const s = JSON.parse(localStorage.getItem('quetzal-life-' + n) || 'null'); if (s?.p && (trip ? n === trip.n : (s.when || 0) >= (life?.when || 0))) life = s; } } catch (e) { }
  if (!trip) seed = life?.seed || 0; CLIMATE = CLIMATES[CLIMATE_ID = life ? climateOf(life) : LADDER[0]]; TRIED = !!life && triedOf(life); ERUPTS = !!life && hotOf(life); // nobody yet: the valley of the very first life
  for (let i = 0; i < 500; i++) { layOut(seed); if (!seed || !flaw()) break; seed = (seed * 31 + 7) % 999983 + 1; } // always the same next try, so a number always leads to the same valley
}

const land = trip?.land ? await takeLand(trip.land) : null; // made ahead, see 09-land.js
const H = land?.H || new Float32Array(NV * NV), NB = 1024, bio = land?.bio || new Uint8Array(NB * NB * 4), nrm = land?.nrm || new Uint8Array(N * N * 4), POOL = land?.POOL || new Uint8Array(NV * NV); if (land) { CREEK.set(land.CREEK); falls.push(...land.falls); shelves.push(...land.shelves); }
if (!land) for (let j = 0; j < NV; j++) { for (let i = 0; i < NV; i++) { H[j * NV + i] = world(i * CELL - HALF, j * CELL - HALF); POOL[j * NV + i] = F.pool > .5; } if (j % 64 === 0) await progress(.05 + .46 * j / NV, 'Laying down the valley'); }
if (!land) { await progress(.52, 'Rain on the mountains'); erode(); await progress(.54); carveFalls(); cutLedges(); }
const heightAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, N - .001), fz = clamp((z + HALF) / CELL, 0, N - .001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * NV + i;
  return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + NV] * (1 - u) + H[k + NV + 1] * u) * v;
};
/* standing water of a side stream: too shallow for crocodilians, and no longer a stream where it meets deep water */
const inBrook = (x, z) => { if (brookNear(x * CA + z * SA, -x * SA + z * CA) > 11) return false; const h = heightAt(x, z); return h < .02 && h > -.33; };
/* the same for the pools of the wetlands: nothing large hunts in ankle-deep water */
const inShallows = (x, z) => inBrook(x, z) || !!POOL[clamp(floor((z + HALF) / CELL + .5), 0, N) * NV + clamp(floor((x + HALF) / CELL + .5), 0, N)] && heightAt(x, z) < .02;
const gradAt = (x, z, e = 6) => [(heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e)];
const brookAtCell = (i, j) => { const x = (i + .5) * CELL - HALF, z = (j + .5) * CELL - HALF; return brookNear(x * CA + z * SA, -x * SA + z * CA) < 18; };
if (!land) { // coarse mean height, for a cheap ambient occlusion
  const M = 128, st = N / M, A = new Float32Array((M + 1) ** 2);
  for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) { let s = 0, n = 0; for (let b = -8; b <= 8; b += 4) for (let a = -8; a <= 8; a += 4) { const x = clamp(i * st + a, 0, N), y = clamp(j * st + b, 0, N); s += H[y * NV + x]; n++; } A[j * (M + 1) + i] = s / n; }
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * NV + i, h = (H[k] + H[k + 1] + H[k + NV] + H[k + NV + 1]) / 4;
      const dx = (H[k + 1] - H[k] + H[k + NV + 1] - H[k + NV]) / (2 * CELL), dz = (H[k + NV] - H[k] + H[k + NV + 1] - H[k + 1]) / (2 * CELL), l = 1 / sqrt(dx * dx + dz * dz + 1);
      const gx = i / st, gz = j / st, a = gx | 0, b = gz | 0, m = b * (M + 1) + a, s = gx - a, t = gz - b, av = (A[m] * (1 - s) + A[m + 1] * s) * (1 - t) + (A[m + M + 1] * (1 - s) + A[m + M + 2] * s) * t;
      const o = (j * N + i) * 4; nrm[o] = (-dx * l * .5 + .5) * 255; nrm[o + 1] = (-dz * l * .5 + .5) * 255; nrm[o + 2] = clamp(.86 - (av - h) * .018 + .02, .35, 1) * 255; nrm[o + 3] = clamp((h > -.33 && h < 3 && brookAtCell(i, j) ? h * (h < 0 ? 6 : .1) : h) / 12 + .5) * 255; // only the water reads this: streams look muddy, and their banks do not blot them out from afar
    }
    if (j % 256 === 0) await progress(.55 + .12 * j / N);
  }
}
if (!land) for (let j = 0; j < NB; j++) {
  for (let i = 0; i < NB; i++) {
    const x = (i + .5) / NB * HALF * 2 - HALF, z = (j + .5) / NB * HALF * 2 - HALF; world(x, z);
    const h = heightAt(x, z), [gx, gz] = gradAt(x, z, 8), hold = clamp(((heightAt(x + 14, z) + heightAt(x - 14, z) + heightAt(x, z + 14) + heightAt(x, z - 14)) / 4 - h) * .06, -.1, .16) + .14 * gn(x / 34, z / 34), /* plants hang on in hollows */ [f, g] = grows(x, z, h, max(0, hypot(gx, gz) - hold)), o = (j * NB + i) * 4;
    const wet = creekAt(x, z) ? 0 : 1; bio[o] = f * 255 * wet; bio[o + 1] = g * 255 * (wet || .15); bio[o + 2] = F.volc * 255; bio[o + 3] = F.bad * 255;
  }
  if (j % 128 === 0) await progress(.67 + .13 * j / NB, 'Growing the forest');
}
const bioAt = (x, z, c) => bio[(clamp(floor((z + HALF) / HALF / 2 * NB), 0, NB - 1) * NB + clamp(floor((x + HALF) / HALF / 2 * NB), 0, NB - 1)) * 4 + c] / 255;
/* Air: wind, ridge lift and thermals. Thermals start over warm open ground, lean with the wind and end under a cloud. */
const BASE = 760, wind = V3(3, 0, 1), thermals = [];
