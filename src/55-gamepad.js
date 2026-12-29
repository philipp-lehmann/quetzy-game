
/* ───────── Controller ─────────
   Reads the standard layout that Xbox controllers report. Buttons feed the same actions as the keys. */
const BTN = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, view: 8, menu: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 };
/* What each action listens to: button numbers, or 'axis:rest:full' for triggers that some browsers report as an axis. */
const ACTS = { flap: ['Vault and flap', [0]], act: ['Drink, feed, rest, court, nest', [1]], strike: ['Strike', [2]], run: ['Run, or tuck and dive', [7, 5]], stalk: ['Stalk', [4]], map: ['Map', [8]], notes: ['Field book', [3]], pause: ['Pause', [9]], photo: ['Photo mode', [11]], show: ['More or less display', [15]], call: ['Call, then a direction', [6]] };
const BNAME = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Left stick click', 'Right stick click', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Xbox'];
const binds = a => { const s = settings.pad; if (s?.[a]?.length) return s[a]; if (!s) return ACTS[a][1]; const used = new Set(Object.values(s).flat()), f = ACTS[a][1].filter(c => !used.has(c)); return f.length ? f : [[6, 10, 5, 7, 4].find(c => !used.has(c)) ?? ACTS[a][1][0]]; }, codeName = c => typeof c === 'number' ? BNAME[c] || 'Button ' + c : 'Trigger ' + c.split(':')[0], bindName = a => codeName(binds(a)[0]);
const level = (g, c) => { if (typeof c === 'number') { const b = g.buttons[c]; return b ? (b.pressed ? max(b.value, .5) : b.value) : 0; } const [i, r, f] = c.split(':').map(Number), v = g.axes[i]; return v === undefined || !pad.woke[i] ? 0 : clamp((v - r) / (f - r)); };
function bindTo(a, c) { // whoever had this input gives it up, or takes over the old one
  const all = {}, old = binds(a); for (const k in ACTS) all[k] = binds(k).filter(x => String(x).split(':')[0] !== String(c).split(':')[0] || typeof x !== typeof c); for (const k in ACTS) if (k !== a && !all[k].length) all[k] = old.filter(x => x !== c); all[a] = [c]; settings.pad = all; keep(); drawBinds();
}
function drawBinds() {
  const ul = $('bindlist'); if (!ul.children.length) for (const a in ACTS) { const b = document.createElement('button'), n = document.createElement('span'), k = document.createElement('kbd'); n.textContent = ACTS[a][0]; b.dataset.a = a; b.append(n, k); b.onclick = () => { if (pad.here) pad.cap = { a, t: 8, free: false, lo: null }; drawBinds(); }; ul.append(b); }
  for (const b of ul.children) b.lastChild.textContent = pad.cap?.a === b.dataset.a ? 'Press a button' : binds(b.dataset.a).map(codeName).join(' or '); for (const k of document.querySelectorAll('#padkeys [data-a]')) k.textContent = bindName(k.dataset.a);
}
/* waits for the next button, or for a trigger to be pulled and let go */
function capture(g, dt) {
  const c = pad.cap, down = g.buttons.findIndex((b, i) => (b.pressed || b.value > .5) && !(i > 11 && i < 16)); if ((c.t -= dt) < 0) { pad.cap = null; drawBinds(); return; } if (!c.free) { if (down < 0) { c.free = true; c.lo = [...g.axes]; c.hi = [...g.axes]; c.still = 0; } return; }
  if (down >= 0) { const a = c.a; pad.cap = null; bindTo(a, down); return; }
  for (let i = g.mapping === 'standard' ? 4 : 2; i < g.axes.length; i++) { const v = g.axes[i]; if (abs(v) > 1.05) continue; c.lo[i] = min(c.lo[i], v); c.hi[i] = max(c.hi[i], v); if (c.hi[i] - c.lo[i] > .7 && v < .2 && c.hi[i] > .6) { c.still = abs(v - c.last) < .02 ? c.still + dt : 0; c.last = v; if (c.still > .15) { const a = c.a; pad.cap = null; bindTo(a, `${i}:${v < -.5 ? -1 : 0}:1`); return; } } }
}
function showInputs(g) { const seen = []; g.buttons.forEach((b, i) => { if (b.pressed || b.value > .1) seen.push(`${codeName(i)} (button ${i}, ${round(b.value * 100)}%)`); }); g.axes.forEach((v, i) => { if (pad.woke[i] && abs(v) > .2 && abs(v) <= 1.05 && (i < 4 || v > -.9)) seen.push(`axis ${i} (${v.toFixed(1)})`); }); $('padsees').textContent = seen.length ? 'Receiving: ' + seen.join(', ') : 'Receiving: nothing pressed'; for (const b of $('bindlist').children) b.classList.toggle('on', binds(b.dataset.a).some(c => level(g, c) > .4)); }
const pad = { cap: null, woke: [], first: [], here: false, blocked: false, index: -1, keys: {}, rt: 0, px: 0, py: 0, moved: false, prev: new Set(), latch: new Set(), state: '', dir: '', rep: 0 };
const padUsed = () => document.body.classList.contains('pad');
function readPad() {
  if (pad.blocked) return null; let list;
  try { const f = document.featurePolicy; if (!navigator.getGamepads || (f?.features?.().includes('gamepad') && !f.allowsFeature('gamepad'))) throw 0; list = navigator.getGamepads(); } catch (e) { pad.blocked = true; padStatus(); return null; }
  let best = null; for (const g of list) if (g && g.connected && g.buttons.length >= 12 && g.axes.length >= 4 && (!best || g.index === pad.index)) best = g; return best;
}
/* round dead zone, then the full range again */
const zone = (x, y) => { const m = hypot(x, y); if (!(m > .16)) return [0, 0]; const k = min(1, (m - .16) / .8) / m; return [x * k, y * k]; };
function using(m) { const c = document.body.classList; if (padUsed() === (m === 'pad')) return; c.toggle('pad', m === 'pad'); if (m === 'pad' && mode === 'title') $('go').querySelector('.main:not([hidden])')?.focus(); }
function padStatus() { if (!pad.here) $('padsees').textContent = 'No controller found. Press any button on it.'; $('s-p').textContent = pad.blocked ? 'Not allowed in this window' : pad.here ? 'Connected' : 'Press any button on it'; }
function rumble(strong, weak, ms) { if (!settings.rumble || !padUsed()) return; try { readPad()?.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) })?.catch?.(() => { }); } catch (e) { } }

