/* ───────── Geckos, frogs and salamanders ─────────
   Geckos live on the trunks: a dash, a stop, another dash. When you come close they slip round to the far side and peep out again once you stand still. You only reach as high as your neck.
   Frogs sit at the edge of the small streams and jump one after the other. At night they call, and fall silent when something comes. Salamanders creep along the edge of the same streams.
   n: how many at once. by night: more of them after dark. high: metres up the trunk at most. reach: metres you can strike up, for a flapling and a full-grown animal. dash: metres per second.
   hide: seconds behind the trunk. band: metres from the water at which frogs sit. jump: seconds in the air. alarm: a frog warns the others within this many metres. */
const TINY = { gecko: { n: 5, night: 9, high: 6, reach: [1.35, 4.9], dash: 1.5, hide: [4, 9] }, frog: { n: 7, band: 1.6, jump: .42, alarm: 5 }, newt: { n: 3 } };
{
  const pale = C3('#c9bfa0'), grey = C3('#8f8a76'), dark = C3('#3b352b'), green = C3('#6f8a3a'), cream = C3('#d9cf9a'), brown = C3('#4a4424'), black = C3('#26262a'), orange = C3('#d9762c');
  const toes = (x, z, s) => [-.5, 0, .5].map(a => ({ at: [x + s * cos(a) * .024, -.006, z + sin(a) * .035], r: [.011, .005, .011], col: pale, m: 6, n: 4 }));
  Object.assign(small, {
    // flat, with a broad head, a thick tail and round pads on its toes
    gecko: bake([{ pts: [[0, .03, -.4, .006], [0, .035, -.3, .024, .02], [0, .036, -.18, .036, .028], [0, .034, -.11, .024, .02], [0, .04, -.02, .056, .034], [0, .042, .08, .05, .034], [0, .042, .14, .032, .026], [0, .046, .2, .052, .034], [0, .04, .28, .024, .018], [0, .038, .3, .006]], n: 26, m: 10, col: (u, a, s, k) => k.copy(pale).lerp(grey, smooth(-.3, .3, a) * .8).lerp(dark, smooth(.35, .8, sin(u * 46)) * smooth(-.1, .4, a) * .85) }, ...eye(.042, .064, .215, .015, '#d9b23a'),
      ...spikes([[[.03, .036, .09, .015], [.085, .032, .135, .012], [.105, -.004, .18, .007]], [[-.03, .036, .09, .015], [-.085, .032, .135, .012], [-.105, -.004, .18, .007]], [[.03, .036, -.06, .018], [.085, .032, -.045, .013], [.105, -.004, -.1, .007]], [[-.03, .036, -.06, .018], [-.085, .032, -.045, .013], [-.105, -.004, -.1, .007]]], grey, 5), ...toes(.1, .185, 1), ...toes(-.1, .185, -1), ...toes(.1, -.105, 1), ...toes(-.1, -.105, -1)]),
    // sitting upright on its front legs: high eyes, large folded thighs, long toes
    frog: bake([{ pts: [[0, .05, -.15, .012], [0, .075, -.105, .05, .042], [0, .115, -.01, .07, .06], [0, .155, .08, .06, .05], [0, .17, .14, .04, .028], [0, .172, .165, .01]], n: 16, m: 10, col: (u, a, s, k) => k.copy(cream).lerp(green, smooth(-.3, .2, a)).lerp(brown, smooth(.5, .85, sin(u * 21 + s * 5)) * smooth(0, .5, a) * .75) }, { at: [.04, .207, .085], r: [.021, .021, .023], col: green, m: 8, n: 6 }, { at: [-.04, .207, .085], r: [.021, .021, .023], col: green, m: 8, n: 6 }, ...eye(.053, .211, .091, .013, '#caa032'),
      ...spikes([[[.05, .085, -.1, .034], [.11, .1, -.02, .036], [.135, .085, .035, .022], [.11, .035, -.05, .014], [.095, .02, -.085, .012], [.13, .014, .01, .01], [.15, .01, .07, .006]], [[-.05, .085, -.1, .034], [-.11, .1, -.02, .036], [-.135, .085, .035, .022], [-.11, .035, -.05, .014], [-.095, .02, -.085, .012], [-.13, .014, .01, .01], [-.15, .01, .07, .006]], [[.05, .125, .075, .02], [.08, .08, .085, .014], [.075, .02, .105, .011], [.09, .01, .15, .006]], [[-.05, .125, .075, .02], [-.08, .08, .085, .014], [-.075, .02, .105, .011], [-.09, .01, .15, .006]]], green, 7), ...[[.15, .05, .02], [-.15, .05, .02], [.09, .14, .016], [-.09, .14, .016]].map(([x, z, w]) => ({ at: [x, .009, z], r: [w, .008, w * 1.8], col: brown, m: 7, n: 4 }))]),
    newt: bake([{ pts: [[0, .03, -.36, .003, .012], [0, .035, -.24, .012, .034], [0, .035, -.1, .03, .03], [0, .036, .04, .042, .03], [0, .036, .12, .034, .024], [0, .036, .18, .046, .024], [0, .034, .245, .012, .01]], n: 20, m: 9, col: (u, a, s, k) => k.copy(orange).lerp(black, smooth(-.45, -.05, a)).lerp(orange, smooth(.6, .9, sin(u * 40 + s * 9)) * smooth(-.1, .3, a) * .6) }, ...eye(.034, .05, .195, .008, '#d9c98a'), ...spikes([[[.035, .03, .09, .012], [.09, .02, .1, .009], [.11, 0, .12, .006]], [[-.035, .03, .09, .012], [-.09, .02, .1, .009], [-.11, 0, .12, .006]], [[.03, .03, -.07, .013], [.09, .02, -.08, .009], [.11, 0, -.06, .006]], [[-.03, .03, -.07, .013], [-.09, .02, -.08, .009], [-.11, 0, -.06, .006]]], black, 5)]),
  });
}
KIND.gecko = { n: 'Gecko', f: [3, 7], v: 1.5, w: 5, hide: 0, s: [1.25, 1.8], own: stepGecko };
KIND.frog = { n: 'Frog', f: [2, 4], v: 0, w: 5.5, hide: 0, s: [1, 1.7], own: stepFrog };
KIND.newt = { n: 'Salamander', f: [2, 5], v: 1.1, w: 3.5, hide: 0, s: [1.1, 1.7], own: stepNewt };
/* trunks as they are drawn in 30-life.js: height, middle, radius. One list for each kind of tree that has a trunk to climb */
const TRUNKS = [[[0, 0, 0, .6], [3, 0, 0, .46], [12, .1, 0, .36]], [[0, 0, 0, .72], [1.5, 0, 0, .55], [6.5, .1, 0, .45]], [[0, 0, 0, .31], [3, .15, 0, .22], [7, .5, .1, .19]], [[0, 0, 0, .28], [2.3, 0, 0, .2]]];
const geckoX = V3(), geckoY = V3(), geckoZ = V3(), geckoQ = new THREE.Matrix4();
const ofKind = k => critters.filter(c => c.kind === k && !c.gone), jumpy = (c, d, dt) => { const k = kOf(), K = KIND[c.kind], fly = P.mode === 'air' ? (P.agl < 14 ? 1 : 0) : P.noise || 0; if (d < 40) c.aware += fly * (K.w * (.8 + .4 * k) / max(d, .8)) ** 2 * dt; c.aware = max(0, c.aware - .12 * dt); return c.aware > 1; };

