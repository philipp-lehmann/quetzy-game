/* ───────── How much of the display you see ─────────
   H, the D-pad to the right, or the pause menu: everything, only what matters now, or nothing. The choice is kept with the settings, on the attribute data-show of #hud.
   It has nothing to do with the class off, which photo mode, dying and the title screen use.
   Whatever asks you to choose (a call, the dance, a fight with a fish), the touch buttons and the red edge when you are hurt always stay.
   low: a bar shows below this, out of 100. breath: the same for stamina. stay: seconds it stays after that, or after it went up. goal: seconds a new goal shows. ground: metres up from which your speed shows, for the landing. */
const DISPLAY = { low: 40, health: 60, breath: 65, stay: 4, goal: 12, ground: 30 };
const SHOWS = { all: 'Everything is shown', some: 'Only what matters now', none: 'Display hidden' };
const showT = {}, showWas = {}; let tellT = 0;
function setShow(v) { settings.show = SHOWS[v] ? v : 'all'; $('hud').dataset.show = settings.show; $('s-h').value = settings.show; }
function nextShow() {
  const all = Object.keys(SHOWS), touch = document.body.classList.contains('touch'), key = padUsed() ? bindName('show') : 'H'; setShow(all[(all.indexOf(settings.show) + 1) % all.length]); keep();
  popup(SHOWS[settings.show] + (settings.show === 'none' ? touch && !padUsed() ? '. The pause menu brings it back' : `. ${key} brings it back` : '')); tellT = 3; askT = 3; showParts(0);
}
/* on: it matters right now. It stays a moment longer, so that nothing flickers */
function showFor(id, on, dt, stay = DISPLAY.stay) { showT[id] = on ? stay : max(0, (showT[id] || 0) - dt); return showT[id] > 0; }
const rose = (id, v) => { const was = showWas[id] ?? v, up = v > was + .02; showWas[id] = v; return up; }, changed = (id, v) => { const was = showWas[id] ?? v; showWas[id] = v; return was !== v; };
/* you can rest anywhere at any time, so that prompt only matters once you are tired */
const idleRest = () => settings.show === 'some' && /^rest here/i.test(action[0]) && P.rest >= 45;
/* called with every update of the display */
function showParts(dt) {
  tellT = max(0, tellT - dt); const calm = (e, on) => e.classList.toggle('calm', on), low = DISPLAY.low;
  for (const [id, on] of [['v-h', P.hp < DISPLAY.health || P.hurtT > 0], ['v-f', P.food < low || rose('food', P.food)], ['v-w', P.water < low || rose('water', P.water)]]) { const bar = $(id).parentNode, hide = !showFor(id, on, dt); calm(bar, hide); calm(bar.previousElementSibling, hide); }
  calm($('stam'), !showFor('stam', P.stam < DISPLAY.breath || P.tired || P.venom > 0, dt, 1.5)); calm($('goal'), !showFor('goal', !!nest || changed('goal', $('goal').firstElementChild.textContent), dt, DISPLAY.goal));
  calm($('air'), !showFor('air', P.mode === 'air' && (P.agl < DISPLAY.ground || P.lift > .7), dt, 1.5)); calm($('ask'), !(tellT > 0 || dance || P.fight || calling || mode === 'sleep'));
}
