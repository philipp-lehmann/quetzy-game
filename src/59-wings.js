/* ───────── 17d. Test menu: wing patterns side by side ───────── */
/* in words, for the caption under a picture */
function wingWords(genes) {
  const { k, g, pale } = paintOf(genes), i = k.indexOf(Math.max(...k)), kind = i === 2 && g.turn > .62 ? 'rings' : ['blotches', 'bars', 'spots', 'streaks'][i];
  return (pale ? 'Pale ' : 'Dark ') + kind + (g.tip <= .5 ? ', dark tips' : g.edge < .4 ? ', dark edge' : '');
}
/* the upper side of the spread wings, turned to the camera of the picture studio */
const wingShot = look => shoot(flier({ air: 1, load: .4 }, { ...look, tilt: [-1.12, 1.02 + PI, 0] }));
const someLook = () => { const sex = pick(['m', 'f']); return { sex, crest: pick(CRESTS), body: pick(SEX[sex].bodies), marks: newMarks() }; };
/* groups: [heading, looks]. Tap a picture and you fly with it. The pictures come one by one, so a phone does not stall */
let wingJob = 0;
function wingSheet(title, text, groups, more, again) {
  endPanel(title, text, null, [[more, again, 'main'], ['Fly with your own', () => wearWings(marksOf(P)), 'quiet'], ['Back to your life', leaveScene, 'quiet']]);
  const box = $('end').firstElementChild.children[2], todo = [], job = ++wingJob;
  for (const [head, looks] of groups) {
    const s = document.createElement('section'), h = document.createElement('h3'), d = document.createElement('div'); s.className = 'wings'; h.textContent = head; s.append(...(head ? [h] : []), d); box.append(s);
    for (const [name, look] of looks) { const b = document.createElement('button'), f = document.createElement('i'), t = document.createElement('span'); t.textContent = (name ? name + ': ' : '') + (name ? wingWords(look.marks).replace(/^./, c => c.toLowerCase()) : wingWords(look.marks)); b.className = 'quiet'; b.append(f, t); b.onclick = () => wearWings(look.marks); d.append(b); todo.push([f, look]); }
  }
  $('end').scrollTop = 0; setTimeout(() => { if (job === wingJob) $('end').scrollTop = 0; }, 60);
  const next = () => { if (job !== wingJob || openId !== 'end' || !todo.length) return; const [f, look] = todo.shift(), c = wingShot(look); c.setAttribute('aria-hidden', 'true'); f.append(c); setTimeout(next, 0); }; next();
}
const twelveWings = () => wingSheet('Wing patterns', 'Twelve animals, drawn by chance. Tap one to fly with its wings.', [['', Array.from({ length: 12 }, () => ['', someLook()])]], 'Draw twelve new ones', twelveWings);
function familyWings() {
  const a = { ...someLook(), sex: 'f' }, b = { ...someLook(), sex: 'm' }; a.body = pick(SEX.f.bodies); b.body = pick(SEX.m.bodies);
  const young = Array.from({ length: 4 }, () => { const l = someLook(); return ['', { ...l, crest: pick([a, b]).crest, marks: youngMarks(a.marks, b.marks) }]; });
  wingSheet('Parents and young', 'Each of the young takes after both, and a little is its own. Tap one to fly with its wings.', [['The parents', [['Mother', a], ['Father', b]]], ['Their young', young]], 'Another family', familyWings);
}
/* only for the scene: your life keeps its own */
function wearWings(marks) { shut(); mode = 'play'; hits.clear(); snd.wake(); canvas.focus(); wingsAloft(marks); hushAll(); say(wingWords(marks), 'Your wings in this scene. Turn to see them from above.', 6); }
function dressWings(marks) { P.marks = marks; const old = me; me = new Quetz(myLook()); for (const k of ['air', 'tuck', 'brake', 'fph', 'famp', 'wph', 'wamp', 'spd', 'hy', 'hp', 'bank', 'tm']) me[k] = old[k]; old.dispose(); me.pose(.016); }
function wingsAloft(marks) { dressWings(marks); return aloft(P.pos.x, P.pos.z, 130); }
/* the scene in which every call brings another pattern */
function callWings() { if (staged?.k !== 'wingfly') return; const m = newMarks(); dressWings(m); hushAll(); say(wingWords(m), 'Call again for another one.', 5); }
