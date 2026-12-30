/* ───────── 17f. Ways of life: small tasks, and half a step on top ─────────
   58-tally.js counts how you live. Here it means something. Now and then, when a chance is close, a small task is offered that suits one of the four ways. Nobody has to do it: it goes again by itself.
   When the eggs hatch, a clear way of life brings half a step on the branch it leans to, on top of the free choice. Two halves make a whole step. A half has half the effect, because trait() is then a half as well.
   least: points below which it is too early to say. clear: how many times the second way the first one has to be. nest: points for the nest site, and its share of all others if that is more, so that it weighs the most. */
const LEANS = { least: 8, clear: 1.25, nest: 15, share: .3 };
const BRANCH = { river: ['legs'], hill: ['wings', 'chest'], scav: ['gut'], puzzle: ['eyes'] };
/* which way a nest site stands for. free: a place of your own, see judge(). either: tricks against the raiders or food lying close by, whichever you do more of */
const SITE_WAY = { isle: 'river', shelf: 'hill', shore: 'either' }, siteWay = k => SITE_WAY[k] || NESTS[k]?.way || '';
const suits = k => { const w = siteWay(k); return w ? ` Suits a ${w === 'either' ? 'puzzle solver or a scavenger' : WAYS[w].n.toLowerCase()}.` : ''; };
/* the four ways, strongest first, and the one that leads clearly, or ''. whole: a whole endless life, not only since the last clutch */
function wayLean(s, whole) {
  const w = s?.ways || {}, list = Object.keys(WAYS).map(k => [k, max(0, (w[k]?.pts || 0) - (whole ? 0 : w[k]?.from || 0))]); let all = list.reduce((n, q) => n + q[1], 0);
  if (w.nest) { const at = k => list.find(q => q[0] === k), q = w.nest === 'either' ? at('puzzle')[1] >= at('scav')[1] ? at('puzzle') : at('scav') : at(w.nest), n = max(LEANS.nest, all * LEANS.share); if (q) { q[1] += n; all += n; } }
  list.sort((a, b) => b[1] - a[1]); return { list, all, lead: list[0][1] >= LEANS.least && list[0][1] >= LEANS.clear * list[1][1] ? list[0][0] : '' };
}
/* the half step that comes on top of these traits: { k: way, b: branch, to: its new value }, or null. A full branch passes it on to the next way */
function halfFor(traits, s = P.stats) {
  const L = wayLean(s); if (!L.lead) return null; for (const [k, n] of L.list) { if (n < LEANS.least) break; const b = BRANCH[k].find(b => (traits[b] || 0) < TRAIT_MAX); if (b) return { k, b, to: (traits[b] || 0) + .5 }; } return null;
}
const withHalf = (traits, h) => h ? { ...traits, [h.b]: h.to } : traits, withStep = t => t ? { ...P.traits, [t]: min(TRAIT_MAX, trait(t) + 1) } : { ...P.traits };
const stepAt = v => max(0, floor(v) - 1), stepName = (t, v = trait(t)) => TRAITS[t].steps[stepAt(v)], stepGain = (t, v = trait(t)) => TRAITS[t].gain[stepAt(v)];
const halfName = h => `${Number.isInteger(h.to) ? 'the second half of' : 'half a step towards'} ${TRAITS[h.b].steps[Math.ceil(h.to) - 1].toLowerCase()}`;
const halfWords = h => h ? ` On top, from a life as a ${WAYS[h.k].n.toLowerCase()}: ${halfName(h)}.` : '';
/* endless play: each clutch looks at the time since the one before */
function halfNow() { const h = halfFor(P.traits), w = P.stats.ways ||= {}; P.traits = withHalf(P.traits, h); for (const k in WAYS) if (w[k]) w[k].from = w[k].pts; delete w.nest; delete w.seen; return h; }
const nestWay = k => { const w = siteWay(k); if (w) (P.stats.ways ||= {}).nest = w; };

