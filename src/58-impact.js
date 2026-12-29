/* ───────── The strike ─────────
   A white flash at the horizon in the south-east, on the other side of the sky from Smoking Hill. Then silence. After a while the ground shakes, and the sky turns red and hot. In the open that is the end, quickly and without gore. In shelter you live, and it grows dark.
   Shelter is the same as for the falling ash (53-ashfall.js). The game never says where to go, but the small animals run there again, and Cimi is gone a few seconds before the ground shakes.

   IT IS SWITCHED OFF IN REAL LIVES. ENDING.live in 49-difficulty.js is the switch. As long as it is 0, only the scenes in the test menu can start it: the wasteland is not built yet, and nobody may lose a life to half an ending. In a real life 58-parting.js starts it, once you have found your partner and starReady() (58-star.js).

   t runs like a clock. sky is the time of the sky: it stands still for `wait` seconds after the shaking while your partner needs you (skyPace), otherwise the two are the same.

   dir: where it stands. quake: seconds from the flash until the ground shakes. By our own estimate that would take about five minutes, here it is a quarter of that. shake: how long it does. cimi: seconds before that at which Cimi vanishes. red: from and to, the sky changes. hot: from and to, the heat rises. cool: from and to, it fades and it gets dark. end: the scene is over.
   hurt: health per second in full heat, the same on every difficulty except Invincible. dark: how much of the light is gone afterwards. */
