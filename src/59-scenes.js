/* ───────── Test menu: scenes ─────────
   One button for each situation in the game, so that it can be tried without waiting for it.
   A scene borrows your animal. The life is saved first, and nothing that happens in a scene is saved: not the size, not a death, not what you find. "Back to your life" reads the save again.
   A new scene needs one entry in SCENES: name, what to try, the wingspan (0 to 1), the hour, and what to set up. The setup returns false if this valley has no place for it. */
const SCENES = {
  Food: {
    fish: ['Small fish scatter', 'Strike into the shoal. The rest should dart away.', .5, 10, () => atWater([-.55, -.25]) && placeSmall('minnow')],
    turtle: ['Turtle and rock', 'Peck it open, or hold strike, fly up and drop it on the rock.', 1, 10, () => { const s = [...slabs].filter(s => heightAt(s.x, s.z) > .4 && !siteSafe(s.x, s.z)).sort((a, b) => b.r - a.r)[0]; if (!s) return false; standAt(...dryBy(s.x, s.z, s.r + 9), [s.x, s.z]); return ahead1('turtle', 5); }],
    carry: ['Food in your bill', 'Take off with it, let it go, take it up again, or hold the action to swallow it.', 1, 10, () => { standAt(...openSpot(PLACES.start.x, PLACES.start.z, 40)); const c = ahead1('melv', 3); carry(c); return c; }],
    kill: ['A Tyrannosaurus at its kill', 'Wait until it walks off, eat, and leave before it is back.', .8, 9, () => { P.pos.set(9e3, 0, 9e3); for (let i = 0; i < 25; i++) { newCarcass(); const c = carcass.d.pos; let trees = 0; trunksNear(c.x, c.z, 60, () => { trees++; }); if (trees < 3 && bioAt(c.x, c.z, 1) < .35) break; } const c = carcass.d.pos; standAt(...dryBy(c.x, c.z, 62), [c.x, c.z]); return true; }],
  },
  Hunters: {
    rex: ['Tyrannosaurus attacks', 'Run, launch and get away.', .7, 10, () => open1() && angry(() => placeLarge('rex'))],
    towater: ['Fliers show the way to the water', 'You are thirsty. Watch where the small ones fly, and follow them.', .12, 10, () => { for (let i = 0; i < 6000; i++) { const x = rand(-1500, 1500), z = rand(-1500, 1500), h = heightAt(x, z); if (h < 2.5 || h > 40 || bioAt(x, z, 0) > .25 || groundAt(x, z)) continue; const w = waterNear(x, z); if (!w || w.d < 130 || w.d > 300 || [0, 1, 2, 3, 4, 5].some(i => abs(heightAt(x + sin(i) * 25, z + cos(i) * 25) - h) > 4)) continue; standAt(x, z, [w.x, w.z]); camYaw = P.yaw + .2; P.water = 25; guide.on = false; guide.wait = 1; return true; } return false; }],
    croc: ['Crocodilian at the bank', 'It creeps up on you. Leave the water\'s edge in time.', .5, 10, () => atWater([-1.8, -.4], [4, 5]) && angry(() => placeLarge('croc'))],
    mosa: ['River mosasaur', 'You are swimming in its water. Reach the shallows, or launch, before the wake arrives.', .8, 10, () => { const pool = deepPools()[0], r = mosas[0]; if (!pool || !r) return false; const c = pool.find(c => heightAt(...c) < -MOSA.deep), o = pool.filter(o => { const d = hypot(o[0] - c[0], o[1] - c[1]); return d > 40 && d < 75; })[0]; if (!o) return false; standAt(...c, o); P.invul = 1; r.pool = pool; r.pos.set(o[0], -1.2, o[1]); r.tgt = o; r.mode = 'roam'; r.cool = 0; r.t = 30; return true; }],
    raptor: ['Raptor by day', 'It circles you before it attacks. Drive it off or launch.', .6, 11, () => open1() && angry(() => placeLone('sauro'))],
    hark: ['Birds against a raptor', 'A raptor is behind you. Run towards the birds: when they go up, it looks away.', .3, 11, () => { if (!settled()) return false; standAt(...dryBy(colony.x, colony.z, 48), [colony.x, colony.z]); P.flags.hunted = 0; if (!angry(() => placeLone('sauro'))) return false; standAt(P.pos.x, P.pos.z, [colony.x, colony.z]); const r = raptors[0], a = P.yaw + PI; put(r, P.pos.x + sin(a) * 19, P.pos.z + cos(a) * 19); r.yaw = P.yaw; return true; }],
    drive: ['Food on the run', 'A raptor hides in the ferns. Small animals run from it, towards you. Catch one.', .35, 11, () => { if (!open1() || !placeLone('sauro')) return false; const r = raptors[0], a = P.yaw; put(r, P.pos.x + sin(a) * 22, P.pos.z + cos(a) * 22); Object.assign(r, { mode: 'shadow', a: a, cool: 20, burst: .8, bursts: 0, yaw: a + PI, t: 60 }); for (const c of critters) c.driven = 0; return true; }],
    pack: ['Angry troodontid pack', 'Strike back or take off.', .3, 9, () => open1() && angry(() => gang(4))],
    cross: ['Drink beside a crocodilian', 'You carry a fish. Drop it at the edge of the water, move along the bank, and drink while it eats.', .5, 10, () => { if (!atWater([-1.8, -.4], [4, 5])) return false; const r = placeLarge('croc'); if (!r) return false; r.cool = 14; P.water = 35; carry(ahead1('melv', 3)); return true; }],
    share: ['Shake off a pack', 'They want what you carry. Let it go, and leave while they eat.', .2, 9, () => { if (!open1() || !gang(3)) return false; carry(ahead1('fish', 2)); if (P.shell.c.food < 8) P.shell.c.food = 8; return true; }],
    scorp: ['A scorpion at night', 'Small as you are, its sting kills. Hold C to stalk round behind it, then click to strike.', .17, 22.5, () => { if (!dens.length) return false; const d = pick(dens); standAt(...dryBy(d.x, d.z, 7), [d.x, d.z]); return true; }],
    stung: ['Stung by a scorpion', 'Reach water within a minute, then rest.', .17, 15, () => { if (!dens.length) return false; const d = pick(dens), w = waterBy(d.x, d.z, SCORP.water + 14); standAt(d.x, d.z + 2, w); P.invul = 0; const c = addCritter('scorp', d.x, d.z); c.den = d; d.c = c; dressScorp(c); c.out = 1; scorpSting(c); return true; }],
    eyes: ['Eyes in the dark', 'A pack circles you at night. Look for the shine of their eyes, then get away.', .6, 23, () => { if (!open1() || !gang(4)) return false; for (let i = 0; i < 3; i++) { const r = packHunter(); if (r) { r.t = 12 + i * 3; raiders.push(r); } } return true; }],
  },
  'Plant-eaters': {
    alamo: ['Angry Alamosaurus', 'Keep away from its feet and its tail.', 1, 10, () => open1() && angry(() => placeLarge('alamo'))],
    horns: ['Lead it to the horns', 'A tyrannosaur is behind you. Run past the Torosaurus herd and let them deal with it.', .7, 10, () => herdAhead()],
    feet: ['Let the giant do it', 'A pack and an angry Alamosaurus. Make sure its foot lands on them, not on you.', .4, 10, () => { if (!open1()) return false; const r = angry(() => placeLarge('alamo')); if (!r) return false; angry(() => gang(3)); P.invul = 2; return true; }],
    warn: ['The herd sees it first', 'The herd looks past you. A tyrannosaur creeps up from behind. Get away before it charges.', .7, 10, () => herdWarns()],
    toro: ['Torosaurus charges', 'Step aside, or launch.', .8, 10, () => open1() && angry(() => placeLarge('toro'))],
    wake: ['Wake-up call', 'A pack circles you, and Torosaurus sleep close by. Peck at the turtle: the noise wakes the herd.', .35, 22.5, () => { if (!sceneOf('beds')[4]()) return false; const s = toros.filter(o => o.asleep || o.doze > 0).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]; if (s) standAt(...dryBy(s.pos.x, s.pos.z, 17), [s.pos.x, s.pos.z]); const c = ahead1('turtle', 2.2); c.shut = PECK.shut; c.hits = 0; c.m.geometry = small.shut0; for (let i = 0; i < 3; i++) { const [x, z] = dryBy(P.pos.x, P.pos.z, 15 + i), r = Object.assign(put(new Dino('troo', rand(.95, 1.15)), x, z), { hp: 1, flee: 0, t: 14 + i * 2, a: rand(TAU), placed: 1 }); raiders.push(r); placed.push(r); } P.invul = 3; return true; }],
    beds: ['A sleeping huddle', 'Creep between them. If you walk or run, the one on watch wakes the rest.', .6, 22.5, () => { const h = toros[0]?.home; if (!h) return false; const all = toros.filter(o => o.home[0] === h[0] && o.home[1] === h[1]), bed = bedNear('toro' + h, ...h, 45, 9), old = all.filter(o => o.k > .7), kids = all.filter(o => o.k <= .7); all.forEach(r => { const kid = r.k <= .7, l = kid ? kids : old; laid(r, huddle(l.indexOf(r), old.length, bed, NIGHT.flank.toro, kid)); }); standAt(...dryBy(...bed, 24), bed); return true; }],
    giants: ['Sleeping giants', 'The Alamosaurus herd lies in a round, one on watch.', .6, 22.5, () => { const h = alamos[0]?.herd; if (!h) return false; const list = alamos.filter(o => o.herd === h), bed = bedNear('alamo', h.x, h.z, 80, 24); [h.x, h.z] = bed; list.forEach((r, i) => laid(r, placeIn(i, list.length, bed, NIGHT.round * max(1, list.length / 5)))); standAt(...dryBy(...bed, 55), bed); return true; }],
  },
  'Others of your kind': {
    owner: ['Trespass on a bank', 'You are small, and the owner wants you gone. Leave before it attacks.', .25, 10, () => onBank()],
    drive: ['Take over a bank', 'You are full grown. Hold call and choose the scare call to drive the owner off.', 1, 10, () => onBank()],
    court: ['Find a mate', 'Bow to it and mirror its dance.', 1, 10, () => suitorBy(11)],
    gift: ['Food for courtship', 'You carry a fish. Give it to the other one and see how it answers.', 1, 10, () => { if (!suitorBy(9)) return false; const c = ahead1('melv', 3); carry(c); return c; }],
    rival: ['A rival at the dance', 'Stand tall, and answer when he swings his head.', 1, 10, () => { P.sex = 'm'; relook(); const q = suitorBy(9), r = peers.find(o => o !== q && o.sex === 'm' && !o.mated && !o.land) || peers.find(o => o !== q && o.sex === 'm'); if (!q || !r) return false; P.flags.rival = 1; startDuel(q, r); return true; }],
  },
  'The wetlands': {
    across: ['Wide water', 'Reach the Dancing Bar on the other side. Rest on the islets, or climb in the steady warm air first.', .7, 11, () => { sceneRow = STORY[1]; return farShore(); }],
  },
  'The green valley': {
    thunder: ['A thunderstorm in the green valley', 'It builds up over the valley. Lightning strikes what flies high, so stay low, and get out of the rain.', .4, 16, () => { sceneRow = STORY[2]; if (!open1()) return false; Object.assign(weather, { kind: 1, storm: .2, rain: 0, next: 150, bolt: 3 }); return true; }],
    stalked: ['Followed in the dark', 'Listen, and look around for eyes. Scare them off with Q before they come, launch, or reach a roost.', .3, 22, () => { sceneRow = STORY[2]; return !!open1() && startStalk('troo'); }],
  },
  'The first drought': {
    kinwalk: ['Hunted by your own kind', 'A large one circles above you, lands and comes on foot. Run to the trees, or launch before it is close.', .15, 11, () => { sceneRow = STORY[3]; return !!open1() && startKin(); }],
    kinfly: ['Chased in the air', 'A large one is behind you. Turn sharply when it dives, or land under trees.', .2, 11, () => { sceneRow = STORY[3]; const c = PLACES.start; return aloft(c.x + 420, c.z + 60, 90) && startKin(); }],
    strongm: ['A strong rival, as a male', 'He is larger than you. Stand tall while he rests, and answer when he swings his head.', 1, 10, () => strongRival('m')],
    strongf: ['A strong rival, as a female', 'She is larger than you. Stand tall while she rests, and answer when she swings her head.', 1, 10, () => strongRival('f')],
  },
  'The drylands': {
    robbill: ['Rob a loaded bill', 'The owner of this bank has a fish. Come from the side and strike, or hold Q so that it drops it. Then get off its bank.', .3, 10, () => atBill()],
    robjaws: ['A thief with a catch', 'A troodontid runs past with food in its jaws. Strike from behind, or scare it with Q.', .1, 10, () => { sceneRow = STORY[4]; return !!open1() && sendCarrier(); }],
    dryday: ['A day in the drylands', 'You are hungry and little comes to you. Find out where the others eat.', .15, 7, () => { sceneRow = STORY[4]; const s = PLACES.start; standAt(...openSpot(s.x + 90, s.z, 60)); P.food = 40; P.water = 60; passT = 25; return true; }],
  },
  'The neighbour in the burrow': {
    meet: ['Someone looks out', 'A small mammal lives in the hole in front of you. Stand still and wait.', .1, 9, () => neighbour(0, 11)],
    beside: ['It trusts you', 'Stay where you are. It comes out and eats beside you.', .35, 9, () => { if (!neighbour(1, 9)) return false; notes.add('cimi'); const c = ahead1('minnow', 3); layIt(c); return true; }],
    sees: ['It hears them first', 'Night, and it is out with you. Watch what it does. Troodontids are on their way.', .35, 22.5, () => { if (!neighbour(1, 9)) return false; notes.add('cimi'); Object.assign(burrow.c, { m2: 'out', slide: 1, off: false, tgt: null, t: 3 }); const a = P.yaw + 2.4, [x, z] = [P.pos.x + sin(a) * 165, P.pos.z + cos(a) * 165]; for (const s of [-2, 2]) raiders.push(Object.assign(put(new Dino('troo', rand(.95, 1.1)), x + s, z + s), { hp: 1, flee: 0, t: 26 + s, a: atan2(z - P.pos.z, x - P.pos.x) })); return true; }],
  },
  'Endless play': {
    stay: ['The eggs hatch, and you stay', 'They hatch in a few seconds. The young climb out, and you may choose a step for yourself.', 1, 9, () => { endless1(); if (!clutch()) return false; nest.t = nest.T - 8; return true; }],
    seeoff: ['Task: see your young off', 'Two are left and want to fly. A raider comes for them. Stand in its way, strike it or scare it.', 1, 10, () => { const e = endless1(); if (!paired()) return false; const c = NESTS.isle, now = eggDay(); raise(4, { x: c.x + 2.5, z: c.z + 1, site: 'isle' }); e.steps = 0; const l = e.brood.all; l.forEach((y, i) => { y.st = i < 2 ? 2 : 1; y.raid = i === 2 ? 1 : 0; y.leave = now; }); e.brood.seen = 1; return true; }],
    third: ['Task: the third nest site', 'Your clutch on High Shelf hatches in a few seconds. It is the last of the three places.', 1, 10, () => { const e = endless1({ seen: 1 }); Object.assign(e.sites, { isle: 1, shore: 1 }); const q = paired(), c = NESTS.shelf; if (!q) return false; standAt(c.x, c.z, [c.x + 5, c.z + 3]); q.pos.set(c.x + 6, heightAt(c.x + 6, c.z) + q.m.hs * q.k, c.z); q.anchor = [c.x + 6, c.z]; layEggs(); Object.assign(nest, { role: 'guard', next: 90, t: nest.T - 8 }); P.flags.raid = 1; return true; }],
    fifth: ['Task: a bank for five days', 'You held this bank for almost five days, and the owner is back. Hold call and scare it off once more.', 1, 10, () => { const e = endless1({ seen: 1, sites: 1 }); if (!onBank()) return false; const G = groundAt(P.pos.x, P.pos.z) || [...grounds].sort((a, b) => hypot(a.x - P.pos.x, a.z - P.pos.z) - hypot(b.x - P.pos.x, b.z - P.pos.z))[0]; e.banks[G.i] = { n: 3, held: HOLD.goal - .012, at: 0, free: 0 }; return true; }],
  },
  'Later in a long life': {
    grown: ['One of your young comes by', 'It is large now. It comes down near you and greets you. Answer with any call.', 1, 10, () => { const e = endless1(); if (!open1()) return false; const m = youngMarks(marksOf(P), newMarks()); return callGuest({ sex: 'm', crest: P.crest, body: pick(SEX.m.bodies), marks: m, day: eggDay() - 4, met: 0 }); }],
    feast: ['Task: a feast before the eggs', 'You carry a large catch. Give it to your mate, then nest.', 1, 10, () => { endless1({ seen: 1, sites: 1, bank: 1 }); const q = paired(); if (!q) return false; const c = ahead1('melv', 3); c.food = max(c.food, CARRY.grand); carry(c); return true; }],
    tour: ['Task: six landmarks, one flight', 'Five landmarks are behind you. The Dancing Bar lies ahead.', 1, 10, () => { endless1({ seen: 1, sites: 1, bank: 1, feast: 1 }); const p = PLACES.dance; aloft(p.x - 900, p.z + 200, 120, [p.x, p.z]); tour.clear(); for (const k of ['start', 'palm', 'needle', 'bad', 'timber']) tour.add(k); return true; }],
    trick: ['Task: a meal from the tyrannosaur', 'It feeds behind the Torosaurus herd. Make it come after you, run past the herd, then eat from its kill.', 1, 10, () => besideHerd()],
    book: ['Task: know your neighbours', 'One more animal is missing in your field book. A turtle sits right in front of you.', 1, 10, () => { endless1({ seen: 1, sites: 1, bank: 1, feast: 1, tour: 1, trick: 1 }); if (!open1()) return false; for (const f of livesHere()) if (f[0] !== 'turtle' && metHere() < bookGoal() - 1) finds.add(f[0]); finds.delete('turtle'); return ahead1('turtle', 5); }],
  },
  'Changing years': {
    yeardry: ['A dry year', 'The same valley in a drought: yellow ferns, hot days, strong warm air.', 1, 11, () => yearScene('dry')],
    yearwet: ['A wet year', 'The same valley after much rain: deep green, and small animals in the shallows.', 1, 11, () => yearScene('wet')],
    yearash: ['A year with ash in the air', 'The same valley under light ash. It passes.', 1, 11, () => yearScene('ash')],
  },
  Nest: {
    site: ['Choose a nest site', 'You are a female with a mate, on Egg Island. Scrape the ground, then lay.', 1, 10, () => { P.sex = 'f'; relook(); return paired(); }],
    own: ['Nest wherever you like', 'You are a male with a mate. Go anywhere, stand still and scrape the ground. Your mate comes and has a look.', 1, 10, () => { P.sex = 'm'; relook(); const q = paired(); if (!q || !open1()) return false; const x = P.pos.x + 9, z = P.pos.z + 5; q.pos.set(x, max(heightAt(x, z), 0) + q.m.hs * q.k, z); q.anchor = [x, z]; greetWait = 6; return true; }],
    tend: ['Look after the eggs', 'They lie almost bare. Hold E at the nest and cover them again.', 1, 10, () => { if (!clutch()) return false; nest.cover = nest.seen = .1; nest.mateT = 60; return true; }],
    gather: ['Gather for the nest', 'Twigs, ferns and sand lie close by. Pick them up with E and lay them on the rim.', 1, 10, () => { if (!clutch()) return false; nest.cover = nest.seen = .6; return true; }],
    watch: ['Swap the watch', 'Your mate is hungry. Swap at the nest: it says goodbye before it leaves.', 1, 10, () => { if (!clutch()) return false; nest.fed = .35; return true; }],
    greet: ['Your mate comes back', 'It lands, greets you and takes over. Answer with any call.', 1, 10, () => { if (!clutch()) return false; const q = P.mateQ; sendOff(); q.pos.set(nest.x + 115, heightAt(nest.x, nest.z) + 19, nest.z + 75); Object.assign(q, { up: 0, vy: 0, v: 14, yaw: atan2(-115, -75) }); camYaw = PI + q.yaw; nest.away = 0; apartT = 60; greetWait = 0; return true; }],
    raid: ['A raid on the nest', 'Troodontids come for the eggs. Help your mate.', 1, 10, () => { if (!clutch()) return false; nest.next = 1; nest.t = nest.T * .4; return true; }],
    bait: ['Bait for the raiders', 'Your mate is away and raiders come downwind. Drop your fish on their way, and they forget the eggs.', 1, 10, () => { if (!clutch()) return false; sendOff(); nest.away = 90; nest.next = 200; nest.t = nest.T * .3; const a = atan2(wind.x, wind.z); standAt(nest.x + sin(a) * 8, nest.z + cos(a) * 8); P.yaw = a; camYaw = a; carry(ahead1('melv', 3)); for (const s of [-1, 1]) { const r = Object.assign(put(new Dino('troo', 1), nest.x + sin(a + s * .1) * 74, nest.z + cos(a + s * .1) * 74), { hp: 1, flee: 0, t: 0 }); raiders.push(r); } return true; }],
    hatch: ['The eggs hatch', 'They hatch in a few seconds. Then you choose what to pass on.', 1, 10, () => { if (!clutch()) return false; nest.t = nest.T - 8; return true; }],
  },
  'Snow in the mountains': {
    snow: ['Snow on the peaks', 'Walk, run, and look back at your tracks. Take off from the ridge.', 1, 10, () => { const s = CLIMATE.ash ? null : snowSpot(); return s ? standAt(...s, snowView(s)) : false; }],
    snowland: ['A soft landing', 'White ground ahead. Come down in it.', 1, 9, () => { const s = CLIMATE.ash ? null : snowSpot(); if (!s) return false; const to = snowView(s), a = atan2(to[0] - s[0], to[1] - s[1]); return aloft(s[0] + sin(a) * 170, s[1] + cos(a) * 170, heightAt(...s) + 35, s); }],
    snowtrack: ['Somebody was here', 'Follow the tracks in the snow.', 1, 16.5, () => { const s = CLIMATE.ash ? null : snowSpot(), t = s && strangeTrail(...s, 6); if (!t) return false; const a = atan2(t.x - t.x0, t.z - t.z0); return standAt(t.x0 - sin(a) * 4, t.z0 - cos(a) * 4, [t.x, t.z]); }],
    snowash: ['Old snow under ash', 'The ash years have made it grey. Only in the ash years.', 1, 11, () => { const s = CLIMATE.ash ? snowSpot() : null; return s ? standAt(...s, snowView(s)) : false; }],
  },
  'In the air': {
    high: ['High in the air', 'Room for glides, dives, a barrel roll and the tumble.', 1, 11, () => aloft(PLACES.start.x, PLACES.start.z, 320)],
    storm: ['Flying in a storm', 'Dark clouds, rain and wind. Lightning strikes only high up.', 1, 15, () => { Object.assign(weather, { kind: 1, storm: 1, rain: 1, next: 200 }); return aloft(PLACES.start.x, PLACES.start.z, 160); }],
    wing: ['A strained wing', 'You can\'t flap or launch until it has healed.', 1, 11, () => { open1(); P.wing = P.wingT = 25; P.limp = 25; P.told = 1; return true; }],
    cliff: ['Small pterosaurs on a ledge', 'Come near their nests and they dive at you.', 1, 10, () => { const s = cliff.at?.spots[0]; if (!s) return false; let best = null, low = 1e9; for (let a = 0; a < TAU; a += .3) { const x = s[0] + sin(a) * 190, z = s[1] + cos(a) * 190, h = heightAt(x, z); if (h < low) { low = h; best = [x, z]; } } aloft(...best, heightAt(...s) + 40, s); return true; }],
  },
  'Ways of life': {
    wayriver: ['River hunter', 'A small task: catch three animals in or by the water.', .6, 10, () => SCENES.Food.fish[4]() && task1('river', 'catch')],
    wayhill: ['Hill explorer', 'A small task: land a kilometre from where you are now.', 1, 11, () => SCENES['In the air'].high[4]() && task1('hill', 'far')],
    wayscav: ['Scavenger', 'A small task: eat from a kill that is not yours, while its owner is away.', .8, 9, () => SCENES.Food.kill[4]() && task1('scav', 'left')],
    waypuzzle: ['Puzzle solver', 'A small task: drop your fish beside the crocodilian, and drink while it eats.', .5, 10, () => SCENES.Hunters.cross[4]() && task1('puzzle', 'sip')],
    wayhalf: ['Half a step on top', 'You lived by the river. Your eggs hatch in a few seconds.', 1, 10, () => { lived({ river: 34, hill: 12, puzzle: 5 }, 'river'); return SCENES.Nest.hatch[4](); }],
    waynone: ['A bit of everything', 'No way of life stands out. Your eggs hatch in a few seconds.', 1, 10, () => { lived({ hill: 24, scav: 10, river: 6 }); return SCENES.Nest.hatch[4](); }],
    waybones: ['A fossil from the heights', 'What is left of a hill explorer.', 1, 12, () => showFossil({ ...LIVES_SHOWN.one, stats: { ...LIVES_SHOWN.one.stats, ways: { hill: { pts: 40 }, river: { pts: 9 } } } })],
    waymix: ['A fossil of many ways', 'What is left of someone who did a bit of everything.', 1, 12, () => showFossil({ ...LIVES_SHOWN.two, stats: { ...LIVES_SHOWN.two.stats, ways: { hill: { pts: 15 }, river: { pts: 16 }, scav: { pts: 14 } } } })],
  },
  'Wing patterns': {
    wing12: ['Twelve side by side', 'Tap one to fly with its wings, or draw twelve new ones.', 1, 10, () => { if (!open1()) return false; twelveWings(); return true; }],
    wingkin: ['Parents and young', 'What the young take from each parent, and what is their own.', 1, 10, () => { if (!open1()) return false; familyWings(); return true; }],
    wingfly: ['A new pattern in the air', 'Each time you call, your wings get another one.', 1, 10, () => wingsAloft(newMarks())],
  },
  'Stay or go': {
    pair1: ['After the dance', 'You have found each other, in the last life of your line. Everything from the first greeting on.', 1, 15.6, () => withPartner(7) && (meetLast(P.mateQ), true)],
    pair2: ['Staying', 'Your partner cannot launch. Lie down beside it.', 1, 15.6, () => afterShaking(8)],
    pair3: ['Leaving', 'Your partner cannot launch. The deep water is not far, if you go.', 1, 15.6, () => afterShaking(19)],
  },
  'The wasteland': {
    waste1: ['The first morning', 'It is day, and it stays grey. What died lies in the open.', 1, 6.8, () => inWaste({ day: 1 })],
    waste2: ['Someone looks out', 'The third morning. Stay where you are for a while.', 1, 6.4, () => inWaste({ day: 3, hour: 6.4 })],
    waste3: ['Back at your partner', 'You can greet it. Hold Q to call, if you like.', 1, 11, () => inWaste({ day: 4, hour: 11, seen: 3, mate: 13 })],
    waste4: ['The last evening', 'Nothing is left to do. Lie down where you like to be.', 1, 16.6, () => inWaste({ day: 8, hour: 16.6, seen: 3, left: 0 })],
  },
  'The end titles': {
    fossil1: ['A fossil, alone', 'What is left of a life.', 1, 12, () => showFossil(LIVES_SHOWN.one, { choice: 'left', days: 11 })],
    fossil2: ['A fossil, as a pair', 'What is left of two.', 1, 12, () => showFossil(LIVES_SHOWN.two, { choice: 'stayed' })],
    fossil3: ['The last of a long line', 'Many inherited steps, and an empty burrow.', 1, 12, () => showFossil(LIVES_SHOWN.line)],
    fossil4: ['A small one from an old save', 'Little is known about it, and nothing is made up.', 1, 12, () => showFossil(LIVES_SHOWN.old)],
    fossil5: ['Your own life so far', 'What would be left of you today.', 1, 12, () => { const s = readLife(slotNow); return !!s && showFossil(s.p); }],
  },
  Places: {
    young: ['Just hatched', 'The smallest size, by the river, at first light.', 0, 7.4, () => { standAt(PLACES.start.x, PLACES.start.z); return true; }],
    fall: ['Waterfall', 'Look at the water, the pool and the rock.', .8, 11, () => { const f = falls[0]; if (!f) return false; let best = null, top = -1e9; for (let a = 0; a < TAU; a += .2) for (const d of [30, 42]) { const x = f.x + sin(a) * d, z = f.z + cos(a) * d, h = heightAt(x, z), g = hypot(...gradAt(x, z, 3)); const s = -abs(h - heightAt(f.x, f.z)) - g * 14; if (s > top) { top = s; best = [x, z]; } } standAt(...best, [f.x, f.z]); return true; }],
    erupt: ['Smoking Hill erupts', 'Watch the mountain at dusk. Only in the ash years.', .8, 18.1, () => { if (!ERUPTS) return false; const v = PLACES.volcano; let best = null, top = -1e9; for (let a = 0; a < TAU; a += .1) for (const d of [1250, 1500, 1750]) { const x = v.x + sin(a) * d, z = v.z + cos(a) * d; if (max(abs(x), abs(z)) > HALF * .93) continue; const h = heightAt(x, z); let s = h > .6 ? 0 : -99; s -= hypot(...gradAt(x, z, 5)) * 40; trunksNear(x, z, 26, () => { s -= 3; }); for (let u = .04; u < .8; u += .04) s -= max(0, heightAt(lerp(x, v.x, u), lerp(z, v.z, u)) - lerp(h + 4, 560, u)) * .5; if (s > top) { top = s; best = [x, z]; } } standAt(...best, [v.x, v.z]); camYaw = P.yaw - .12; camPitch = .3; ember.next = 3; return true; }],
    heave: ['The mountain heaves', 'First the ground, then the small animals, then the sky. Only in the ash years.', .5, 16.2, () => ashScene(1)],
    ashfall: ['Caught in the open', 'Hot ash is about to come down here, and there is no rock around. Only in the ash years.', .7, 10, () => ashScene(0)],
    star: ['The gap in the cloud', 'Night in the ash years. Look at the sky, away from the mountain.', 1, 20.6, () => { if (!ERUPTS || !open1()) return false; P.yaw = atan2(STAR.dir.x, STAR.dir.z); camYaw = P.yaw + .2; camPitch = .02; openGap(3); return true; }],
    strike: ['The strike', 'The end of the last level. Shelter is a short walk away.', 1, 17.7, () => atStrike(0)],
    redsky: ['The sky turns red', 'The same, but it begins when the ground shakes.', 1, 16, () => atStrike(IMPACT.quake - 1)],
    birds: ['The bird colony', 'Walk in slowly, or run and see them all take off.', .5, 10, () => { if (!settled()) return false; standAt(...dryBy(colony.x, colony.z, 40), [colony.x, colony.z]); return true; }],
  },
};
/* lives made up for the end titles, to look at them without living five of them */
const LIVES_SHOWN = {
  one: { name: 'Tsirru', gen: 5, day: 19, grow: 1, max: 10.2, sex: 'm', crest: CRESTS[0], traits: { wings: 1, legs: 1 }, stats: { breaks: [['forearm', 1, 6]], bites: [['croc', 'shin', -1, 9], ['troo', 'shin', 1, 3]], meal: ['melv', 19], ways: { river: { pts: 34 }, hill: { pts: 12 } } }, cimi: { met: 6, eaten: 0 }, flags: {} },
  two: { name: 'Kaari', gen: 5, day: 23, grow: 1, max: 9.8, sex: 'f', crest: CRESTS[1], traits: { chest: 2, eyes: 1, wings: 1 }, stats: { breaks: [['humerus', -1, 4], ['palm', 1, 12]], bites: [['rex', 'thigh', 1, 15]], meal: ['turtle', 23], ways: { puzzle: { pts: 28 }, river: { pts: 9 } } }, cimi: { met: 9, eaten: 0 }, flags: {} },
  line: { name: 'Oorro', gen: 5, day: 31, grow: 1, max: 11.2, sex: 'm', crest: CRESTS[2 % CRESTS.length], traits: { wings: 3, chest: 2, eyes: 3, legs: 2, gut: 3 }, stats: { breaks: [['finger', 1, 8], ['humerus', 1, 14], ['forearm', -1, 20]], bites: [['sauro', 'thigh', -1, 5], ['mosa', 'thigh', 1, 22], ['troo', 'foot', 1, 2]], meal: ['carcass', 31], ways: { scav: { pts: 60 }, hill: { pts: 20 } } }, cimi: { met: 2, eaten: 12 }, flags: {} },
  old: { name: 'Pikk', gen: 2, day: 4, grow: .22, sex: 'f', crest: CRESTS[3 % CRESTS.length], traits: { eyes: 1 }, stats: { ate: 80, top: 60, far: 400, air: 90 }, flags: { strained: 1 } },
};
const showFossil = (p, o) => { startFossil(fossilOf(p, o), ['Back to your life', leaveScene]); return true; };
const sceneOf = k => Object.values(SCENES).find(g => g[k])[k];

