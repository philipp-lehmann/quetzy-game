/* ───────── 17d. Valleys: every generation grows up in one of its own ─────────
   The land is worked out once while the page loads, so moving to another valley means saving, reloading and living on there. */
const newSeed = () => 1 + floor(Math.random() * 999999), seedOf = s => s?.seed || 0, elsewhere = s => seedOf(s) !== VALLEY || climateOf(s) !== CLIMATE_ID || hotOf(s) !== ERUPTS;
/* born: where the life starts in the new valley, 'start' or a nest site. Returns false if the browser keeps nothing: then you stay here */
/* what the screen on the way says. from: a climate chosen in the test menu */
function tripWords(s, seed, born, news, from) {
  const land = CLIMATES[from || (born ? climateFor(s.p.gen) : climateOf(s))].name, name = s.p.name || 'Your life', common = { mood: moodOf(born ? 9 : s.p.hour) };
  if (from) return { ...common, title: land, line: `${name} moves to a new valley.` }; if (!born) return { ...common, title: name, line: (s.near ? `Back to ${s.near}, day ` : 'Day ') + s.p.day + '.' };
  if (s.p.gen < 2) return { ...common, title: name, line: `A new life begins. ${land}.` };
  return { ...common, title: 'Generation ' + s.p.gen, line: `${name} hatches, many thousands of years later. ${news ? `Passed on: ${news.toLowerCase()}. ` : ''}${land}.` };
}
function travel(n, seed, born, news, climate) {
  let go, life;
  try {
    const s = JSON.parse(localStorage.getItem(lifeKey(n)) || 'null'); if (!s) return false; go = { n, seed, words: tripWords(s, seed, born, news, climate) }; sessionStorage.setItem(TRIP, JSON.stringify(go));
    if (born) { Object.assign(s, { seed, born, news, climate: climate || climateFor(s.p.gen), tried: !!climate, map: '0'.repeat(s.map.length), seen: [], near: '' }); localStorage.setItem(lifeKey(n), JSON.stringify(s)); } life = JSON.stringify(s);
  } catch (e) { return false; }
  openId = null; for (const p of document.querySelectorAll('.panel')) p.hidden = true; snd.hush(); tripScreen.show(go.words); flyOut(NESTS[born] ? 'nest' : 'valley'); leave(go, life); return true;
}
/* The next valley is already begun while you still choose who hatches or what is passed on, so the way there is short. seedFor() gives the seed it was begun with */
let begun = null;
function beginLand(gen) { const climate = climateFor(gen); if (begun?.climate === climate) return; const a = begun = { seed: newSeed(), climate, p: 0, at: null }; a.made = makeLand({ n: 1, seed: a.seed }, JSON.stringify({ seed: a.seed, climate, tried: false, when: 1, p: { gen, play: 'story' } }), p => { a.p = p; a.at?.(p); }); a.made.catch(() => { if (begun === a) begun = null; }); }
const seedFor = gen => begun?.climate === climateFor(gen) ? begun.seed : newSeed();
function landFor(go, life) {
  const s = JSON.parse(life), a = begun; begun = null; if (!a || a.seed !== go.seed || a.climate !== climateOf(s) || triedOf(s) || !!CLIMATES[a.climate].ash !== hotOf(s)) return makeLand(go, life, tripScreen.at);
  tripScreen.at(a.p); a.at = tripScreen.at; return a.made;
}
/* makes the land in the background, then reloads into it. If that fails, the next page works it out itself */
async function leave(go, life) {
  const t = performance.now(); try { const land = await landFor({ n: go.n, seed: go.seed }, life); await outFor(FLIGHT.least * 1000 - (performance.now() - t)); go.still = lastLook(); const key = String(Date.now()); await keepLand(key, land); go.land = key; } catch (e) { go.still ||= lastLook(); }
  go.p = tripScreen.p; go.skip = voyage.skip; try { sessionStorage.setItem(TRIP, JSON.stringify(go)); } catch (e) { delete go.still; sessionStorage.setItem(TRIP, JSON.stringify(go)); } location.reload();
}
/* after a reload: straight on with the life that made the trip */
function arrive() {
  const s = trip && readLife(trip.n); if (!s) return; slotNow = trip.n; load(s); begin(); if (!s.born) return;
  const landed = () => {
    if (s.born === 'start') { P.seen.add('start'); notes.add('place'); say(CLIMATE.hello || rung().word ? CLIMATE.name : 'Hatched', [CLIMATE.hello, rung().word].filter(Boolean).join(' ') || 'You are thirsty. The river is right in front of you.', 6); } else { if (s.born === 'isle') for (const k of ['isle', 'lake']) { P.seen.add(k); find('l-' + k); } say('Generation ' + P.gen, (s.news ? s.news + '. ' : '') + ([CLIMATE.hello, rung().word].filter(Boolean).join(' ') || 'A new valley, many thousands of years later.') + ' You are small again.', 9); } save();
  };
  if (trip.skip) landed(); else flyIn(NESTS[s.born] ? 'nest' : 'valley', landed);
}
/* the very first life stays in this valley and still sees it from above */
function overValley() { tripScreen.show(tripWords(readLife(slotNow), VALLEY, 'start')); tripScreen.open(true); flyIn('valley', () => say('Hatched', 'You are thirsty. The river is right in front of you.', 6)); if (!voyage.on) tripScreen.hide(); }
/* from the test menu: this life in another climate */
function tryClimate(id) { closePanel(); save(); travel(slotNow, newSeed(), 'start', '', id); }
/* from the test menu: this life as another generation of the story, in a valley of its level */
function tryLevel(gen) { closePanel(); P.gen = gen; P.flags.tested = 1; save(); travel(slotNow, newSeed(), 'start', ''); }
/* where a life begins that was born on the way here */
function bornSpot(k) { const s = NESTS[k]; return s ? [s.x - 8, s.z + 6] : [PLACES.start.x, PLACES.start.z]; }
$('b-green').onclick = () => tryClimate('green'); $('b-dry').onclick = () => tryClimate('dry');
$('b-wet').onclick = () => tryClimate('wet'); $('b-drought').onclick = () => tryClimate('drought'); $('b-ash').onclick = () => tryClimate('ash');
