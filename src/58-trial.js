/* ───────── 17c. Trials: the test menu never touches a saved life ─────────
   Another level or climate is lived by a copy, in a place of its own beside the four slots. It stands under Saves as "Trial" until the next one replaces it.
   A scene that needs another kind of valley starts there with a second, short-lived copy, and leaving the scene leads back home.
   P.flags.from: the slot the copy was made from. */
const TRY = 5, VISIT = 6, trialNow = () => slotNow === TRY || slotNow === VISIT;
/* n: where the copy goes. change: called with it before it is kept. Returns false if the browser keeps nothing */
function copyTo(n, change, climate, news = '') {
  save(); const s = readLife(slotNow); if (!s) return false; const c = JSON.parse(JSON.stringify(s)), f = c.p.flags ||= {}; f.from = n === slotNow ? f.from : slotNow; f.tested = 1; delete f.waste; delete f.older; delete c.scene; change?.(c); writeLife(n, c);
  if (travel(n, newSeed(), 'start', news, climate)) return true; dropLife(n); if (openId === 'end') shut(); if (mode !== 'play') { mode = 'play'; hits.clear(); snd.wake(); canvas.focus(); } say('Not possible here', 'This browser keeps no saves, so there is no way to another valley.', 6); return false;
}
/* from the test menu: a copy of this life in another climate, or as another generation of the story in a valley of its level */
function tryClimate(id) { closePanel(); copyTo(TRY, null, id); }
function tryLevel(gen) { closePanel(); copyTo(TRY, c => { c.p.gen = gen; }); }
/* back to the life that the copy was made from */
function backHome() {
  const n = readLife(slotNow)?.p.flags?.from; if (openId) closePanel(); if (openId) closePanel(); shut(); if (slotNow === VISIT) { staged = null; sceneRow = null; dropLife(VISIT); } else save();
  if (readLife(n)) playLife(n); else toTitle();
}
/* scenes that need the mountain. All others find their place in the wetlands */
const needsAsh = k => !!(SCENES['The wasteland'][k] || SCENES['Stay or go'][k]) || ['erupt', 'heave', 'ashfall', 'star', 'strike', 'redsky', 'snowash'].includes(k);
/* said when a scene finds no place in this valley. The first button leads to one where it does */
function offerValley(k, name) {
  const ash = needsAsh(k), again = slotNow === VISIT; if (!again) leaveScene(); if (mode === 'title') return; hushAll();
  const stay = () => { if (again) { leaveScene(); return; } shut(); mode = 'play'; hits.clear(); snd.wake(); canvas.focus(); };
  endPanel('Not in this valley', again ? `"${name}" finds no place here either. Another valley may have one.` : ash ? `"${name}" needs the ash years. A copy of your life can go there, and your own waits here.` : `"${name}" finds no place here. A copy of your life can go to a valley that has one, and your own waits here.`, null,
    [[ash ? 'Start it in an ash valley' : 'Start it in the wetlands', () => copyTo(VISIT, c => { c.scene = k; }, ash ? 'ash' : 'wet', ash ? 'To an ash valley, only for this scene.' : 'To the wetlands, only for this scene.'), 'main'], [again ? 'Back to your life' : 'Stay here', stay, 'quiet']]);
}
