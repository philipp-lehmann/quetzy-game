/* ───────── How long and how you live, counted silently ─────────
   What comes of it stands in 58-ways.js: small tasks, and half a step on top when the eggs hatch. The test menu shows all of it.
   P.stats.lived: seconds played in each generation, in the valley or asleep, not in menus or scenes. It goes on into the next generation.
   P.stats.ways: for this life only, points and what they came from, for each of the four lifestyles. Only what succeeded counts, and no more than `cap` points a day for each, so repeating one thing does not pay.
   food: this much food is one point. km, wade: kilometres from launch to landing, straight, and metres walked in water, for one point. hop: flights shorter than this many metres don't count. high: metres above the ground that count as a climb. again: seconds until the same trick counts once more. same: how often one trick counts on one day.
   asked: everyone is asked to see the valley, so landmarks and the flights to them count only this much while that is the goal.
   New ground only: a landing within `apart` metres of an earlier one of that day counts for nothing, and neither does water within `patch` metres that you have waded that day. So flying or wading in circles brings no points. */
const TALLY = { cap: 12, food: 10, km: 1, wade: 100, hop: 300, high: 300, again: 20, same: 2, apart: 300, patch: 25, place: 2, asked: .25, night: 3, climb: 1, stolen: 2, trick: 2 };
const WAYS = {
  river: { n: 'River hunter', parts: { food: ['food from the water', 0], wade: ['m walked in water', 0], tasks: ['tasks', 0] } },
  hill: { n: 'Hill explorer', parts: { places: ['landmarks', 0], km: ['km flown from launch to landing', 1], climbs: ['high flights', 0], nights: ['nights at a roost', 0], tasks: ['tasks', 0] } },
  scav: { n: 'Scavenger', parts: { carcass: ['food from carcasses', 0], eggs: ['food from eggs', 0], stolen: ['stolen catches', 0], tasks: ['tasks', 0] } },
  puzzle: { n: 'Puzzle solver', parts: { bait: ['bait', 0], drop: ['shells dropped', 0], fight: ['hunters led into others', 0], noise: ['noise used', 0], sip: ['safe drinks', 0], drive: ['prey driven to you', 0], tasks: ['tasks', 0] } },
};
const WATER_FOOD = new Set(['minnow', 'fish', 'bowfin', 'melv', 'turtle', 'frog', 'newt', 'crab', 'snail', 'mussel']), EGGS = new Set(['egg', 'cegg']);
/* the finds that show a trick has worked */
const TRICKS = { 'e-bait': 'bait', 'e-drop': 'drop', 'e-horns': 'fight', 'e-stampede': 'fight', 'e-shelter': 'fight', 'e-wake': 'noise', 'e-hark': 'noise', 'e-sip': 'sip', 'e-drive': 'drive' }, lastTrick = {};
const counting = () => !staged && (mode === 'play' || mode === 'sleep') && P.hp > 0;

