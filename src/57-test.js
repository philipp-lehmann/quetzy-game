/* ───────── Test menu ─────────
   Shift+T while you play. Factors multiply the normal value, so 1 changes nothing. They last until the page is reloaded.
   Your condition, the day and the hour belong to the life and are saved with it. */
const test = { prey: {}, hunt: { sauro: 1, troo: 1, mosa: 1 }, use: { food: 1, water: 1, stam: 1, rest: 1, cold: 1, hurt: 1, starve: 1, heal: 1 }, clock: 1, map: { open: false, all: false } };
const SMALL = { minnow: 'Small fish', fish: 'Gar', mussel: 'Mussels', snail: 'Snails', crab: 'Crabs', turtle: 'Turtles', lizard: 'Lizards', mammal: 'Small mammals', multi: 'Multituberculates', pachy: 'Young pachycephalosaurs', hatchling: 'Sauropod hatchlings', gecko: 'Geckos', frog: 'Frogs', newt: 'Salamanders', bowfin: 'Bowfins', melv: 'Big bowfins' };
for (const k in SMALL) test.prey[k] = 1;
const preyOf = k => waste.on ? test.prey[k] * wastePrey(k) : test.prey[k] * leanOf(k, CLIMATE.prey[k] ?? 1) * richer(), mostPrey = () => max(1, ...Object.keys(test.prey).map(preyOf));

/* large animals: how many there are. New ones get the home of one that was there from the start */
const drop = r => { r.gone = 1; scene.remove(r.g); r.f.geo.dispose(); };
const HERDS = {
  rex: { n: 'Tyrannosaurus', list: rexes, home: r => r.home, make: h => Object.assign(put(new Dino('rex', rand(.93, 1.05)), ...openSpot(...h)), { home: h, mode: 'roam', t: 0, cool: 0, tgt: openSpot(...h) }) },
  toro: { n: 'Torosaurus', list: toros, home: r => r.home, make: h => { const r = put(new Dino('toro', rand(.9, 1.08)), ...openSpot(...h, 60)); return Object.assign(r, { home: h, t: rand(8), tgt: [r.pos.x, r.pos.z], mode: 'graze', cool: 0 }); } },
  alamo: { n: 'Alamosaurus', list: alamos, home: r => r.herd, make: h => { const a = rand(TAU), d = rand(26, 60), off = [cos(a) * d, sin(a) * d]; return Object.assign(put(new Dino('alamo', rand(.85, 1.02)), h.x + off[0], h.z + off[1]), { herd: h, off, t: rand(20), mode: 'walk' }); } },
  pachy: { n: 'Pachycephalosaurs', list: pachys, home: r => r.herd, make: h => { const r = put(new Dino('pachy', rand(.9, 1.05)), ...openSpot(...h.home, 45, .8)); return Object.assign(r, { herd: h, mode: 'graze', t: rand(8), cool: 0, angry: 0, pd: 1e9, tgt: [r.pos.x, r.pos.z] }); } },
  croc: { n: 'Crocodilians', list: crocs, home: r => r.home, make: h => { const w = waterSpot(h[0], h[1], 90) || h; return Object.assign(put(new Dino('croc', rand(.85, 1.2)), ...w), { home: w, tgt: w, mode: 'lurk', t: rand(20), cool: 0, sink: .06 }); } },
};
function herdInfo() { for (const h of Object.values(HERDS)) if (!h.homes) { h.homes = [...new Set(h.list.map(h.home))]; h.was = h.list.length; } }
function setHerd(id, n) { herdInfo(); const h = HERDS[id]; while (h.list.length > n) (h.drop || drop)(h.list.pop()); if (bull?.gone) calmHerd(); while (h.list.length < n) h.list.push(h.make(h.homes[h.list.length % h.homes.length])); }
function setPrey(k, v) { test.prey[k] = v; if (!v) for (const c of critters) if (c.kind === k && !c.caught) c.gone = 1; }

