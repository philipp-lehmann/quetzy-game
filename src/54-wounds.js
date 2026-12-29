/* ───────── Limping, and a strained wing ─────────
   Every bite, kick or hard landing leaves a limp for a while. A real crash (ground, cliff or tree) also strains a wing: no launching and
   no flapping until it has healed. Both are short, heal faster while you stand still, and fastest asleep. Neither is saved. */
const WOUND = { limpAt: 8, wingAt: 25, still: 2.5, asleep: 10 }; // damage before the difficulty is counted
function wound(d, how) {
  const lv = ease(), crash = how === 'crash'; if (how === 'bolt') return;
  if (d >= WOUND.limpAt && lv.limp) { const t = clamp(6 + d * .4, 9, 32) * lv.limp; if (!(P.limp > t)) P.limp = t; P.lameS = P.lame > .2 ? P.lameS : pick([-1, 1]); }
  if (crash && d >= WOUND.wingAt && lv.wing) { markBreak(); const t = clamp(12 + d * .4, 22, 42) * lv.wing; if (!(P.wing > t)) P.wing = P.wingT = t; P.limp = max(P.limp, P.wing); P.told = 0; }
}
function stepWounds(dt) {
  const asleep = mode === 'sleep', heal = dt * (asleep ? WOUND.asleep : P.mode === 'ground' && P.gs < .25 ? WOUND.still : 1), had = P.wing > 0; P.limp = max(0, P.limp - heal); P.wing = max(0, P.wing - heal); P.lame = damp(P.lame, P.limp > 0 ? smooth(0, 8, P.limp) * .5 + .5 : 0, 3, dt);
  if (had && !P.wing) { popup('Your wing carries you again'); snd.flap(.6); }
  if (P.wing > 0 && !P.told && mode === 'play') { P.told = 1; if (!P.flags.strained) { P.flags.strained = 1; say('Wing strained', P.mode === 'air' ? 'You can glide but not flap. Look for a soft place to land.' : 'You cannot launch for a while. Stand still or sleep, and it heals faster.', 6); } else say('Wing strained', P.mode === 'air' ? 'Glide down.' : 'Rest a little.', 3); }
}
const strained = () => { if (!(P.wing > 0)) return false; hint('wing', P.mode === 'air' ? 'Wing strained. You can only glide.' : P.gs < .25 ? 'Wing strained. It is healing.' : 'Wing strained. Stand still to heal faster.', 4); return true; };
