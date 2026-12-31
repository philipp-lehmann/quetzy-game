/* ───────── Test menu: place animals nearby ─────────
   One button for each animal. It appears in front of you, or in the nearest water that suits it, and the menu closes so that you see it.
   Placed animals belong to nobody's herd. They are never saved, and gone with the next life or a reload.
   New kinds need nothing here: large ones come from HERDS, small ones from SMALL. A kind with a habit of its own can have an entry in HABITAT, ANGRY or NEAR.
   far: metres in front of you: small animals, and large ones as [at least, more for each metre of length, at most]. angry: the same for angry ones, so that a charge reaches you. reach: how far to look for a place, small and large. */
const NEAR_YOU = { small: 11, far: [16, 2.6, 60], angry: 22, reach: [110, 190] };
const placing = { angry: false, bring: false }, placed = [];
const drySmall = (x, z, h) => h > .45 && h < 300;
/* where each small animal can stand or swim */
const HABITAT = {
  fish: (x, z, h) => h < -.5 && h > -1, minnow: (x, z, h) => h < -.2 && h > -.6, mussel: (x, z, h) => h < -.12 && h > -.5, snail: (x, z, h) => h > -.05 && h < .45, crab: (x, z, h) => h > .02 && h < .45, turtle: (x, z, h) => h > .02 && h < .6,
  bowfin: (x, z) => waterAt(x, z, FISHES.bowfin.mud), melv: (x, z) => waterAt(x, z, FISHES.big.lake) && !inBrook(x, z),
  frog: (x, z, h) => h > .02 && h < .2 && brookBy(x, z), newt: (x, z, h) => h > -.09 && h < -.03 && inBrook(x, z),
};
const WHERE = { fish: 'open water', minnow: 'shallow water', mussel: 'shallow water', bowfin: 'muddy water', melv: 'a lake', frog: 'a small stream', newt: 'a small stream', gecko: 'a tree to climb', croc: 'water deep enough', mosa: 'deep water' };
/* the way to the water, or null if there is no stream beside this spot */
function brookBy(x, z) { for (let a = 0; a < TAU; a += TAU / 8) if (inBrook(x + sin(a) * 1.2, z + cos(a) * 1.2) && heightAt(x + sin(a) * 1.2, z + cos(a) * 1.2) < -.04) return [a]; return null; }
/* the best place: about `far` metres away and in front of you. Farther off and to the sides only if there is nothing better */
function placeSpot(far, reach, fits) {
  const all = []; for (let d = 6; d < reach; d += d < 30 ? 2 : 5) for (let i = 0, n = d < 30 ? 24 : 48; i < n; i++) { const a = i / n * TAU - PI; all.push([abs(d - far) + abs(a) * 9 + (abs(a) > 1.1 ? 12 : 0), a, d]); }
  all.sort((a, b) => a[0] - b[0]); for (const [, a, d] of all) { const x = P.pos.x + sin(camYaw + a) * d, z = P.pos.z + cos(camYaw + a) * d; if (abs(x) < PLAY && abs(z) < PLAY && fits(x, z, heightAt(x, z))) return [x, z]; } return null;
}
const everyBody = () => [...Object.values(HERDS).flatMap(h => h.list), ...raiders, ...raptors, ...peers];
/* room for a large one: nobody there, no trunk, level ground */
function hasRoom(kind, k = 1) {
  const R = bodyOf(kind).R * k, others = everyBody().filter(o => hypot(o.pos.x - P.pos.x, o.pos.z - P.pos.z) < NEAR_YOU.reach[1] + 40).map(o => [o.pos, o.kind ? bodyOf(o.kind).R * o.k : 3]);
  return (x, z) => { if (others.some(([p, r]) => hypot(p.x - x, p.z - z) < R + r + 1)) return false; let free = true; trunksNear(x, z, R + 1, () => { free = false; }); return free; };
}
const dryLand = kind => { const room = hasRoom(kind), wide = clamp(bodyOf(kind).R, 2, 8), here = max(heightAt(P.pos.x, P.pos.z), 0); return (x, z, h) => h > .5 && abs(h - here) < 14 && hypot(...gradAt(x, z, wide)) < .36 && room(x, z); };
const farFor = (kind, size = 1) => { const [lo, each, most] = NEAR_YOU.far, d = min(most, lo + each * SPEC[kind].len * size); return placing.angry ? min(d, NEAR_YOU.angry) : d; };