/* where you stand, and what you look at */
function standAt(x, z, to) { P.pos.set(x, max(heightAt(x, z), 0) + STAND * kOf(), z); if (to) P.yaw = atan2(to[0] - x, to[1] - z); camYaw = P.yaw - .25; return true; }
/* dry and fairly level ground d metres from a point */
function dryBy(x, z, d) { let best = [x + d, z], top = -1e9; for (let a = rand(1), i = 0; i < 40; i++, a += TAU / 40) { const X = x + sin(a) * d, Z = z + cos(a) * d, h = heightAt(X, Z); let s = -hypot(...gradAt(X, Z, 3)) * 10 - (h < .4 ? 30 : 0) - abs(h - heightAt(x, z)) * .3; trunksNear(X, Z, 5, () => { s -= 4; }); for (let u = .15; u < .95; u += .1) if (heightAt(lerp(X, x, u), lerp(Z, z, u)) > lerp(h + 2.5, heightAt(x, z) + 1, u)) { s -= 15; break; } /* a hill in the way */ if (s > top) { top = s; best = [X, Z]; } } return best; }
/* near: 1 with a rock shelter a short run away, 0 with none and no deep water for a long way */
function atStrike(t) { if (!ashScene(1, 1) || !startImpact(t)) return false; P.yaw = camYaw = atan2(IMPACT.dir.x, IMPACT.dir.z); return true; }
function ashScene(near, only) { // only: just stand there, nothing falls, and look far to the south-east
  if (!ERUPTS) return false; const ang = atan2(wind.x, wind.z); let best = null, top = -1e9; for (let i = 0, n = 0; i < (only ? 4000 : 1500) && n < 8; i++) {
    const x = rand(-3300, 3300), z = rand(-3300, 3300), h = heightAt(x, z); if (h < .6 || only && [60, 130, 260, 500, 900].some(d => heightAt(x + IMPACT.dir.x * d, z + IMPACT.dir.z * d) > h + d * .05) || hypot(...gradAt(x, z, 6)) > .3 || siteSafe(x, z) || homeSafe(x, z) || groundAt(x, z) || hypot(x - PLACES.volcano.x, z - PLACES.volcano.z) < 900 || shelterAt(x, z, ang)) continue;
    const s = shelterNear(x, z, near ? 75 : 230, ang, kOf(), !near); if (near ? !s || s.d < 35 || abs(heightAt(s.x, s.z) - h) > 14 : s) continue; n++; let q = -hypot(...gradAt(x, z, 14)) * 20; trunksNear(x, z, 30, () => { q -= 1; }); for (const o of everyBody()) if (hypot(o.pos.x - x, o.pos.z - z) < 80) q -= 9; if (q > top) { top = q; best = [x, z, s]; } }
  if (!best) return false; const [x, z, s] = best; standAt(x, z); if (near) P.yaw = atan2(s.x - x, s.z - z) + .6; camYaw = P.yaw; if (!only) startHeave(near ? { edge: 170, k: .7 } : { edge: 190, warn: 6, k: 1 }); return true;
}
/* you and your partner on the Dancing Bar, in the last life */
function withPartner(d) { if (!ERUPTS) return false; const q = suitorBy(d); if (!q || !fitPlace(q.pos.x, q.pos.z)) return false; P.gen = STORY.length - 1; q.mated = 1; P.mate = 1; P.mateQ = q; greetWait = 20; return q; }
/* the ground has just shaken */
function afterShaking(d) {
  const q = withPartner(d), t = IMPACT.quake + PARTING.tell - 1.5; if (!q || !startImpact(t)) return false; enterParting(q); Object.assign(impact, { sky: IMPACT.quake + 7, held: 4, thud: t + 1 }); Object.assign(parting, { fell: 1, tried: 2, call: 4, sore: 1 }); Object.assign(q.m, { crouch: .92, lame: 1, lameS: 1, droop: 1 });
  camYaw = atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z) + .5; if (d > 12) { const s = shelterNear(P.pos.x, P.pos.z, PARTING.shelter[1]); if (s) { P.yaw = atan2(s.x - P.pos.x, s.z - P.pos.z); camYaw = P.yaw + .5; } } return true;
}
/* some days after the strike. mate: metres to where your partner lies */
function inWaste(o) {
  if (!ERUPTS || !open1()) return false; const q = peers.find(suitor), d = o.mate || 420; let at = null; for (let i = 0; i < 60 && !at; i++) { const a = o.mate ? P.yaw + (i % 2 ? 1 : -1) * i * .1 : rand(TAU), x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d; if (heightAt(x, z) > .4 && hypot(...gradAt(x, z, 4)) < .3) at = [x, z]; }
  const m = q && at ? { x: at[0], z: at[1], yaw: P.yaw + 1.9, k: q.k, sex: q.sex, crest: '#' + q.m.crest.getHexString(), body: '#' + q.m.body.getHexString(), marks: q.m.marks } : null; beginWaste({ ...o, mate: m }); if (o.mate && at) { P.yaw = atan2(at[0] - P.pos.x, at[1] - P.pos.z); camYaw = P.yaw + .3; } if (o.day > 1) waste.w.told = 2; return true;
}
/* open country away from the nests, with nobody else about */
function open1() { let best = null, top = -1e9; for (let i = 0; i < 60; i++) { const q = openSpot(i < 30 ? PLACES.start.x + 300 : 300, i < 30 ? PLACES.start.z : 300, 450, 1.5, 40); let s = -bioAt(...q, 1) * 6 - hypot(...gradAt(...q, 12)) * 20 - (siteSafe(...q) || homeSafe(...q) ? 99 : 0) - (groundAt(...q) || colony && hypot(colony.x - q[0], colony.z - q[1]) < 260 ? 20 : 0); trunksNear(...q, 22, () => { s -= 1; }); for (const o of everyBody()) if (hypot(o.pos.x - q[0], o.pos.z - q[1]) < 90) s -= 8; if (s > top) { top = s; best = q; } } P.yaw = rand(TAU); return standAt(...best); }
/* the edge of a lake with water of a certain depth just ahead */
function atWater([lo, hi], near = [7, 9, 11, 13]) {
  for (const c of [PLACES.palm, PLACES.lake, ...LAKES]) for (let i = 0, a = rand(TAU); i < 48; i++, a += TAU / 48) for (let d = c.r * 1.5; d > 20; d -= 4) { const x = c.x + sin(a) * d, z = c.z + cos(a) * d, h = heightAt(x, z); if (h > (near[0] < 6 ? .5 : .7)) continue; if (h < .15) break; const fits = near.some(m => { const w = heightAt(x - sin(a) * m, z - cos(a) * m); return w > lo && w < hi; }); if (!fits || siteSafe(x, z) || groundAt(x, z) || inBrook(x, z)) break; standAt(x, z, [c.x, c.z]); camYaw = P.yaw; return true; }
  // where the water stands lower, the lakes run out too gently. The river has steeper banks
  for (let i = 0; i < 1200; i++) { const x = rand(-2600, 2600), m = riverV(x), s = i % 2 ? 1 : -1; for (let d = 6; d < 150; d += 1.5) { const z = m + s * d, h = heightAt(x, z); if (h < .15) continue; if (h > .5) break; const w = near.map(n => heightAt(x, z - s * n)); if (!w.some(q => q > lo && q < hi) || siteSafe(x, z) || groundAt(x, z) || inBrook(x, z) || slabNear(x, z, 1)) break; standAt(x, z, [x, m]); camYaw = P.yaw; return true; } }
  // and in the dry climates the river is a trickle. The deep pools that are left are where the crocodilians live
  const left = near[0] < 6 ? crocs : []; if (near[0] > 5) for (let i = 0; i < 4000 && left.length < 60; i++) { const x = rand(-2600, 2600), z = riverV(x) + rand(-90, 90), h = heightAt(x, z); if (h > lo && h < hi && !inBrook(x, z)) left.push({ pos: { x, z } }); } // the fish keep to whatever water there is
  let best = null; for (const c of left) for (let k = 0; k < 24; k++) { const a = k * PI / 12, ux = sin(a), uz = cos(a); let deep = 99; for (let d = 0; d < 60; d += 1) { const x = c.pos.x + ux * d, z = c.pos.z + uz * d, h = heightAt(x, z); if (h > lo && h < hi) deep = d; if (h < .08) continue; if (h > .5 || d - deep > (best ? best[4] - .5 : 14) || siteSafe(x, z) || groundAt(x, z) || inBrook(x, z) || slabNear(x, z, 1)) break; best = [x, z, c.pos.x, c.pos.z, d - deep]; break; } }
  if (!best) return false; standAt(best[0], best[1], [best[2], best[3]]); camYaw = P.yaw; return true;
}
/* a small animal right in front of you */
/* the bird colony, all of it on the ground */
function settled() { const c = colony; if (!c?.birds.length) return false; if (c.up) { c.up = 0; c.wave = 99; c.fear = 0; c.birds.forEach(perch); } return true; }
function ahead1(k, d) { const c = addCritter(k, P.pos.x + sin(P.yaw) * d, P.pos.z + cos(P.yaw) * d); c.placed = 1; placed.push(c); return c; }
function angry(f) { placing.angry = true; try { return f(); } finally { placing.angry = false; } }
/* a pack of n: the first one brings it, the others join */
function gang(n) {
  const r = placeLarge('troo'); if (!r) return false; const g = r.pack; for (let i = 1; i < n; i++) { const o = makeTroo(g), a = camYaw + [0, .42, .62, -.12][i % 4], d = 13 + i * 2, x = P.pos.x + sin(a) * d, z = P.pos.z + cos(a) * d; put(o, x, z); o.yaw = a + PI; o.tgt = [x, z]; o.placed = 1; troos.push(o); placed.push(o); } return r;
}
/* already in bed and asleep */
function laid(r, [x, z, face]) { put(r, x, z); Object.assign(r, { yaw: face, v: 0, abed: 1, asleep: 1, doze: 1, woke: 0, late: 0, was: null, feet: null, posed: 0 }); if (r.body) r.body.yaw = face; }
function onBank() { const o = grounds[0]; if (!o) return false; const q = o.q, d = 17; let at = dryBy(q.pos.x, q.pos.z, d); standAt(...at, [q.pos.x, q.pos.z]); o.anger = 1; P.invul = 1; return true; }
/* the Torosaurus herd in front of you and a tyrannosaur behind */
/* on the last dry ground before the widest water on the way from where you hatch to the Dancing Bar */
function farShore() {
  const s = PLACES.start, d = PLACES.dance, n = round(hypot(d.x - s.x, d.z - s.z) / 10), at = i => [lerp(s.x, d.x, i / n), lerp(s.z, d.z, i / n)]; let best = null, wide = 0, from = 0; for (let i = 0; i <= n; i++) if (heightAt(...at(i)) > .3) { if (i - from > wide) { wide = i - from; best = from; } from = i; }
  if (wide < 15) return false; standAt(...at(best), at(n)); P.food = P.water = 80; return true;
}
/* a kill beside a Torosaurus herd, and you on the far side of the herd */
function besideHerd() {
  endless1({ seen: 1, sites: 1, bank: 1, feast: 1, tour: 1 }); P.pos.set(9e3, 0, 9e3); const at = killSpot(1); if (!at) return false; newCarcass(at); const h = herdsOf(toros).sort((a, b) => fromKill(a[0], a[1]) - fromKill(b[0], b[1]))[0], a = atan2(h[0] - at[0], h[1] - at[1]);
  toros.filter(o => o.home[0] === h[0] && o.home[1] === h[1]).forEach((o, i) => { put(o, h[0] + cos(i * 2.4) * (i ? 13 : 0), h[1] + sin(i * 2.4) * (i ? 13 : 0)); Object.assign(o, { mode: 'graze', t: 4, cool: 0, foe: null, tgt: [o.pos.x, o.pos.z], v: 0, posed: 0 }); });
  standAt(...openSpot(h[0] + sin(a + 1.2) * 34, h[1] + cos(a + 1.2) * 34, 8), at); return rexes.some(r => r.kill);
}
/* you beside a herd, a tyrannosaur that creeps up from behind */
function herdWarns() {
  if (!herdAhead()) return false; const r = rexes.find(r => !r.young), all = toros.filter(o => o.home[0] === toros[0].home[0] && o.home[1] === toros[0].home[1]); let x = 0, z = 0; for (const o of all) { x += o.pos.x / all.length; z += o.pos.z / all.length; }
  const at = dryBy(x, z, 18), a = atan2(x - at[0], z - at[1]); standAt(...at, [x, z]); put(r, at[0] - sin(a) * 50, at[1] - cos(a) * 50); hunt(r, 50, 0, 0); Object.assign(r, { yaw: a, v: 0, lair: null, posed: 0 }); return true;
}
function herdAhead() {
  const h = toros[0]?.home, r = rexes.find(r => !r.young); if (!h || !r) return false; const [x, z] = openSpot(...h, 60); toros.filter(o => o.home[0] === h[0] && o.home[1] === h[1]).forEach((o, i) => { put(o, x + cos(i * 2.4) * (i ? 13 : 0), z + sin(i * 2.4) * (i ? 13 : 0)); Object.assign(o, { mode: 'graze', t: 4, cool: 3, foe: null, tgt: [o.pos.x, o.pos.z], v: 0, posed: 0 }); });
  const at = dryBy(x, z, 34), a = atan2(at[0] - x, at[1] - z); standAt(...at, [x, z]); put(r, at[0] + sin(a) * 42, at[1] + cos(a) * 42); Object.assign(r, { reel: 0, sore: 0, lame: 0, kill: 0, meal: 0, nap: 0, sip: 0, v: 0, posed: 0, yaw: a + PI }); charge(r); r.t = 40; return true;
}
function strongRival(sex) { sceneRow = STORY[3]; P.sex = sex; relook(); const q = suitorBy(9), r = peers.find(o => o !== q && o.sex === sex && !o.mated && !o.land) || peers.find(o => o !== q && o.sex === sex && !o.mated); if (!q || !r) return false; startDuel(q, r, 1); return true; }
const suitorNow = () => peers.find(q => suitor(q) && !q.land && q.site === 'dance') || peers.find(q => suitor(q) && !q.land) || peers.find(suitor);
/* another one of your kind lands d metres away, on the Dancing Bar */
function suitorBy(d) {
  const q = suitorNow(), c = PLACES.dance; if (!q) return false; standAt(c.x, c.z, [c.x + 10, c.z + 4]); for (const o of peers) if (o !== q && o.pos.distanceTo(P.pos) < 60) flyOff(o);
  const x = c.x + sin(P.yaw) * d, z = c.z + cos(P.yaw) * d; Object.assign(q, { mode: 'ground', site: 'dance', yaw: P.yaw + PI, v: 0, vy: 0, bank: 0, coy: 0, dest: null, spot: null, anchor: [x, z], t: 300, gift: null }); q.m.air = 0; q.pos.set(x, max(heightAt(x, z), 0) + q.m.hs * q.k, z); return q;
}
/* you, d metres in front of the hole. trust: how well it knows you */
/* beside a bank whose owner holds a fish */
function atBill() {
  sceneRow = STORY[4]; countGrounds(); const G = grounds[0]; if (!G) return false; const q = G.q; Object.assign(G, { anger: 0, mood: '' }); q.mode = 'ground'; q.site = 'own'; q.t = 200; standAt(...dryBy(q.pos.x, q.pos.z, 24), [q.pos.x, q.pos.z]); G.d = 24; loadUp(q, 'fish'); q.prizeT = 60; return true;
}
function neighbour(trust, d) {
  P.cimi = null; Object.assign(cimiNow(), { at: 'start', trust, eaten: 0 }); digBurrow(P.cimi); const b = burrow; if (!b.ok) return false; let best = null, top = -1e9; for (let i = -8; i <= 8; i++) { const a = b.yaw + i * .15, x = b.x + sin(a) * d, z = b.z + cos(a) * d; let s = -abs(i) - (heightAt(x, z) < .4 ? 50 : 0); trunksNear(x, z, 3, () => { s -= 20; }); if (s > top) { top = s; best = [x, z]; } } standAt(...best, [b.x, b.z]); camYaw = P.yaw - .12; stepBurrow(.03); return !!b.c;
}
/* you and your mate on Egg Island */
function paired() {
  const q = suitorNow(), c = NESTS.isle; if (!q) return false; q.mated = 1; P.mate = 1; P.mateQ = q; standAt(c.x, c.z, [c.x + 5, c.z + 3]); const x = c.x + 7, z = c.z - 3; Object.assign(q, { mode: 'ground', site: 'isle', v: 0, vy: 0, bank: 0, dest: null, spot: null, anchor: [x, z], asleep: 0 }); q.m.air = 0; q.pos.set(x, heightAt(x, z) + q.m.hs * q.k, z); greetWait = 20; return q;
}
/* with eggs, and your mate on watch. No raid comes on its own */
function clutch() { if (!paired()) return false; layEggs(); Object.assign(nest, { role: 'guard', next: 90 }); P.flags.raid = 1; return true; }
function aloft(x, z, up, to) { const h = max(heightAt(x, z), 0), y = to ? max(up, h + 40) : h + up; P.pos.set(x, y, z); P.yaw = to ? atan2(to[0] - x, to[1] - z) : 1; P.mode = 'air'; P.agl = y - h; P.vel.set(sin(P.yaw) * 17, 0, cos(P.yaw) * 17); P.V = 17; me.air = 1; camYaw = P.yaw; camPitch = -.12; return true; }
/* a small task that is already on, and a life that was lived in a certain way */
function task1(k, id) { errand = { k, q: ERRANDS[k].find(q => q.id === id), n: 0, got: 0, idle: 0, age: 0, shown: 0 }; errand.n = errand.q.n[0]; return true; }
function lived(pts, nest) { P.stats = { ...P.stats, ways: { ...Object.fromEntries(Object.entries(pts).map(([k, n]) => [k, { pts: n, of: {} }])), ...(nest && { nest }) } }; }
/* this scene is played as endless play. done: the tasks that are already behind you */
const yearScene = k => { endless1(); year.force = k; stepYears(0); return aloft(PLACES.start.x, PLACES.start.z, 45); };
function endless1(done = {}) { P.play = 'endless'; const e = longLife(); e.done = done; return e; }
/* your body again, after the sex has changed */
function relook() { P.body = pick(SEX[P.sex].bodies); me.dispose(); me = new Quetz(myLook()); me.pose(.016); }

