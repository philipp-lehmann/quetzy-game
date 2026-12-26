/* ───────── Difficulty ─────────
   Belongs to one life and is saved with it. Every factor is here: 1 is the valley as it was built, so Normal changes nothing.
   prey: share of small animals once you have grown a little. back: how long a place you hunted in stays empty. heal: how fast you heal, fed: how full you must be for it.
   hurt: damage. starve: health lost to an empty stomach. need: how fast food and water run down. tire: stamina, rest and cold.
   sight: from how far you are noticed, and how long you are chased. raid: time between raiders, larger is calmer.
   limp, wing: how long a limp and a strained wing last, 0 for never. */
const HARD = {
  hard: { name: 'Hard', what: 'Less to eat, bolder hunters, slower healing. Every mistake counts.', hurt: 1.33, starve: 1.25, need: 1.25, tire: 1, sight: 1.25, raid: .7, limp: 1.4, wing: 1.4, prey: .55, back: 1.7, heal: .5, fed: 60 },
  normal: { name: 'Normal', what: 'The valley as it is. Mistakes can end a life.', hurt: 1, starve: 1, need: 1, tire: 1, sight: 1, raid: 1, limp: 1, wing: 1, prey: 1, back: 1, heal: 1, fed: 45 },
  easy: { name: 'Easy', what: 'Half the damage, slower hunger and thirst, and hunters that give up sooner.', hurt: .5, starve: .5, need: .67, tire: .7, sight: .75, raid: 1.4, limp: .6, wing: .5, prey: 1, back: 1, heal: 1, fed: 45 },
  invincible: { name: 'Invincible', what: 'As calm as Easy, and nothing can kill you. Eggs can still be lost.', hurt: 0, starve: 0, need: .67, tire: .7, sight: .75, raid: 1.4, limp: .4, wing: 0, prey: 1, back: 1, heal: 1, fed: 45 },
};
const ease = () => HARD[P.level] || HARD.normal, levelName = p => p.level && p.level !== 'normal' ? HARD[p.level]?.name || '' : '';
let bornLevel = 'normal';
/* the choice above "Who hatches?" */
function drawLevels() {
  const box = $('levels'); box.textContent = ''; for (const [id, l] of Object.entries(HARD)) { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = l.name; b.setAttribute('aria-pressed', id === bornLevel); b.onclick = () => { bornLevel = id; for (const o of box.children) o.setAttribute('aria-pressed', o === b); $('levelmsg').textContent = l.what; }; box.append(b); } $('levelmsg').textContent = HARD[bornLevel].what;
}
/* changed in the pause menu: counts from now on, and for the last save too, so that going back after a death keeps it */
function setLevel(id) { P.level = id; if (id !== 'hard') delete P.flags.hardy; /* a life on Hard from its first day */ const s = readLife(slotNow); if (s) { s.p.level = id; if (id !== 'hard' && s.p.flags) delete s.p.flags.hardy; writeLife(slotNow, s); } $('s-dw').textContent = ease().what; }