/* rows: label, lowest, highest, step, read, write, how to show it */
const times = v => v ? v + ' ×' : 'off', whole = v => String(round(v)), factor = (o, k, n, top = 5) => [n, 0, top, .25, () => o[k], v => { o[k] = v; }, times];
const state = (k, n, lo = 0) => [n, lo, 100, 1, () => P[k], v => { P[k] = v; }, whole];
const TESTS = {
  Map: [['Show where all large animals are', () => test.map.all, v => { test.map.all = v; }], ['Uncover the whole map', () => test.map.open, v => { test.map.open = v; }]], // only shown, never saved with the life
  'Day and time': [
    ['Day', 1, 60, 1, () => P.day, v => { P.day = v; }, whole],
    ['Time', 0, 23.75, .25, () => P.hour, v => { P.hour = v; setHour(v); setMood(v); }, v => `${String(floor(v)).padStart(2, '0')}:${String(floor(v % 1 * 60)).padStart(2, '0')}`],
    ['Speed of time', 0, 20, .5, () => test.clock, v => { test.clock = v; }, v => v ? v + ' ×' : 'stopped'],
  ],
  'Your condition': [state('hp', 'Health', 1), state('food', 'Food'), state('water', 'Water'), state('stam', 'Stamina'), state('rest', 'Rest'), state('warm', 'Warmth'),
    ['Wingspan', 0, 1, .01, () => P.grow, v => { P.grow = v; P.due = 0; P.flags.tested = 1; }, () => span().toFixed(1) + ' m']],
  'How fast it changes': [factor(test.use, 'food', 'Hunger'), factor(test.use, 'water', 'Thirst'), factor(test.use, 'stam', 'Stamina used'), factor(test.use, 'rest', 'Getting sleepy'), factor(test.use, 'cold', 'Cooling down'), factor(test.use, 'hurt', 'Damage'), factor(test.use, 'starve', 'Harm from hunger and thirst'), factor(test.use, 'heal', 'Healing', 20)],
  'Small animals, how often': Object.entries(SMALL).map(([k, n]) => [n, 0, 4, .25, () => test.prey[k], v => setPrey(k, v), times]),
  'Hunters, how often': [factor(test.hunt, 'sauro', 'Raptors'), factor(test.hunt, 'troo', 'Troodontids'), factor(test.hunt, 'mosa', 'River mosasaur')],
  get 'Large animals, how many'() { return Object.entries(HERDS).map(([k, h]) => [h.n, 0, h.max || 30, 1, () => h.list.length, v => setHerd(k, v), whole]); }, // read when the menu opens, so later files can add theirs
};
/* the tabs, and which parts stand on each */
TESTS.Level = box => {
  const s = document.createElement('section'), h = document.createElement('h3'), p = document.createElement('p'), row = document.createElement('div'); h.textContent = 'Level of the story'; row.className = 'row'; s.append(h, p); box.append(s);
  if (P.play === 'endless') { p.textContent = 'Levels count in a story only. This life is endless.'; return; } p.textContent = `This life is generation ${P.gen}${TRIED ? ', in a climate you picked, so the levels are off' : ''}. Another level starts in a new valley, with a copy of this life. ${slotNow === TRY ? 'You are playing a copy now, and it moves on to the new level.' : 'Your own life stays as it is. The copy stands under Saves as Trial, until the next one replaces it.'}`;
  for (let i = 1; i < STORY.length; i++) { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = `${i}: ${CLIMATES[climateFor(i)].name}`; b.onclick = () => tryLevel(i); row.append(b); } s.append(row);
};
const TEST_TABS = { Valley: ['Level', 'Map', 'Day and time'], You: ['Your condition', 'How fast it changes'], 'Small animals': ['Small animals, how often'], 'Large animals': ['Large animals, how many', 'Hunters, how often'] };
const TEST_WORD = { Valley: 'The day and the time stay with this life. The rest goes back to normal when you reload the page.', You: 'Your condition stays with this life. The speeds go back to normal when you reload the page. 1 × is normal.', 'Small animals': '1 × is normal. All of it goes back to normal when you reload the page.', 'Large animals': 'All of it goes back to normal when you reload the page.' };
BOOKS.test = { at: 'Valley', tabs: () => Object.keys(TEST_TABS).map(n => [n]), draw: drawTest };
function drawTest(tab) {
  herdInfo(); const box = $('testlist'); box.textContent = ''; $('testword').textContent = TEST_WORD[tab]; $('climates').hidden = tab !== 'Valley';
  for (const title of TEST_TABS[tab]) {
    if (typeof TESTS[title] === 'function') { TESTS[title](box); continue; } const s = document.createElement('section'), h = document.createElement('h3'); h.textContent = title; s.append(h);
    for (const [name, lo, hi, step, get, put, text] of TESTS[title]) {
      const l = document.createElement('label'), n = document.createElement('span'), i = document.createElement('input'); n.textContent = name; l.append(n, i); s.append(l);
      if (typeof lo === 'function') { i.type = 'checkbox'; i.checked = lo(); i.onchange = () => hi(i.checked); continue; } // a switch: label, read, write
      const o = document.createElement('output'); Object.assign(i, { type: 'range', min: lo, max: hi, step, value: get() }); o.textContent = text(get()); i.oninput = () => { put(+i.value); o.textContent = text(get()); }; l.append(o);
    }
    if (title === 'Map') { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = 'Open the map'; b.onclick = () => { closePanel(); openPanel('map'); }; s.append(b); }
    box.append(s);
  }
}
/* every large animal on the map: a dot each, and one name with the number for those that stand together */
const HUNTERS = ['rex', 'croc', 'mon', 'troo'];
function whereAll() {
  const all = Object.entries(HERDS).flatMap(([k, h]) => h.list.map(r => [h.n, r.pos, HUNTERS.includes(k) ? '#c8402f' : '#3c7a45'])), add = (n, list, c) => { for (const r of list) all.push([n, r.pos, c]); };
  add('Troodontids', [...raiders, ...carriers], '#c8402f'); add('Raptors', raptors, '#c8402f'); add('River mosasaur', mosas, '#c8402f'); add('Quetzalcoatlus', peers, '#6a4fb0'); add('Small pterosaurs', cliff.birds, '#6a4fb0'); add('Large Quetzalcoatlus, hunting', prowlers.filter(q => q.m.g.visible || q.hunt), '#c8402f'); return all.filter(a => a[1]);
}
/* numbered dots, with a key beside the map. Neighbours of one kind share a dot */
function markAnimals(g, q, wide) {
  const px = 900 / (wide || 900), R = 9.5 * px, all = whereAll(), kinds = [...new Set(all.map(a => a[0]))], dots = [], key = $('mapkey'); g.textBaseline = 'middle'; g.font = `600 ${12.5 * px}px Jost, sans-serif`;
  for (const [n, p, c] of all) { const [x, y] = q(p.x, p.z), i = kinds.indexOf(n), o = dots.find(o => o.i === i && hypot(o.x - x, o.y - y) < R * 1.8); if (!o) dots.push({ i, c, x: clamp(x, R, 900 - R), y: clamp(y, R, 900 - R) }); }
  for (const o of dots) { g.fillStyle = o.c; g.strokeStyle = '#fff6e6'; g.lineWidth = 2 * px; g.beginPath(); g.arc(o.x, o.y, R, 0, TAU); g.stroke(); g.fill(); g.fillStyle = '#fff'; g.fillText(o.i + 1, o.x, o.y + px * .8); }
  g.textBaseline = 'alphabetic'; key.textContent = ''; kinds.forEach((n, i) => { const li = document.createElement('li'), b = document.createElement('b'), mine = all.filter(a => a[0] === n), k = document.createElement('small'); b.textContent = i + 1; b.style.background = mine[0][2]; k.textContent = mine.length; li.append(b, n, k); key.append(li); });
}
function resetTest() { clearPlaced(); for (const k in test.prey) test.prey[k] = 1; for (const k in test.hunt) test.hunt[k] = 1; for (const k in test.use) test.use[k] = 1; test.clock = 1; herdInfo(); for (const k in HERDS) setHerd(k, HERDS[k].was); turnTo('test', BOOKS.test.at); }
$('b-untest').onclick = resetTest;
addEventListener('keydown', e => { if (e.code !== 'KeyT' || !e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (mode === 'panel' && openId === 'test') closePanel(); else if (mode === 'play' || mode === 'sleep') openPanel('test'); });
