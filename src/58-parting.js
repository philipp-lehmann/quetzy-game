/* ───────── Your partner: stay or go ─────────
   In the last life of a story you find a partner, and then the strike comes (58-impact.js). When the ground shakes your partner is hurt and cannot launch. It stays where it is, looks at you and calls.
   You decide by what you do. Nothing asks you, and nothing tells you which is right.
   Stay: lie down beside it. It leans against you, you greet each other once more, and the light comes. Whoever still stands close by when the heat comes stays as well.
   Go: it calls after you, once. In shelter you live, and the wasteland will begin there. It is not built yet, so the end titles follow for now. In the open you die alone, on the same day, and the stone tells it so.

   ENDING.live (49-difficulty.js) is the one switch for all of it. While it is 0 only the scenes in the test menu get here.

   How it begins in a real life: seek() waits until you have a partner, the star has been seen in the sky twice (starReady), it is day, nothing hunts you and you stand on open ground with shelter in reach. If your partner is elsewhere, it comes to you. You greet each other, the life is saved, and the strike begins. There is no hurry: without a partner it never comes.
   Until the end is written nothing is saved, so a reload at any moment goes back to just before the greeting. Then a line that has ended keeps its fossil: endLine().

   shelter: least and most metres to shelter where it can begin. day: hours. near: metres at which you can lie down, and at which you count as having stayed. gone: metres at which it calls after you. follow: metres within which it keeps you company before the ground shakes, from the place where you greeted.
   wait: seconds the sky waits after the shaking, so that there is time to understand. tries: seconds after the shaking at which it tries to launch. tell: when the words come. call: seconds between its calls.
   lean, nod: seconds after lying down at which it leans on you and greets you. after: seconds after which the sky hurries on, and how much faster. light: seconds until all is light, the same with reduced motion. */
const PARTING = { shelter: [30, 165], day: [6.2, 17.6], near: 11, gone: 27, follow: 26, wait: 40, tries: [5, 10.5], tell: 13.5, call: [6.5, 9], lean: 2.6, nod: 5.5, after: 11, faster: 3, light: 7 };
const parting = { on: 0, meet: 0, q: null, t: 0, look: 0, ask: 0, home: [0, 0], fell: 0, tried: 0, told: 0, call: 0, left: 0, lie: 0, lieT: 0, side: 1, sore: 1, from: null, nod: 0, light: 0, over: '', dusk: 0, thr: 0, jaw: 0, dim: 0 };
const lastOne = () => ENDING.live && !staged && finalGen() || !!(parting.on || parting.meet);
/* after this generation comes the last life */
const lastChoice = () => !!ENDING.live && !longLife() && P.gen + 1 >= STORY.length - 1;
const TOGETHER = ['Stay together', 'Your mate looks for you. Rest on open ground by day, not far from water or rock.', () => false];
const goalRow = () => P.mate && P.goal >= GOALS.length - 1 && lastOne() ? TOGETHER : GOALS[P.goal];
function calmParting() { if (parting.on && weather.next > 1e5) weather.next = 60; Object.assign(parting, { on: 0, meet: 0, q: null, t: 0, look: 2, ask: 0, fell: 0, tried: 0, told: 0, call: 0, left: 0, lie: 0, lieT: 0, from: null, nod: 0, light: 0, over: '', dusk: 0, thr: 0, jaw: 0, dim: 0 }); if (!relic.on) veilOff(); }

