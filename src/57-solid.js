/* ───────── Solid bodies ─────────
   Large animals step around each other, and you slide along them. A body is a row of circles from the root of the tail to the shoulders;
   heads, necks and tails stay loose. Everything is pushed aside softly, the lighter one further, and never into deep water.
   hard: how fast an overlap is worked off, per second. creep: metres per second an animal can be pushed while it stands, on top of its own speed.
   you: your own radius at a wingspan of 10.5 m. */
const SOLID = { hard: 7, creep: .9, you: .45 };
const bodies = {}, hunterKinds = { troo: 1, sauro: 1, mon: 1 };
function bodyOf(kind) { // circles: metres ahead of the middle, and their radius. R: how far they reach from the middle. m: weight, for who gives way
  if (bodies[kind]) return bodies[kind];
  const c = SPEC[kind], wide = max(...c.sp.map(q => q.rx)), in1 = c.sp.filter(q => q.rx > wide * .5), r = wide * .95, a = in1[0].z + r * .4, b = in1[in1.length - 1].z - r * .2, n = max(2, Math.ceil((b - a) / (r * 1.1)) + 1);
  return bodies[kind] = { at: Array.from({ length: n }, (_, i) => lerp(a, b, i / (n - 1))), r, R: max(abs(a), abs(b)) + r, m: wide * wide * c.len };
}
/* the deepest overlap of two rows of circles, as [depth, x, z] with the way out for the first one. Null if they are clear of each other */
const touch = [0, 0, 0];
function overlap(a, b) {
  const A = bodyOf(a.kind), B = bodyOf(b.kind), dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, reach = A.R * a.k + B.R * b.k; if (dx * dx + dz * dz > reach * reach) return null;
  const as = sin(a.yaw) * a.k, ac = cos(a.yaw) * a.k, bs = sin(b.yaw) * b.k, bc = cos(b.yaw) * b.k, r = A.r * a.k + B.r * b.k; let deep = 0;
  for (const i of A.at) for (const j of B.at) { const x = dx + as * i - bs * j, z = dz + ac * i - bc * j, l = hypot(x, z); if (r - l > deep) { deep = r - l; touch[0] = deep; touch[1] = l > .01 ? x / l : 1; touch[2] = l > .01 ? z / l : 0; } }
  return deep > 0 ? touch : null;
}
function giveWay(r, x, z, far, dt) {
  const p = r.pos, d = min(far * (1 - Math.exp(-SOLID.hard * dt)), (SOLID.creep + abs(r.v) * 1.2) * dt), X = p.x + x * d, Z = p.z + z * d, h = heightAt(X, Z);
  if (h < -.3 && !r.c?.swim && !r.c?.float && h < heightAt(p.x, p.z)) return; p.x = X; p.z = Z;
  if (r.mode === 'graze' && r.tgt && hypot(r.tgt[0] - p.x, r.tgt[1] - p.z) < 8) r.tgt = [p.x, p.z]; // somebody already stands where it was going
}
const crowd = [], solidLists = [() => raiders, () => raptors];
function stepSolid(dt) {
  crowd.length = 0; for (const h of Object.values(HERDS)) for (const r of h.list) if (!r.gone && !r.dead) crowd.push(r); for (const l of solidLists) for (const r of l()) crowd.push(r);
  crowd.sort((a, b) => a.pos.x - b.pos.x); const most = 14; // metres between the middles of the two largest
  for (let i = 0; i < crowd.length; i++) for (let j = i + 1; j < crowd.length && crowd[j].pos.x - crowd[i].pos.x < most; j++) {
    const a = crowd[i], b = crowd[j]; if (abs(a.pos.z - b.pos.z) > most) continue; const t = overlap(a, b); if (!t) continue;
    const [deep, x, z] = t, ma = bodyOf(a.kind).m * a.k ** 3, mb = bodyOf(b.kind).m * b.k ** 3, wa = mb * mb / (ma * ma + mb * mb); if (wa > .06) giveWay(a, x, z, deep * wa * 1.2, dt); if (wa < .94) giveWay(b, -x, -z, deep * (1 - wa) * 1.2, dt);
  }
  if (mode !== 'play' && mode !== 'sleep' || P.mode !== 'ground' || P.swim || dance || P.hp <= 0) return;
  const me1 = SOLID.you * kOf(), low = P.pos.y - me.hs * kOf();
  for (const r of crowd) { // you. A small hunter has to reach you, and a crocodilian that lunges too
    if (hunterKinds[r.kind] || r.kind === 'croc' && r.mode !== 'bask') continue; const B = bodyOf(r.kind), dx = P.pos.x - r.pos.x, dz = P.pos.z - r.pos.z, reach = B.R * r.k + me1; if (dx * dx + dz * dz > reach * reach || abs(low - r.pos.y) > 3 * r.k + 1) continue;
    const s = sin(r.yaw) * r.k, c = cos(r.yaw) * r.k; let deep = 0, x = 0, z = 0; for (const j of B.at) { const X = dx - s * j, Z = dz - c * j, l = hypot(X, Z), o = B.r * r.k + me1 - l; if (o > deep) { deep = o; x = l > .01 ? X / l : 1; z = l > .01 ? Z / l : 0; } }
    if (!deep) continue; if (mode === 'sleep') { giveWay(r, -x, -z, deep, dt); continue; } // they walk round you while you sleep
    const q = min(deep, max(deep * 9, 4) * dt); P.pos.x += x * q; P.pos.z += z * q; giveWay(r, -x, -z, deep * clamp(1.5 / bodyOf(r.kind).m, .05, .5), dt);
  }
}