/* a: way round the trunk, h: height on it, up: 1 head up, -1 head down */
function seatGecko(c) {
  const T = c.tree, L = TRUNKS[T.k], M = T.m, y = c.h / T.s; let i = 0; while (i < L.length - 2 && L[i + 1][0] < y) i++; const p = L[i], q = L[i + 1], t = clamp((y - p[0]) / (q[0] - p[0])), r = lerp(p[3], q[3], t) * .95, ca = cos(c.a), sa = sin(c.a);
  const at = (x, y, z, o) => o.set(M[0] * x + M[4] * y + M[8] * z, M[1] * x + M[5] * y + M[9] * z, M[2] * x + M[6] * y + M[10] * z);
  at(lerp(p[1], q[1], t) + ca * r, y, lerp(p[2], q[2], t) + sa * r, c.pos); c.pos.x += M[12]; c.pos.y += M[13]; c.pos.z += M[14];
  at(ca, 0, sa, geckoY).normalize(); at(q[1] - p[1], q[0] - p[0], q[2] - p[2], geckoZ).normalize().multiplyScalar(c.up); geckoZ.addScaledVector(geckoX.crossVectors(geckoY, geckoZ), c.lean || 0); geckoZ.addScaledVector(geckoY, -geckoZ.dot(geckoY)).normalize(); geckoX.crossVectors(geckoY, geckoZ); c.m.position.copy(c.pos); c.m.quaternion.setFromRotationMatrix(geckoQ.makeBasis(geckoX, geckoY, geckoZ));
}
function stepGecko(c, d, dt) {
  const T = c.tree, me0 = atan2(P.pos.z - T.m[14], P.pos.x - T.m[12]), seen = angDiff(me0, atan2(geckoOut(c, 2), geckoOut(c, 0))); c.t -= dt; c.off = abs(seen) > 1.75 || c.pos.y - max(heightAt(P.pos.x, P.pos.z), 0) > lerp(...TINY.gecko.reach, P.grow); c.high = c.off && abs(seen) <= 1.75;
  if (jumpy(c, d, dt) && !(c.hid > 0)) { c.hid = rand(...TINY.gecko.hide); if (d < 25) snd.rustle(.25); }
  if (c.hid > 0) { c.hid -= dt; if (c.hid <= 0) { c.aware = .3; c.t = 1; c.peep = 1; } else if (abs(seen) < 2.7) { const v = TINY.gecko.dash * 1.35 / max(.2, T.r), s = (seen >= 0 ? 1 : -1) * T.turn; c.a += s * v * dt; c.lean = damp(c.lean || 0, s * c.up * 1.6, 12, dt); c.to = c.h; } else c.lean = damp(c.lean || 0, 0, 6, dt); c.fleeing = abs(seen) < 2.7 ? .1 : 0; } // keeps the trunk between you and itself
  else { c.fleeing = 0; if (c.peep) { if (abs(seen) < .9 || d > 25) c.peep = 0; else { const s = (seen >= 0 ? -1 : 1) * T.turn; c.a += s * .55 / max(.2, T.r) * dt; c.lean = damp(c.lean || 0, s * c.up, 8, dt); } } // and looks round the trunk
    else if (c.t < 0) { c.t = rand(1.2, 6); if (Math.random() < .75) { c.to = clamp(c.h + rand(-1.6, 1.6), .25, T.top); c.side = rand(-.7, .7); } }
    const l = (c.to ?? c.h) - c.h; if (abs(l) > .04) { c.up = l > 0 ? 1 : -1; const v = min(TINY.gecko.dash * dt, abs(l)); c.h += c.up * v; c.a += (c.side || 0) * v; c.lean = damp(c.lean || 0, (c.side || 0) * .5 * c.up, 8, dt); } else c.lean = damp(c.lean || 0, 0, 6, dt); }
  seatGecko(c); if (c.high && d < 3 && P.mode === 'ground') hint('gecko', 'A gecko, too high for you. Wait until it climbs down.', 40);
}
const geckoOut = (c, i) => c.tree.m[i] * cos(c.a) + c.tree.m[i + 8] * sin(c.a); // which way it faces, seen from above
function addGecko(sure) { // sure: from the test menu, on the nearest trunk
  const found = []; trunksNear(P.pos.x, P.pos.z, sure ? 110 : 48, (x, y, z, s, R, k, a, q) => { const d = hypot(x - P.pos.x, z - P.pos.z); if (k > 3 || d < (sure ? 5 : 9) || critters.some(c => c.tree && hypot(c.tree.m[12] - x, c.tree.m[14] - z) < 1)) return; found.push([a, q, s, k, d]); });
  if (!found.length) return null; const [a, q, s, k] = sure ? found.sort((a, b) => a[4] - b[4])[0] : pick(found); if (!sure && Math.random() < emptied(a[q + 12], a[q + 14])) return null; const m = Array.from(a.slice(q, q + 16)), sideways = (m[0] * m[10] - m[2] * m[8]) > 0 ? 1 : -1, top = min(TINY.gecko.high, TRUNKS[k].at(-1)[0] * s), c = addCritter('gecko', m[12], m[14]);
  Object.assign(c, { tree: { m, s, k, r: TRUNKS[k][1][3] * s, top, turn: sideways }, a: rand(TAU), h: rand(.25, min(top, 3.5)), up: pick([1, -1]) }); seatGecko(c); return c;
}