/* ── how it begins ── */
/* open ground, and shelter in reach but not right here */
function fitPlace(x, z) { const a = atan2(wind.x, wind.z), h = heightAt(x, z), [lo, hi] = PARTING.shelter; if (h < .3 || hypot(...gradAt(x, z, 4)) > .4 || max(abs(x), abs(z)) > PLAY - 40) return false; const s = shelterNear(x, z, hi, a); return !!s && s.d >= lo; }
const mayPart = () => mode === 'play' && P.mode === 'ground' && !P.swim && P.hp > 35 && !hunted() && !heave.on && !gap.on && !nest && !brood && !dance && !P.fight && !P.catch && !P.bane && P.hour > PARTING.day[0] && P.hour < PARTING.day[1];
function seek(dt) {
  const s = parting; if ((s.look -= dt) > 0) return; s.look = .7; const q = P.mateQ; if (!P.mate || !q || !starReady() || !mayPart() || P.still < 1.5) return;
  const d = q.pos.distanceTo(P.pos); if (!fitPlace(P.pos.x, P.pos.z)) return;
  if (q.mode === 'ground' && d < 16) { if (fitPlace(q.pos.x, q.pos.z)) meetLast(q); else q.spot = [P.pos.x, P.pos.z]; return; }
  if ((s.ask -= .7) > 0) return; s.ask = 40; let at = null; for (let i = 0; i < 24 && !at; i++) { const a = rand(TAU), x = P.pos.x + sin(a) * 9, z = P.pos.z + cos(a) * 9; if (fitPlace(x, z)) at = [x, z]; } if (!at) return; mateTo(...at); popup('Your mate is coming to you');
}
/* the last greeting before it. An alarm breaks a greeting off, then it is tried again */
function meetLast(q) { parting.q = q; parting.meet = 1; parting.look = 1; q.mode = 'ground'; startGreet(q, GREET.long + 1, beginParting); }
function beginParting() {
  const q = parting.q; if (!q || parting.on) return; if (!staged) save(); if (!startImpact(0)) { parting.meet = 0; return; } enterParting(q);
}
function enterParting(q) { calmParting(); Object.assign(parting, { on: 1, q, home: [q.pos.x, q.pos.z], call: 4, side: 1 }); impact.wait = PARTING.wait; Object.assign(q, { mode: 'ground', site: 'isle', v: 0, vy: 0, dest: null, spot: null, asleep: 0, t: 999 }); }

