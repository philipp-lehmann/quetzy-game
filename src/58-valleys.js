/* ───────── 17d. Valleys: every generation grows up in one of its own ─────────
   The land is worked out once while the page loads, so moving to another valley means saving, reloading and living on there. */
const newSeed = () => 1 + floor(Math.random() * 999999), seedOf = s => s?.seed || 0, elsewhere = s => seedOf(s) !== VALLEY || climateOf(s) !== CLIMATE_ID;
/* born: where the life starts in the new valley, 'start' or a nest site. Returns false if the browser keeps nothing: then you stay here */
function travel(n, seed, born, news, climate) {
  try {
    const s = JSON.parse(localStorage.getItem(lifeKey(n)) || 'null'); if (!s) return false; sessionStorage.setItem(TRIP, JSON.stringify({ n, seed }));
    if (born) { Object.assign(s, { seed, born, news, climate: climate || climateFor(s.p.gen), map: '0'.repeat(s.map.length), seen: [], near: '' }); localStorage.setItem(lifeKey(n), JSON.stringify(s)); }
  } catch (e) { return false; }
  mode = 'title'; openId = null; for (const p of document.querySelectorAll('.panel')) p.hidden = true; $('title').hidden = false; $('title').classList.add('load'); $('go').hidden = true; $('loading').hidden = false; $('bar').firstElementChild.style.width = 0; $('loadmsg').textContent = born ? 'Many thousands of years pass' : 'Back to your valley'; snd.hush(); setTimeout(() => location.reload(), born ? 900 : 50); return true;
}
/* after a reload: straight on with the life that made the trip */
function arrive() {
  const s = trip && readLife(trip.n); if (!s) return; slotNow = trip.n; load(s); begin();
  if (s.born) { if (s.born === 'start') { P.seen.add('start'); notes.add('place'); say(CLIMATE.hello ? CLIMATE.name : 'Hatched', CLIMATE.hello || 'You are thirsty. The river is right in front of you.', 6); } else { if (s.born === 'isle') for (const k of ['isle', 'lake']) { P.seen.add(k); find('l-' + k); } say('Generation ' + P.gen, (s.news ? s.news + '. ' : '') + (CLIMATE.hello || 'A new valley, many thousands of years later.') + ' You are small again.', 9); } save(); }
}
/* from the test menu: this life in another climate */
function tryClimate(id) { closePanel(); save(); travel(slotNow, newSeed(), 'start', '', id); }
/* where a life begins that was born on the way here */
function bornSpot(k) { const s = NESTS[k]; return s ? [s.x - 8, s.z + 6] : [PLACES.start.x, PLACES.start.z]; }
$('b-green').onclick = () => tryClimate('green'); $('b-dry').onclick = () => tryClimate('dry');
$('b-wet').onclick = () => tryClimate('wet'); $('b-drought').onclick = () => tryClimate('drought'); $('b-ash').onclick = () => tryClimate('ash');
