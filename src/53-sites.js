/* ───────── 16c. Where to nest: a grown female picks one of three places ─────────
   T: how long the eggs take, against Egg Island. raid: time between raids, against Egg Island. most: raiders at once [early, late].
   away: seconds your mate needs to find food. A male still follows his mate to Egg Island. */
const ceilHalf = i => (i + 1) >> 1;
const NESTS = {
  isle: { name: 'Egg Island', x: PLACES.isle.x, z: PLACES.isle.z, R: 48, T: 1, raid: 1, most: [2, 3], away: 26, from: 84, test: 'Water all around, so raiders have to swim. Food is a flight away.', lay: 'Troodontids swim over to raid the nest.' },
  shore: { name: 'West Shore', x: SHORE.x, z: SHORE.z, R: 26, T: .8, raid: .72, most: [2, 3], away: 16, test: 'Warm sand and food close by, so the eggs hatch early. Raiders come often, and crocodilians hunt along the shore.', lay: 'Raiders come often here, but the warm sand helps the eggs.' },
  shelf: { name: 'High Shelf', x: PLACES.shelf.x + 11, z: PLACES.shelf.z - 17, R: 24, T: 1.3, raid: 2.5, most: [1, 2], away: 36, test: 'Few raiders climb this high. It is cold, so the eggs take longer, and your mate has to fly far for food.', lay: 'Few raiders climb up here, but the cold slows the eggs.' },
};
if (VALLEY) { // the sandy shore lies elsewhere in every valley: the first dry, gentle spot beside the Long Shallows
  const L = PLACES.lake, D = CLIMATE.drop ? 75 : 28, dry = (x, z) => { const h = heightAt(x, z), [gx, gz] = gradAt(x, z, 8); return h > (CLIMATE.drop ? .25 : .45) && h < 3.5 && hypot(gx, gz) < .12; };
  find: for (let i = 0; i < 48; i++) for (let R = CLIMATE.drop ? 190 : 330; R < 760; R += 12) { const a = 2.06 + (i % 2 ? 1 : -1) * ceilHalf(i) * .13, x = L.x + cos(a) * R, z = L.z + sin(a) * R; if (heightAt(x - cos(a) * D, z - sin(a) * D) < -.1 && dry(x, z) && dry(x - 8, z + 6) && dry(x + cos(a) * 18, z + sin(a) * 18) && bioAt(x, z, 0) < .4) { Object.assign(NESTS.shore, { x, z }); moveShore(x, z); break find; } }
}
const nestChoice = () => P.sex === 'f' ? Object.keys(NESTS) : ['isle'];
const siteAt = p => nestChoice().find(k => hypot(p.x - NESTS[k].x, p.z - NESTS[k].z) < NESTS[k].R);
const siteSafe = (x, z) => Object.values(NESTS).some(s => hypot(x - s.x, z - s.z) < 90);
let scraped = '', bornAt = 'isle'; // the place you last tested, and where the last clutch hatched
/* the action on E while you have a mate and no nest */
function siteAct() {
  const k = siteAt(P.pos); if (!k) return null; if (P.sex === 'f' && scraped !== k) return ['Scrape the ground', 'tap', () => scrape(k)];
  return ['Lay your clutch here', 'tap', layEggs];
}
function scrape(k) {
  const s = NESTS[k], f = fwd(P.yaw, V3()), x = P.pos.x + f.x * 1.6, z = P.pos.z + f.z * 1.6; scraped = k; P.busy = .5; dust.puff(x, heightAt(x, z) + .1, z, 14, { spread: .8, v: 1.8, up: 1.2, size: .7 }); snd.rustle(.8); rumble(.1, .3, 160);
  if (P.mateQ && P.mateQ.pos.distanceTo(P.pos) > 45) mateTo(P.pos.x + 7, P.pos.z + 5); else if (P.mateQ) { snd.boom(.5, 1); P.mateQ.show = 2; }
  find('e-scrape'); say(s.name, s.test + ' Press E again to nest here, or look elsewhere.', 9);
}
/* send your mate to a spot. From far away and out of sight it joins behind you, so nobody waits minutes for it */
function mateTo(x, z) {
  const q = P.mateQ; if (!q) return; q.site = 'isle'; q.dest = [x, z]; q.t = -1; q.spot = null; const d = hypot(q.pos.x - x, q.pos.z - z); if (q.mode === 'ground' && d < 30) return;
  if (q.mode === 'ground') { q.mode = 'air'; q.up = 4.5; q.vy = 7; q.v = 9; q.anchor = null; }
  if (d > 420 && !(q.pos.distanceTo(P.pos) < 900 && frustum.containsPoint(q.pos))) { const a = camYaw + PI + rand(-.4, .4), X = P.pos.x + sin(a) * 240, Z = P.pos.z + cos(a) * 240; q.pos.set(X, max(heightAt(X, Z), heightAt(x, z), 0) + 45, Z); q.yaw = a + PI; q.up = 0; q.vy = 0; q.v = 17; }
}
/* a raider sets out about 58 m away, or as far as the site says, on ground it can walk or swim from: never from the foot of a cliff, and out of your sight if it can */
function raidFrom() {
  const s = NESTS[nest.site], from = s.from || 58, h0 = heightAt(nest.x, nest.z); let best = null, low = 1e9;
  for (let i = 0; i < 14; i++) { const a = rand(TAU), R = from - (i > 6 && !s.from ? 16 : 0), x = s.x + cos(a) * R, z = s.z + sin(a) * R, off = abs(max(heightAt(x, z), 0) - h0); if (off < 7 && !(frustum.containsPoint(T0.set(x, .5, z)) && hypot(x - camera.position.x, z - camera.position.z) < 120)) return [x, z]; if (off < low) { low = off; best = [x, z]; } } return best;
}
/* compass and map: every place you may choose, until there is a nest */
const siteMarks = () => P.mate && !nest && P.sex === 'f' && adult() ? Object.values(NESTS) : [];