/* ── while it lasts ── */
function stepParting(dt) {
  const s = parting, I = impact; if (mode === 'title') { if (s.on || s.meet) calmParting(); return; }
  if (!s.on) { if (s.meet) { if (!greet && (s.look -= dt) < 0) { if (staged && mayGreet(s.q)) meetLast(s.q); else if (!staged) s.meet = 0; } } else if (!staged && lastOne()) seek(dt); return; }
  if (!staged && !(ENDING.live && finalGen()) || !I.on) { calmParting(); calmImpact(); calmHeave(); return; } // endless play was chosen in the middle of it
  if (mode !== 'play' && mode !== 'dying') return; const q = s.q, live = mode === 'play' && P.hp > 0, d = hypot(q.pos.x - P.pos.x, q.pos.z - P.pos.z); s.t += dt; if (!live) return;
  P.invul = max(P.invul, .5); P.food = max(P.food, 15); P.water = max(P.water, 15); // only the sky decides now
  const since = I.t - IMPACT.quake; if (since > PARTING.tell && !s.told) { s.told = 1; say('Your partner is hurt', 'The wing is broken. It will not fly again.', 7); }
  if (since > .5 && since < PARTING.tell && d < 45 && lookT <= 0 && P.mode === 'ground') camYaw += angDiff(camYaw, atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z) + .5) * (1 - exp(-.9 * dt)); // the view turns, so that you do not stand in front of it
  if (since > PARTING.tell && !s.left && !s.lie && d > PARTING.gone) { s.left = 1; s.call = 1e9; s.thr = 2.6; snd.boom(clamp(1.1 - d / 400, .35, 1), 1.3); snd.cry(.22, .8); popup('Your partner calls after you', 4); }
  if (I.hot > .1 && !s.lie && d < PARTING.near && P.mode === 'ground' && !I.safe) lieDown(); // you stayed
  if (s.lie) stepLying2(dt); else if (I.sky > IMPACT.end - 9) {
    if (!s.dusk) { s.dusk = .001; say('You are alone', staged ? 'The wasteland begins here. It is not built yet, so the fossil comes next.' : '', 6); } if (I.sky > IMPACT.end - 3) veil('#0b090c', s.dusk = min(1, s.dusk + dt / 2.6)); if (s.dusk >= 1) endLine('left', null);
  }
}
/* the action on E, and nothing else counts now */
function partingAct() {
  const s = parting, q = s.q; if (s.light > 0 || !q) return null; if (s.lie) return s.lieT > 1.5 ? ['Get up', 'tap', getUp] : null;
  return impact.t > IMPACT.quake + PARTING.tell - 2 && hypot(q.pos.x - P.pos.x, q.pos.z - P.pos.z) < PARTING.near && !P.swim ? ['Lie down beside your partner', 'tap', lieDown] : null;
}
function lieDown() {
  const s = parting, q = s.q, a = angDiff(q.yaw, atan2(P.pos.x - q.pos.x, P.pos.z - q.pos.z)); if (P.shell) letGo(); s.side = a >= 0 ? 1 : -1; Object.assign(s, { lie: 1, lieT: 0, nod: 0, from: [P.pos.x, P.pos.z, P.yaw] }); P.strike = P.hold = P.call = null; P.crouch = 0; if (calling) { calling = null; $('calls').hidden = true; }
}
function getUp() { Object.assign(parting, { lie: 0, lieT: 0, nod: 0, from: null }); P.gs = 0; }
/* where you lie: along its good side, a little behind, so that the necks can meet */
const LIE = { side: 1.05, back: -.15, turn: .34 };
function stepLying2(dt) {
  const s = parting, q = s.q, I = impact, k = max(q.k, kOf()), e = smooth(0, 2.2, s.lieT), r = s.side; s.lieT += dt; const yaw = q.yaw - r * LIE.turn, sx = cos(q.yaw) * r, sz = -sin(q.yaw) * r, x = q.pos.x + sx * LIE.side * k + sin(q.yaw) * LIE.back * k, z = q.pos.z + sz * LIE.side * k + cos(q.yaw) * LIE.back * k;
  P.pos.x = lerp(s.from[0], x, e); P.pos.z = lerp(s.from[1], z, e); P.yaw = s.from[2] + angDiff(s.from[2], yaw) * e; P.gs = e < .98 ? 1.1 * sin(e * PI) : 0; P.hp = max(P.hp, 5);
  if (lookT <= 0) { camYaw += angDiff(camYaw, q.yaw + PI - r * .75) * (1 - exp(-.7 * dt)); camPitch = damp(camPitch, -.2, .7, dt); }
  if (s.lieT > PARTING.nod && !s.nod) { s.nod = 1; snd.clatter(.3, 1.05); snd.boom(.3, 1.1); } if (s.nod === 1 && s.lieT > PARTING.nod + 2.4) { s.nod = 2; snd.clatter(.26, .95); snd.boom(.25, 1); }
  if (I.sky > IMPACT.hot[0] - 1 && s.lieT > PARTING.nod + 4) { s.light += dt / PARTING.light; veil(steady.matches ? '#e9c9a4' : '#ffeeda', smooth(0, .92, s.light)); $('hud').classList.add('off'); if (s.light >= 1) endLine('stayed', 0); }
}
/* how fast the time of the sky runs. It waits after the shaking, and hurries once you have said goodbye */
function skyPace(dt) {
  const s = parting, I = impact; if (!s.on) return dt; if (s.lie && s.lieT > PARTING.after) return dt * PARTING.faster * (I.sky < IMPACT.hot[0] ? 1 : 1 / PARTING.faster);
  if (I.sky >= IMPACT.quake + 7 && I.held < I.wait && !(s.lie && s.lieT > PARTING.after)) { I.held += dt; return 0; } return dt;
}
/* any call of yours is meant for it. It answers, as long as you have not gone */
function partingCall(kind) {
  const s = parting, q = s.q; if (!s.on) return false; if (P.callT > 0 || P.hp <= 0) return true; if (s.light > 0) return true; const v = lerp(2.2, 1, P.grow); P.call = { kind: kind === 'scare' ? 'attract' : kind, t: 0, T: 1.8 }; P.callT = 2.2; if (kind === 'cheer') snd.clatter(.6, v); else snd.boom(.7, v);
  if (!s.left && impact.hot < .1) { s.call = 1.6; } return true;
}

