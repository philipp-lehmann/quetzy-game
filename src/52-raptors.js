/* ───────── Raptors ─────────
   Saurornitholestes: one small feathered hunter that shadows you through ferns and forest by day.
   Teeth from these beds are assigned to it with a question mark, and a lone hunter is the safer guess than a pack. */
SPEC.sauro = { len: 2, swim: 1, gait: [.62, .38, 1], sp: [tubeRow(-1.2, .66, .15, .01), tubeRow(-.95, .64, .13, .018), tubeRow(-.6, .63, .05, .045), tubeRow(-.28, .64, .085, .1), tubeRow(.02, .64, .13, .165), tubeRow(.3, .69, .125, .155), tubeRow(.45, .82, .075, .1), tubeRow(.54, .95, .06, .075), tubeRow(.62, 1.03, .058, .065)], tail: 4, neck: 5, piv: [.32, .71],
  legs: [{ x: .085, y: .61, z: -.01, l: [.27, .3, .18], r: [.07, .095, .035, .022, .034], fz: .05 }], arms: [.1, .67, .3, .3, 2], stride: .36, head: [.62, 1.03], bite: 1.3,
  col: cshade(C3('#7a4a2c'), C3('#e3d2ad'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#2a1d1a'), smooth(.35, .75, sin(u * 62)) * smooth(-.1, .5, a) * (1 - smooth(.5, .68, u)) * .85).lerp(C3('#3c5560'), smooth(.7, .82, u) * smooth(.35, .8, a) * .8); else if (t < 3) k.lerp(C3('#4a3a30'), smooth(.42, .6, u)); else k.lerp(C3('#2a1d1a'), smooth(.4, .9, u) * .8); }),
  skull: () => { const t = C3('#6d4128'), b = C3('#e6d6b4'), d = C3('#2a1d1a'), teeth = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) teeth.push([[s * (.034 - i * .003), -.02, .12 + i * .03, .005], [s * (.034 - i * .003), -.04, .118 + i * .03, .001]]);
    return [bake([{ pts: [[0, 0, -.09, .045, .05], [0, .015, 0, .064, .068], [0, .005, .1, .045, .05], [0, -.005, .2, .03, .033], [0, -.012, .29, .01, .014]], n: 16, m: 10, col: (u, a, s, k) => k.copy(b).lerp(t, smooth(-.35, .1, a)).lerp(d, smooth(.25, .33, u) * (1 - smooth(.45, .55, u)) * smooth(.1, .4, a) * (1 - smooth(.6, .9, a)) * .9) }, ...eye(.05, .026, .05, .017, '#f0b030'), ...spikes(teeth, C3('#efe6cf'), 4)]), bake([{ pts: [[0, 0, -.02, .036, .016], [0, -.006, .1, .028, .015], [0, 0, .24, .008, .008]], n: 9, m: 8, col: C3('#cbb68e') }])]; }, jaw: [0, -.03, .02] };
const raptors = [], coverAt = (x, z) => max(bioAt(x, z, 0) * 1.3, bioAt(x, z, 1)), BOLD = .43; let raptorWait = 45; // BOLD: grown past this, you are no longer worth the risk
const clearRaptors = () => { while (raptors.length) { const r = raptors.pop(); scene.remove(r.g); r.f.geo.dispose(); } raptorWait = 45; };
const homeSafe = (x, z) => hypot(x - PLACES.start.x, z - PLACES.start.z) < 170 || siteSafe(x, z) || !!roostAt({ x, z });
function addRaptor() { // out of sight, in cover, on your level
  for (let i = 0; i < 12; i++) { const a = camYaw + PI + rand(-1.7, 1.7), d = rand(34, 50), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d, h = heightAt(x, z); if (h < .3 || abs(h - max(heightAt(P.pos.x, P.pos.z), 0)) > 9 || coverAt(x, z) < .5 || homeSafe(x, z)) continue;
    const r = put(new Dino('sauro', rand(.92, 1.08)), x, z); Object.assign(r, { mode: 'shadow', hp: 2, flee: 0, t: rand(70, 110), cool: 6, a, bites: 0, open: 0, stare: 0, side: pick([-1, 1]) }); r.yaw = a + PI; raptors.push(r); return r; }
  return null;
}
const quitRaptor = r => { r.mode = 'leave'; r.t = 25; r.flee = 0; };
function stepRaptors(dt) {
  const ground = P.mode === 'ground' && P.hp > 0, ph = max(heightAt(P.pos.x, P.pos.z), 0), cover = coverAt(P.pos.x, P.pos.z), day = light > .45;
  if (ground && day && mode === 'play' && P.flags.hunted && !nest && !dance && !raptors.length && !kinHunt() && !missing('sauro') && cover > .5 && !homeSafe(P.pos.x, P.pos.z) && !rexes.some(q => q.mode !== 'roam')) { raptorWait -= dt * test.hunt.sauro * CLIMATE.herds; if (raptorWait < 0) raptorWait = addRaptor() ? rand(80, 150) * ease().raid : 4; }
  for (let i = raptors.length - 1; i >= 0; i--) {
    const r = raptors[i], p = r.pos, px = p.x, pz = p.z, dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = hypot(dx, dz), dir = atan2(dx, dz), young = P.grow < BOLD * max(1, ease().sight); r.t -= dt; r.cool = max(0, r.cool - dt); r.pd = d; r.jawA = damp(r.jawA, r.gape || 0, 12, dt); r.gape = 0;
    const seen = d < 34 && abs(angDiff(camYaw, dir)) < .75, level = abs(P.pos.y - me.hs * kOf() - p.y) < 5, wade = (P.depth || 0) > .4; if (d < 30 && seen) note('sauro');
    if (r.mode !== 'leave' && (!day && !r.stalk || nest || dance || P.hp <= 0 || homeSafe(P.pos.x, P.pos.z) || rexes.some(q => q.mode !== 'roam' && hypot(q.pos.x - p.x, q.pos.z - p.z) < 75))) quitRaptor(r);
    if (r.slip > 0) { r.slip -= dt; r.v = damp(r.v, 0, 7, dt); r.np = damp(r.np, -.5, 9, dt); } // it lands beside you and has to get up
    else if (r.flee > 0) { r.flee -= dt; r.mode = 'shadow'; r.np = damp(r.np, .1, 6, dt); r.walk(dt, p.x + sin(dir) * 20, p.z + cos(dir) * 20, 8, 6); if (r.flee <= 0 || d > 45) { r.flee = 0; r.cool = rand(7, 11); if (r.hp <= 1) quitRaptor(r); } }
    else if (r.mode === 'leave') { r.np = damp(r.np, 0, 3, dt); r.walk(dt, p.x + sin(dir) * 30, p.z + cos(dir) * 30, 5.5, 3); if (d > 95 || (r.t < 0 && d > 45 && !seen)) { scene.remove(r.g); r.f.geo.dispose(); raptors.splice(i, 1); continue; } }
    else if (harks(r, dt, () => { r.mode = 'shadow'; r.cool = HARK.cool; }));
    else if (r.stalk && r.mode === 'shadow' && creepUp(r, dt));
    else if (r.mode === 'rush') {
      if (r.wind > 0) { r.wind -= dt; r.gape = 1; r.v = damp(r.v, 0, 8, dt); r.yaw += clamp(angDiff(r.yaw, dir + PI), -1, 1) * 7 * dt; r.np = damp(r.np, .25, 10, dt); }
      else { r.np = damp(r.np, -.1, 6, dt); r.gape = d < 5 ? .9 : .2; r.walk(dt, P.pos.x, P.pos.z, 8.4, 4.5); if (Math.random() < dt * 9) dust.puff(p.x, p.y + .05, p.z, 1, { size: .4, spread: .2 }); }
      if (d < 1.1 + .85 * kOf() && r.wind <= 0 && !(r.sw > .5)) { if (ground && level && P.invul <= 0) { hurt(lerp(15, 6, clamp(P.grow / BOLD)), 'A Saurornitholestes brought you down', 'caught'); P.invul = max(P.invul, .8); snd.chomp(); r.bites++; } r.flee = 2.6; r.slip = FIGHT.slip; if (r.bites > 2) r.hp = 1; }
      else if ((r.left -= dt) < 0 || !ground || !level || wade) { r.mode = 'shadow'; r.cool = 8; }
    } else { // shadow: keep behind you, freeze when looked at, wait for an opening
      r.stare = seen && d < 28 ? r.stare + dt : max(0, r.stare - dt * 2); r.open = cover < .25 || !ground || wade ? r.open + dt : 0;
      const weak = P.hp < 50 || P.tired || P.catch || loaded() || P.hold, shy = !young && d < 16; r.a += clamp(angDiff(r.a, camYaw + PI + r.side * .7), -1, 1) * .5 * dt; const R = (young ? 15 : 27) + (cover < .4 ? 7 : 0), tx = P.pos.x + sin(r.a) * R, tz = P.pos.z + cos(r.a) * R, l = hypot(tx - p.x, tz - p.z);
      if (shy) { r.flee = 3; r.hp = 1; snd.rustle(.7); } else if (r.stare > .15 && r.stare < 4 && d > 7) { r.v = damp(r.v, 0, 9, dt); r.yaw += clamp(angDiff(r.yaw, dir + PI), -1, 1) * 2 * dt; r.np = damp(r.np, -.3, 5, dt); }
      else if (l > 2.5) { r.walk(dt, tx, tz, clamp(l * .5, 1.2, 6.2), 3); r.np = damp(r.np, -.2, 3, dt); if (d < 26 && Math.random() < dt * .7) snd.rustle(.55 * (1 - d / 30)); } else { r.v = damp(r.v, 0, 6, dt); r.yaw += clamp(angDiff(r.yaw, dir + PI), -1, 1) * 2 * dt; r.np = damp(r.np, .1, 2, dt); }
      if (d < 26 && !r.told) { r.told = 1; snd.rustle(1); hint('ferns', 'Something moves in the ferns', 40); }
      if (r.t < 0 || r.open > 11 || d > 80) quitRaptor(r);
      else if (young && weak && ground && level && !wade && r.cool <= 0 && d < 24 && P.invul <= 0) { r.mode = 'rush'; r.wind = .45; r.left = 5.5; snd.rasp(1); rumble(.2, .4, 180); note('sauro'); hint('raptor', 'A raptor rushes in. Turn and click to strike, or hold Q to scare it.', 1); }
    }
    trunksNear(p.x, p.z, 2, (x, y, z, s, R) => { const ex = p.x - x, ez = p.z - z, l = hypot(ex, ez), q = R + .35; if (l < q && l > .01) { p.x += ex / l * (q - l); p.z += ez / l * (q - l); } });
    const h0 = heightAt(px, pz), h1 = heightAt(p.x, p.z), run = hypot(p.x - px, p.z - pz); if ((h1 < -.3 && h1 < h0 && r.mode !== 'leave' && !(r.flee > 0)) || /* it hunts from the bank, but swims to get away */ (run > .001 && (h1 - h0) / run > 1.2)) { p.x = px; p.z = pz; r.yaw += r.side * 2.5 * dt; if (r.mode === 'leave' || r.flee > 0) r.stuck = (r.stuck || 0) + dt; if (r.stuck > 3 && !seen) { r.t = -1; r.stuck = 0; } }
    r.step(dt);
  }
}
