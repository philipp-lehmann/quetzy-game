/* ───────── Endless play: two more tasks ─────────
   The kill: no pterosaur can drive a grown tyrannosaur from its meal, but a Torosaurus can. While the task is open, a kill lies `off` metres from the middle of a herd.
   Whatever hits the tyrannosaur hard while it is after you counts (knock() in 58-horns.js), so the tail and the feet of an Alamosaurus do as well. Then eat `meal` food from what it left.
   keen: how much longer than usual it chases you from that kill. away: metres from you at which such a kill may appear. The field book: `book` kinds of animal, or all but `spare` where fewer live. One hint at a time, another one each day. */
const TRICK = { off: [42, 56], keen: 2, meal: 15, away: 260, book: 30, spare: 4 };
const trickNow = () => taskNow()?.id === 'trick' && !nest && !brood;
const herdsOf = l => [...new Map(l.filter(r => r.k > .7 && !r.dead).map(r => [r.home.join(), r.home])).values()];
const byHerd = () => herdsOf(toros).some(([x, z]) => fromKill(x, z) < TRICK.off[1] + 12);
/* a place for the next kill beside a herd that you are not looking at, or null */
function killSpot(any) {
  if (!P.pos || !any && (staged || !trickNow())) return null; const [lo, hi] = TRICK.off; let best = null, top = -1e9;
  for (const [hx, hz] of herdsOf(toros)) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, R = lerp(lo, hi, i % 3 / 2), x = hx + sin(a) * R, z = hz + cos(a) * R, d = hypot(x - P.pos.x, z - P.pos.z); if (d < (any ? 0 : TRICK.away) || heightAt(x, z) < 1 || heightAt((x + hx) / 2, (z + hz) / 2) < .6 || hypot(...gradAt(x, z, 6)) > .25) continue; let s = -d / 400; trunksNear(x, z, 22, () => { s -= .4; }); if (s > top) { top = s; best = [x, z]; } } return best;
}
let trickT = 0;
function stepTrick(dt) {
  if (!trickNow()) return; if (carcass.meat > 0) P.carc = true; if ((trickT -= dt) > 0) return; trickT = 4;
  if (!staged && !P.endless.oust && !byHerd() && fromKill(P.pos.x, P.pos.z) > TRICK.away && !hunted() && killSpot()) newCarcass();
}
/* v had a kill and has been driven from it while it was after you */
function ousted() { const e = longLife(); if (!e || e.trick || taskNow()?.id !== 'trick') return; e.oust = { x: round(carcass.d.pos.x), z: round(carcass.d.pos.z), fed: 0 }; say('It has left its kill', 'Eat, while it limps away.', 6); }
/* you ate m from the carcass */
function trickFed(m) { const o = P.endless?.oust; if (!o || P.play !== 'endless') return; if (hypot(o.x - carcass.d.pos.x, o.z - carcass.d.pos.z) > 3) { delete P.endless.oust; return; } if ((o.fed += m) >= TRICK.meal) { P.endless.trick = 1; delete P.endless.oust; } }

/* the animals that can be met in this valley */
const LIVES_HERE = { cliff: () => !!cliff.at && !CLIMATE.ash, cegg: () => !!cliff.at && !CLIMATE.ash, scorp: () => dens.length, mon: () => lizards.length, mosa: () => mosas.length, bird: () => colony?.birds.length, egg: () => colony?.birds.length, nodo: () => nodos.length, salta: () => titans.salta.length, opi: () => titans.opi.length, trio: () => titans.trio.length, krito: () => ducks.list.length, solo: () => ducks.list.some(m => m.kind === 'solo'), lamb: () => ducks.list.some(m => m.kind === 'lamb'), pachy: () => pachys.length, toro: () => toros.length, frog: () => CLIMATE.drop < .3, newt: () => CLIMATE.drop < .3 };
const livesHere = () => FINDS.Animals.filter(f => !LIVES_HERE[f[0]] || LIVES_HERE[f[0]]()), metHere = () => livesHere().filter(f => finds.has(f[0])).length, bookGoal = () => min(TRICK.book, livesHere().length - TRICK.spare);
function bookWords() { const left = livesHere().filter(f => !finds.has(f[0])), f = left[P.day % (left.length || 1)]; return `Get to know the animals of this valley. In your field book: ${metHere()} of ${bookGoal()}.${f ? ` One that is missing: ${f[2]}` : ''}`; }

TASKS.splice(TASKS.findIndex(t => t.id === 'years'), 0,
  { id: 'trick', 0: 'A meal from the tyrannosaur', 1: (e = P.endless) => e.oust ? 'It has left its kill. Eat, while it limps away.' : 'It feeds near a Torosaurus herd. Let it come after you, run past the herd, and let them deal with it. Then eat from its kill.', done: e => e.trick, can: () => herdsOf(toros).length > 0 && rexes.some(r => !r.young) },
  { id: 'book', 0: 'Know your neighbours', 1: bookWords, done: () => metHere() >= bookGoal() });
Object.assign(taskDone, { trick: ['Someone else did the work', 'The tyrannosaur limps off, and you are full.'], book: ['You know your neighbours', 'Few animals live here that you have not met.'] });