/* the line in the field book. p: a life, also a saved one */
function wayLine(p) {
  const L = wayLean(p.stats, p.play === 'endless'), a = k => 'a ' + WAYS[k].n.toLowerCase(), [one, two] = L.list; if (L.all < LEANS.least) return 'It is too early to say.';
  if (!L.lead) return `A bit of everything, most of all ${a(one[0])} and ${a(two[0])}.`; return `Mostly ${a(L.lead)}${two[1] >= max(3, one[1] / 5) ? `, sometimes ${a(two[0])}` : ''}.`;
}
/* ── on the evolution screen ── what is counted so far, and what comes of it */
function leanWords(choose) {
  const L = wayLean(P.stats), last = lastOne(), full = !openTraits().length, h = halfFor(P.traits), more = !last && !full;
  if (L.all < LEANS.least) return 'It is too early to say how you live.' + (more ? choose ? ' So nothing comes on top this time.' : ' A clear way of life brings half a step on top when your eggs hatch.' : '');
  if (!L.lead) return 'You live a bit of everything.' + (more ? choose ? ' So nothing comes on top this time, and your choice counts all the same.' : ' Only a clear way of life brings half a step on top, and none is better than another.' : '');
  return `You live mostly as a ${WAYS[L.lead].n.toLowerCase()}.` + (more && h ? choose ? ` Half a step on the branch ${TRAITS[h.b].name} comes on top of what you choose.` : ` If it stays so, half a step on the branch ${TRAITS[h.b].name} comes on top when your eggs hatch.` : '');
}
function drawLean(choose) {
  const L = wayLean(P.stats), box = document.createElement('div'), p = document.createElement('p'), ul = document.createElement('ul'); box.className = 'lean'; p.textContent = leanWords(choose); box.append(p); if (L.all < 1) return box;
  for (const k in WAYS) { const n = L.list.find(q => q[0] === k)[1], li = document.createElement('li'), b = document.createElement('i'), u = document.createElement('u'); li.textContent = WAYS[k].n; li.className = k === L.lead ? 'lead' : ''; li.setAttribute('aria-label', `${WAYS[k].n}, ${round(n)} points`); u.style.width = round(n / L.list[0][1] * 100) + '%'; b.append(u); li.append(b); ul.append(li); } box.append(ul); return box;
}

/* ── small tasks ── One at a time, and only when `near` finds a chance close to you, so none is offered that this valley can't give. n: how much of it, more each time you have done it before. on: what an event adds.
   first, gap, after: seconds of play before the first one, between two, and after one you have done. widen: seconds without a chance after which the next way is tried as well. leave: seconds without a chance after which it goes, idle: and without progress, near a chance or not. most: how often each one comes in one life. small: metres of wingspan below which none comes. pts: points for its way */
