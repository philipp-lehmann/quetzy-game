/* ───────── 16c. Where to nest: a grown female picks one of three places, a grown male any place he likes ─────────
   T: how long the eggs take, against Egg Island. raid: time between raids, against Egg Island. most: raiders at once [early, late].
   away: seconds your mate needs to find food. NESTS.free is there only while a male has scraped or nested at a place of his own. */
const ceilHalf = i => (i + 1) >> 1;
const NESTS = {
  isle: { name: 'Egg Island', x: PLACES.isle.x, z: PLACES.isle.z, R: 48, T: 1, raid: 1, most: [2, 3], away: 26, from: 84, test: 'Water all around, so raiders have to swim. Food is a flight away.', lay: 'Troodontids swim over to raid the nest.' },
  shore: { name: 'West Shore', x: SHORE.x, z: SHORE.z, R: 26, T: .8, raid: .72, most: [2, 3], away: 16, test: 'Warm sand and food close by, so the eggs hatch early. Raiders come often, and crocodilians hunt along the shore.', lay: 'Raiders come often here, but the warm sand helps the eggs.' },
  shelf: { name: 'High Shelf', x: PLACES.shelf.x + 11, z: PLACES.shelf.z - 17, R: 24, T: 1.3, raid: 2.5, most: [1, 2], away: 36, test: 'Few raiders climb this high. It is cold, so the eggs take longer, and your mate has to fly far for food.', lay: 'Few raiders climb up here, but the cold slows the eggs.' },
};
const nestChoice = () => Object.keys(NESTS);
const siteAt = p => nestChoice().find(k => hypot(p.x - NESTS[k].x, p.z - NESTS[k].z) < NESTS[k].R);
const siteSafe = (x, z) => Object.values(NESTS).some(s => hypot(x - s.x, z - s.z) < 90);
let scraped = '', bornAt = 'isle'; // the place you last tested, and where the last clutch hatched
/* the action on E while you have a mate and no nest */
function siteAct() {
  const k = siteAt(P.pos); if (!k) return null; if (scraped !== k) return ['Scrape the ground', 'tap', () => scrape(k)];
  return ['Lay your clutch here', 'tap', layEggs];
}
/* ── a place of your own ── What the ground says about any spot. low: height in metres from which it gets cold and few raiders climb up, and where that is complete. sand: metres to the water at most. ring: metres within which water counts as all around.
   pack, wood: metres. steep: metres up per metre along at most. shy: seconds of standing still after which resting is offered again. frown: below this your mate shakes her head. R: metres round it that belong to it. */