/* ── your partner ── moved from here as long as it lasts. True while it does */
function partingMoves(q, dt) {
  const s = parting; if (!s.on || s.q !== q) return false; const m = q.m, p = q.pos, I = impact, k = q.k, since = I.t - IMPACT.quake, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = hypot(dx, dz), toYou = atan2(dx, dz); let hy = 0, hp = 0, sp = 0, crouch = 0, sl = 0, droop = 0, lame = 0, hop = 0, jaw = 0, thr = 0, v = 0, turn = 0, famp = 0, dead = 0, bank = 0;
  s.thr = max(0, s.thr - dt); s.call -= dt;
  if (since < 0) { // silence. It looks at the light, then at you, and stays close
    const see = atan2(IMPACT.dir.x, IMPACT.dir.z), you = I.t > 9 && sin(I.t * .42) > -.1; hp = -.12; const far = d > 11 && P.mode === 'ground' && I.t > 6, tx = p.x + dx / (d || 1) * 3, tz = p.z + dz / (d || 1) * 3;
    if (far && hypot(tx - s.home[0], tz - s.home[1]) < PARTING.follow && heightAt(tx, tz) > .3 && !shelterAt(tx, tz)) { turn = toYou; v = min(2.6, (d - 9) * .8); } else turn = I.t > 9 ? toYou + clamp(angDiff(toYou, see), -.7, .7) : see;
    hy = clamp(angDiff(q.yaw, you ? toYou : see), -1.15, 1.15); if (s.call < 0) { s.call = rand(14, 22); s.thr = 1.2; snd.boom(.35 * clamp(1.2 - d / 200), 1.1); }
  } else {
    if (!s.fell) { s.fell = 1; s.call = PARTING.tell + 2; s.sore = angDiff(q.yaw, toYou) > 0 ? -1 : 1; snd.cry(.35, .85); snd.thud(.5); dust.puff(p.x, heightAt(p.x, p.z) + .1, p.z, 14, { spread: 1.6 * k, v: 2, up: 1.2, size: 1.1 * k }); }
    const down = smooth(0, .8, since); turn = q.yaw; crouch = .92 * down; lame = down; droop = down; sp = .22 * down; hp = -.18; hy = clamp(angDiff(q.yaw, toYou), -1.15, 1.15) * smooth(1, 3, since);
    if (since > PARTING.tell && !s.lie && abs(angDiff(q.yaw, toYou)) > .9 && d < 140) turn = toYou; // it drags itself round to see you
    PARTING.tries.forEach((at, i) => { const u = since - at; if (u < 0 || u > 2.6) return; const push = smooth(.7, .95, u) * smooth(1.75, 1.45, u); if (u < .75) crouch = 1; else { crouch = lerp(.92, .1, push); sp = max(sp, push * (i ? .75 : .95)); famp = push * .8; hop = sin(clamp((u - .8) / .75) * PI) * (i ? .42 : .8) * k; droop = 1 - push * .7; bank = push * .22; } hp = -.5 * push; if (u > 1.5 && s.tried <= i) { s.tried = i + 1; snd.thud(.6); snd.cry(.2, .8); dust.puff(p.x, heightAt(p.x, p.z) + .1, p.z, 16, { spread: 2 * k, v: 2.6, up: 1.4, size: 1.2 * k }); } });
    if (since > 13 && s.call < 0 && !s.lie) { s.call = rand(...PARTING.call); s.thr = 1.5; snd.boom(.55 * clamp(1.2 - d / 220), 1.12); }
    if (s.thr > 0) { hp = -.42; }
    if (s.lie) { // it lies down and leans over to you
      const e = smooth(PARTING.lean - 1.6, PARTING.lean + 1.2, s.lieT), n = s.lieT - PARTING.nod, nod = n > 0 && n < 5 ? smooth(0, .4, n) * smooth(5, 4.2, n) : 0; sl = .62 * e; droop = lerp(droop, .5, e); hy = lerp(hy, s.side * .62, e); hp = lerp(hp, .1, e) + nod * .38 * sin(n * 5.2); jaw = nod * (.12 + .1 * sin(m.tm * 40)); bank = s.side * -.07 * e; sp = lerp(sp, .12, e);
    } else if (I.hot > .25) { dead = smooth(.25, .8, I.hot); hp = .3; s.call = 1e9; } // out there, quietly: the head sinks, nothing more
    s.dim = damp(s.dim, dead, .7, dt); if (I.dark > .3) s.dim = max(s.dim, I.dark); sl = max(sl, s.dim); sp *= 1 - s.dim; droop *= 1 - s.dim;
  }
  if (s.thr > 0) { thr = .6 + .4 * sin(s.thr * 7); jaw = max(jaw, .16); }
  q.yaw += clamp(angDiff(q.yaw, turn), -1, 1) * (since < 0 ? 1.7 : .5) * dt; q.v = damp(q.v, v * (abs(angDiff(q.yaw, turn)) < 1 ? 1 : .2), 3, dt); p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; q.vy = 0; q.mode = 'ground'; q.flare = 0; q.bank = damp(q.bank, bank, 4, dt);
  m.air = damp(m.air, 0, 6, dt); m.tuck = damp(m.tuck, 0, 3, dt); m.stoop = damp(m.stoop, 0, 4, dt); m.crouch = damp(m.crouch, crouch, 7, dt); m.spread = damp(m.spread || 0, sp, 8, dt); m.sleep = damp(m.sleep, sl, 1.6, dt); m.lame = damp(m.lame, lame, 5, dt); m.lameS = s.sore; m.droop = damp(m.droop, droop, 6, dt); m.famp = damp(m.famp, famp, 9, dt); m.fph += dt * TAU * 1.4; m.hy = damp(m.hy, hy, 2.6, dt); m.hp = damp(m.hp, hp, 5, dt); s.jaw = damp(s.jaw, jaw, 12, dt); m.jawA = s.jaw; m.throat = damp(m.throat, thr, 6, dt);
  const g = max(heightAt(p.x, p.z), -.4) + m.hs * k + hop; p.y = hop > .01 ? g : damp(p.y, g, 12, dt); return true;
}
/* your own body while you lie there, added in animateMe() */
function lyingPose(m, dt) {
  const s = parting; if (!s.lie) return; const e = smooth(1, 2.8, s.lieT), n = s.lieT - PARTING.nod - 2, nod = n > 0 && n < 4.4 ? smooth(0, .4, n) * smooth(4.4, 3.6, n) : 0; m.sleep = damp(m.sleep, .62 * e, 3, dt); m.crouch = damp(m.crouch, .5 * (1 - e), 4, dt); m.hy = lerp(m.hy, -s.side * .5, 1 - exp(-3 * dt)); m.hp = lerp(m.hp, .12 + nod * .38 * sin(n * 5.2), 1 - exp(-8 * dt)); if (nod) m.jawA = nod * (.12 + .1 * sin(m.tm * 40));
}

