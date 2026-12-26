/* ───────── How much there is to eat ─────────
   A place feeds you once, then it needs time. So you move on instead of standing in one good spot.
   prey: share of small animals once you have grown a little. floor: the least of it in a hard climate, so that dry and ash valleys stay possible. young: size (0 to 1) up to which the valley is as full as it can be, for the first meals of a hatchling.
   spot: metres around a catch where fewer new ones come. empty: food taken there until none come. back: seconds until half of it is there again. Herds, eggs, pachycephalosaurs and carcasses have their own rules. */
const FORAGE = { prey: .38, floor: .3, young: [.02, .12], spot: 75, empty: 30, back: 240, own: ['hatchling', 'pachy'] };
const taken = [];
const leanOf = (k, c) => FORAGE.own.includes(k) ? c : lerp(c, max(min(c, FORAGE.floor * sqrt(ease().prey)), c * FORAGE.prey * ease().prey), smooth(...FORAGE.young, P.grow)); // on Hard the least is lower too, but not by as much
function foraged(c, f) { poached(c); if (KIND[c.kind].f && c.kind !== 'egg' && c.kind !== 'cegg' && !c.dino) taken.push({ x: c.pos.x, z: c.pos.z, f }); if (taken.length > 40) taken.shift(); }
/* 0: untouched, 1: nothing new comes here for now */
function emptied(x, z) { let s = 0; for (const t of taken) s += t.f * (1 - smooth(FORAGE.spot * .6, FORAGE.spot, hypot(t.x - x, t.z - z))); return clamp(s / FORAGE.empty) * smooth(...FORAGE.young, P.grow); }
function stepForage(dt) {
  const k = .5 ** (dt / FORAGE.back / ease().back); for (let i = taken.length - 1; i >= 0; i--) if ((taken[i].f *= k) < .4) taken.splice(i, 1);
  if (P.mode === 'ground' && mode === 'play' && P.food < 55 && emptied(P.pos.x, P.pos.z) > .75) hint('empty', 'Little is left here. Try another place, it fills up again.', 240);
}
