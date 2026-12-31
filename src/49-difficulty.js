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
  invincible: { name: 'Invincible', what: 'As calm as Easy, and nothing can kill you. Eggs can still be lost, and the story still has its end.', hurt: 0, starve: 0, need: .67, tire: .7, sight: .75, raid: 1.4, limp: .4, wing: 0, prey: 1, back: 1, heal: 1, fed: 45 },
};
/* ── the levels of the story ── One row for each generation. The first seven factors have the same names as above and are multiplied by the chosen difficulty, so Easy stays easy later on too. 1 is the valley as it was built.
   night: how cold the nights are. rain: how much rain cools you. storm: how likely dark clouds are. bolt: lightning, 0 for none, above 1 a thunderstorm that builds up, with bolts you can see. calm: 1 when nobody hunts you at night, a scorpion does not kill and owners of banks only threaten. stalk: 1 when hunters follow you at night (58-stalk.js).
   kin: how many large ones of your own kind roam and hunt you while you are small (58-kin.js). banks: how many banks have an owner. rival: 1 when a strong rival claims the spot at the dance, for males and females (51-rival.js). loaded: how often others carry a catch that you can rob, 0 for never (58-rob.js). grow: how much a meal makes you grow (50-game.js).
   young: share of sauropod hatchlings. Below 1 a herd also keeps the rest hidden until the next day once you have taken one (52-sauropods.js).
   thin: how much food there is on the small animals you find yourself. What others have caught, scorpions, eggs and a kill are worth as much as ever.
   word: one sentence when you hatch. lack: told once, when you first run short of food. The row counts for the generation, not for the climate. Endless play, scenes and a climate picked in the test menu use the first row, where nothing is changed. */
/* THE SWITCH FOR THE ENDING. 0: in real lives there is no strike, no choice and no fossil, the fifth generation can nest and the line goes on, as before. Only the scenes in the test menu show it. 1: the last life ends with the strike, with your partner or some days later on your own (58-parting.js, 58-impact.js, 58-waste.js, 58-fossil.js).
   On since 30 December 2026. Endless play never has it. */
const ENDING = { live: 1 };
const AS_BUILT = { prey: 1, young: 1, thin: 1, back: 1, hurt: 1, sight: 1, raid: 1, tire: 1, need: 1, starve: 1, night: 1, rain: 1, storm: 1, bolt: 1, calm: 0, stalk: 0, kin: 0, banks: 3, rival: 0, loaded: 0, grow: 1, word: '', lack: '' };
const STORY = [
  AS_BUILT,
  { ...AS_BUILT, prey: 1.5, back: .6, need: .8, starve: .5, hurt: .7, sight: .8, raid: 1.5, night: .6, rain: .5, bolt: 0, calm: 1 },
  { ...AS_BUILT, prey: 1.6, back: .6, need: .85, starve: .6, night: 2.2, storm: 1.6, bolt: 1.7, stalk: 1, grow: 1.15, word: 'The nights are colder here, and you are not alone in the dark.' },
  { ...AS_BUILT, prey: .85, stalk: 1, kin: 2, banks: 5, rival: 1, grow: 1.3, word: 'Large ones of your own kind hunt here.' },
  { ...AS_BUILT, prey: .27, young: .15, thin: .64, stalk: 1, banks: 5, loaded: 1, grow: 1.5, word: 'Little comes to you here. Watch where the others eat.', lack: 'What you find here is thin. The others eat all the same. The tyrannosaur leaves its kill at times, whoever stands at the water has caught something, scorpions sit under flat stones, and small pterosaurs nest high on the rock.' },
  { ...AS_BUILT, prey: .55, hurt: 1.15, sight: 1.2, raid: 1.5, stalk: 1, loaded: 1, grow: 1.7, word: 'There is little left to eat, and what hunts here is hungry.', lack: 'The ash has buried much. What is left gathers at the water, and where something large has died.' },
];
let sceneRow = null; // set while a scene is played
const rung = () => sceneRow || (P.play === 'endless' || TRIED ? AS_BUILT : STORY[min(P.gen || 1, STORY.length - 1)]);
const thinned = (kind, f) => rung().thin < 1 && !['scorp', 'egg', 'cegg', 'hatchling', 'cimi'].includes(kind) && f > 0 ? max(1, round(f * rung().thin)) : f;
const SCARCE = .27; // the least a level and Hard together can leave of the small prey
let easeOf = null, easeRow = null, eased = null;
function ease() {
  const h = HARD[P.level] || HARD.normal, r = rung(); if (r === AS_BUILT) return h; if (easeOf !== h || easeRow !== r) { easeOf = h; easeRow = r; eased = { ...h }; for (const k of ['prey', 'back', 'hurt', 'sight', 'raid', 'tire', 'need', 'starve']) eased[k] = h[k] * r[k]; eased.prey = max(eased.prey, min(r.prey, SCARCE)); /* on Hard two shortages do not multiply without end */ } return eased;
}
/* a new danger of this level, told once in a life and more clearly than later. True the first time */
function firstTime(id, h, t, secs = 8) { const f = 'new-' + id; if (P.flags[f] || staged) return false; P.flags[f] = 1; say(h, t, secs); return true; }
const levelName = p => p.level && p.level !== 'normal' ? HARD[p.level]?.name || '' : '';
let bornLevel = 'normal';
/* the choice above "Who hatches?" */
function drawLevels() {
  const box = $('levels'); box.textContent = ''; for (const [id, l] of Object.entries(HARD)) { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = l.name; b.setAttribute('aria-pressed', id === bornLevel); b.onclick = () => { bornLevel = id; for (const o of box.children) o.setAttribute('aria-pressed', o === b); $('levelmsg').textContent = l.what; }; box.append(b); } $('levelmsg').textContent = HARD[bornLevel].what;
}
/* changed in the pause menu: counts from now on, and for the last save too, so that going back after a death keeps it */
function setLevel(id) { P.level = id; if (id !== 'hard') delete P.flags.hardy; /* a life on Hard from its first day */ const s = readLife(slotNow); if (s) { s.p.level = id; if (id !== 'hard' && s.p.flags) delete s.p.flags.hardy; writeLife(slotNow, s); } $('s-dw').textContent = ease().what; }
