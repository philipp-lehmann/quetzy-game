/* ───────── What the label says ─────────
   Only what the life really holds. What a save does not know is left out, never made up. The people who wrote the label know less than you do, and some of it is wrong. */
/* p: a life as it is saved. choice: 'stayed' or 'left', set later by what you do when the sky turns red. days: days after the strike */
function fossilOf(p, o = {}) {
  const s = p.stats || {}, f = p.flags || {}, c = p.cimi, w = s.ways || {}, pts = Object.keys(WAYS).map(k => [w[k]?.pts || 0, k]).sort((a, b) => b[0] - a[0]), all = pts.reduce((n, q) => n + q[0], 0), choice = o.choice || f.choice || '';
  let breaks = s.breaks || []; if (p.wing > 0) breaks = breaks.slice(0, -1); if (!s.breaks && f.strained) breaks = [['palm', 1, 0]]; // from before: it is only known that a wing was strained once
  const F = { name: p.name, gen: p.gen || 1, day: p.day || 1, long: p.play === 'endless', span: spanOf(p), grow: p.grow, look: lookOf(p), traits: p.traits || {}, breaks, bites: s.bites || [], meal: s.meal?.[0] || '', way: pts[0][0] >= 6 && pts[0][0] > all * .4 ? pts[0][1] : '',
    cimi: c?.eaten ? 'gone' : c?.met > 0 ? 'under' : '', choice, pair: choice === 'stayed', days: o.days ?? f.after ?? null, mate: o.mate || f.mateBones || null };
  return Object.assign(F, restOf(F, lifeMark(p), o.end || f.end || ''));
}
const ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'], COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const BONE_N = { humerus: 'upper arm', forearm: 'forearm', palm: 'long bone of the hand', finger: 'wing finger', thigh: 'thigh', shin: 'shin', foot: 'foot' }, BITER = { troo: 'a troodontid', sauro: 'a raptor', croc: 'a crocodilian', mosa: 'a mosasaur', rex: 'a tyrannosaur' };
const fossilAge = F => F.gen >= climateGen && !F.long ? 66 : 69; // the rocks of the earlier levels are older

/* the lines of the label: [text, which place on the slab it points to] */
function labelLines(F) {
  const l = [], fem = F.look.sex === 'f', kid = F.span < GROWN && F.grow < 1, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), t = k => F.traits[k] || 0;
  const gone = F.fate.gone, share = F.fate.share; if (F.pair) l.push(['Two animals, their necks crossed. A current must have washed them together.', 'neck']);
  l.push([kid ? 'Not fully grown. It must have left the nest too early.' : gone.has('skull') ? 'Without a skull, nobody can say how tall the crest was.' : fem ? 'The low crest points to a young animal, although the bones are full grown.' : 'The tall crest was probably only for show. Who it was meant for is not known.', gone.has('skull') ? '' : 'skull']);
  if (F.breaks.length) { const n = F.breaks.length, b = F.breaks[0]; l.push([n > 1 ? `${COUNT[n][0].toUpperCase() + COUNT[n].slice(1)} breaks in the wings, all healed. It should not have been able to fly again.` : b[2] ? `A break in the ${BONE_N[b[0]]}, healed. It should not have been able to fly again.` : 'A break in the wing, healed. It should not have been able to fly again.', 'break']); }
  if (F.bites.length) { const who = [...new Set(F.bites.map(b => BITER[b[0]]))]; l.push([`Tooth marks of ${list(who)}. They are thought to have been made after its death.`, 'bite']); }
  const M = { minnow: 'Small fish bones', fish: 'The bones of a gar', bowfin: 'The bones of a bowfin', melv: 'Fish bones', turtle: 'Pieces of a turtle shell', mussel: 'Pieces of mussel shell', snail: 'Pieces of snail shell', crab: 'Pieces of a crab\'s shell', egg: 'Eggshell', cegg: 'Eggshell', mammal: 'The bones of a small mammal', multi: 'The bones of a small mammal', cimi: 'The bones of a small mammal', lizard: 'The bones of a lizard', gecko: 'The bones of a small lizard', frog: 'The bones of a frog', newt: 'The bones of a small amphibian', hatchling: 'The leg bone of a very young sauropod', carcass: 'A piece of bone from a much larger animal' };
  if (M[F.meal]) l.push([`${M[F.meal]} beside the ribs. ${/egg/.test(F.meal) ? 'Perhaps its own.' : F.meal === 'carcass' ? 'How it got there is not known.' : 'The last meal, or washed in by the river.'}`, 'meal']);
  if (F.way) l.push([{ river: 'Many fish scales around the body. It probably drowned.', hill: 'Found high up, in a layer from a ledge. A storm must have carried it there.', scav: 'Gnawed bones of other animals lay next to it. They have nothing to do with it.', puzzle: 'A cracked shell lies in its bill. A coincidence.' }[F.way], F.way === 'hill' ? '' : 'way']);
  const more = [t('wings') && 'longer wing fingers', t('chest') && 'a deeper breastbone', t('eyes') && 'larger eye sockets', t('legs') && 'stronger legs'].filter(Boolean); if (more.length) l.push([`Compared with older finds, it has ${list(more)}. Whether they are related cannot be shown.`, t('wings') ? 'finger' : t('chest') ? 'chest' : t('eyes') ? 'eye' : 'leg']);
  if (t('gut')) l.push(['The dark stain is what is left of the belly.', 'belly']);
  if (F.cimi === 'under') l.push(['A small mammal, curled up in its burrow, right below. The two never met.', 'cimi']); if (F.cimi === 'gone') l.push(['An old burrow right below, empty. Whoever lived there had moved away.', 'cimi']);
  { const w = F.fate.words; l.push([`${share < .55 ? 'About half' : share < .7 ? 'About two thirds' : 'About three quarters'} of the bones ${F.pair ? 'of the first animal ' : ''}${'were found'}. ${w.length ? list(w)[0].toUpperCase() + list(w).slice(1) + (w.length > 1 || w[0] === 'the hips' ? ' are' : ' is') + ' missing.' : ''}`, '']); }
  if (F.choice === 'left') l.push(['Another one lay some way off, in the same layer. No link between the two is assumed.', '']); else if (!F.pair) l.push(['No other of its kind was found nearby.', '']);
  return l;
}
const labelHead = F => `Quetzalcoatlus. Wingspan about ${F.span.toFixed(F.span < 3 ? 1 : 0)} m. ${fossilAge(F)} million years old.`;
/* what no label could know */
const labelTrue = F => `${F.long ? 'Your long life' : `${ORDINAL[F.gen - 1] || F.gen + 'th'} generation of your line`}. ${F.day} ${F.day === 1 ? 'day' : 'days'} old.` + (F.days === 0 ? ' The day of the strike.' : F.days > 0 ? ` ${F.days} ${F.days === 1 ? 'day' : 'days'} after the strike.` : '');
const LABEL_REAL = 'In truth the giant one is known only from a few wing bones. Even a skeleton with gaps like this has never been found.';
/* the field note joins the book only when a real life can end like this, so that nobody looks for a note that cannot be found */
if (ENDING.live) NOTES.fossil = ['What stays', 'The giant Quetzalcoatlus is known only from a few wing bones. Most of what is known about its body comes from a smaller relative. A skeleton like this, with a last meal beside the ribs, is something this valley only dreams of.', 'ud'];
