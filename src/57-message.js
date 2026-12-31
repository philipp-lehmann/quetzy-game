/* ───────── One place for messages ─────────
   Everything the game tells you stands in #say at the top, one thing at a time:
   what a dance or a fight asks of you, then what was just said, then warnings about your state, then finds. When nothing else is to be said, the goal stands there.
   say(title, text, seconds) is for larger news, popup(text) for a line, hint(id, text, gap) for a line that does not come again for `gap` seconds.
   What E does right now is not a message: it stands at the bottom, or on the Act button of a touch screen.
   line: seconds a line stays. keep: seconds that larger news can't be replaced by a line, unless something hunts you. warn: the same for a line shown while something hunts you. find: seconds for a find. rest: larger news that was interrupted comes back if it has this many seconds left. */
const MESSAGE = { line: 2.2, keep: 2.2, warn: 1.4, find: 3.4, rest: 1.5 };
let told = null, toldNext = null, toldRest = null; const foundQ = [], hinted = {};
function tell(m) {
  const guard = told && told.age < (told.kind === 'line' ? told.hot ? MESSAGE.warn : 0 : told.kind === 'news' ? MESSAGE.keep : 0);
  if (guard && !(m.hot && !told.hot)) { if (!toldNext || toldNext.kind === 'line' && !toldNext.hot || m.kind === 'news') toldNext = m; return; }
  if (told && told.kind !== 'line' && m.kind === 'line') toldRest = told; else if (m.kind === 'news') toldRest = null; told = m;
}
function say(a, b = '', t = 5) { tell({ kind: 'news', a: words(a), b: words(b), t, age: 0 }); }
function popup(m, t = MESSAGE.line) { tell({ kind: 'line', a: '', b: words(m), t, age: 0, hot: mode === 'play' && hunted() }); }
function hint(id, m, gap, t) { const now = performance.now() / 1000; if (hinted[id] && now - hinted[id] < gap) return; hinted[id] = now; popup(m, t); }
const talking = () => !!(told || toldNext);
function hushAll() { told = toldNext = toldRest = null; foundQ.length = 0; showWas.goal = undefined; }
function stepMessages(dt) {
  if (told) { told.age += dt; told.t -= dt; const free = told.age >= (told.kind === 'news' ? MESSAGE.keep : told.hot ? MESSAGE.warn : 0); if (told.t <= 0 || toldNext && free) { const old = told; told = null; if (toldNext) { const m = toldNext; toldNext = null; told = old.t > 0 ? old : null; tell(m); } } }
  if (!told && toldRest) { if (toldRest.t > MESSAGE.rest) told = toldRest; toldRest = null; }
  if (!P.goal && P.gen === 1 && !staged) foundQ.length = 0; // nothing in front of the very first goal
  if (!told && foundQ.length && !asked() && !troubled()) told = { kind: 'find', a: '', b: 'First time: ' + foundQ.shift(), t: MESSAGE.find, age: 0 };
}
/* what a fight or a dance wants from you right now */
const asked = () => P.fight ? fightAsk() : dance?.duel ? duelAsk() : dance ? { copy: 'Your turn', show: 'Watch' }[dance.phase] || '' : '';
/* what is wrong with you right now, or what the air offers */
function troubled() {
  if (mode !== 'play') return ''; const air = P.mode === 'air', starve = ease().starve;
  return P.shell && (!P.shell.load || shutIn(P.shell.c)) && air && !P.flags.dropped ? 'Strike to let it fall. Aim for rock or a flat stone' : P.shell && !P.shell.load && !air && !knows('mussel') ? 'Strike again to throw it down'
    : P.tumble ? 'Tumbling. Let go, or steer against it.' : P.steep > .05 ? 'Too steep. Ease off.' : P.stalled ? 'Stalling. Lower the nose.' : P.tired ? air ? 'Out of breath. Glide.' : 'Out of breath. Stand still.'
      : P.water < 15 && starve ? 'You need water' : P.food < 15 && starve ? 'You need food' : air && P.lift > 1.6 && P.flap < .3 ? 'Lift. Circle here.' : '';
}
function goalNow() {
  if (parting.on) return ['', '']; // no goal any more
  if (waste.on && !staged) return wasteGoal();
  if (P.flags?.hatched && !staged && !longLife()) return ['', '']; // hatched, the choice comes in a moment
  if (nest) return ['The nest', nestWords()]; if (brood) return ['Your young', broodWords()]; if (staged) return sceneOf(staged.k).slice(0, 2); const g = goalRow() || taskNow(); return g ? [g[0], typeof g[1] === 'function' ? g[1]() : g[1]] : ['Live on', 'The valley is yours.'];
}
/* on a small screen, or with less display, the goal only stands there for a while after it changed. A nest always does */
function drawMessage(dt) {
  const e = $('say'), g = goalNow(), brief = compact() || settings.show === 'some' || quietGoal(), first = !P.goal && !staged && P.gen === 1, fresh = showFor('goal', first || !!nest || showWas.goal === undefined | changed('goal', g[0]), told ? 0 : dt, DISPLAY.goal), live = words(asked()), bad = live || told ? '' : words(troubled());
  const m = live || bad ? { kind: 'line', a: '', b: live || bad } : told || (!brief || fresh ? { kind: 'goal', a: g[0], b: words(g[1]) } : null);
  e.classList.toggle('on', !!m); if (!m) return; e.dataset.kind = m.kind; const [a, b] = e.children; if (a.textContent !== m.a) a.textContent = m.a; if (b.textContent !== m.b) b.textContent = m.b;
}
/* small screens and touch get the narrow layout: signs instead of words, everything about you at the top */
const compact = () => document.body.classList.contains('compact');
function fitScreen() { const c = document.body.classList; c.toggle('compact', c.contains('touch') && !padUsed() || innerWidth <= 760 || innerHeight <= 480); }
/* what E does right now: a line at the bottom, or the words on the Act button */
const VERB = [[/^lie down/i, 'Lie down'], [/^look after/i, 'Tend'], [/^tear|^eat/i, 'Eat'], [/^let go/i, 'Let go'], [/^sleep/i, 'Sleep']];
function drawAsk() {
  const a = mode === 'sleep' ? ['Get up', 'tap'] : action && !P.hold && !action[3] && !idleRest() && !asked() ? action : null, w = mode === 'sleep' ? 'Resting. Press E to get up.' : a ? `${a[1] === 'hold' ? 'Hold E' : 'E'}: ${small1(a[0])}` : '', t = words(w); if ($('ask').textContent !== t) $('ask').textContent = t;
  const b = $('b-act'), now = mode === 'sleep' ? a : action, verb = now ? VERB.find(([r]) => r.test(now[0]))?.[1] || (now[0] === 'Get up' ? now[0] : now[0].match(/^[A-Za-z]+/)[0]) : 'Act', s = now ? now[1] === 'hold' ? 'hold Act' : 'Act' : ''; if (b.firstElementChild.textContent !== verb) b.firstElementChild.textContent = verb; if (b.lastElementChild.textContent !== s) b.lastElementChild.textContent = s; b.classList.toggle('idle', !now);
}
