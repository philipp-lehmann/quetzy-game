/* ───────── 16b. Accomplishments: what you have seen and done ─────────
   To add an entry, put it in FINDS with an id that is never reused: name, how to get it, and a picture.
   Entries that are not simply "in view" also need a line in checkFinds, or a call to find(id).
   finds holds this life (saved with it), everFound holds every life in this browser. */
const animal = (kind, o = {}, k = 1) => () => { const d = new Dino(kind, k); Object.assign(d, { tm: 1.3, wph: .1, afloat: 1, np: o.np ?? .1, ny: 0, jawA: o.jaw || 0, bip: o.bip || 0, doze: o.doze || 0 }); d.pose(.016); return [d.g, () => { scene.remove(d.g); d.f.geo.dispose(); }]; };
const flier = (o = {}, look = {}, k = 1) => () => { const q = new Quetz(look); Object.assign(q, { tm: 1.3 }, o); q.pose(.016); q.g.scale.setScalar(k); if (look.tilt) q.g.rotation.set(...look.tilt); return [q.g, () => q.dispose()]; };
const critter = kind => () => [new THREE.Mesh(small[kind], skinMat)];
const shoalArt = () => { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, 0, 0, 0], [.12, .09, .2, .1], [-.1, -.07, .24, -.08], [.06, -.1, -.26, .12], [-.12, .08, -.2, -.1]]) { const m = new THREE.Mesh(small.minnow, skinMat); m.position.set(x, y, z); m.rotation.y = r; g.add(m); } return [g]; };
const plant = geo => () => { const g = geo(), m = new THREE.InstancedMesh(g, nearMat, 1); m.setMatrixAt(0, new THREE.Matrix4()); return [m, () => m.dispose()]; };
const clump = i => () => { const s = carpets[i].geometry, g = new THREE.BufferGeometry(); g.setIndex(s.index); for (const k of ['position', 'normal', 'uv', 'color', 'aSw']) g.setAttribute(k, s.attributes[k]); return g; };
const thicket = (i, n, R) => group(...Array.from({ length: n }, (_, j) => [plant(clump(i)), cos(j * 2.4) * R * sqrt(j / n), 0, sin(j * 2.4) * R * sqrt(j / n), j * 1.9]));
const group = (...parts) => () => { const g = new THREE.Group(), off = []; for (const [make, x, y, z, yaw = 0] of parts) { const [o, d] = make(); g.add(o); o.position.x += x; o.position.y += y; o.position.z += z; o.rotation.y = yaw; if (d) off.push(d); } return [g, () => off.forEach(d => d())]; };
/* a square of the real valley, cut out like a slice of cake */
const tileMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'tile');
const slice = (key, R, scale = 1) => () => {
  const c = PLACES[key] || key, n = 72, p = [], col = [], ix = [], sand = C3('#dcc69a'), meadow = C3('#8c9150'), wood = C3('#4c5f36'), mauve = C3('#b4707a'), ash = C3('#8a3f2c'), wet = C3('#6fc0b5'), deep = C3('#35767c'), k = C3(0); let low = 1e9; const hs = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const h = max(heightAt(c.x + (i / n - .5) * R * 2, c.z + (j / n - .5) * R * 2), -4); hs.push(h); low = min(low, h); } const base = min(low, 0) - R * .1;
  const at = (i, j) => j * (n + 1) + i;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = c.x + (i / n - .5) * R * 2, z = c.z + (j / n - .5) * R * 2, h = hs[at(i, j)]; p.push((i / n - .5) * 2, (max(h, 0) - base) / R * scale, (j / n - .5) * 2); if (h < 0) k.copy(wet).lerp(deep, clamp(-h / 2)); else k.copy(sand).lerp(meadow, bioAt(x, z, 1)).lerp(wood, min(1, bioAt(x, z, 0) * 1.3)).lerp(mauve, bioAt(x, z, 3)).lerp(ash, bioAt(x, z, 2) * .8); col.push(k.r, k.g, k.b); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) ix.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
  const edge = [...Array(n + 1).keys()], soil = C3('#6b4a4f'), wall = q => { const b = p.length / 3; for (const [i, j] of q) { const o = at(i, j) * 3; p.push(p[o], p[o + 1], p[o + 2], p[o], 0, p[o + 2]); col.push(soil.r, soil.g, soil.b, soil.r * .7, soil.g * .7, soil.b * .7); } for (let i = 0; i < n; i++) ix.push(b + i * 2, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 3); };
  wall(edge.map(i => [i, n])); wall(edge.map(i => [n - i, 0])); wall(edge.map(i => [n, n - i])); wall(edge.map(i => [0, i]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); return [new THREE.Mesh(g, tileMat), () => g.dispose()];
};
/* flat drawings for things without a body */
const sketch = f => Object.assign(f, { flat: true });
const cloudPath = g => { g.beginPath(); for (const [x, y, r] of [[150, 128, 44], [205, 96, 58], [272, 112, 50], [318, 136, 34]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.rect(150, 120, 168, 50); g.fill(); };

const brookSpot = (b, t) => { const [x, z] = toXZ(brookU(b, t), b.v + b.side * t); return { x, z }; };

const FINDS = {
  Animals: [
    ['kin', 'Quetzalcoatlus', 'Others of your kind gather on the Dancing Bar.', group([flier({}, { body: '#4f5b6c', crest: '#d92f6a' }), 0, 0, 0], [flier({}, { sex: 'f', body: '#7b6551', crest: '#d92f6a' }, .95), -1.5, 0, -1.7, .4])],
    ['rex', 'Tyrannosaurus', 'Walks the open country. Watch it from the air.', animal('rex')],
    ['toro', 'Torosaurus', 'Grazes in small herds, frill up.', animal('toro')],
    ['pachy', 'Pachycephalosaur', 'Small groups at the edge of the woods. The young have flat heads.', group([animal('pachy'), 0, 0, 0], [animal('pachyY', { np: -.4 }, .34), .9, 0, 1.3, .6])],
    ['alamo', 'Alamosaurus', 'The longest necks in the valley, always on the move.', animal('alamo')],
    ['hatchling', 'Sauropod hatchling', 'Follows the herd, close to the big feet.', group([animal('alamo', { np: .5 }, .062), 0, 0, 0], [animal('alamo', { np: -.3 }, .05), .35, 0, 1.15, .5])],
    ['sauro', 'Saurornitholestes', 'Something small keeps behind you in the ferns.', animal('sauro')],
    ['troo', 'Troodontid', 'Comes out at night.', animal('troo')],
    ['croc', 'Crocodilian', 'Lies in the river and lakes, or basks on the bank.', animal('croc')],
    ['bird', 'Bird', 'Hundreds nest together on a sandbar. Look for a flickering cloud.', birdArt(1)],
    ['egg', 'Bird egg', 'In the colony, under a bird.', () => [new THREE.Mesh(small.egg || small.snail, skinMat)]],
    ['fish', 'Gar', 'Hangs still in shallow water.', critter('fish')],
    ['minnow', 'Small fish', 'Swims in shoals close to the bank.', shoalArt],
    ['turtle', 'Turtle', 'In rows on certain banks. Crocodilians know them too.', critter('turtle')],
    ['crab', 'Crab', 'On wet sand by the river.', critter('crab')],
    ['lizard', 'Lizard', 'In open, dry places.', critter('lizard')],
    ['mammal', 'Small mammal', 'Hides among the ferns.', critter('mammal')],
    ['multi', 'Multituberculate', 'Looks like a mouse, but is none.', critter('multi')],
    ['snail', 'Snail', 'Leaves a trail where the water meets the sand.', critter('snail')],
    ['mussel', 'Mussel', 'Lets out a bubble now and then, a step into the water.', critter('mussel')],
  ],
  Plants: [
    ['p-arau', 'Araucaria', 'Tall conifers on higher ground.', plant(() => TREES.arau[0])],
    ['p-jav', 'Javelinoxylon', 'The broad crowns of the river forest.', plant(() => TREES.jav[0])],
    ['p-palm', 'Fan palm', 'Grows around the lakes.', plant(() => TREES.palm[0])],
    ['p-fern', 'Tree fern', 'Scattered in light woods.', plant(() => TREES.fern[0])],
    ['p-ground', 'Fern', 'Covers the ground where grass would grow today.', thicket(0, 6, 1.1)],
    ['p-reed', 'Reeds', 'Stand along quiet water.', thicket(1, 9, .8)],
    ['p-tall', 'Tall fern', 'Upright and dark, in the shade of the woods.', thicket(2, 3, .9)],
    ['p-bush', 'Leafy bush', 'In loose groups where the woods end.', thicket(3, 2, .9)],
    ['p-scrub', 'Dry scrub', 'Low and sparse, towards the badlands.', thicket(4, 4, .8)],
  ],
  Places: [
    ['l-start', 'Heron Bend', 'Where you hatch.', slice('start', 170, 2.4)], ['l-dance', 'The Dancing Bar', 'A wide sandbank in the river.', slice('dance', 210, 2.4)], ['l-brook', 'Side stream', 'Stand in ankle-deep water where no crocodilian can follow.', slice(brookSpot(BROOKS[0], 260), 75, 2.4)], 
    ...falls.length ? [['l-fall', 'Waterfall', 'Water falls from the high ground. Listen for it, or look for a thin blue line on the map.', slice(falls[0], 95, 1.2)]] : [],
    ['l-lake', 'The Long Shallows', 'The largest lake.', slice('lake', 620, 2.4)], ['l-isle', 'Egg Island', 'Dry ground in the middle of a lake.', slice('isle', 120, 2.4)],
    ['l-palm', 'Palm Lakes', 'Open water between palms.', slice('palm', 420, 2.4)], ['l-timber', 'The Dark Timber', 'The densest forest.', slice('timber', 420, 1.6)], ['l-bad', 'The Mauve Badlands', 'Bare, striped hills.', slice('bad', 620, 1.4)], ['l-needle', 'Needle Roost', 'A spire with a flat top.', slice('needle', 230)],
    ['l-shelf', 'High Shelf', 'A ledge above the valley.', slice('shelf', 420)], ['l-crag', 'Condor Crag', 'High rock on the edge of the valley.', slice('crag', 420)], ['l-volcano', 'Smoking Hill', 'Follow the steam.', slice('volcano', 1150)],
  ],
  Events: [
    ['e-catch', 'First catch', 'Catch any animal.', flier({ stoop: 1 })],
    ['e-drop', 'From up high', 'Drop a mussel from the air onto rock or a flat stone.', () => [Object.assign(new THREE.Mesh(small.mussel, skinMat), {})]],
    ['e-crack', 'Cracked it', 'Get a mussel open.', () => [Object.assign(new THREE.Mesh(small.open, skinMat), {})]],
    ['e-carry', 'Takeaway', 'Hold strike and carry a catch.', () => [new THREE.Mesh(small.fish, skinMat)]],
    ['e-sneak', 'Quiet feet', 'Eat three eggs before the colony goes up.', birdArt(0, 1.3)],
    ['e-flight', 'First flight', 'Launch and climb above the trees.', flier({ air: 1, fph: .4, famp: .3 }, { tilt: [-.25, -.35, -.62] })],
    ['e-roll', 'Barrel roll', 'Tumble all the way round and fly on.', flier({ air: 1, fph: .4, famp: .3 }, { tilt: [-.2, -.5, 2.35] })],
    ['e-warm', 'Warm air', 'Climb to 250 m.', sketch(g => { g.fillStyle = '#f8f1e3'; cloudPath(g); g.strokeStyle = '#f0b03f'; g.lineWidth = 13; g.lineCap = g.lineJoin = 'round'; for (const [x, y] of [[176, 262], [232, 292], [288, 262]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, 204); g.moveTo(x - 17, 222); g.lineTo(x, 203); g.lineTo(x + 17, 222); g.stroke(); } })],
    ['e-bask', 'Basking', 'Stand still in the sun on a cool morning.', flier({ spread: 1 })],
    ['e-roost', 'Safe night', 'Sleep at a roost.', flier({ sleep: 1 })],
    ['e-storm', 'Storm', 'Be outside when lightning comes.', sketch(g => { g.fillStyle = '#8a7f97'; cloudPath(g); g.fillStyle = '#f0b03f'; g.beginPath(); for (const [x, y] of [[246, 162], [196, 238], [232, 238], [206, 300], [284, 214], [246, 214], [274, 162]]) g.lineTo(x, y); g.fill(); })],
    ['e-track', 'On the trail', 'Look closely at a dropping.', () => [new THREE.Mesh(dungMesh.meat.geometry, skinMat)]],
    ['e-escape', 'Got away', 'Survive the charge of a tyrannosaur.', animal('rex', { jaw: .75, np: -.1 })],
    ['e-chased', 'Chased off', 'Get away from an angry Alamosaurus.', animal('alamo', { np: .7 })],
    ['e-summit', 'Top of Smoking Hill', 'Land on the crater.', group([slice('volcano', 1150), 0, 0, 0], [flier({ spread: 1 }, {}, .1), 0, .72, .05, .5])],
    ['e-mate', 'A pair', 'Win a mate.', group([flier({ stoop: .1 }, { sex: 'f', body: '#7b6551' }), -1, 0, 1.6, 2.59], [flier({}, { body: '#4f5b6c', crest: '#d92f6a' }), 1, 0, -1.6, -.55])],
    ['e-gift', 'A gift', 'Give food to another of your kind.', group([flier({ stoop: .9 }, { sex: 'f', body: '#7b6551' }), -1, 0, 1.9, 2.59], [flier({ hp: .3 }, { body: '#4f5b6c', crest: '#d92f6a' }), 1, 0, -1.9, -.55])],
    ['e-rival', 'Held the spot', 'As a male, outlast a rival before the dance.', group([flier({ spread: .85, hp: .8 }, { body: '#4f5b6c', crest: '#e8412c' }), 0, 0, 2, PI], [flier({ spread: .8, hp: .5, jawA: .7 }, { body: '#59606e', crest: '#2f9fb0' }), 0, 0, -2.6, 0])],
    ['e-scrape', 'Good ground', 'Test a place for your nest.', group([flier({ stoop: .8 }, { sex: 'f', body: '#7b6551' }), 0, 0, 0, .5])],
    ['e-own', 'Your own choice', 'As a male, hatch a clutch where no name stands on the map.', group([flier({ stoop: .8 }, { body: '#4f5b6c', crest: '#e8412c' }), 0, 0, 0, .5])],
    ['e-greet', 'Hello again', 'Answer the greeting of your mate with a call.', group([flier({ hp: -.5, spread: .4, jawA: .25 }, { sex: 'f', body: '#7b6551' }), -1, 0, 1.7, 2.59], [flier({ hp: .6, spread: .4, jawA: .25 }, { body: '#4f5b6c', crest: '#d92f6a' }), 1, 0, -1.7, -.55])],
    ['e-care', 'Just right', 'Look after your eggs at the nest.', group([flier({ stoop: 1 }, { sex: 'f', body: '#7b6551' }), 0, 0, 0, -.5])],
    ['e-build', 'Nest builder', 'Bring twigs, ferns and sand to one nest.', group([flier({ stoop: .3, jawA: .2 }, { body: '#4f5b6c', crest: '#e8412c' }), 0, 0, 0, .4])],
    ['e-swap', 'Shared watch', 'Swap with your mate at the nest.', group([() => { const g = nestG.clone(); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.traverse(m => { m.visible = true; }); return [g]; }, 0, 0, 0], [flier({ hp: -.3 }, { sex: 'f', body: '#7b6551' }), -1.2, 0, -2.6, .5])],
    ['e-clutch', 'Clutch hatched', 'Guard your eggs until they hatch.', () => { const g = nestG.clone(); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, -.6); g.traverse(m => { m.visible = true; }); return [g]; }],
    ['e-full', 'Full size', 'Grow until you are fully grown.', group([flier({}), 0, 0, 0], [flier({}, {}, .4), .4, 0, 2.6])],
    ['e-hard', 'The hard way', 'Reach a wingspan of 8 m on Hard, without ever changing the level.', flier({ spread: .6, hp: .7, jawA: .5 })],
  ],
};
const FIND = Object.fromEntries(Object.values(FINDS).flat().map(f => [f[0], f])), finds = new Set(), everFound = new Set(), EVER = 'quetzal-finds-1';
try { for (const id of JSON.parse(localStorage.getItem(EVER) || '[]')) everFound.add(id); } catch (e) { }
function find(id, quiet) { if (finds.has(id) || !FIND[id]) return; finds.add(id); fresh.add(id); if (everFound.has(id) || staged) return; everFound.add(id); keepFinds(); if (!quiet) foundQ.push(FIND[id][1]); }
function keepFinds() { try { localStorage.setItem(EVER, JSON.stringify([...everFound])); } catch (e) { } }
/* finds of a saved life; lives from before this page are filled in from their notes and progress */
function lifeFinds(s) {
  const o = new Set(s?.finds || []); if (!s) return o; const p = s.p, n = new Set(s.notes || []), f = p.flags || {}, on = (id, yes) => yes && o.add(id);
  for (const id of ['kin', 'rex', 'toro', 'alamo', 'troo', 'sauro', 'croc', 'pachy']) on(id, n.has(id)); for (const k of s.seen || []) on('l-' + k, FIND['l-' + k]); on('e-catch', f.hunted); on('e-flight', f.launched); on('e-roost', f.roosted && p.gen < 2); on('e-warm', p.stats?.top >= 250); on('e-mate', p.mate || p.gen > 1); on('e-clutch', f.hatched || p.gen > 1); on('e-full', p.grow >= 1 || p.gen > 1); on('e-summit', n.has('summit')); return o;
}
function takeFinds(s) { finds.clear(); fresh.clear(); for (const id of lifeFinds(s)) finds.add(id); }
function gatherFinds() { const n = everFound.size; for (const l of allLives()) if (l.s) for (const id of lifeFinds(l.s)) everFound.add(id); if (everFound.size > n) keepFinds(); }

/* twice a second: what is in view, and what just happened */
const foundQ = []; let findT = 0, foundT = 0, chased = 0;
function inSight(p, R, up = .5) { T0.set(p.x, p.y + up, p.z); const c = camera.position, d = c.distanceTo(T0); if (d > R || p.distanceTo(P.pos) > R || !frustum.containsPoint(T0)) return false; for (let i = 1; i < 7; i++) { const t = i / 7; if (heightAt(lerp(c.x, T0.x, t), lerp(c.z, T0.z, t)) > lerp(c.y, T0.y, t) + .3) return false; } return true; }
function checkFinds(dt) {
  const e = $('found'); foundT -= dt; if (foundT <= 0) { if (foundQ.length) { e.lastElementChild.textContent = foundQ.shift(); e.classList.add('on'); foundT = 3.4; } else e.classList.remove('on'); } else if (foundT < .5) e.classList.remove('on');
  findT -= dt; if (findT > 0) return; findT = .5; const dim = lerp(.45, 1, light), see = (id, list, R, up) => { if (!finds.has(id) && list.some(r => inSight(r.pos || r, R * dim, up))) find(id); };
  if (cliff.at && cliff.birds.length) see('cliff', cliff.birds, 150, .1);
  see('rex', rexes, 170, 3); see('toro', toros, 130, 1.5); see('pachy', pachys, 110, 1); see('alamo', alamos, 260, 5); see('kin', peers, 130, 1.5); see('croc', crocs, 42, .2); see('troo', raiders, 60); see('troo', troos, 80); if (!finds.has('e-siesta') && P.mode === 'ground' && mode === 'play' && troos.some(r => r.doze > .8 && r.pd < 26 && inSight(r.pos, 26))) find('e-siesta'); see('sauro', raptors, 42); if (colony?.birds.length) see('bird', [V3(colony.x, colony.y, colony.z)], 95, 1); if (P.mode === 'ground' && finds.has('bird')) note('birds'); for (const k of ['minnow', 'multi', 'fish', 'turtle', 'crab', 'lizard', 'mammal', 'hatchling']) see(k, critters.filter(c => c.kind === k && !c.gone), k === 'hatchling' ? 45 : k === 'fish' ? 16 : 24, .1);
  see('nodo', nodos, 110, 1);
  see('krito', ducks.list.filter(m => m.kind === 'krito'), 170, 1.8); for (const k of ['solo', 'lamb']) if (!finds.has(k)) see(k, ducks.list.filter(m => m.kind === k), 90, 1.8);
  see('mon', lizards, 40, .2);
  for (const k in TINY) see(k, ofKind(k), 14, .1);
  for (const id in titans) see(id, titans[id], 150, 2);
  if (P.agl < 40) { trunksNear(P.pos.x, P.pos.z, 24, (x, y, z, s, r, t) => { const id = ['p-arau', 'p-jav', 'p-palm', 'p-fern'][t]; if (id && !finds.has(id) && inSight(V3(x, y, z), 34, [9, 7, 7, 2][t] * s)) find(id); }); if (P.agl < 12) { if (bioAt(P.pos.x, P.pos.z, 1) > .55 && heightAt(P.pos.x, P.pos.z) > 1.7) find('p-ground'); if (abs(heightAt(P.pos.x, P.pos.z)) < .6 && bioAt(P.pos.x, P.pos.z, 1) > .4) find('p-reed'); const { x, z } = P.pos, g = groupAt(x, z), wood = bioAt(x, z, 0); if (heightAt(x, z) > 2 && NO_BUSH.every(b => hypot(x - b[0], z - b[1]) > b[2] + 25)) { if (wood > .7 && g > .6) find('p-tall'); if (wood > .25 && wood < .5 && g > .78) find('p-bush'); if (bioAt(x, z, 3) > .65 && g > .7 && heightAt(x, z) < 180) find('p-scrub'); } } }
  if (P.mode === 'ground' && P.hp > 0 && inBrook(P.pos.x, P.pos.z)) { find('l-brook'); note('brook'); }
  for (const k of P.seen || []) find('l-' + k); if (P.flags.hunted) find('e-catch'); if (P.flags.hardy && !P.flags.tested && adult()) find('e-hard'); if (P.mode === 'air' && P.agl > 25) find('e-flight'); if (P.mode === 'air' && P.agl > 250) find('e-warm'); if (P.bask) find('e-bask'); if (P.safe && mode === 'sleep') find('e-roost'); if (weather.storm > .6) find('e-storm'); if (notes.has('summit')) find('e-summit'); if (P.mate) find('e-mate'); if (P.flags.hatched) find('e-clutch'); if (P.grow >= 1) find('e-full');
  if (rexes.some(r => r.mode === 'charge')) chased = 1; else if (chased && P.hp > 0 && !hunted()) { chased = 0; find('e-escape'); }
}

/* pictures: each model stands once in a small studio far above the valley, then stays in memory */
const ART = { w: 464, h: 320 }, artOf = new Map(), lineOf = new Map(); let artRT = null;
const studio = new THREE.Scene(), studioCam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 400), stand = new THREE.Group(); studio.fog = scene.fog; { const key = new THREE.DirectionalLight('#fff0d8', 3.1), fill = new THREE.HemisphereLight('#cfd8f0', '#8a6a5c', 1.7); stand.position.y = 3000; key.position.set(-3, 3006, 5); key.target.position.set(0, 3000, 0); studio.add(key, key.target, fill, stand); }
function film(c, d) { // same tone curve as the game, done by hand because the picture is read back
  const f = v => clamp((v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081)), out = d.data, buf = artRT.buf, H = THREE.DataUtils.fromHalfFloat, e = 1.35 / .6;
  for (let y = 0; y < ART.h; y++) for (let x = 0; x < ART.w; x++) { const i = ((ART.h - 1 - y) * ART.w + x) * 4, o = (y * ART.w + x) * 4, a = H(buf[i + 3]); if (a < .004) continue; const r = H(buf[i]) / a * e, g = H(buf[i + 1]) / a * e, b = H(buf[i + 2]) / a * e, R = f(.59719 * r + .35458 * g + .04823 * b), G1 = f(.076 * r + .90834 * g + .01566 * b), B = f(.0284 * r + .13383 * g + .83777 * b);
    const s = v => { v = clamp(v); return 255 * (v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); }; out[o] = s(1.60475 * R - .53108 * G1 - .07367 * B); out[o + 1] = s(-.10208 * R + 1.10813 * G1 - .00605 * B); out[o + 2] = s(-.00327 * R - .07276 * G1 + 1.07602 * B); out[o + 3] = 255 * min(1, a); }
  c.putImageData(d, 0, 0);
}
function shoot(make, tile) {
  artRT ||= Object.assign(new THREE.WebGLRenderTarget(ART.w, ART.h, { type: THREE.HalfFloatType, samples: 4 }), { buf: new Uint16Array(ART.w * ART.h * 4) });
  const [obj, off] = make(), c = document.createElement('canvas'); c.width = ART.w; c.height = ART.h; const g = c.getContext('2d'); stand.add(obj); obj.traverse(m => { m.frustumCulled = false; }); stand.updateMatrixWorld(true);
  const a = tile ? .62 : 1.02, up = tile ? .62 : .16, box = new THREE.Box3().setFromObject(obj, true), mid = box.getCenter(V3()), R = box.getSize(V3()).length() / 2 + .01, cam = studioCam, asp = ART.w / ART.h, clear = renderer.getClearColor(C3(0)), ca = renderer.getClearAlpha(), hour = P.hour, st = weather.storm, fl = weather.flash;
  cam.position.copy(mid).addScaledVector(T0.set(sin(a), up, cos(a)).normalize(), R * 3); cam.near = .01; cam.far = R * 6; cam.up.set(0, 1, 0); cam.lookAt(mid); cam.right = R * asp; cam.left = -cam.right; cam.top = R; cam.bottom = -R; cam.updateProjectionMatrix();
  weather.storm = weather.flash = 0; setHour(9.5); G.uFog.value = G.uMist.value = 0; renderer.setClearColor(0, 0); let shot = false;
  for (let pass = 0; pass < 2; pass++) { // the first pass finds the edges, the second fills the frame
    renderer.setRenderTarget(artRT); renderer.clear(); renderer.render(studio, cam); renderer.readRenderTargetPixels(artRT, 0, 0, ART.w, ART.h, artRT.buf); if (pass) { shot = true; break; }
    let x0 = ART.w, x1 = -1, y0 = ART.h, y1 = -1; for (let y = 0; y < ART.h; y++) for (let x = 0; x < ART.w; x++) if (artRT.buf[(y * ART.w + x) * 4 + 3]) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } if (x1 < 0) break;
    const X = x => lerp(cam.left, cam.right, x / ART.w), Y = y => lerp(cam.bottom, cam.top, y / ART.h), cx = (X(x0) + X(x1 + 1)) / 2, cy = (Y(y0) + Y(y1 + 1)) / 2, hh = max((Y(y1 + 1) - Y(y0)) / 2, (X(x1 + 1) - X(x0)) / 2 / asp) * 1.09; cam.left = cx - hh * asp; cam.right = cx + hh * asp; cam.bottom = cy - hh; cam.top = cy + hh; cam.updateProjectionMatrix();
  }
  renderer.setRenderTarget(null); renderer.setClearColor(clear, ca); weather.storm = st; weather.flash = fl; setHour(hour); stand.remove(obj); if (off) off(); if (shot) film(g, g.createImageData(ART.w, ART.h)); return c;
}
function outline(src) { // grow the shape twice and keep the ring in between, so small gaps in leaves close
  const mk = () => { const c = document.createElement('canvas'); c.width = ART.w; c.height = ART.h; return c; }, grow = r => { const c = mk(), g = c.getContext('2d'); for (let i = 0; i < 32; i++) g.drawImage(src, cos(i / 32 * TAU) * r, sin(i / 32 * TAU) * r); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = getComputedStyle(document.body).getPropertyValue('--dim').trim() || '#5e3a5c'; g.fillRect(0, 0, ART.w, ART.h); for (let i = 0; i < 3; i++) { g.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0); } return c; };
  const c = grow(8.2); c.getContext('2d').globalCompositeOperation = 'destination-out'; c.getContext('2d').drawImage(grow(3.5), 0, 0); return c;
}
function artFor(f, line) {
  const id = f[0]; if (!artOf.has(id)) { let c; if (f[3].flat) { c = document.createElement('canvas'); c.width = ART.w; c.height = ART.h; f[3](c.getContext('2d')); } else c = shoot(f[3], id[0] === 'l' || id === 'e-summit'); artOf.set(id, c); }
  if (line && !lineOf.has(id)) lineOf.set(id, outline(artOf.get(id))); return line ? lineOf.get(id) : artOf.get(id);
}
let artJob = 0;
function drawFinds(name) {
  gatherFinds(); const title = modeWas === 'title', [here] = whoseBook(), box = $('bookpage'), todo = [], job = artJob, msg = document.createElement('p'), ul = document.createElement('ul'); box.textContent = ''; ul.className = 'finds';
  msg.textContent = `Colour: seen in ${title && here.size ? 'life ' + slotNow : 'this life'}. Grey: seen in another life. Outline: not seen yet.`; box.append(ul, msg);
  for (const f of FINDS[name]) { const li = document.createElement('li'), pic = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), st = here.has(f[0]) ? 'now' : everFound.has(f[0]) ? 'once' : 'never'; li.className = st + (fresh.delete(f[0]) ? ' new' : ''); pic.className = 'pic'; b.textContent = st === 'never' ? 'Not yet' : f[1]; p.textContent = st === 'now' ? '' : st === 'once' ? 'In another life' : f[2]; li.append(pic, b, p); ul.append(li); todo.push([f, st, pic]); }
  const next = () => { if (job !== artJob || openId !== 'book') return; const t0 = performance.now(); while (todo.length && performance.now() - t0 < 24) { const [f, st, pic] = todo.shift(), c = document.createElement('canvas'), src = artFor(f, st === 'never'); c.width = ART.w; c.height = ART.h; c.getContext('2d').drawImage(src, 0, 0); c.setAttribute('aria-hidden', 'true'); pic.append(c); } if (todo.length) setTimeout(next, 8); }; setTimeout(next, 30);
}
