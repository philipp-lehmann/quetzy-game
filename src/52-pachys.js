/* ───────── Pachycephalosaurs ─────────
   Dome-headed plant eaters in two small groups. The young are prey, the adults defend them and themselves.
   A charge runs along a line fixed at the last moment: step aside, put a trunk between you, wade out or launch. */
const PACHY = {
  homes: [[60, -1010], [-1010, 560]], adults: 3, young: 2, // young: at once in each group
  near: 9, walk: 12, run: 18, // metres at which an adult starts to warn: while you stalk or stand, walk, run
  wind: 1.7, angry: 14, // seconds of warning, and how long the loss of a young one is held against you
  speed: 8.6, hurt: [44, 32], // damage to a flapling and to a full-grown animal
};
KIND.pachy = { n: 'Young pachycephalosaur', f: [12, 28], v: 4.6, w: 8, hide: 0, s: [.18, .34] };
const pachySkull = young => () => {
  const t = C3(young ? '#8a6f45' : '#6e5a44'), b = C3('#d3c09a'), red = C3('#b5472f'), horn = C3('#e2d3ae'), knobs = [];
  for (const s of [-1, 1]) { // blunt knobs round the back and on the snout, longer spikes in the young
    for (let i = 0; i < 5; i++) { const a = .25 + i * .33, x = s * sin(a) * .15, z = -.13 - cos(a) * .1, l = young ? .1 : .045; knobs.push([[x, .07, z, .03], [x * (1 + l * 4), .085 + l * .4, z - l * cos(a), young ? .004 : .016]]); }
    for (let i = 0; i < 3; i++) knobs.push([[s * .05, .06 - i * .022, .2 + i * .05, .018], [s * .058, .092 - i * .022, .205 + i * .05, .005]]);
  }
  return [bake([{ pts: [[0, 0, -.2, .1, .1], [0, .01, -.08, .155, .14], [0, 0, .06, .14, .13], [0, -.03, .2, .085, .085], [0, -.06, .31, .055, .055], [0, -.085, .37, .02, .025]], n: 16, m: 12, col: (u, a, s, k) => k.copy(b).lerp(t, smooth(-.45, .15, a)).lerp(C3('#3a3028'), smooth(.88, .96, u)) },
    young ? { at: [0, .105, -.05], r: [.12, .05, .15], col: t, m: 12, n: 8 } : { at: [0, .14, -.03], r: [.14, .155, .185], m: 16, n: 12, col: (x, y, z, k) => k.copy(t).lerp(red, smooth(.0, .6, y) * .85).lerp(horn, smooth(.75, 1, y) * .6) },
    ...eye(.122, .045, .07, .032, '#d9952a'), ...spikes(knobs, horn, 6)]), null];
};
SPEC.pachy = { len: 4.5, curl: [1.4, 1.5], gait: [.64, .42, 1], pitch: -.3, graze: -1.6, sp: [tubeRow(-2.4, 1.24, .015, .02), tubeRow(-1.65, 1.3, .08, .1), tubeRow(-.95, 1.35, .2, .23), tubeRow(-.3, 1.36, .4, .42), tubeRow(.3, 1.38, .4, .43), tubeRow(.76, 1.46, .27, .31), tubeRow(1, 1.63, .17, .2), tubeRow(1.16, 1.83, .14, .165), tubeRow(1.27, 1.98, .12, .14)], tail: 3, neck: 5, piv: [.8, 1.47],
  legs: [{ x: .25, y: 1.24, z: -.12, l: [.5, .56, .3], r: [.2, .31, .1, .065, .085], fz: .14 }], arms: [.24, 1.24, .7, .3], stride: .62, head: [1.27, 1.98], bite: 1.8,
  col: cshade(C3('#6b5b3c'), C3('#d2bf95'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#3b3226'), smooth(.35, .85, sin(u * 52 + s)) * smooth(0, .7, a) * .7).lerp(C3('#8f4a30'), smooth(.8, .97, u) * smooth(-.1, .6, a) * .6); }), skull: pachySkull(false) };
SPEC.pachyY = { ...SPEC.pachy, skull: pachySkull(true), col: cshade(C3('#8d7748'), C3('#e2d2a8'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#54432a'), smooth(.3, .8, sin(u * 60 + s)) * smooth(-.1, .6, a) * .7); }) };

const pachys = [], groups = PACHY.homes.map(home => ({ home, wait: 0 }));
function addPachys() {
  for (const g of groups) for (let i = 0; i < PACHY.adults; i++) { const r = put(new Dino('pachy', rand(.9, 1.05)), ...openSpot(...g.home, 45, .8)); Object.assign(r, { herd: g, mode: 'graze', t: rand(8), cool: 0, angry: 0, pd: 1e9, tgt: [r.pos.x, r.pos.z] }); pachys.push(r); }
}
const calmPachys = () => { for (const r of pachys) { r.mode = 'graze'; r.angry = 0; r.cool = 12; r.t = rand(8); } for (const g of groups) g.wait = 0; };
function addYoung(g, x, z, q = Math.pow(Math.random(), lerp(1.8, .8, P.grow))) {
  const K = KIND.pachy, D = put(new Dino('pachyY', lerp(K.s[0], K.s[1], q)), x, z); const c = { kind: 'pachy', dino: D, herd: g, pos: D.pos.clone(), yaw: rand(TAU), aware: 0, t: rand(3), v: 0, s: 1, ph: rand(9), food: round(lerp(K.f[0], K.f[1], q)), size: q < .3 ? 'Small ' : q > .68 ? 'Large ' : '' }; critters.push(c); return c;
}
/* you went for a young one: the nearest adult comes without much warning */
function rouse(c) {
  c.herd.wait = 90; let best = null, bd = 48; for (const r of pachys) if (r.herd === c.herd) { const d = hypot(r.pos.x - c.pos.x, r.pos.z - c.pos.z); if (d < bd) { bd = d; best = r; } }
  if (!best || pachys.some(r => r.mode !== 'graze')) return; best.angry = PACHY.angry; best.cool = 0;
}
function warnYou(r, t) { r.mode = 'warn'; r.t = t; snd.growl(.55); rumble(.25, .2, 200); note('pachy'); hint('pachy', 'Head down: it is about to charge. Step aside.', 6); }
function endCharge(r, cool) { r.mode = 'graze'; r.cool = cool; r.t = rand(2, 5); r.tgt = [r.pos.x, r.pos.z]; }
function stepPachy(r, dt) {
  const p = r.pos, px = p.x, pz = p.z, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), dir = atan2(dx, dz), near = P.mode === 'ground' && P.hp > 0 && mode === 'play' && !P.swim && P.invul <= 0 && !dance && abs(P.pos.y - me.hs * kOf() - p.y) < 4;
  r.pd = d; r.t -= dt; r.cool = max(0, r.cool - dt); r.angry = max(0, r.angry - dt);
  if (r.mode !== 'graze' || r.dazed > 0 || r.lame) rise(r, dt); else if (pachyNight(r, dt)) { r.step(dt); return; }
  if (pachyHurt(r, dt, d, dir)); else if (r.mode === 'warn') { // turns to you, head low, scraping the ground. The line is fixed for the last third of a second
    r.v = damp(r.v, 0, 6, dt); r.np = damp(r.np, -.75 + .12 * sin(r.tm * 9), 6, dt); if (r.t > .33) r.yaw += clamp(angDiff(r.yaw, dir), -1, 1) * 4.5 * dt; if (Math.random() < dt * 7) dust.puff(p.x, p.y + .05, p.z, 2, { size: .5, spread: .3, v: 1 });
    if (!near || d > (r.angry > 0 ? 48 : 21)) endCharge(r, 3);
    else if (r.t < 0) { if (abs(angDiff(r.yaw, dir)) > .6 && d > 2) r.t = .5; else { r.mode = 'charge'; r.t = clamp(d / PACHY.speed + 1.2, 1.7, 6); r.line = r.yaw; snd.rustle(1); } }
  } else if (r.mode === 'charge') {
    r.np = damp(r.np, -.95, 9, dt); r.v = max(r.v, 3.5); r.walk(dt, p.x + sin(r.line) * 30, p.z + cos(r.line) * 30, PACHY.speed, .6); if (Math.random() < dt * 14) dust.puff(p.x, p.y + .05, p.z, 1, { size: .7, spread: .3 });
    if (near && d < 1.15 * r.k + .85 * kOf() && abs(angDiff(r.yaw, dir)) < 1.2) { hurt(lerp(...PACHY.hurt, P.grow), 'A pachycephalosaur rammed you'); P.invul = max(P.invul, 1.5); P.gs = -4; snd.thud(1); dust.puff(P.pos.x, p.y + .4, P.pos.z, 10, { size: .7, v: 2 }); r.angry = 0; endCharge(r, 9); r.t = 14; r.tgt = [p.x - sin(dir) * 16, p.z - cos(dir) * 16]; } // turns round and leaves
    else if (r.t < 0) endCharge(r, r.angry > 0 ? 1.2 : 4);
    trunksNear(p.x, p.z, 2, (x, y, z, s, R) => { if (r.mode === 'charge' && hypot(p.x - x, p.z - z) < R + .4 * r.k) { snd.thud(.8); dust.puff(x, p.y + .5, z, 8, { size: .6, v: 2 }); r.angry = 0; r.v = 0; endCharge(r, 8); daze(r); if (d < 30) popup('It ran into a tree'); } });
  } else {
    const R = P.gs > 3.4 * (.66 + .34 * kOf()) ? PACHY.run : P.gs > 1.4 && !(P.stalk > .5) ? PACHY.walk : PACHY.near, free = !pachys.some(o => o !== r && o.mode !== 'graze'); // one at a time
    if (near && free && r.cool <= 0 && (r.angry > 0 ? d < 46 : d < R)) warnYou(r, r.angry > 0 ? 1 : PACHY.wind);
    else if (near && d < R + 6) { r.v = damp(r.v, 0, 4, dt); r.np = damp(r.np, .12, 4, dt); r.yaw += clamp(angDiff(r.yaw, dir), -1, 1) * 1.2 * dt; } // looks up first
    else if (watches(r, dt, true));
    else if (r.t < 0) { r.t = rand(6, 18); r.tgt = openSpot(...r.herd.home, 50, .8); }
    else if (r.t > 4 && hypot(r.tgt[0] - p.x, r.tgt[1] - p.z) > 3) { r.walk(dt, r.tgt[0], r.tgt[1], 1.2, .9); r.np = damp(r.np, 0, 1.5, dt); }
    else { r.v = damp(r.v, 0, 2, dt); r.np = damp(r.np, r.c.graze + sin(r.tm * 1.9) * .06, 1.3, dt); }
  }
  trunksNear(p.x, p.z, 2, (x, y, z, s, R) => { const ex = p.x - x, ez = p.z - z, l = hypot(ex, ez), q = R + .4 * r.k; if (l < q && l > .01) { p.x += ex / l * (q - l); p.z += ez / l * (q - l); } });
  const h = heightAt(p.x, p.z), h0 = heightAt(px, pz); if ((h < -.3 && h < h0) || (h > h0 && h - h0 > 1.2 * hypot(p.x - px, p.z - pz))) { p.x = px; p.z = pz; if (r.mode === 'charge') endCharge(r, 5); else r.t = min(r.t, 0); r.v = 0; } r.step(dt);
}
function stepPachys(dt) {
  for (const r of [...pachys]) stepPachy(r, dt);
  for (const g of groups) { // young ones stay close to the adults, and a lost one is not replaced at once
    g.wait = max(0, g.wait - dt); if (g.wait > 0 || mode === 'title' || Math.random() > dt * test.prey.pachy || critters.filter(c => c.herd === g && !c.gone).length >= PACHY.young * test.prey.pachy) continue;
    const r = pick(pachys.filter(o => o.herd === g)); if (!r) continue; const a = rand(TAU), x = r.pos.x + cos(a) * 7, z = r.pos.z + sin(a) * 7, d = hypot(x - P.pos.x, z - P.pos.z); if (d > 35 && d < 135 && heightAt(x, z) > .3) addYoung(g, x, z);
  }
}