/* a spot at the edge of a small stream */
function brookEdge(R0, R1) {
  for (let i = 0; i < 40; i++) {
    const a = rand(TAU), d = rand(R0, R1), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d; if (!inBrook(x, z)) continue;
    for (let q = 0, b = rand(TAU); q < 6; q++, b += TAU / 6) for (let l = .3; l < 20; l += .3) { const X = x + sin(b) * l, Z = z + cos(b) * l, h = heightAt(X, Z); if (h > .02 && h < .2) { if (hypot(X - P.pos.x, Z - P.pos.z) > R0 * .7) return [X, Z, b + PI]; break; } }
  }
  return null;
}
function addFrog() { const q = brookEdge(12, 58); if (!q || Math.random() < emptied(q[0], q[1])) return; const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n && ofKind('frog').length < TINY.frog.n * preyOf('frog'); i++) { const x = q[0] + (i ? rand(-1.6, 1.6) : 0), z = q[1] + (i ? rand(-1.6, 1.6) : 0), h = heightAt(x, z); if (h < -.03 || h > .4) continue; const c = addCritter('frog', x, z); c.yaw = q[2] + rand(-.6, .6); c.home = q[2]; } }
/* sits level with the slope. The drawn ground is coarser than heightAt and lies higher in a hollow: the ground around it tells by how much */
const upright = V3(0, 1, 0), slopeQ = new THREE.Quaternion();
function sitOn(c) {
  const p = c.pos, q = .5; if (c.sx !== p.x || c.sz !== p.z) { c.sx = p.x; c.sz = p.z; const e = heightAt(p.x + q, p.z), w = heightAt(p.x - q, p.z), n = heightAt(p.x, p.z + q), s = heightAt(p.x, p.z - q); c.sy = max(heightAt(p.x, p.z), (e + w) / 2, (n + s) / 2) + .01; c.sn = [(w - e) / (2 * q), (s - n) / (2 * q)]; }
  p.y = c.sy; c.m.position.copy(p); c.m.rotation.set(0, c.yaw, 0); c.m.quaternion.premultiply(slopeQ.setFromUnitVectors(upright, T0.set(c.sn[0], 1, c.sn[1]).normalize()));
}
function stepFrog(c, d, dt) {
  const p = c.pos, m = c.m; c.t -= dt; if (c.jump) {
    const J = c.jump; J.t += dt; const u = min(1, J.t / TINY.frog.jump); p.set(lerp(J.x, J.X, u), lerp(J.y, J.Y, u) + sin(u * PI) * J.h, lerp(J.z, J.Z, u)); m.position.copy(p); m.rotation.set(-.7 * cos(u * PI), c.yaw, 0); m.scale.set(c.s, c.s, c.s * (1 + .35 * sin(u * PI)));
    if (u >= 1) { c.jump = null; m.scale.setScalar(c.s); m.rotation.x = 0; if (J.Y < -.04) { c.gone = 1; dust.puff(p.x, .02, p.z, 5, { water: 1, spread: .1, v: .9, up: 1.2, size: .3, a: .6 }); if (d < 40) snd.splash(.22 * (1 - d / 42)); } } return; }
  if (c.scare > 0 && (c.scare -= dt) <= 0 || jumpy(c, d, dt)) { // into the water, and the others after it
    if (!c.warned) { c.warned = 1; for (const o of critters) if (o.kind === 'frog' && o !== c && !o.jump && !(o.scare > 0) && hypot(o.pos.x - p.x, o.pos.z - p.z) < TINY.frog.alarm) o.scare = rand(.25, 1.1); }
    hop(c, c.home ?? c.yaw, 1); c.fleeing = 1; return; }
  if (c.t < 0) { c.t = rand(3, 12); if (Math.random() < .4) c.yaw += rand(-.9, .9); else if (Math.random() < .3) hop(c, c.yaw, 0); }
  sitOn(c); m.scale.set(c.s, c.s * (1 + .05 * sin(G.uTime.value * 5 + c.ph) + (c.sing > 0 ? .14 * abs(sin(G.uTime.value * 9)) : 0)), c.s); c.sing = max(0, (c.sing || 0) - dt);
}
function hop(c, yaw, away) {
  const p = c.pos; let L = away ? rand(1, 1.5) : rand(.3, .6), X = p.x + sin(yaw) * L, Z = p.z + cos(yaw) * L; if (away) for (let l = .6; l < 2.6; l += .2) { X = p.x + sin(yaw) * l; Z = p.z + cos(yaw) * l; L = l; if (heightAt(X, Z) < -.08) break; }
  const Y = heightAt(X, Z); if (!away && (Y < .02 || Y > .4)) return; c.yaw = yaw; c.jump = { t: 0, x: p.x, y: p.y, z: p.z, X, Y: max(Y, -.1), Z, h: .2 + L * .28 }; if (c.pos.distanceTo(P.pos) < 14) snd.rustle(.08);
}
/* in the last few centimetres of water, where you can see it: a few slow steps, then still */
function addNewt() { const q = brookEdge(10, 40); if (!q || Math.random() < emptied(q[0], q[1])) return; for (let l = 0; l < 3; l += .1) { const x = q[0] + sin(q[2]) * l, z = q[1] + cos(q[2]) * l; if (heightAt(x, z) < -.03) return addCritter('newt', x, z); } }
function stepNewt(c, d, dt) {
  const p = c.pos, m = c.m; c.t -= dt; c.ph += dt * (c.fleeing > 0 ? 15 : 5); if (jumpy(c, d, dt) && !(c.fleeing > 0)) { c.fleeing = rand(1, 1.8); c.aware = .3; c.yaw = atan2(p.x - P.pos.x, p.z - P.pos.z) + rand(-.7, .7); }
  let v = 0; if (c.fleeing > 0) { c.fleeing -= dt; v = KIND.newt.v; } else { c.fleeing = 0; if (c.t < 0) { c.t = rand(2, 7); c.go = Math.random() < .5; c.yaw += rand(-1.2, 1.2); } v = c.go && c.t > 1 ? .16 : 0; }
  c.v = damp(c.v, v, 6, dt); const x = p.x + sin(c.yaw) * c.v * dt, z = p.z + cos(c.yaw) * c.v * dt, h = heightAt(x, z); if (h < .02 && h > -.11) { p.x = x; p.z = z; } else c.yaw += PI * .6; p.y = max(heightAt(p.x, p.z), -.07); m.position.copy(p); m.rotation.set(0, c.yaw + sin(c.ph) * .3 * min(1, c.v * 2), 0);
}

