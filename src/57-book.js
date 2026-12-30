/* ───────── 16c. Tabs: the field book and the test menu turn their pages the same way ─────────
   A window with tabs is a .panel with the class tabbed, holding a .tabs row and a .page that scrolls.
   tabs() lists the names, with a small count and a mark for something new. draw(name) fills the page. at is the open tab. */
const PICTURED = ['Events', 'Animals', 'Plants', 'Places'], fresh = new Set(); // fresh: found since that page was last open, notes with n: in front
const BOOKS = {
  book: {
    at: 'Events', tabs() { const [here, mine] = whoseBook(); return [...PICTURED.map(n => [n, `${FINDS[n].filter(f => here.has(f[0])).length} of ${FINDS[n].length}`, FINDS[n].some(f => fresh.has(f[0]))]), ['Notes', String(mine.length), [...fresh].some(k => k.startsWith('n:'))]]; },
    draw(name) { artJob++; if (name === 'Notes') drawNotes(); else drawFinds(name); },
  },
};
/* the finds and notes of the life you are in, or on the title screen those of the saved one */
function whoseBook() { if (modeWas !== 'title') return [finds, [...notes]]; const s = readLife(slotNow); return [lifeFinds(s), (s?.notes || []).filter(id => NOTES[id])]; }
function turnTo(id, name, focus) {
  const b = BOOKS[id], row = $(id).querySelector('.tabs'), page = $(id).querySelector('.page'); b.at = name; row.textContent = '';
  for (const [n, count, news] of b.tabs()) {
    const t = document.createElement('button'), on = n === name; t.setAttribute('role', 'tab'); t.id = `${id}-${n.replace(/ /g, '-')}`; t.setAttribute('aria-selected', on); t.setAttribute('aria-controls', page.id); t.tabIndex = on ? 0 : -1; t.append(n);
    if (count) { const s = document.createElement('small'); s.textContent = count; t.append(s); } if (news && !on) { const s = document.createElement('i'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'new'); t.append(s); }
    t.onclick = () => turnTo(id, n, true); row.append(t); if (on) { page.setAttribute('aria-labelledby', t.id); if (focus) t.focus({ preventScroll: true }); }
  }
  b.draw(name); page.scrollTop = 0;
}
function turnPage(id, d) { const b = BOOKS[id], names = b.tabs().map(t => t[0]); turnTo(id, names[(names.indexOf(b.at) + d + names.length) % names.length], true); }
/* J opens the notes, K the page with pictures you had open last. The same key closes the book again */
function openBook(name) { const back = mode === 'panel' ? openId : null; if (back) closePanel(); if (mode === 'panel') return; findsBack = back; BOOKS.book.at = name; openPanel('book'); }
const pictured = () => PICTURED.includes(BOOKS.book.at) ? BOOKS.book.at : 'Events';
const openFinds = () => openBook(pictured());
let findsBack = null;

/* arrows: sideways turns the page, up and down scrolls the book and walks through the test menu. A slider keeps left and right for itself */
const stops = box => [...box.querySelectorAll('button,input,select,a')].filter(e => e.offsetParent && e.tabIndex >= 0);
function walkStops(box, d) { const list = stops(box), n = list[(list.indexOf(document.activeElement) + d + list.length) % list.length]; if (!n) return; n.focus({ preventScroll: true }); n.scrollIntoView({ block: n.tagName === 'A' ? 'center' : 'nearest' }); }
addEventListener('keydown', e => {
  if (mode !== 'panel' || !BOOKS[openId] || e.ctrlKey || e.metaKey || e.altKey) return; const page = $(openId).querySelector('.page'), side = { ArrowLeft: -1, ArrowRight: 1 }[e.code], down = { ArrowUp: -1, ArrowDown: 1 }[e.code], leaf = { PageUp: -1, PageDown: 1 }[e.code];
  if (side) { if (e.target.type === 'range') return; turnPage(openId, side); } else if (down) { if (openId === 'test') walkStops($('test'), down); else page.scrollTop += down * 70; } else if (leaf) page.scrollTop += leaf * page.clientHeight * .85;
  else if (openId === 'book' && !e.repeat && (e.code === 'KeyJ' || e.code === 'KeyK')) { const to = e.code === 'KeyJ' ? 'Notes' : pictured(); if (to === BOOKS.book.at) closePanel(); else turnTo('book', to, true); } else return;
  e.preventDefault(); e.stopImmediatePropagation();
});
/* the controller does the same, and its shoulder buttons always turn the page. Returns true when it has used the input */
function padTabs(hit, step, dx, dy, e) {
  if (mode !== 'panel' || !BOOKS[openId]) return false; const d = hit('rb') ? 1 : hit('lb') ? -1 : step && dx && e?.type !== 'range' ? dx : 0; if (d) { turnPage(openId, d); return true; }
  if (!step || !dy) return false; if (openId === 'book' && !$('book').querySelector('.page a')) $('bookpage').scrollTop += dy * 90; else walkStops($(openId), dy); return true;
}
/* touch: a swipe to the side */
{ let from = null; for (const id of ['book', 'test']) { const p = $(id); p.addEventListener('touchstart', e => { from = e.touches.length === 1 && e.target.type !== 'range' ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true }); p.addEventListener('touchend', e => { if (!from) return; const t = e.changedTouches[0], x = t.clientX - from[0], y = t.clientY - from[1]; from = null; if (abs(x) > 60 && abs(x) > abs(y) * 2) turnPage(id, x < 0 ? 1 : -1); }, { passive: true }); } }

