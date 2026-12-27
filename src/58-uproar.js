/* ───────── Alarm spreads ─────────
   A loud noise is not only heard by whoever hunts you. It wakes sleeping herds, sets off the duckbills and the bird colony, and makes hunters look up. One can set off the next.
   A herd of Torosaurus that has been woken goes for the small hunters around it. So a noise in the right place can rid you of a pack.
   A new noise needs a line in UPROAR and a call to `uproar`. The numbers are metres, 0 means that this one does not care:
   wake: sleeping herds get up. run: the duckbills stampede. birds: the colony rises. pack: troodontids wake, or run from it if it is in `flight`. hark: hunters after you stop and look that way. prey: small animals run.
   listen: seconds a hunter looks. deaf: seconds until the same one falls for it again. cool: seconds a raptor waits after that. angry: seconds a woken Torosaurus looks for somebody to chase. chase: metres at which it takes on a small hunter. scatter: metres at which the others run once one has been hit. still: nobody looks for somebody to chase. */
const UPROAR = {
  crack: { wake: 34, run: 24, birds: 40, pack: 40, hark: 38, prey: 0 },
  call: { wake: 45, run: 0, birds: 0, pack: 50, hark: 0, prey: 0 },
  roar: { wake: 100, run: 0, birds: 90, pack: 90, hark: 0, prey: 30, flight: 1 },
  stampede: { wake: 110, run: 0, birds: 110, pack: 70, hark: 60, prey: 40, flight: 1 },
  heave: { wake: 260, run: 260, birds: 0, pack: 260, hark: 0, prey: 0, flight: 1, still: 1 }, // the mountain (53-ashfall.js)
  colony: { wake: 90, run: 60, birds: 0, pack: 90, hark: 75, prey: 0 },
};
const HARK = { listen: 3.6, deaf: 25, cool: 12, angry: 14, chase: 32, scatter: 32 };
function uproar(kind, x, z) {
  if (mode === 'title') return; const U = UPROAR[kind], within = (o, R) => R > 0 && hypot(o.pos.x - x, o.pos.z - z) < R;
  for (const l of [toros, alamos, pachys, nodos, ...Object.values(titans)]) for (const r of l) if (within(r, U.wake)) { if (r.abed || r.doze > 0) r.woke = max(r.woke || 0, rand(...NIGHT.up)); r.ear = [x, z]; if (r.kind === 'toro' && r.k > .7 && !U.still) { r.roused = HARK.angry; r.look = 0; } }
  for (const g of packs) if (ofPack(g).some(r => within(r, U.pack))) { if (U.flight) breakUp(g); else alarm(g, 12); }
  for (const l of [raptors, raiders, troos]) for (const r of l) if (within(r, U.hark) && !(r.deaf > G.uTime.value)) Object.assign(r, { hark: HARK.listen + rand(-.4, .4), harkAt: [x, z], deaf: G.uTime.value + HARK.deaf });
  if (U.prey) for (const c of critters) if (!c.lies && !c.caught && !KIND[c.kind].still && within(c, U.prey)) c.aware = 2;
  if (U.birds && colony && hypot(colony.x - x, colony.z - z) < U.birds + BIRDS.R) flush(x, z, 'noise');
  if (U.run) startle(x, z, U.run, 1);
}
/* true while a hunter looks to where the noise came from. after(): when it turns to you again */
function harks(r, dt, after) {
  if (!(r.hark > 0) || r.flee > 0 || r.egg || r.mode === 'leave' || r.mode === 'flee') { r.hark = 0; return false; } const p = r.pos, near = hypot(P.pos.x - p.x, P.pos.z - p.z) < 60, foe = P.hp > 0 && near && afterYou(r) && P.grow < .6; r.hark -= dt; if (r.doze > 0) rise(r, dt);
  r.v = damp(r.v, 0, 9, dt); r.yaw += clamp(angDiff(r.yaw, atan2(r.harkAt[0] - p.x, r.harkAt[1] - p.z)), -1, 1) * 6 * dt; r.np = damp(r.np, .4, 9, dt); r.ny = damp(r.ny, .12 * sin(r.tm * 5), 5, dt); if (foe) { find('e-hark'); note('uproar'); }
  if (r.hark <= 0) { r.ny = 0; after?.(); } return true;
}
/* somebody small for a woken Torosaurus to chase */
const intruder = r => [...raiders, ...troos, ...raptors].find(o => !o.dead && !(o.flee > 0) && o.mode !== 'flee' && hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z) < HARK.chase && toros.filter(t => t.foe === o).length < 1);
/* it has hit one: the rest have seen enough */
function scareRest(v) { if (afterYou(v) || raiders.length) { find('e-wake'); note('uproar'); } for (const l of [raiders, troos, raptors]) for (const o of l) if (o !== v && !o.dead && hypot(o.pos.x - v.pos.x, o.pos.z - v.pos.z) < HARK.scatter) { o.hark = 0; o.flee = max(o.flee, 7); if (l === raiders) o.t = max(o.t, 25); } }
/* its place in the book */
NOTES.uproar = ['Listening to others', 'Marine iguanas on Galápagos have no voice of their own, but they watch out when a mockingbird sounds its alarm about a hawk. Many animals of today listen to the alarm of others in this way. That the animals of this valley did is likely, but no fossil shows it. That a sleepy Torosaurus goes for whoever stands closest is a guess.', 'iguana'];
LINK.iguana = ['Vitousek et al. 2007 on iguanas and mockingbirds', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2391237/'];
FINDS.Events.push(FIND['e-wake'] = ['e-wake', 'Wake-up call', 'Wake a Torosaurus herd, so that it deals with the hunters around you.', group([animal('toro', { np: -.3 }), 0, 0, 0], [animal('troo', { np: .3 }), .4, 0, 4.4, .6])], FIND['e-hark'] = ['e-hark', 'What was that?', 'Distract a hunter that is after you with a noise.', animal('troo', { np: .45, jaw: .2 })]);
