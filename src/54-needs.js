/* ───────── Rest and warmth ─────────
   Two slow needs next to stamina. Rest lasts two whole days before you feel it. Warmth drifts towards what the
   weather, the sun and your own movement allow: 50 is comfortable. Neither can kill you. */
const SLEEPY = 100 / 3, COLD_AT = 32, HOT_AT = 80, CHILL_FLOOR = 40; // cold never takes health below the floor
const hourRate = () => waste.on ? wasteRate() : 24 / (P.hour > 19.6 || P.hour < 5 ? 520 : 1020); // game hours per second awake
const drowse = () => clamp(1 - P.rest / SLEEPY), chilled = () => smooth(COLD_AT, 10, P.warm), overheat = () => smooth(62, 88, P.warm);
const shadeAt = () => P.mode === 'ground' ? smooth(.2, .55, bioAt(P.pos.x, P.pos.z, 0)) : 0;
const sheltered = () => P.mode === 'ground' && !!roostAt(P.pos), sunUp = () => smooth(0, 14, sunElev) * (1 - weather.storm);
/* where body warmth settles if nothing changes; asleep you sit folded up and lose less */
function warmTarget(asleep) {
  const k = 1.5 * kOf(), ground = P.mode === 'ground', shade = shadeAt(), roost = sheltered(), high = smooth(150, 900, P.pos.y);
  const row = rung(), cool = (12 * CLIMATE.night * row.night * (1 - light) * (P.lee ? .55 : 1) + weather.rain * 12 * row.rain * (P.lee ? .2 : 1 - .6 * shade) + 26 * high) * lerp(1, .45, P.grow) * (roost ? .5 : 1) * (asleep ? .6 : 1) * (1 - .25 * shade) + P.wet * lerp(16, 9, P.grow) * (roost ? .5 : 1);
  const sunny = 8 * light + 34 * CLIMATE.sun * smooth(20, 60, sunElev) * (1 - weather.storm) * (1 - .85 * shade), move = asleep ? 0 : ground ? 12 * smooth(.3, 6, P.gs) : 16 * P.flap;
  if (waste.on) return clamp(50 - lerp(WASTE.cold[1], WASTE.cold[0], light) * lerp(1, WASTE.cold[2], roost ? 1 : P.lee || 0) * (asleep ? .75 : 1) - P.wet * 12 + move, 0, 100);
  const t = clamp(50 + sunny - cool * ease().tire * test.use.cold + move + (P.bask ? 25 * sunUp() : 0) + (P.pos.y - max(heightAt(P.pos.x, P.pos.z), 0) < 5 + k ? 22 * bioAt(P.pos.x, P.pos.z, 2) * (1 - high * .5) : 0), 0, 100); return inSnow > DRIFT.deep && t > DRIFT.floor ? max(DRIFT.floor, t - DRIFT.cold * lerp(1, .6, P.grow)) : t;
}
let leeT = 0; // P.lee: under a rock or a ledge on a cold night
function stepNeeds(dt) {
  if ((waste.on || rung().night > 1.5) && (leeT -= dt) < 0) { leeT = .5; if (waste.on) P.lee = P.mode === 'ground' && !P.swim ? wasteLee(P.pos.x, P.pos.z) : 0; else P.lee = P.mode === 'ground' && !P.swim && ( light < .5 || weather.rain > .1) && shelterAt(P.pos.x, P.pos.z, atan2(wind.x, wind.z)) ? 1 : 0; } else if (!waste.on && rung().night <= 1.5) P.lee = 0;
  const asleep = mode === 'sleep', k = kOf(), ground = P.mode === 'ground', busy = P.strike || P.hold || P.catch || P.crouch > 0 || dance || calling || P.stalk > .3;
  if (!asleep) P.rest = max(0, P.rest - dt * hourRate() * 100 / 72 * ease().tire * test.use.rest * (P.rest < SLEEPY ? 1 + .25 * P.flap : 1)); // hard flying costs extra only once you are sleepy
  const t = asleep ? (P.slept || 0) * 21.7 : dt, rain = weather.rain * rung().rain * (P.lee ? .15 : sheltered() ? .3 : 1 - .65 * shadeAt()), wade = ground ? smooth(.3 * k, 1.3 * k, P.depth || 0) : 0, soak = max(rain, wade);
  P.wet = damp(P.wet, soak, soak > P.wet ? .06 : .02 + .03 * sunUp(), t);
  // still, dry and cool in the sun: open the wings
  P.still = ground && !asleep && !busy && P.gs < .25 && !hunted() ? (P.still || 0) + dt : 0; const sun1 = sunUp() * (1 - shadeAt()); P.bask = !waste.on && P.still > 1.2 && sun1 > .12 && !wade && P.warm < (P.bask ? 60 : 46) ? 1 : 0; if (P.bask) note('warm');
  P.warm = damp(P.warm, warmTarget(asleep), (waste.on ? 3 : P.bask ? 2.5 : 1) / lerp(80, 200, P.grow), t);
  P.veryCold = P.warm < 14 ? (P.veryCold || 0) + dt : 0; if (P.veryCold > 20 && P.hp > CHILL_FLOOR && P.invul <= 0) P.hp = max(CHILL_FLOOR, P.hp - .6 * dt * ease().hurt);
  // a yawn now and then
  P.yawn = max(0, (P.yawn || 0) - dt); if (drowse() > 0 && ground && !asleep && !busy && !hunted()) { P.yawnT = (P.yawnT ?? 3) - dt; if (P.yawnT < 0) { P.yawnT = rand(16, 28); P.yawn = 1.9; snd.yawn(lerp(1.6, 1, P.grow)); } }
  if (mode === 'play') needTips(dt);
}
/* one tip at a time, never over another message, never while something hunts you */
let tipT = 0;
function needTips(dt) {
  tipT -= dt; if (tipT > 0 || talking() || dance || P.hold || P.tired || hunted()) return; const tip = (id, m, gap) => { hint(id, m, gap, 3.6); tipT = 12; };
  if (P.gen === 1 && P.day < 3 && P.hour > 19.6 && !P.flags.dusk) { P.flags.dusk = 1; tipT = 20; say('Night falls', 'Sleep at a roost, or on dry ground with E. You can also stay up: one night without sleep does no harm.', 7); return; }
  if (rung().stalk && P.hour > 18.6 && P.hour < 20.5 && firstTime('night', 'Your first cold night', 'It gets colder than you know it. Sleep at a roost, under trees or below a rock, or keep moving. A roost also keeps hunters away.', 9)) { P.flags.dusk = 1; tipT = 20; return; }
  if (P.warm < COLD_AT && !P.bask) { if (!waste.on) note('warm'); if (tipDue('cold', 45)) tip('cold', coldTip(), 45); }
  if (tipT <= 0 && P.rest < SLEEPY && tipDue('sleepy', 70)) tip('sleepy', P.rest <= 0 ? 'Worn out. Take a nap.' : P.mode === 'air' ? 'Sleepy. Land at a roost.' : 'Sleepy. Find a roost.', 70);
  if (tipT <= 0 && P.warm > HOT_AT && tipDue('hot', 240)) tip('hot', 'Hot. Find shade or wade.', 240);
}
const tipDue = (id, gap) => !(performance.now() / 1000 - hinted[id] < gap);
const coldTip = () => 'Cold. ' + (P.swim ? 'Get out of the water.' : P.mode === 'air' && P.pos.y > 350 ? 'Fly lower.' : waste.on ? 'Find a rock, a ledge or a thick trunk, or keep moving.' : sunUp() > .12 ? 'Stand still in the sun.' : weather.rain > .3 ? 'Get under trees.' : rung().night > 1.5 ? 'Find a roost, trees or a rock, or keep moving.' : 'Keep moving.');
/* rows under the vital bars, only while they matter, and the drooping lids */
const calmLids = matchMedia('(prefers-reduced-motion:reduce)');
function needHud() {
  const row = (id, on, v, low) => { const e = $(id), b = e.lastElementChild; e.hidden = !on; if (!on) return; b.firstElementChild.style.transform = `scaleX(${clamp(v / 100, .02)})`; b.classList.toggle('low', low); };
  row('n-wing', P.wing > 0, 100 * (1 - P.wing / P.wingT), true); row('n-rest', P.rest < 45, P.rest, P.rest <= 0); const hot = P.warm > 60; row('n-warm', P.warm < 37 || P.warm > HOT_AT, P.warm, P.warm < 14); $('n-warm').classList.toggle('hot', hot); const l = hot ? 'Hot' : 'Cold', s = $('n-warm').querySelector('em'); if (s.textContent !== l) s.textContent = l;
}
function lids() {
  const e = $('lids'), d = mode === 'play' ? drowse() : 0, t = G.uTime.value; if (d <= 0) { if (!e.hidden) e.hidden = true; return; } e.hidden = false;
  const blink = calmLids.matches ? 0 : Math.pow(max(0, sin(t * .55) * sin(t * .23 + 1)), 6), y = smooth(0, .25, d) * (3 + 4 * d) + blink * 8 * d; e.firstElementChild.style.transform = `translateY(${y - 100}%)`; e.lastElementChild.style.transform = `translateY(${100 - y}%)`;
}