const OWN = { low: [45, 150], sand: 30, ring: 90, pack: 380, wood: 45, steep: .32, shy: 4, frown: .7, R: 9 };
/* why there can be no nest here, or '' */
function noNest(x, z) {
  if (heightAt(x, z) < .35 || freshAt(x, z)) return 'Too wet for a nest'; if (hypot(...gradAt(x, z, 3)) > OWN.steep) return 'Too steep for a nest'; if (hypot(x - PLACES.dance.x, z - PLACES.dance.z) < 110) return 'Too many others here. Look further away';
  let free = true; trunksNear(x, z, 5, () => { free = false; }); if (!free || bioAt(x, z, 1) > .5) return 'Too close under the trees'; return abs(x) > PLAY - 60 || abs(z) > PLAY - 60 ? 'Too close to the edge of the valley' : '';
}
function judge(x, z) {
  const h = heightAt(x, z), high = smooth(...OWN.low, h), hot = bioAt(x, z, 2) > .4; let wet = 0, shore = 1e9, food = 1e9, wood = 0, n = 0;
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; let w = 0; for (let r = 6; r < 500; r += r < OWN.ring ? 6 : 25) { const q = heightAt(x + sin(a) * r, z + cos(a) * r); if (q < 0) shore = min(shore, r); if (q < -.12) food = min(food, r); if (q < -.4 && r <= OWN.ring) w = 1; if (r > food && r > OWN.ring) break; } wet += w / 16; for (const r of [15, 30, OWN.wood]) { wood += bioAt(x + sin(a) * r, z + cos(a) * r, 1); n++; } }
  wood /= n; const sand = h < 3.5 && shore < OWN.sand && bioAt(x, z, 0) < .4, island = wet > .85, pack = packs.some(g => hypot(g.home[0] - x, g.home[1] - z) < OWN.pack), rex = rexes.some(r => hypot(r.home[0] - x, r.home[1] - z) < r.home[2] * .55), far = clamp(food / 400), warm = sand || hot;
  const T = 1 + (warm ? -.18 : 0) + .3 * high * (hot ? .3 : 1), raid = max(.5, (lerp(.8, 2.4, high) + (island ? .25 : 0)) * (pack ? .72 : 1) * (wood > .3 ? .85 : 1)), away = round(lerp(15, 36, far));
  const say = [[hot, 6, 'The ground is warm here, so the eggs hatch early'], [pack, 5, 'a troodontid pack lives close by'], [island, 4.5, 'water all around, so raiders have to swim'], [high > .4 && !hot, 4, 'it is cold up here, so the eggs take longer'], [high > .4, 4.2, 'few raiders climb this high'], [sand, 3.8, 'the sand is warm, so the eggs hatch early'], [rex, 3.6, 'a tyrannosaur roams here'], [wood > .3, 3.4, 'raiders can hide in the trees close by'], [far > .7, 3, 'your mate has to fly far for food'], [far < .15, 2, 'food is close by'], [true, 1, 'open ground, you see raiders from afar']].filter(s => s[0]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(s => s[2][0].toUpperCase() + s[2].slice(1) + '.').join(' ');
  return { name: 'A place of your own', x, z, R: OWN.R, T, raid, most: high > .55 ? [1, 2] : [2, 3], away, test: say, lay: island ? 'Raiders have to swim to get here.' : high > .55 ? 'Few raiders climb up here.' : pack ? 'Raiders will come often.' : 'Raiders can come from any side.', soil: high > .4 ? 'shelf' : sand ? 'shore' : 'isle', like: island ? 'isle' : high > .4 ? 'shelf' : 'shore', way: island ? 'river' : high > .4 ? 'hill' : pack ? 'either' : 'scav', worth: raid ** .5 / T * (20 / away) ** .3 };
}
/* offered to a male with a mate, wherever nothing else is to be done */
let refused = null; // the last spot that would not do
const mayTry = () => !lastOne() && P.sex === 'm' && P.mate && !nest && !brood && adult() && !hunted() && P.still < OWN.shy && !(refused && hypot(refused[0] - P.pos.x, refused[1] - P.pos.z) < 6);
function tryHere() { const { x, z } = P.pos, no = noNest(x, z); if (no) { refused = [x, z]; popup(no); snd.rustle(.4); return; } refused = null; NESTS.free = judge(x, z); scrape('free'); }
/* your mate has a look: it nods, or shakes its head once. You decide */
let verdict = null;
function verdictPose(q, dt) {
  const V = verdict; if (!V || q !== P.mateQ || nest || greet) return false; if (hypot(q.pos.x - V.x, q.pos.z - V.z) > 22) return false; const m = q.m; if (!V.t) { snd.clatter(V.good ? .5 : .2, V.good ? 1.1 : .8); if (!V.good) snd.hiss(.25); popup(V.good ? 'Your mate likes this place' : 'Your mate shakes its head. You may stay all the same'); } V.t += dt; if (V.t > 2.6) { verdict = null; return false; }
  const out = smooth(0, .3, V.t) * smooth(2.6, 2.1, V.t); q.gv = 0; q.yaw += clamp(angDiff(q.yaw, atan2(P.pos.x - q.pos.x, P.pos.z - q.pos.z)), -1, 1) * 3 * dt; m.stoop = damp(m.stoop, 0, 6, dt); m.hy = damp(m.hy, V.good ? 0 : out * .75 * sin(V.t * 8), 14, dt); m.hp = damp(m.hp, V.good ? out * lerp(-.3, .6, max(0, sin(V.t * 7))) : 0, 12, dt); m.jawA = 0; return true;
}
function clearOwn() { delete NESTS.free; verdict = null; refused = null; }
function scrape(k) {
  const s = NESTS[k], f = fwd(P.yaw, V3()), x = P.pos.x + f.x * 1.6, z = P.pos.z + f.z * 1.6; scraped = k; P.busy = .5; dust.puff(x, heightAt(x, z) + .1, z, 14, { spread: .8, v: 1.8, up: 1.2, size: .7 }); snd.rustle(.8); rumble(.1, .3, 160);
  if (P.mateQ && P.mateQ.pos.distanceTo(P.pos) > 45) mateTo(P.pos.x + 7, P.pos.z + 5); else if (P.mateQ) { snd.boom(.5, 1); P.mateQ.show = 2; }
  if (P.sex === 'm') verdict = { x, z, t: 0, good: k !== 'free' || s.worth >= OWN.frown }; find('e-scrape'); say(s.name, s.test + suits(k) + ' Press E again to nest here, or look elsewhere.', 9);
}
/* send your mate to a spot. From far away and out of sight it joins behind you, so nobody waits minutes for it */
function mateTo(x, z) {
  const q = P.mateQ; if (!q) return; q.site = 'isle'; q.dest = [x, z]; q.t = -1; q.spot = null; const d = hypot(q.pos.x - x, q.pos.z - z); if (q.mode === 'ground' && d < 30) return;
  if (q.mode === 'ground') { q.mode = 'air'; q.up = 4.5; q.vy = 7; q.v = 9; q.anchor = null; }
  if (d > 420 && !(q.pos.distanceTo(P.pos) < 900 && frustum.containsPoint(q.pos))) { const a = camYaw + PI + rand(-.4, .4), X = P.pos.x + sin(a) * 240, Z = P.pos.z + cos(a) * 240; q.pos.set(X, max(heightAt(X, Z), heightAt(x, z), 0) + 45, Z); q.yaw = a + PI; q.up = 0; q.vy = 0; q.v = 17; }
}
/* a raider sets out about 58 m away, or as far as the site says, on ground it can walk or swim from: never from the foot of a cliff, and out of your sight if it can */
function raidFrom(o = nest) {
  const s = NESTS[o.site] || o, from = s.from || 58, h0 = heightAt(o.x, o.z); let best = null, low = 1e9;
  for (let i = 0; i < 14; i++) { const a = rand(TAU), R = from - (i > 6 && !s.from ? 16 : 0), x = s.x + cos(a) * R, z = s.z + sin(a) * R, off = abs(max(heightAt(x, z), 0) - h0); if (off < 7 && !(frustum.containsPoint(T0.set(x, .5, z)) && hypot(x - camera.position.x, z - camera.position.z) < 120)) return [x, z]; if (off < low) { low = off; best = [x, z]; } } return best;
}
/* compass and map: every place you may choose, until there is a nest */
const siteMarks = () => !lastOne() && P.mate && !nest && !brood && adult() ? Object.entries(NESTS).filter(([k]) => k !== 'free' && !raisedAt(k)).map(([, s]) => s) : [];
