/* ───────── The star behind the ash ─────────
   In the last generation of a story the wind tears a gap into the ash cloud on some nights. For about a minute a new star stands in it, on the side of the sky away from Smoking Hill, and it is brighter every time.
   Nothing in the game says so. Only the field note asks a question, once you have really looked at it. Endless play has no star.
   dir: where it stands, x is east, z is south. lasts, fade: seconds. wide: half the width of the gap, in radians. bright: the first, second, third and every later time. from, till: hours between which a gap opens. chance: for a night, and one without a gap is always followed by one with it. Once you have a mate in the last life, every night has one, so the strike is at most two nights away. far: metres from the crater, closer the column would hide it.
   look: seconds it has to be in your view. enough: gaps before the strike may come. bar: metres to the Dancing Bar.
   Kept with the life in P.flags: star, how many gaps there were. starSeen. starNight, the last night that was drawn. starHad, the last night with a gap. starDawn, the last morning that was looked at. starBar, the day you first came to the Dancing Bar grown up. */
const STAR = { dir: V3(.5, .28, .8).normalize(), lasts: 62, fade: 9, wide: .5, bright: [.3, .5, .8, 1.15, 1.5], from: 19.2, till: 23, chance: .55, far: 1300, look: 2, enough: 2, bar: 170 };
const gap = { on: 0, t: 0, k: 0, b: 0, seen: 0, look: 0, at: 0 }; // on: 1 while it is open. k: how far, 0 to 1. b: how bright the star is. at: the hour planned for tonight, 0 for none
const finalGen = () => ERUPTS && !TRIED && P.play !== 'endless' && P.gen >= STORY.length - 1;
/* the strike waits for this */
const starReady = () => (P.flags.star || 0) >= STAR.enough;
function calmStar() { gap.on = gap.t = gap.k = gap.look = gap.at = 0; }
function openGap(n = (P.flags.star || 0)) { Object.assign(gap, { on: 1, t: 0, look: 0, at: 0, b: STAR.bright[min(n, STAR.bright.length - 1)] }); }
/* the night belongs to the day on which it began */
const nightNo = () => P.hour < 12 ? P.day - 1 : P.day;
function planStar() {
  const f = P.flags, n = nightNo(), bar = adult() && !f.starSeen && f.starBar === n; if (f.starNight === n) return;
  if (P.hour < STAR.from || P.hour > STAR.till) return; // too late, or still too light
  const due = bar || f.starMiss || P.mate && ENDING.live || Math.random() < STAR.chance; f.starNight = n; if (due) { gap.at = bar ? P.hour : min(rand(STAR.from, STAR.till - 1), max(P.hour, STAR.till - 1)); } else f.starMiss = 1;
}
/* in the open sky of your view: inside the picture and no land in front of it */
function starInView() {
  const c = camera.position; if (!frustum.containsPoint(T0.copy(c).addScaledVector(STAR.dir, 3000))) return false;
  for (let d = 20; d < 2600; d *= 1.35) { const x = c.x + STAR.dir.x * d, z = c.z + STAR.dir.z * d; if (max(abs(x), abs(z)) > HALF) break; if (heightAt(x, z) > c.y + STAR.dir.y * d) return false; } return true;
}
/* Whoever sleeps every night would never see the end. So once you have a mate, a night without a gap counts as well, in the morning */
function dawnStar() { const f = P.flags; if (!P.mate || !ENDING.live) return; f.starDawn ??= P.day; if (P.day <= f.starDawn || P.hour < 5) return; if (f.starHad !== P.day - 1) f.star = (f.star || 0) + 1; f.starDawn = P.day; }
function stepStar(dt) {
  const g = gap, f = P.flags; if (mode === 'title') { calmStar(); G.uNova.value = 0; G.uGap.value.w = 0; return; }
  if (!staged && finalGen() && mode === 'play' && P.hp > 0) {
    if (adult() && !f.starBar && hypot(P.pos.x - PLACES.dance.x, P.pos.z - PLACES.dance.z) < STAR.bar) f.starBar = nightNo();
    // asleep, in danger, under falling ash or right at the mountain it waits. A night slept through does not count, but see dawnStar()
    dawnStar(); if (!g.on) { planStar(); if (g.at && P.hour < 12) { g.at = 0; f.starMiss = 1;} else if (g.at && P.hour >= g.at && !hunted() && !heave.on && !impact.on && hypot(P.pos.x - PLACES.volcano.x, P.pos.z - PLACES.volcano.z) > STAR.far) { openGap(); f.star = (f.star || 0) + 1; f.starMiss = 0; f.starHad = nightNo(); } }
  } else if (!staged && !finalGen()) g.on = 0;
  if (g.on) { g.t += dt; if (g.t > STAR.lasts || mode === 'sleep') g.on = 0; }
  const night = smooth(-3, -9, sunElev); g.k = damp(g.k, g.on ? smooth(0, STAR.fade, g.t) * smooth(STAR.lasts, STAR.lasts - STAR.fade, g.t) * night : 0, 2.5, dt); if (g.k < .002) g.k = 0;
  G.uGap.value.set(STAR.dir.x, STAR.dir.y, STAR.dir.z, g.k); G.uNova.value = g.k * g.b;
  if (g.k > .6 && mode === 'play' && starInView()) { g.look += dt; if (g.look > STAR.look && !f.starSeen) { f.starSeen = 1; note('star'); } }
}
/* how much of a cloud puff is left where the gap is, 1 for all of it. Called by drawClouds() */
function gapHole(x, y, z, r, d) { if (gap.k < .01) return 1; const a = Math.acos(clamp((x * STAR.dir.x + y * STAR.dir.y + z * STAR.dir.z) / d, -1, 1)) - min(r / d, 1) * .75; return 1 - gap.k * smooth(STAR.wide, STAR.wide * .55, a); }
NOTES.star = ['A gap in the ash', 'For a moment the sky was open. Was that star there before?', 'ud'];