/* a home at x, z like the one h of its kind: all its places move there, and nothing has happened to it yet */
function homeLike(h, x, z) {
  if (Array.isArray(h)) return [x, z, ...h.slice(2).map(R => min(R, 60))]; const o = { ...h };
  for (const k in o) if (k === 'x') o.x = x; else if (k === 'z') o.z = z; else if (k === 'R') o.R = min(o.R, 60); else if (k === 'way') o.way = [[x, z]]; else if (Array.isArray(o[k])) o[k] = [x, z]; else if (typeof o[k] === 'number' && k !== 'k') o[k] = 0;
  o.placed = 1; return o;
}
/* kinds that need more than a home. Each returns the animal, already in its list */
const NEAR = {
  krito: (x, z) => { const m = makeDuck(); m.stay = [x, z, sin(camYaw + PI / 2), cos(camYaw + PI / 2)]; settle(m); ducks.list.push(m); return m; },
  troo: (x, z) => { const h = HERDS.troo, g = { home: [x, z], mid: [x, z], t: 40, up: 0, wait: 0, angry: 0, shy: 0, placed: 1 }, r = makeTroo(g); packs.push(g); h.list.push(r); return r; },
  mon: (x, z) => { const r = makeLizard(x, z, { x, z, R: 60 }); lizards.push(r); return r; },
};
const herdSpec = k => k === 'trio' ? 'alamo' : k;
/* what makes each kind angry, for those that can be */
const ANGRY = {
  rex: r => { charge(r); }, toro: r => { r.mode = 'charge'; r.t = 5; snd.growl(.7); }, alamo: r => { if (bull) calmHerd(); enrage(r); }, pachy: r => { r.angry = PACHY.angry; r.cool = 0; },
  croc: r => { r.mode = 'creep'; r.stuck = 0; r.t = 25; r.cool = 0; r.heard = 10; }, troo: r => { r.pack.angry = PACK.gang * 2; r.pack.wait = 0; }, salta: r => { closeRanks(r.group, 1); }, sauro: r => { r.mode = 'rush'; r.wind = .45; r.left = 7; snd.rasp(1); },
  krito: m => { m.mode = 'alarm'; m.wait = .6; m.line = atan2(P.pos.x - m.pos.x, P.pos.z - m.pos.z); snd.honk(1); },
};
/* calm ones leave you alone for a while, as far as their kind allows */
function soothe(r) { r.cool = max(r.cool || 0, 45); if (r.mode === 'charge' || r.mode === 'stalk') r.mode = 'roam'; }
const say1 = (k, n) => popup(`${n}: no ${WHERE[k] || 'open ground'} close to you`);
/* turns the camera to it, a little to one side so that you don't stand in the way, and shows it from the side */
function present(r, x, z) { const a = atan2(x - P.pos.x, z - P.pos.z); camYaw = a - .2; if (r) { r.yaw = placing.angry ? a + PI : a + PI / 2; r.v = 0; } }
const crocWater = () => { const room = hasRoom('croc'); return (x, z, h) => h < -.35 && h > -1.9 && !inShallows(x, z) && room(x, z); };
/* one that comes for you needs water to swim in until it is close enough to lunge */
const swimsUp = fits => (x, z, h) => { if (!fits(x, z, h)) return false; const dx = P.pos.x - x, dz = P.pos.z - z, d = hypot(dx, dz); for (let s = 1; s < d - 5; s++) if (heightAt(x + dx / d * s, z + dz / d * s) > -.14 || inShallows(x + dx / d * s, z + dz / d * s)) return false; return true; };