const IMPACT = { dir: V3(.7, .015, .7).normalize(), quake: 75, shake: 13, cimi: 6, red: [84, 122], hot: [106, 124], cool: [158, 186], end: 196, hurt: 13, dark: .86 };
const impact = { on: 0, t: 0, sky: 0, wait: 0, held: 0, flash: 0, red: 0, hot: 0, dark: 0, safe: '', safeT: 0, run: 0, told: 0, shook: 0, thud: 0, sore: 0 };
const mayImpact = () => ERUPTS && (staged || ENDING.live && finalGen() && starReady());
function calmImpact() { Object.assign(impact, { on: 0, t: 0, sky: 0, wait: 0, held: 0, flash: 0, red: 0, hot: 0, dark: 0, safe: '', told: 0 }); }
/* t: for a scene that begins later in it */
function startImpact(t = 0) {
  if (!mayImpact()) return false; calmHeave(); calmStar(); heave.wait = 1e6; ember.wait = max(ember.wait, IMPACT.end - t); heave.ang = atan2(wind.x, wind.z); Object.assign(impact, { on: 1, t, sky: t, wait: 0, held: 0, flash: 0, red: 0, hot: 0, dark: 0, safe: '', safeT: 0, run: 0, told: 0, shook: t > IMPACT.quake ? 1 : 0, thud: 0, sore: 1 });
  Object.assign(weather, { kind: 0, storm: 0, rain: 0, next: 1e6 }); if (t < 1 && !steady.matches) rumble(.15, .1, 200); return true;
}
/* how quiet it is: 1 is the valley as always */
const impactHush = () => impact.on ? impact.t < IMPACT.quake ? 1 - smooth(0, 1.5, impact.t) : .3 : 1;
function stepImpact(dt) {
  const s = impact, I = IMPACT; if (mode === 'title') calmImpact(); G.uBlast.value.w = s.flash; if (!s.on) return; if (mode !== 'play' && mode !== 'sleep' && mode !== 'dying') return;
  s.t += dt; s.sky += skyPace(dt); const t = s.t, u = s.sky, live = mode !== 'dying' && P.hp > 0;
  // reduced motion: no flash, a slow glow
  s.flash = steady.matches ? .34 * smooth(0, 9, t) * smooth(34, 14, t) : t < 34 ? smooth(0, .12, t) * (.75 * exp(-max(0, t - .5) / 1.3) + .25 * smooth(34, 3, t)) : 0;
  s.red = smooth(...I.red, u) * (1 - .92 * smooth(...I.cool, u)); s.hot = smooth(...I.hot, u) * smooth(I.cool[1], I.cool[0], u); s.dark = smooth(...I.cool, u);
  if (mode === 'sleep') wake(''); // nobody sleeps through this
  for (const l of [raptors, raiders, troos]) for (const r of l) if (!r.dead) r.flee = max(r.flee || 0, 5); for (const r of rexes) if (r.mode === 'charge' || r.mode === 'stalk') { r.mode = 'roam'; r.cool = 60; }
  if (t > I.quake - I.cimi && t < I.quake) burrow.quake = max(burrow.quake || 0, 4);
  if (t > I.quake && !s.shook) { s.shook = 1; snd.thunder(1, .1); rumble(1, .7, 2400); popup('The ground shakes', 3); uproar('heave', P.pos.x, P.pos.z); heave.run = 0; }
  const q = t - I.quake; if (q > 0 && q < I.shake && live) { if (!steady.matches) shake = max(shake, .45 * smooth(0, 1, q) * smooth(I.shake, 4, q)); if (t > s.thud) { s.thud = t + rand(1.4, 2.6); snd.thunder(.6, .2); rumble(.5, .3, 700); } }
  if (s.shook && s.run < (parting.on ? 11 : 5) && q > s.run * 7) { s.run++; if (live) scatterHeave(); }
  if ((s.safeT -= dt) < 0) { s.safeT = .25; heave.safe = s.safe; s.safe = shelterNow(); heave.safe = ''; } // once in shelter, a step aside does not put you back in the open
  if (s.red > .25 && s.told < 1 && live) { s.told = 1; popup('The sky turns red and hot', 4); }
  if (s.safe && s.hot > .5 && s.told < 2 && live) { s.told = 2; popup(s.safe === 'water' ? 'The water keeps the heat off you.' : 'The heat does not reach you here.', 3); }
  if (live && !s.safe && !parting.lie && s.hot > .02 && ease().hurt * test.use.hurt > 0) { P.hp -= I.hurt * s.hot * dt; P.cause = 'The sky burned'; P.how = 'weak'; P.hurtT = max(P.hurtT || 0, .3 * s.hot); if ((s.sore -= dt) < 0) { s.sore = rand(3, 5); snd.cry(.12); } if (P.hp <= 0) die(); }
  if (staged && !parting.on && live && t > I.end) { s.on = 2; endPanel('You are still here', 'It is dark in the middle of the day, and nothing answers. This was only a scene. Your life goes on.', null, [['Start it again', () => startScene(staged.k), 'main'], ['Back to your life', leaveScene, 'quiet']]); }
}
const redZen = C3('#4a0a08'), redHor = C3('#ff4a14'), redGlow = C3('#ff7a30'), redLight = C3('#ff5a2c'), redFill = C3('#d8583a'), flashC = C3('#fffaf0');
/* the light of it, called by setHour() before the shaders get their colours */
function impactLight() {
  const s = impact, U = G; if (!s.on) return; const f = s.flash, r = s.red, d = 1 - IMPACT.dark * s.dark;
  if (f > .003) { hemi.intensity += 3 * f; renderer.toneMappingExposure *= 1 + 1.5 * f; hemi.color.lerp(flashC, min(1, f)); U.uZen.value.lerp(flashC, .35 * f); U.uHor.value.lerp(flashC, .55 * f); }
  if (r > .003) { U.uFade.value *= 1 - r; U.uZen.value.lerp(redZen, r); U.uHor.value.lerp(redHor, .85 * r); U.uGlow.value.lerp(redGlow, .7 * r); sun.color.lerp(redLight, r); hemi.color.lerp(redFill, .9 * r); hemi.groundColor.lerp(redZen, .6 * r); hemi.intensity = lerp(hemi.intensity, 2.5, r); sun.intensity = lerp(sun.intensity, 1.5, r); }
  if (s.dark > .003) { sun.intensity *= 1 - s.dark; hemi.intensity *= d; for (const u of [U.uZen, U.uHor, U.uGlow]) u.value.multiplyScalar(d); }
}
