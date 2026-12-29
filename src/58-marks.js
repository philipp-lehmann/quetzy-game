/* ───────── What a life leaves on the bones, kept silently for the end titles (58-fossil.js) ─────────
   All of it lies in P.stats, so it belongs to one life, is saved with it, and goes back with it to the last rest.
   breaks: [bone, side, day] for each crash that strained a wing. bites: [who, bone, side, day], one for each hunter and day. meal: [what, day], the last thing eaten.
   A save from before has none of these, and then the fossil says nothing about them. most: how many are kept. tooth: a lighter bite leaves no mark on the bone. */
const MARKS = { breaks: 4, bites: 6, tooth: 4 };
const WING_BONES = ['humerus', 'forearm', 'palm', 'finger'], BITTEN = { troo: ['shin', 'foot'], sauro: ['shin', 'thigh'], croc: ['shin', 'thigh'], mosa: ['thigh', 'shin'], rex: ['thigh', 'forearm'] };
const TEETH = [['mosa', /mosasaur/i], ['rex', /tyrannosaur/i], ['croc', /crocodilian/i], ['sauro', /Saurornitholestes/i], ['troo', /troodontid/i]];
function markBreak() { if (!counting()) return; const l = P.stats.breaks ||= []; if (l.length < MARKS.breaks) l.push([pick(WING_BONES), pick([-1, 1]), P.day]); }
function markBite(d, why) {
  if (d < MARKS.tooth || !counting()) return; const who = TEETH.find(t => t[1].test(why))?.[0]; if (!who) return;
  const l = P.stats.bites ||= []; if (l.length < MARKS.bites && !l.some(b => b[0] === who && b[3] === P.day)) l.push([who, pick(BITTEN[who]), pick([-1, 1]), P.day]);
}
const markMeal = kind => { if (counting()) P.stats.meal = [kind, P.day]; };