function startScene(k) {
  endFossil(); const [name, what, grow, hour, set] = sceneOf(k); if (openId) closePanel(); if (openId) closePanel(); if (!staged) save(); shut(); $('hud').classList.remove('off');
  const { max: size, name: who, crest, sex, body, marks, traits, level, gen, seen, stats } = P; partLives(); year.force = ''; if (dance) endDance(); staged = { k }; sceneRow = AS_BUILT;
  freshLife({ max: size, name: who, crest, sex, body, marks, traits: { ...traits }, level, gen, stats: { ...stats }, grow, hour, food: 60, water: 70, day: 5, goal: GOALS.length, flags: { tested: 1, drank: 1, hunted: 1, launched: 1, roosted: 1, danced: 1 } }); P.seen = new Set([...(seen || []), ...Object.keys(PLACES)]); /* no place name in the way of the words */ embody(); begin(); setHour(hour); Object.assign(weather, { kind: 0, storm: 0, rain: 0, next: 300 });
  P.invul = 1; clearSnow(); const ok = set(); if (!ok) { offerValley(k, name); return; } setMood(hour); hushAll(); say(name, what, 9);
}
function leaveScene() {
  if (!staged) return; clearSnow(); endFossil(); if (slotNow === VISIT) { backHome(); return; } const s = readLife(slotNow); if (openId) closePanel(); if (openId) closePanel(); shut(); staged = null; sceneRow = null; Object.assign(weather, { kind: 0, storm: 0, rain: 0, next: 170 }); if (!s) { toTitle(); return; } load(s); begin(); setHour(P.hour); setMood(P.hour); hushAll(); say('Back to your life', 'Nothing from the scene was kept.', 4);
}

