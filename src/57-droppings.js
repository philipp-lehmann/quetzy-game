/* ───────── 16c. Droppings: animals leave them as they go, and you can read them ───────── */
const DUNG_N = 48, dung = [], dungNew = { meat: 0, plant: 0, white: 0 };
const dungMesh = (() => {
  const r = rng(21), log = (x, z, a, l, w, y = w * .8) => ({ pts: [-.5, -.3, 0, .3, .5].map((t, i) => [x + sin(a) * t * l, y + .02 * sin(i * 2), z + cos(a) * t * l, i % 4 ? w * (.9 + r() * .2) : w * .3]), n: 11, m: 8 }), shade = (a, b) => (u, n, s, k) => k.copy(a).lerp(b, clamp(.5 + .5 * n + .25 * sin(u * 40)));
  const dark = C3('#3d2b22'), brown = C3('#6e5138'), bone = C3('#d8cdb4'), olive = C3('#3a331f'), straw = C3('#7d6c43'), pale = C3('#e9e6da'), grey = C3('#a9a596');
  const meat = [log(0, 0, .5, .62, .085), log(.13, .12, 2.1, .4, .075), log(-.02, .03, 1.3, .32, .065, .19)].map(p => ({ ...p, col: shade(dark, brown) })); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * .22; meat.push({ at: [cos(a) * d, .1 + r() * .11, sin(a) * d], r: [.012, .01, .03 + r() * .025], rot: [r(), r() * 3, r()], col: bone, m: 5, n: 4 }); }
  const mush = (x, y, z, k) => k.copy(olive).lerp(straw, clamp(.3 + .3 * y + .22 * sin(x * 19 + z * 7) + .22 * sin(z * 31 - y * 13))), plant = [{ at: [0, .05, 0], r: [.4, .17, .36], col: mush, m: 14, n: 9 }]; // one slumped heap, lumpy on top
  for (let i = 0; i < 15; i++) { const a = i * 2.4, d = .1 * sqrt(i), w = .1 + r() * .06; plant.push({ at: [cos(a) * d, .2 - d * .42, sin(a) * d], r: [w * 1.25, w * .6, w], rot: [(r() - .5) * .7, r() * 3, (r() - .5) * .7], col: mush, m: 9, n: 7 }); }
  for (let i = 0; i < 14; i++) { const a = r() * TAU, d = r() * .3; plant.push({ at: [cos(a) * d, .25 - d * .5, sin(a) * d], r: [.008, .008, .05 + r() * .05], rot: [r() - .5, r() * 3, 0], col: straw, m: 5, n: 4 }); } // bits of stalk
  const white = []; for (let i = 0; i < 16; i++) { const z = r() * r() * .85 - .15, x = (r() - .5) * (.1 + z * .5), w = lerp(.1, .03, clamp(z * 1.3)) * (.7 + r() * .6); white.push({ at: [x, .006 + r() * .004, z], r: [w, .009, w * (1.2 + r() * 1.6)], rot: [0, x * 1.5, 0], col: r() < .7 ? pale : grey, m: 9, n: 4 }); } for (const [x, z, w] of [[.02, -.05, .05], [.05, .1, .025]]) white.push({ at: [x, .016, z], r: [w, .014, w * 1.5], rot: [0, x * 9, 0], col: C3('#4f4a38'), m: 8, n: 5 }); // thrown backwards in a streak
  return Object.fromEntries(Object.entries({ meat, plant, white }).map(([k, p]) => { const m = new THREE.InstancedMesh(bake(p), skinMat, DUNG_N); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = k !== 'white'; m.setColorAt(0, C3('#ffffff')); scene.add(m); return [k, m]; }));
})();
/* who leaves what: kind, size, seconds between two, how far behind the animal, name, contents */
const DROPS = {
  rex: ['meat', 1.15, 110, 1.6, 'Tyrannosaurus', 'Full of bone splinters.'], sauro: ['meat', .3, 90, .6, 'Saurornitholestes', 'Small and dark, with bits of bone.'], toro: ['plant', .75, 100, 2.4, 'Torosaurus', 'Chopped plants.'], pachy: ['plant', .42, 100, 1.3, 'Pachycephalosaur', 'Bits of leaf and a few seeds.'], alamo: ['plant', 1.5, 120, 4.5, 'Alamosaurus', 'Coarse plants, hardly chewed.'], kin: ['white', 1.2, 130, .8, 'Quetzalcoatlus', 'A pale splash, like your own.'],
};
function addDung(who, x, z, yaw, src = null, age = 0, k = 1) {
  const [kind, size, , back] = DROPS[who]; x -= sin(yaw) * back * k; z -= cos(yaw) * back * k; if (heightAt(x, z) < .12) return null;
  const same = dung.filter(d => d.kind === kind); if (same.length >= DUNG_N) dung.splice(dung.indexOf(same[0]), 1);
  const d = { who, kind, x, z, y: heightAt(x, z), yaw, turn: rand(TAU), age, src, s: size * k * rand(.85, 1.15), read: who === 'me' }; dung.push(d); dungNew[kind] = 1; return d;
}
DROPS.me = DROPS.kin;
function seedDung() { // some older ones where the herds and hunters have been
  for (const [who, list, R] of [['rex', rexes, 260], ['toro', toros, 60], ['alamo', alamos, 90], ['pachy', pachys, 45]]) for (const r of list) for (let i = 0; i < (who === 'rex' ? 5 : 2); i++) { const [x, z] = openSpot(r.pos.x, r.pos.z, R); addDung(who, x, z, atan2(r.pos.x - x, r.pos.z - z), r, rand(3, 26), r.k || 1); }
}
const seedNodos = () => { for (const r of nodos) for (let i = 0; i < 2; i++) { const [x, z] = openSpot(r.pos.x, r.pos.z, 45); addDung('nodo', x, z, rand(TAU), r, rand(3, 26), r.k); } };
let dungH = null, dungT = 0;
function stepDung(dt) {
  if (!dung.length && dungH === null) { seedDung(); seedNodos(); } const dh = dungH === null ? 0 : (P.hour - dungH + 24) % 24; dungH = P.hour; const hrs = dh < 23 ? dh : 0;
  for (let i = dung.length - 1; i >= 0; i--) { const d = dung[i]; d.age += hrs; if (d.age > 40) { dungNew[d.kind] = 1; dung.splice(i, 1); } }
  const go = (who, r, ok) => { r.gut = (r.gut ?? rand(10, DROPS[who][2])) - dt; if (r.gut < 0 && ok) { r.gut = DROPS[who][2] * rand(.7, 1.6); if (addDung(who, r.pos.x, r.pos.z, r.yaw, r, 0, r.k || 1) && r.pos.distanceTo(P.pos) < 35) snd.plop(.5); } };
  for (const r of rexes) go('rex', r, r.mode !== 'charge'); for (const r of toros) go('toro', r, r.mode !== 'charge'); for (const r of alamos) go('alamo', r, 1); for (const r of pachys) go('pachy', r, r.mode === 'graze'); for (const r of raptors) go('sauro', r, 1); for (const q of peers) go('kin', q, q.mode === 'ground');
  for (const r of nodos) go('nodo', r, r.mode === 'graze');
  for (const id in titans) for (const r of titans[id]) go(titanOf[id], r, r.mode === 'graze' && !r.tree);
  for (const r of ducks.list) go('krito', r, r.mode === 'graze');
  // your own: after a good meal, once you stand still for a moment. Launching does it too
  P.idle = P.mode === 'ground' && !P.swim && P.gs < .3 && !P.hold && !P.strike && !P.catch && !dance && !P.crouch && mode === 'play' ? (P.idle || 0) + dt : 0; if (P.gut > 20 && P.idle > 2.5) relieve();
  dungT -= dt; if (dungT < 0) { dungT = 4; for (const k in dungNew) dungNew[k] = 1; }
  for (const k in dungNew) if (dungNew[k]) { dungNew[k] = 0; const m = dungMesh[k], c = T4C, q = new THREE.Quaternion(), M = new THREE.Matrix4(), e = new THREE.Euler(); let n = 0; for (const d of dung) if (d.kind === k) { const [gx, gz] = gradAt(d.x, d.z, 1); e.set(-atan2(gz, 1), 0, atan2(gx, 1)); q.setFromEuler(e); M.compose(T0.set(d.x, d.y + .01, d.z), q.multiply(new THREE.Quaternion().setFromAxisAngle(T1.set(0, 1, 0), d.turn)), T2.setScalar(d.s)); m.setMatrixAt(n, M); const dry = smooth(0, 14, d.age); m.setColorAt(n++, k === 'white' ? c.setScalar(lerp(1.15, .8, dry)) : c.setRGB(lerp(.8, 1.3, dry), lerp(.78, 1.26, dry), lerp(.76, 1.2, dry))); } m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
}
const T4C = C3(0);
function relieve() { if (P.swim || !((P.gut || 0) > 20)) return; P.gut = 0; addDung('me', P.pos.x, P.pos.z, P.yaw, null, 0, kOf()); snd.plop(1); }
const WINDS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function dungAt() { const R = 1.6 + 1.6 * kOf(); let best = null, bd = R; for (const d of dung) if (!d.read) { const l = hypot(d.x - P.pos.x, d.z - P.pos.z) - d.s * .3; if (l < bd) { bd = l; best = d; } } return best; }
function readDung(d) {
  d.read = true; const [, , , , name, what] = DROPS[d.who], hd = WINDS[(round(atan2(sin(d.yaw), -cos(d.yaw)) / TAU * 8) + 8) % 8], near = d.src && !d.src.gone && d.age < 2 && d.src.pos.distanceTo(P.pos) < 220;
  say(name, `${d.age < 1.5 ? 'Fresh' : d.age < 6 ? 'A few hours old' : d.age < 16 ? 'Half a day old' : 'Old and dry'}. ${what} It was heading ${hd}.${near ? ' It is still close.' : ''}`, 6); note('dung'); find('e-track');
}