function pollPad(dt) {
  const g = readPad(), had = pad.here; pad.here = !!g; if (pad.here !== had) padStatus();
  if (!g) { if (had) { pad.keys = {}; pad.rt = 0; stick.x = stick.y = 0; pad.prev.clear(); using('keys'); if (mode === 'play') openPanel('pause'); } return; }
  pad.index = g.index; const held = new Set(); g.buttons.forEach((b, i) => { if (b.pressed || b.value > .4) held.add(i); });
  g.axes.forEach((v, i) => { pad.first[i] ??= v; if (abs(v - pad.first[i]) > .02) pad.woke[i] = true; }); for (const a in ACTS) for (const c of binds(a)) if (typeof c === 'string' && level(g, c) > .4) held.add(c);
  if (openId === 'binds') { showInputs(g); if (pad.cap) { using('pad'); capture(g, dt); for (const i of held) pad.latch.add(i); pad.prev = held; return; } } else pad.cap = null;
  const [lx, ly] = zone(g.axes[0], g.axes[1]), [rx, ry] = zone(g.axes[2], g.axes[3]); if (held.size || lx || ly || rx || ry) using('pad');
  // a button that opened or closed something must be let go before it counts again
  const state = mode + openId; if (state !== pad.state) { pad.state = state; for (const i of held) pad.latch.add(i); } for (const i of [...pad.latch]) if (!held.has(i)) pad.latch.delete(i);
  const on = n => held.has(BTN[n]) && !pad.latch.has(BTN[n]), hit = n => on(n) && !pad.prev.has(BTN[n]), does = a => binds(a).some(c => held.has(c) && !pad.latch.has(c)), did = a => binds(a).some(c => held.has(c) && !pad.latch.has(c) && !pad.prev.has(c)); pad.keys = {}; pad.rt = 0;
  if (mode === 'title' || mode === 'panel') padMenu(dt, hit, did, on, lx, ly, ry);
  else if (mode === 'photo') { photo.a -= (rx + lx) * 2 * dt; photo.e = clamp(photo.e + (ry + ly) * 1.4 * dt, -.4, 1.5); photo.d = clamp(photo.d * exp(((on('lt') ? 1 : 0) - (on('rt') ? 1 : 0)) * 1.4 * dt), 3, 90); if (hit('b') || did('photo') || did('pause')) endPhoto(); }
  else {
    const air = P.mode === 'air', inv = settings.inv ? -1 : 1; pad.keys = { Space: does('flap'), KeyE: does('act'), KeyC: does('stalk'), KeyQ: does('call'), KeyF: does('strike') }; if (did('flap')) hits.add('Space'); if (did('act')) hits.add('KeyE');
    if (does('run')) { pad.rt = clamp(max(...binds('run').map(c => level(g, c)))); if (!air) pad.keys.ShiftLeft = pad.rt > .35; }
    if (lx || ly || pad.moved) { pad.moved = !!(lx || ly); const e = air ? Math.pow(hypot(lx, ly) || 1, .4) : 1; stick.x = lx * e; stick.y = -ly * e * (air ? inv : 1); }
    // right stick: turns the camera on foot; in the air it glances aside and springs back
    pad.px = damp(pad.px, air ? -rx * 2.6 : 0, 7, dt); pad.py = damp(pad.py, air ? -ry * .95 : 0, 7, dt); if (padUsed() && air) mouseFly = false;
    if (!air && (rx || ry)) { camYaw -= rx * 2.9 * settings.mouse * dt; camPitch = clamp(camPitch - ry * 1.9 * inv * settings.mouse * dt, -1.25, .95); lookT = 2.5; }
    if (dance?.duel) pad.keys.KeyW = on('up'); if (dance || calling) { for (const [b, k] of [['up', 'KeyW'], ['down', 'KeyS'], ['left', 'KeyA'], ['right', 'KeyD']]) if (hit(b)) hits.add(k); } else if (on('up') || on('down')) zoom = clamp(zoom * exp((on('down') ? 1 : -1) * 1.1 * dt), .6, 2.2);
    if (mode !== 'dying') { if (did('strike') && mode === 'play') beginStrike(); if (did('pause')) openPanel('pause'); else if (did('map')) openPanel('map'); else if (did('notes')) openBook('Notes'); else if (did('photo')) startPhoto(); else if (did('show') && !dance && !calling && mode === 'play') nextShow(); }
  }
  if (mode === 'title' || mode === 'panel' || mode === 'photo') { pad.keys = {}; stick.x = stick.y = 0; } pad.prev = held;
}
/* title and panels: move the focus, press A */
function padMenu(dt, hit, did, on, lx, ly, ry) {
  if (relic.on && !relic.slab) { if (hit('a') || hit('b') || did('pause')) skipFossil(); return; }
  if (voyage.on) { if (hit('a') || hit('b') || did('pause')) hurry(); return; }
  const box = mode === 'title' ? $('go') : openId && $(openId); if (!box) return; const list = stops(box).filter(e => e.tagName !== 'A' || BOOKS[openId]), i = list.indexOf(document.activeElement), e = list[i]; (box.querySelector('.page') || box).scrollTop += ry * 1100 * dt;
  const dx = (on('right') || lx > .55 ? 1 : 0) - (on('left') || lx < -.55 ? 1 : 0), dy = (on('down') || ly > .55 ? 1 : 0) - (on('up') || ly < -.55 ? 1 : 0), dir = dx + ',' + dy; pad.rep -= dt; const step = (dx || dy) && (dir !== pad.dir || pad.rep < 0); if (step) pad.rep = dir !== pad.dir ? .38 : .13; pad.dir = dir;
  if (hit('b') || (openId === 'pause' && did('pause')) || (openId === 'map' && did('map')) || (openId === 'book' && did('notes'))) { if (mode === 'panel') closePanel(); return; }
  if (padTabs(hit, step, dx, dy, e)) return;
  if (!e) { if (list.length && (step || hit('a'))) (box.querySelector('.main:not([hidden])') || list[0]).focus(); return; }
  if (step && !treeMove(e, dx, dy)) {
    if (dx && e.type === 'range') { e.value = +e.value + dx * e.step * 2; e.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (dx && e.tagName === 'SELECT') { e.selectedIndex = clamp(e.selectedIndex + dx, 0, e.options.length - 1); e.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (list.length < 2) box.scrollBy({ top: (dy || dx) * 90 }); else { const n = list[(i + (dy || dx) + list.length) % list.length]; n.focus(); n.scrollIntoView({ block: 'nearest' }); }
  }
  if (hit('a') && !(openId === 'end' && tooSoon()) && e.type !== 'range' && e.tagName !== 'SELECT') { e.click(); if (mode === 'play') setTimeout(() => { if (mode === 'play' && !snd.live()) popup('Click the game once to turn on sound'); }, 1500); }
}
addEventListener('keydown', () => using('keys')); addEventListener('pointerdown', () => using('keys')); addEventListener('pointermove', e => { if (abs(e.movementX) + abs(e.movementY) > 4) using('keys'); });