let tinyT = 0, croakT = 3, chirpT = 6;
function stepTiny(dt) {
  if (P.agl > 90) return; const dark = light < .3, by = ofKind('frog');
  if ((tinyT -= dt) < 0) { tinyT = .5; const G1 = TINY.gecko; if (ofKind('gecko').length < (dark ? G1.night : G1.n) * preyOf('gecko')) addGecko(); if (by.length < TINY.frog.n * preyOf('frog') - 1) addFrog(); if (ofKind('newt').length < TINY.newt.n * preyOf('newt')) addNewt(); }
  if (mode === 'title') return; const calm = by.filter(c => !c.jump && !(c.aware > .25) && !(c.scare > 0)), hunter = [...raptors, ...raiders, ...troos, ...rexes].some(r => hypot(r.pos.x - P.pos.x, r.pos.z - P.pos.z) < 45);
  if ((croakT -= dt) < 0) { croakT = dark ? rand(.35, 1.3) : rand(9, 25); if (calm.length && !hunter && weather.storm < .7) { const c = pick(calm), d = c.pos.distanceTo(P.pos); c.sing = .5; snd.croak(.5 * clamp(1 - d / 60) * (mode === 'sleep' ? .4 : 1), 1.7 / c.s); if (dark && d < 45) note('frog'); } } // they stop when a hunter is near
  if (dark && (chirpT -= dt) < 0) { chirpT = rand(5, 16); const c = pick(ofKind('gecko')); if (c) snd.tock(.3 * clamp(1 - c.pos.distanceTo(P.pos) / 45) * (mode === 'sleep' ? .4 : 1)); }
}
/* its place in the lists */
NOTES.gecko = ['Feet that stick', 'Climbing geckos are older than this valley: one in amber from Myanmar, about 100 million years old, already had sticky pads under its toes. None is known from the rocks here, so these are a guess. So is a Quetzalcoatlus that picks them off the bark.', 'geck'];
LINK.geck = ['ScienceDaily on the gecko in amber', 'https://www.sciencedaily.com/releases/2008/09/080902163920.htm'];
NOTES.frog = ['Voices by the stream', 'Bones of frogs and salamanders were found in Big Bend, in rocks a few million years older than this valley. The commonest amphibian there was Albanerpeton, which looked like a salamander with scales. How they were coloured and how they called is made up.', 'aguj'];
LINK.aguj = ['Study of small animals from the Aguja Formation', 'https://www.jsg.utexas.edu/rowe/files/017-Rowe-et-al-19921.pdf'];
{ const at = FINDS.Animals.findIndex(f => f[0] === 'multi'); FINDS.Animals.splice(at + 1, 0, FIND.gecko = ['gecko', 'Gecko', 'Climbs up and down the trunks, most of all after dark.', critter('gecko')], FIND.frog = ['frog', 'Frog', 'Sits at the edge of the small streams.', critter('frog')], FIND.newt = ['newt', 'Salamander', 'Creeps through the shallows of the small streams.', critter('newt')]); }