/* ── the end of the line ── */
let veilT = 0;
function veil(col, a) { const e = $('veil'); clearTimeout(veilT); e.style.transition = 'none'; e.style.background = col; e.style.opacity = a.toFixed(3); e.hidden = false; }
function veilOff(slow) { const e = $('veil'); if (e.hidden) return; clearTimeout(veilT); if (!slow) { e.hidden = true; e.style.opacity = 0; return; } e.style.transition = 'opacity 3.5s ease-in'; e.style.opacity = 0; veilT = setTimeout(() => { e.hidden = true; }, 3700); }
/* written the moment it is certain, so that a reload cannot take it back or leave it half done. days: after the strike, 0 for the same day, null for not known yet */
function writeEnd(choice, days) {
  const q = parting.q || P.mateQ, f = P.flags; if (f.ended) return; Object.assign(f, { ended: 1, choice }); if (choice === 'left' && days === 0) f.end = P.mode === 'air' ? 'fall' : 'heat'; if (days !== null) f.after = days; if (q) f.mateBones = { k: +q.k.toFixed(3), look: { sex: q.sex, crest: '#' + q.m.crest.getHexString(), body: '#' + q.m.body.getHexString() } }; parting.over = choice; if (!staged) save(true);
}
function endLine(choice, days) { writeEnd(choice, days); titlesNow(); }
function titlesNow() { const F = fossilOf(P); startFossil(F, staged ? ['Back to your life', leaveScene] : ['Leave to title', () => { endFossil(); toTitle(); }]); veilOff(true); }
/* the sky took you, away from your partner: the line ends here too */
const skyTook = () => parting.on && !parting.lie && (impact.hot > .02 || impact.sky > IMPACT.hot[0]);
/* a line that has ended, opened from the title or from the saves */
function showEnded(n) { const s = readLife(n), was = openId === 'lives'; if (!s) return; slotNow = n; shutLives(); $('title').hidden = true; startFossil(fossilOf(s.p), ['Back', () => { endFossil(); toTitle(); if (was) openPanel('lives'); }]); }
const endedLife = s => !!s?.p.flags?.ended;
