/* ───────── 17b. Saved lives: four slots, one life each ───────── */
const SLOTS = 4, lifeKey = n => 'quetzal-life-' + n, lifeMem = {}; let slotNow = 1, slotAsk = 0; // slot 1 keeps the key from before there were slots
function readLife(n) { try { const s = JSON.parse(localStorage.getItem(lifeKey(n)) || 'null'); if (s?.p) return grown(s); } catch (e) { } return lifeMem[n] || null; }
function writeLife(n, s) { lifeMem[n] = s; try { localStorage.setItem(lifeKey(n), JSON.stringify(s)); } catch (e) { } }
function dropLife(n) { delete lifeMem[n]; try { localStorage.removeItem(lifeKey(n)); } catch (e) { } }
/* before version 2 a life began at 4.2 m: keep the wingspan it had reached */
function grown(s) { if ((s.v || 1) < 2) { s.p.grow = clamp((4.2 + 6.3 * s.p.grow - START_SPAN) / (SPAN - START_SPAN)); s.v = 2; } if (s.v < 3) { s.p.name = oldName(s.p); s.v = 3; } if (s.v < 4) { resize4(s.p); s.v = 4; } if (s.v < 5) { if (s.p.play !== 'endless' && !s.p.flags?.ended) (s.p.flags ||= {}).older = 1; s.v = 5; } return s; } // version 3 brought the names, version 4 smaller full sizes, version 5 the ending: lives from before are asked first, see askEnding()
/* full sizes ran from 10 to 12.5 m before. Nobody shrinks: who is already larger than the new full size keeps the old one, the others keep their wingspan and have less left to grow */
function resize4(p) { const now = spanOf(p), size = MAX_LOW + (clamp(p.max || SPAN, 10, 12.5) - 10) * (MAX_HIGH - MAX_LOW) / 2.5; if (now >= size - .05) return; p.max = size; p.grow = (now - START_SPAN) / (size - START_SPAN); }
const freeName = () => newName(Math.random, [P.name, ...allLives().map(l => l.s?.p.name)]);
/* a life from before there were names: always the same one for the same save */
function oldName(p) { let h = 7; for (const c of [p.max, p.crest, p.sex, p.body, p.gen, p.stats?.far].join()) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return newName(rng(h)); }
const spanOf = p => START_SPAN + ((p.max || SPAN) - START_SPAN) * p.grow, /* lives from before sizes varied stay at 10.5 m */ allLives = () => Array.from({ length: SLOTS }, (_, i) => ({ n: i + 1, s: readLife(i + 1) })), freeSlot = () => allLives().find(l => !l.s)?.n || 0;
const lastLife = () => allLives().filter(l => l.s).sort((a, b) => (b.s.when || 0) - (a.s.when || 0))[0];
/* what belongs to one life must not follow you into the next */
function partLives() { for (const q of peers) if (q.mated) { q.mated = 0; q.t = 5; } P.mateQ = null; P.carc = false; P.lastGround = null; P.joy = 0; P.gut = 0; P.idle = 0; P.callT = 0; }
function playLife(n) { const s = readLife(n); snd.init(); if (endedLife(s)) { showEnded(n); return; } shutLives(); if (elsewhere(s) && travel(n, seedOf(s))) return; slotNow = n; load(s); begin(); }
function startLife(n) { snd.init(); if (openId === 'lives') closePanel(); if (openId === 'pause') closePanel(); const first = !best && allLives().every(l => !l.s); if (!first) beginLand(1); chooseSex(look => { newLife(n, look); if (!first) travel(n, seedFor(1), 'start'); else if (VALLEY || CLIMATE_ID !== LADDER[0]) travel(n, 0, 'start'); else overValley(); }); } // the very first life begins in the valley laid out by hand
function shutLives() { slotAsk = 0; $('lives').hidden = true; if (openId === 'lives') openId = null; }
function lifeFacts(s) {
  const p = s.p, near = 'near' in s ? s.near && [0, s.near] : Object.entries(PLACES).filter(([k, q]) => q.name && s.seen?.includes(k)).map(([, q]) => [hypot(q.x - s.at[0], q.z - s.at[1]), q.name]).sort((a, b) => a[0] - b[0])[0], out = [(p.play === 'endless' ? `Endless, day ${p.day}` : `Story, ${p.flags?.ended ? 'ended on ' : ''}day ${p.day}, generation ${p.gen}`) + (climateOf(s) === 'green' ? '' : ', ' + CLIMATES[climateOf(s)].name.toLowerCase()), `Wingspan ${spanOf(p).toFixed(1)} m`]; if (levelName(p)) out[1] += ', ' + levelName(p).toLowerCase() + (p.flags?.hardy ? ' from the start' : ''); if (near) out.push('Near ' + near[1].replace(/^The /, 'the '));
  if (killWords(p.stats)) out.push('Killed ' + killWords(p.stats));
  if (s.when) { const d = new Date(s.when), t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); out.push('Saved ' + (d.toDateString() === new Date().toDateString() ? 'today' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })) + ', ' + t); } return out;
}
function drawLives(focus) {
  const playing = modeWas !== 'title', ul = $('lives').querySelector('ul'), free = freeSlot(); ul.textContent = ''; $('livesmsg').textContent = free ? 'Each slot holds one life and saves by itself. Copy a life to keep a second version of it.' : 'All slots are full. Delete a life to make room for a new one.';
  const trial = readLife(TRY); for (const { n, s } of [...allLives(), ...(trial ? [{ n: TRY, s: trial }] : [])]) {
    const li = document.createElement('li'), h = document.createElement('b'), p = document.createElement('p'), row = document.createElement('div'), here = playing && n === slotNow; row.className = 'row'; li.onpointerenter = li.onpointerdown = () => showLife(n); li.addEventListener('focusin', () => showLife(n)); const no = document.createElement('small'); h.textContent = s ? s.p.name : 'Life ' + n; no.textContent = n === TRY ? 'Trial, a copy from the test menu' : s ? 'Life ' + n : ''; no.hidden = !s; li.append(h, no, p, row); ul.append(li);
    const btn = (label, cls, fn) => { const b = document.createElement('button'); b.className = cls; b.textContent = label; b.setAttribute('aria-label', label + ', ' + (s ? s.p.name + ', ' : '') + 'life ' + n); b.onclick = fn; row.append(b); return b; };
    if (!s) { li.className = 'no'; p.textContent = 'Empty'; btn('Begin a life', 'quiet', () => startLife(n)); continue; }
    if (slotAsk === n) { p.textContent = `Delete ${s.p.name.toUpperCase()}? This life cannot be brought back.`; const keepIt = btn('Keep it', 'main', () => { slotAsk = 0; drawLives(n); }); btn('Delete', 'quiet', () => { dropLife(n); slotAsk = 0; drawLives(n); }); keepIt.focus(); continue; }
    p.textContent = lifeFacts(s).join('\n'); if (!port.wide) { const c = shoot(flier({ hy: .35 }, lookOf(s.p))); c.setAttribute('aria-hidden', 'true'); li.prepend(c); } if (here) { li.className = 'on'; no.textContent += ', playing now'; }
    const go = here ? btn('Keep living', 'main', () => { closePanel(); if (openId === 'pause') closePanel(); }) : btn(endedLife(s) ? 'Look at the fossil' : 'Continue', 'main', () => playLife(n));
    if (free) btn('Copy', 'quiet', () => { const to = freeSlot(); if (to) writeLife(to, { ...s, when: (s.when || 1) - 1, p: { ...s.p, flags: { ...s.p.flags, from: undefined } } }); drawLives(n); }); if (!here) btn('Delete', 'quiet', () => { slotAsk = n; drawLives(); }); if (focus === n) go.focus();
  }
  if (!port.n || !readLife(port.n)) port.n = playing ? slotNow : lastLife()?.n || 1; showLife(port.n);
  if (focus && !ul.contains(document.activeElement)) ul.children[focus - 1].querySelector('button')?.focus();
}
function titleLives() { // buttons on the title screen
  if (slotNow === VISIT) dropLife(VISIT); const all = allLives().filter(l => l.s), last = lastLife(); for (const l of all) keepLife(l.s.p); callPair(); if (last) slotNow = last.n;
  $('b-cont').hidden = !last; $('b-lives').hidden = !last && !readLife(TRY); $('b-cont').textContent = endedLife(last?.s) ? `Look at the fossil of ${last.s.p.name}` : all.length > 1 ? 'Continue life ' + slotNow : 'Continue this life'; $('b-new').className = last ? 'quiet' : 'main'; $('b-new').textContent = last ? 'Begin a new life' : 'Begin a life';
}