function placeLarge(k) {
  const h = HERDS[k], kind = herdSpec(k), far = farFor(kind, k === 'trio' ? .3 : 1), at = (k === 'croc' && placing.angry && placeSpot(far, 60, swimsUp(crocWater()))) || placeSpot(far, NEAR_YOU.reach[1], k === 'croc' ? crocWater() : dryLand(kind)); if (!at) { say1(k, h.n); return null; }
  herdInfo(); const [x, z] = at; let r;
  if (placing.bring) {
    r = h.list.filter(o => !o.gone && !o.dead).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]; if (!r) { popup(`${h.n}: none in this valley. Add one instead`); return null; }
    r.nap = r.sip = r.kill = r.meal = 0; if (r.tgt) r.tgt = [x, z]; if (r.body) r.body.fresh = 1;
  } else { r = NEAR[k] ? NEAR[k](x, z) : null; if (!r) { r = h.make(homeLike(h.homes[0] || [x, z], x, z)); if (Array.isArray(r.home)) r.home = homeLike(r.home, x, z); if (r.off) r.off = [0, 0]; if (r.tgt) r.tgt = [x, z]; h.list.push(r); } r.placed = 1; placed.push(r); }
  r.pos.set(x, heightAt(x, z), z); r.was = r.feet = null; r.posed = 0; present(r, x, z); if (r.body) r.body.yaw = r.yaw; if (placing.angry && ANGRY[k]) ANGRY[k](r); else soothe(r); return r;
}
/* the hunters and the others of your kind, who have no herd */
const LONE = {
  sauro: ['Raptor', () => { const at = placeSpot(18, NEAR_YOU.reach[1], dryLand('sauro')); if (!at) return null; const r = put(new Dino('sauro', rand(.92, 1.08)), ...at); Object.assign(r, { mode: 'shadow', hp: 2, flee: 0, t: rand(70, 110), cool: 6, a: camYaw, bites: 0, open: 0, stare: 0, side: pick([-1, 1]) }); raptors.push(r); if (light < .45 || homeSafe(P.pos.x, P.pos.z)) setTimeout(() => popup(light < .45 ? 'Raptors only stay by day' : 'Raptors leave this place alone'), 900); return r; }],
  mosa: ['River mosasaur', () => {
    let best = null, low = NEAR_YOU.reach[1]; for (const pool of deepPools()) for (const c of pool) { const d = hypot(c[0] - P.pos.x, c[1] - P.pos.z); if (d < low) { low = d; best = [pool, c]; } } if (!best) return null; const [pool, [x, z]] = best, r = new Mosasaur(pool); r.pos.set(x, -1.2, z); r.tgt = [x, z]; r.roll = 2.4; r.t = 20; mosas.push(r); return r; }],
  m: ['Quetzalcoatlus, male', () => addKin('m')], f: ['Quetzalcoatlus, female', () => addKin('f')],
};
function addKin(sex) {
  const at = placeSpot(24, NEAR_YOU.reach[1], dryLand('troo')); if (!at) return null; const B = SEX[sex].bodies, m = new Quetz({ sex, crest: pick(['#f08a24', '#d92f6a', '#f2c230', '#2f9fb0']), body: pick(B), marks: newMarks() }), k = rollMax() / SPAN;
  const q = { m, k, sex, pos: V3(at[0], heightAt(...at) + m.hs * k, at[1]), yaw: 0, bank: 0, vy: 0, v: 0, mode: 'ground', site: 'call', came: 1, t: rand(120, 180), coy: 0, call: 3, spot: null, th: pick(thermals) }; peers.push(q); return q;
}
function placeLone(k) { const [n, make] = LONE[k], r = make(); if (!r) { say1(k, n); return null; } r.placed = 1; placed.push(r); present(r, r.pos.x, r.pos.z); if (placing.angry && ANGRY[k]) ANGRY[k](r); return r; }