/* how to come by a note. Only one of the missing ones is given away each time */
const NOTE_HINT = {
  ...(CLIMATE.ash && { ashfall: 'Live through a day when the mountain heaves.' }),
  place: 'Hatch.', walk: 'Land on your own feet.', stalk: 'Catch prey on land.', skim: 'Try to strike while flying.', launch: 'Take off.', soar: 'Climb in a thermal.', probe: 'Feed in the shallows.', swim: 'Go where the water is too deep to stand.', brook: 'Stand in a small side stream.', fall: 'Follow falling water up into the hills.',
  alamo: 'Get close to the herd.', rex: 'Be hunted.', toro: 'Get too close to horns.', pachy: 'Meet a thick skull head-on.', troo: 'Stay on the ground at night.', sauro: 'Walk through ferns or forest by day.', croc: 'Watch the water.', kin: 'Meet another of your kind.', dung: 'Look closely at what others leave behind.', multi: 'Catch something furry with round ears.', turtle: 'Open a turtle.',
  krito: 'Look for a large herd on the move.', solo: 'Find a duckbill with a spike on its head.', lamb: 'Find a duckbill with a helmet.', nodo: 'Meet an animal in armour.', salta: 'Find small sauropods with armour.', opi: 'Watch a sauropod reach up into the trees.', trio: 'Find three young giants without a herd.', beds: 'Visit a herd at night.', mon: 'Look between warm rocks.', mosa: 'Swim where the river is deep.', birds: 'Walk through a colony of birds.', cliff: 'Look for small wings around the ledges.', cegg: 'Take an egg from a ledge.',
  gecko: 'Look closely at the bark of a tree.', frog: 'Listen by the small streams.', bowfin: 'Catch something long in the mud.', melv: 'Fight the biggest fish in the river.', fight: 'Kill something that hunts you.',
  nest: 'Lay eggs.', care: 'Hold E beside your eggs.', fear: 'Stay near a herd, and see where it looks.', uproar: 'Make a noise beside someone who sleeps.', horns: 'Let a hunter run into something larger.', bait: 'Drop food where a hunter can smell it.', court: 'Win a mate.', gift: 'Bring food to another.', greet: 'Answer your mate when you meet again.', rival: 'Stand your ground on the Dancing Bar.', sexes: 'Dance with another.', summit: 'Land on the crater of Smoking Hill.', carcass: 'Feed on something dead.', calls: 'Use your voice.', rest: 'Sleep.', warm: 'Get cold, or bask in the sun.', grown: 'Reach full size.',
};
let lastHint = '';
function drawNotes() {
  const box = $('bookpage'), [, mine] = whoseBook(), ul = document.createElement('ul'), end = document.createElement('div'), sum = document.createElement('b'), tip = document.createElement('p'), all = Object.keys(NOTES); box.textContent = ''; ul.className = 'notes'; end.className = 'sofar';
  if (modeWas !== 'title' || readLife(slotNow)) { const p1 = modeWas === 'title' ? readLife(slotNow).p : P, li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('p'); b.textContent = 'How you live'; p.textContent = wayLine(p1); li.append(b, p); ul.append(li); }
  for (const id of mine.reverse()) {
    const n = NOTES[id], li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('p'); b.textContent = n[0]; p.textContent = n[1]; li.append(b, p); if (fresh.has('n:' + id)) li.className = 'new';
    n.slice(2).forEach((l, i) => { const a = document.createElement('a'); a.href = LINK[l][1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = LINK[l][0]; if (i) li.append(document.createElement('br')); li.append(a); }); ul.append(li);
  }
  for (const k of fresh) if (k.startsWith('n:')) fresh.delete(k);
  sum.textContent = `${mine.length} of ${all.length} discovered`; const left = all.filter(id => !mine.includes(id) && NOTE_HINT[id]), other = left.filter(id => id !== lastHint); lastHint = pick(other.length ? other : left) || '';
  tip.textContent = modeWas === 'title' && !readLife(slotNow) ? 'Notes belong to a life. Begin one, and they gather here.' : lastHint ? 'One way to the next: ' + NOTE_HINT[lastHint].replace(/^./, c => c.toLowerCase()) : ''; end.append(sum, tip); if (ul.children.length) box.append(ul); box.append(end);
}