const ERRAND = { first: 100, gap: 80, after: 150, widen: 35, leave: 150, idle: 330, most: 2, small: 3, pts: 4 };
const offMe = q => hypot(q.x - P.pos.x, q.z - P.pos.z), wetFood = (d, f) => critters.some(c => WATER_FOOD.has(c.kind) && c.kind !== 'mussel' && !c.gone && !c.caught && offMe(c.pos) < d && !tooBig(c) && (!f || f(c))), crocBy = d => crocs.some(r => offMe(r.pos) < d);
const wayFalls = () => (P.stats.ways ||= {}).falls ||= [];
const ERRANDS = {
  river: [
    { id: 'catch', n: [3, 4, 5], a: 'Food from the river', b: n => `Catch ${n} animals in or by the water.`, near: () => P.mode === 'ground' && wetFood(40), on: (e, c) => e === 'ate' && WATER_FOOD.has(c.kind) ? 1 : 0 },
    { id: 'bowfin', n: [1], a: 'A bigger fish', b: () => 'Catch a bowfin or a gar. They keep to deeper water.', near: () => P.mode === 'ground' && wetFood(70, c => c.kind === 'bowfin' || c.kind === 'fish'), on: (e, c) => e === 'ate' && (c.kind === 'bowfin' || c.kind === 'fish') ? 1 : 0 },
    { id: 'croc', n: [1], a: 'From under its nose', b: () => 'Catch something in the water while a crocodilian is close by.', near: () => P.mode === 'ground' && crocBy(70) && wetFood(50), on: (e, c) => e === 'ate' && WATER_FOOD.has(c.kind) && crocBy(60) ? 1 : 0 },
  ],
  hill: [
    { id: 'far', n: [1, 1.5, 2], unit: 'km', a: 'A long way', b: n => `Land ${n} km from where you took off.`, near: () => P.mode === 'air' && P.agl > 40, on: (e, km) => e === 'flew' ? km : 0, once: 1 },
    { id: 'falls', n: [1], a: 'Falling water', b: () => 'A waterfall is not far from here, one you have not been to. Go and stand beside it.', near: () => falls.some((f, i) => offMe(f) < 1100 && !wayFalls().includes(i)), on: e => e === 'fall' ? 1 : 0 },
    { id: 'night', slow: 1, n: [1], a: 'A night high up', b: () => 'Sleep at a roost until morning. The nearest one is on your map.', near: () => (P.hour > 14.5 || P.hour < 6) && Object.entries(PLACES).some(([k, q]) => q.roost && P.seen?.has(k) && offMe(q) < 1800), on: e => e === 'night' ? 1 : 0 },
  ],
  scav: [
    { id: 'left', n: [12, 20, 28], unit: 'food', a: 'What others leave', b: n => `Eat ${n} food from an animal you did not kill. Watch who comes back to it.`, near: () => carcass.meat > 28 && offMe(carcass.d.pos) < 420 || slain.some(b => b.by && b.food > 28 && offMe(b.d.pos) < 300), on: (e, m) => e === 'scraps' ? m : 0 },
    { id: 'eggs', n: [2, 3, 4], a: 'Eggs of others', b: n => `Eat ${n} eggs from the nests of other animals.`, near: () => critters.filter(c => EGGS.has(c.kind) && !c.gone && offMe(c.pos) < 160).length > 1, on: (e, c) => e === 'ate' && EGGS.has(c.kind) ? 1 : 0 },
    { id: 'steal', n: [1], a: 'Out of its mouth', b: () => 'Someone close by carries a catch. Come from behind and take it, or make it drop it.', near: () => [...grounds.map(G => G.q), ...carriers].some(r => r.prize && offMe(r.pos) < 170), on: e => e === 'stolen' ? 1 : 0 },
  ],
  puzzle: [
    { id: 'drop', n: [1], a: 'Let it fall', b: () => 'Pick up a mussel, fly up, and let it fall onto rock or a flat stone.', near: () => P.mode === 'ground' && span() > 4 && critters.some(c => c.kind === 'mussel' && !c.gone && !c.open && offMe(c.pos) < 45) && slabs.some(s => offMe(s) < 450), on: (e, id) => e === 'trick' && id === 'e-drop' ? 1 : 0 },
    { id: 'sip', n: [1], a: 'A safe drink', b: () => 'Drop a catch beside the crocodilian, and drink while it eats.', near: () => P.mode === 'ground' && crocBy(60) && (!!loaded() || wetFood(60)), on: (e, id) => e === 'trick' && id === 'e-sip' ? 1 : 0 },
    { id: 'bait', n: [1], a: 'Something for the pack', b: () => 'They are following you. Drop a catch where they can smell it, and walk away.', near: () => prowlers.some(q => offMe(q.pos) < 120) && P.mode === 'ground', on: (e, id) => e === 'trick' && id === 'e-bait' ? 1 : 0 },
  ],
};
const errandSeen = () => (P.stats.ways ||= {}).seen ||= {}; // offered in this life, done or not
const DONE_WAY = { river: 'The river feeds you.', hill: 'You know the valley from above.', scav: 'Nothing goes to waste.', puzzle: 'That is one way to do it.' };
let errand = null, errandT = ERRAND.first, errandLook = 0, errandWait = 0; // the task you were offered, seconds until the next may come, until the next look, and how long one has been looked for
/* not while you look for a mate on the Dancing Bar, and not between the mate and the nest */
const courting = () => !!dance || adult() && !P.mate && offMe(PLACES.dance) < 260 || !!P.mate && !longLife() && P.goal === 9;
const errandsOn = () => (staged || !courting()) && !waste.on && !parting.on && !(P.mate && lastOne()) && !impact.on && !P.flags.ended && (!staged || !!SCENES['Ways of life'][staged.k]);
function offerErrand(k, q) {
  const did = (P.stats.tasks ||= {})[q.id] || 0, n = q.n[min(did, q.n.length - 1)]; errand = { k, q, n, got: 0, idle: 0, age: 0, shown: 0 }; errandSeen()[q.id] = (errandSeen()[q.id] || 0) + 1; errandWait = 0; const first = !P.flags['new-way'] && !staged; if (first) P.flags['new-way'] = 1;
  say(q.a, q.b(n) + (first ? ' Only if you like. The pause menu shows it as well.' : ''), first ? 10 : 7);
}
const dropErrand = t => { errand = null; errandT = t; errandWait = 0; };
/* what happens to you, whether or not it still brings points today */
function wayEvent(e, x) {
  if (!errand || !errandsOn()) return; const d = errand, m = d.q.on(e, x); if (!(m > 0)) return; d.idle = d.age = 0; if (d.q.once) d.got = max(d.got, m); else d.got += m;
  if (d.got >= d.n - 1e-6) { const t = P.stats.tasks ||= {}; t[d.q.id] = (t[d.q.id] || 0) + 1; way(d.k, 'tasks', ERRAND.pts); snd.chime(1); say('Done: ' + small1(d.q.a), DONE_WAY[d.k], 5); dropErrand(ERRAND.after); return; }
  if (d.q.once) popup(`${m.toFixed(1)} km. A bit further next time`); else if (d.q.unit) { if (d.got - d.shown > d.n / 3) { d.shown = d.got; popup(`${floor(d.got)} of ${d.n} food`); } } else popup(`${d.got} of ${d.n}`);
}
/* the way you lean to twice, then the one you have tried least. Without a lean always the least */
function wayOrder() { const L = wayLean(P.stats).list.map(q => q[0]), n = Object.values(P.stats.tasks || {}).reduce((a, b) => a + b, 0) + (P.stats.asked || 0); return wayLean(P.stats).lead && n % 3 !== 2 ? L : L.reverse(); }
function stepErrands(dt) {
  if (!errandsOn()) { errand = null; return; } if (mode === 'play' && (errandLook -= dt) < 0) { errandLook = 1; if (P.mode === 'ground') falls.forEach((f, i) => { if (offMe(f) < 60 && !wayFalls().includes(i)) { wayEvent('fall'); wayFalls().push(i); } }); if (errand) { errand.idle = errand.q.near() ? 0 : errand.idle + 1; errand.age++; if (errand.idle > ERRAND.leave || errand.age > ERRAND.idle && !(errand.q.slow && errand.q.near())) dropErrand(ERRAND.gap); } }
  if (nest || brood) { if (errand) dropErrand(ERRAND.gap); return; } if (errand || staged || mode !== 'play') return; if ((errandT -= dt) > 0) return; errandT = 2; errandWait += 2;
  if (P.gen < 2 && P.play !== 'endless' && P.goal < 5 || span() < ERRAND.small || P.hp < 50 || P.food < 25 || P.water < 25 || P.tired || talking() || asked() || dance || P.fight || hunted() || chased || heave.on || heave.late || G.uTime.value < newsT) return;
  for (const k of wayOrder().slice(0, 1 + floor(errandWait / ERRAND.widen))) { const did = q => (errandSeen()[q.id] || 0) * 9 + (P.stats.tasks?.[q.id] || 0), l = ERRANDS[k].filter(q => !(errandSeen()[q.id] >= ERRAND.most)).sort((a, b) => did(a) - did(b)), q = l.find(q => q.near()); if (q) { P.stats.asked = (P.stats.asked || 0) + 1; offerErrand(k, q); return; } }
}
const errandLine = () => errand && !staged ? ` On the side: ${small1(errand.q.a)}. ${errand.q.b(errand.n)}${errand.got && !errand.q.once ? ` So far ${floor(errand.got)}.` : ''}` : '';