function placeSmall(k) {
  const n = SMALL[k]; let c = null;
  if (k === 'gecko') { c = addGecko(true); if (c) { const to = atan2(P.pos.z - c.tree.m[14], P.pos.x - c.tree.m[12]); let off = 9; for (let a = 0; a < TAU; a += .2) { const o = { tree: c.tree, a }, e = abs(angDiff(to, atan2(geckoOut(o, 2), geckoOut(o, 0)))); if (e < off) { off = e; c.a = a; } } c.h = min(c.tree.top, 1.2); seatGecko(c); } }
  else {
    const at = placeSpot(NEAR_YOU.small, NEAR_YOU.reach[0], HABITAT[k] || (k === 'pachy' || k === 'hatchling' ? (x, z, h) => drySmall(x, z, h) && hypot(...gradAt(x, z, 2)) < .5 : drySmall)); if (!at) { say1(k, n); return null; } const [x, z] = at;
    if (k === 'pachy') c = addYoung({ home: at, wait: 0 }, x, z);
    else if (k === 'hatchling') { c = newHatchling({ x, z, kind: 'alamo', k: .062, id: 'alone' }, at); }
    else if (k === 'minnow') { const shoal = {}; for (let i = 0; i < 6; i++) { const X = x + rand(-1, 1), Z = z + rand(-1, 1); if (heightAt(X, Z) < -.1) { const o = addCritter(k, X, Z, shoal); o.placed = 1; placed.push(o); } } c = addCritter(k, x, z, shoal); }
    else c = addCritter(k, x, z); if (k === 'frog') c.yaw = c.home = brookBy(x, z)[0];
  }
  if (!c) { say1(k, n); return null; } c.placed = 1; placed.push(c); camYaw = atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z) - .2; return c;
}

/* takes them all away again, wherever they have got to. Your mate stays */
function clearPlaced() {
  const lists = [...Object.values(HERDS).map(h => [h.list, h.drop || drop]), [raiders, drop], [raptors, drop], [peers, q => q.m.dispose()], [mosas, r => { scene.remove(r.g); r.f.geo.dispose(); }]]; let n = 0;
  for (const r of placed) { if (r === P.mateQ || r === dance?.q || r === dance?.rival) continue; if (critters.includes(r)) { if (!r.caught) { r.gone = 1; n++; } continue; } for (const [l, away] of lists) { const i = l.indexOf(r); if (i >= 0) { l.splice(i, 1); away(r); n++; break; } } }
  placed.length = 0; for (let i = packs.length - 1; i >= 0; i--) if (packs[i].placed) packs.splice(i, 1); if (bull?.gone) calmHerd(); return n;
}

/* the page in the test menu */
TESTS['Place nearby'] = drawPlacing;
{ const { Valley, You, ...rest } = TEST_TABS; for (const k in TEST_TABS) delete TEST_TABS[k]; Object.assign(TEST_TABS, { Valley, You, Place: ['Place nearby'] }, rest); }
TEST_WORD.Place = 'Pick an animal. The menu closes and it stands in front of you, or in the nearest water. Placed animals are not saved.';
function drawPlacing(box) {
  const row = (title, list) => { const s = document.createElement('section'), h = document.createElement('h3'), d = document.createElement('div'); s.className = 'places'; h.textContent = title; d.className = 'row'; s.append(h, d); for (const [n, fn, on, off] of list) { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = n; if (on !== undefined && on !== null) b.setAttribute('aria-pressed', on); b.disabled = !!off; b.onclick = fn; d.append(b); } box.append(s); };
  const set = (k, v, i) => () => { placing[k] = v; turnTo('test', 'Place'); box.querySelectorAll('.places')[k === 'angry' ? 1 : 0]?.querySelectorAll('button')[i]?.focus(); }, go = fn => () => { closePanel(); if (mode === 'sleep') wake(''); fn(); }, tame = k => placing.angry && !ANGRY[k];
  row('Large animals', [['Add a new one', set('bring', false, 0), !placing.bring], ['Bring the nearest one', set('bring', true, 1), placing.bring]]); row('Mood', [['Calm', set('angry', false, 0), !placing.angry], ['Angry', set('angry', true, 1), placing.angry]]);
  row('Which one', [...Object.keys(HERDS).map(k => [HERDS[k].n, go(() => placeLarge(k)), null, tame(k)]), ...Object.keys(LONE).map(k => [LONE[k][0], go(() => placeLone(k)), null, placing.bring || tame(k)])]);
  row('Small animals', Object.keys(SMALL).map(k => [SMALL[k], go(() => placeSmall(k))]));
  row('Tidy up', [['Remove placed animals', () => { const n = clearPlaced(); closePanel(); popup(n ? `${n} taken away` : 'Nothing to take away'); }, null, !placed.length]]);
}