/* the page in the test menu, and two buttons in the pause menu */
TESTS.Scenes = drawScenes;
{ const { ...rest } = TEST_TABS; for (const k in TEST_TABS) delete TEST_TABS[k]; Object.assign(TEST_TABS, { Scenes: ['Scenes'] }, rest); BOOKS.test.at = 'Scenes'; }
TEST_WORD.Scenes = 'Pick a situation and it starts at once. Your life is saved first, and nothing that happens in a scene is kept.';
function drawScenes(box) {
  const button = (row, n, f, small) => { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = n; if (small) { const s = document.createElement('small'); s.textContent = small; b.append(s); } b.onclick = f; row.append(b); return b; };
  const part = title => { const s = document.createElement('section'), h = document.createElement('h3'), d = document.createElement('div'); s.className = 'places scenes'; h.textContent = title; d.className = 'row'; s.append(h, d); box.append(s); return d; };
  if (staged) { const d = part('Now: ' + sceneOf(staged.k)[0]); d.parentNode.classList.add('now'); button(d, 'Start it again', () => startScene(staged.k)); button(d, 'Back to your life', leaveScene); }
  else if (slotNow === TRY) { const d = part('You are playing a copy'); d.parentNode.classList.add('now'); button(d, 'Back to your life', backHome); }
  for (const g in SCENES) { const d = part(g); for (const k in SCENES[g]) button(d, SCENES[g][k][0], () => startScene(k), SCENES[g][k][1]); }
}
$('b-again').onclick = () => startScene(staged.k); $('b-unstage').onclick = () => staged ? leaveScene() : backHome(); $('b-test').onclick = () => { $('pause').hidden = true; openId = null; mode = modeWas; openPanel('test'); };
