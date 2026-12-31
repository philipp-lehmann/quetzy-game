/* ───────── Goals that change with the generation ─────────
   In a story the first life learns the goals in 50-game.js. An heir begins at goal FROM, and there stands the problem of its own valley instead. Then the usual ones follow, but quietly: they show for a moment when they are new, again after `stuck` seconds without getting any further, and always in the pause menu.
   Nobody can get stuck at a problem: being grown up is always enough.
   PROBLEMS, by generation: goal number: [title, text, done]. Endless play, scenes and a climate from the test menu have none of this.
   wide: metres of open water ahead that count as wide. dry: metres of water crossed from land to land for the find. spoils: food in level 4 that others had caught, laid or guarded. */
const LEVEL = { from: 5, stuck: 240, wide: 200, dry: 300, spoils: 30 };
const lvl = () => staged ? 0 : max(0, STORY.indexOf(rung()));
const PROBLEMS = [null,
  { 8: ['Find a mate', 'Others gather on the Dancing Bar by day, beyond wide water. Rest on the islets, or climb in steady warm air first. Males have a tall crest, females a low one. Walk up and press E.', () => P.mate, 'dance'] },
  { 5: ['Get through the night', 'Something follows you here in the dark. Reach a roost before dusk, or look back often and hold Q to scare it off.', () => P.flags.lvDawn || adult()] },
  { 5: ['Too many of your own kind', () => `Large ones hunt you until your wings span ${KIN.small} m. Stay near trees or rock, run when one lands, and turn sharply in the air.`, () => span() >= KIN.small] },
  { 5: ['Where the others eat', () => `Little comes to you here. Eat at a kill, take a catch from another, or look for scorpions and for eggs on the ledges.${P.flags.lvFood ? ` ${min(LEVEL.spoils, round(P.flags.lvFood))} of ${LEVEL.spoils} food so far.` : ''}`, () => (P.flags.lvFood || 0) >= LEVEL.spoils || adult()] },
  { 5: ['Under the mountain', 'Now and then it throws out ash and stones. The animals know first: run where they run, and sit it out under cover.', () => P.flags.heaves > 0 || adult()] },
];
const GROW5 = GOALS[5];
/* the row for goal n in this generation. An heir has seen a valley before: instead of looking at landmarks it grows */
const goalAt = n => PROBLEMS[lvl()]?.[n] || (lvl() > 1 && n === 6 ? GROW5 : GOALS[n]);
const spoils = n => { if (lvl() === 4) P.flags.lvFood = (P.flags.lvFood || 0) + n; };

/* the usual goals of a later generation keep quiet */
let quietT = 0, quietOf = -1;
const quietGoal = () => lvl() > 1 && P.goal > LEVEL.from && P.goal < GOALS.length && !nest && !brood && !parting.on;
function stepLevels(dt) {
  if (mode !== 'play' && mode !== 'sleep') return; const l = lvl();
  if (quietOf !== P.goal) { quietOf = P.goal; quietT = 0; } if (quietGoal() && mode === 'play' && !talking() && (quietT += dt) > LEVEL.stuck) { quietT = 0; showT.goal = DISPLAY.goal; }
  if (l === 2 && !P.flags.lvDawn) { if (P.hour > 21 || P.hour < 3) P.flags.lvDark = 1; else if (P.flags.lvDark && P.hour > 6 && P.hour < 12) P.flags.lvDawn = 1; }
  stepAcross(dt, l);
}

/* ── wide water ── The first valley has the way across as its problem. Nothing there hunts you in the air, so it takes only time and an idea */
const over = { from: null, t: 0 }; // where you last had land below you
function stepAcross(dt, l) {
  if (P.mode !== 'air') { over.from = null; return; } if ((over.t -= dt) > 0) return; over.t = .25; const { x, z } = P.pos;
  if (heightAt(x, z) > .1) { if (over.from && over.wet && hypot(x - over.from[0], z - over.from[1]) > LEVEL.dry) find('e-across'); over.from = [x, z]; over.wet = 0; } else over.wet = 1;
  for (const [i, t] of thermals.entries()) if (t.always && !(P.flags.warm || []).includes(i) && P.lift > 1.6 && hypot(x - t.x, z - t.z) < t.R * 2) { (P.flags.warm ||= []).push(i); hint('steady', 'This warm air never stops by day. It is on your map now', 60, 4); }
  if (l !== 1 || P.flags['new-across'] || talking() || hunted() || P.goal < 3) return; for (let d = 0; d <= LEVEL.wide; d += 20) if (heightAt(x + sin(P.yaw) * d, z + cos(P.yaw) * d) > 0) return;
  firstTime('across', 'Wide water', 'It carries hardly any warm air. Go from islet to islet and rest there, or climb first where birds circle above dry ground.', 8);
}
FINDS.Events.push(FIND['e-across'] = ['e-across', 'From shore to shore', `Fly over ${LEVEL.dry} m of water without touching it.`, flier({ air: 1, fph: .4, famp: .2 }, { tilt: [-.12, -.6, -.3] })]);