/* points for one lifestyle. n: how much of it, in the unit that the test menu shows */
function way(k, part, pts, n = 1) {
  if (part === 'carcass') wayEvent('scraps', n); else if (part === 'nights') wayEvent('night'); if (!counting() || !(pts > 0)) return; const w = P.stats.ways ||= {}, o = w[k] ||= { pts: 0, of: {} }; if (o.day !== P.day) { o.day = P.day; o.today = 0; }
  const f = min(1, (TALLY.cap - o.today) / pts); if (f <= 0) return; o.today += pts * f; o.pts += pts * f; o.of[part] = (o.of[part] || 0) + n * f;
}
const wayFood = (c, f) => { wayEvent('ate', c); if (EGGS.has(c.kind) || c.kind === 'scorp' || c.stolen) spoils(f); if (EGGS.has(c.kind)) way('scav', 'eggs', f / TALLY.food, f); else if (WATER_FOOD.has(c.kind)) way('river', 'food', f / TALLY.food, f); };
/* what has been used today. It lies with the life, so going back to the last rest does not clear it */
const paced = () => { const w = P.stats.ways ||= {}; if (w.today?.day !== P.day) w.today = { day: P.day, did: {}, land: [], wet: [] }; return w.today; };
const often = id => { const d = paced().did; d[id] = (d[id] || 0) + 1; return d[id] <= TALLY.same; };
const newLanding = (x, z) => { const l = paced().land; if (l.some(q => hypot(q[0] - x, q[1] - z) < TALLY.apart)) return false; if (l.length < 60) l.push([round(x), round(z)]); return true; };
let wetAt = '', wetNew = false; // the patch of water you are in, and whether it was new when you came
const newWater = (x, z) => { const k = `${round(x / TALLY.patch)},${round(z / TALLY.patch)},${P.day}`; if (k !== wetAt) { wetAt = k; const l = paced().wet, c = k.split(',', 2).join(); wetNew = !l.includes(c); if (wetNew && l.length < 200) l.push(c); } return wetNew; };
/* called by find() each time, also when the find is an old one. Some are reported in every frame while they last */
function wayFind(id) {
  if (id === 'e-poach' || id === 'e-rob') wayEvent('stolen'); else if (TRICKS[id]) wayEvent('trick', id);
  if (id === 'e-poach' || id === 'e-rob') { if (counting() && often('e-poach')) way('scav', 'stolen', TALLY.stolen); return; } const part = TRICKS[id]; if (!part || !counting() || heave.on) return; // what runs from the mountain is not your trick
  const t = G.uTime.value, old = lastTrick[id]; lastTrick[id] = t; if (!old || t - old > TALLY.again) if (often(id)) way('puzzle', part, TALLY.trick);
}
let leap = null; // the flight you are on: where it began, and for whom
function stepTally(dt) {
  if (!counting()) { if (staged && P.mode === 'air') leap = leap?.me === me ? leap : { me, x: P.pos.x, z: P.pos.z, top: 0 }; else { if (leap?.me === me && staged) wayEvent('flew', hypot(P.pos.x - leap.x, P.pos.z - leap.z) / 1000); leap = null; } return; } const l = P.stats.lived ||= []; for (let i = 0; i < P.gen; i++) l[i] ??= 0; l[P.gen - 1] += dt;
  if (P.mode === 'air') { if (leap?.me !== me) { newLanding(P.pos.x, P.pos.z); leap = { me, x: P.pos.x, z: P.pos.z, top: 0 }; } leap.top = max(leap.top, P.agl || 0); return; }
  if (leap) { const d = hypot(P.pos.x - leap.x, P.pos.z - leap.z); if (leap.me === me) { wayEvent('flew', d / 1000); const fresh1 = newLanding(P.pos.x, P.pos.z); if (fresh1 && d > TALLY.hop) way('hill', 'km', d / 1000 / TALLY.km * (leap.asked ? TALLY.asked : 1), d / 1000); if (fresh1 && leap.top > TALLY.high) way('hill', 'climbs', TALLY.climb); } leap = null; }
  if (mode === 'play' && P.gs > .3 && heightAt(P.pos.x, P.pos.z) < -.08 && newWater(P.pos.x, P.pos.z)) way('river', 'wade', P.gs * dt / TALLY.wade, P.gs * dt);
}

/* the page in the test menu, under "You" */
const playedFor = s => s < 60 ? `${round(s)} s` : s < 3600 ? `${floor(s / 60)} min ${round(s % 60)} s` : `${floor(s / 3600)} h ${floor(s % 3600 / 60)} min`;
function tallyRows() {
  const l = P.stats.lived || [], w = P.stats.ways || {}, num = (v, d) => (+v.toFixed(d)).toString();
  return { time: [...l.map((s, i) => [`Generation ${i + 1}`, playedFor(s || 0)]), ...(l.length > 1 ? [['All together', playedFor(l.reduce((a, b) => a + (b || 0), 0))]] : [])],
    ways: Object.entries(WAYS).map(([k, { n, parts }]) => { const o = w[k]; return [n, `${num(o?.pts || 0, 1)} points`, Object.entries(parts).filter(([p]) => o?.of[p] > 0).map(([p, [t, d]]) => `${num(o.of[p], d)} ${t}`).join(', ') || 'nothing yet']; }) };
}
TESTS['Counted silently'] = box => {
  const { time, ways } = tallyRows(), part = (title, rows) => { const s = document.createElement('section'), h = document.createElement('h3'), d = document.createElement('dl'); s.className = 'tally'; h.textContent = title; for (const [n, v, more] of rows) { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = n; b.textContent = v; if (more) { const m = document.createElement('small'); m.textContent = more; b.append(m); } d.append(a, b); } s.append(h, d); box.append(s); };
  part('Time played', time.length ? time : [['Generation ' + P.gen, '0 s']]); part('How this life is lived', ways);
};
TEST_TABS.You.push('Counted silently');
TEST_WORD.You += ` Time and ways of life are counted. Each way gets at most ${TALLY.cap} points a day, and a clear one brings half a step on top when the eggs hatch.`;
