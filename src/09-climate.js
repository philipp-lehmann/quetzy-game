/* ───────── Climates ─────────
   One per generation, each harder than the one before. A valley keeps its climate in the save. 1 is the valley as it was built.
   drop: how far the water has sunk, in metres. bars: how high the river bed rises
   between the pools that are left, 0 for an unbroken river. trees, ferns: how much still grows. storm: chance that dark clouds build. cover: small
   clouds. lift: strength of thermals. sun: warmth at midday. night: cooling after dark. thirst: extra need for water in the heat.
   fog: haze. haze: its colour, and how strong. prey: how often small animals appear. swap: ground and water colours. dim: strength of the sun, and its colour. grey: how dark the clouds are. ash: ash instead of rain.
   rise: how far the water stands higher, in metres. pools: ankle-deep pools on the valley floor, higher is more. palms: how many palms, in woods near the water and in groves along it. damp: lift of a thermal that starts over water. murk: how fast
   water turns opaque. mist: mist at dawn and dusk.
   herds: large animals, share of the usual number. map: open ground, plants and woods on the map. leaf: plants, darkest and lightest. wilt: how much of their colour is gone. */
const CLIMATES = {
  wet: { name: 'Wetlands', wilt: 0, drop: 0, rise: .6, pools: .09, bars: 0, trees: 1, ferns: 1, palms: .6, storm: .5, cover: .42, lift: .9, damp: .6, murk: 3.4, mist: 2, sun: 1, night: .8, thirst: 1, fog: 1.5, haze: ['#dde6da', .35], dim: [1, '#ffffff', 0], grey: 0, herds: 1,
    prey: { minnow: 1.5, crab: 1.5, snail: 1.5, mussel: 1.5, turtle: 1.5 }, leaf: ['.68,.9,.58', '1.02,1.16,.78'], map: [[206, 208, 156], [146, 186, 110], [56, 116, 84]],
    swap: { '#92794f': '#85754c', '#6a523b': '#665638', '#67703a': '#5c7433', '#97905a': '#7d8c48', '#4b5a34': '#3f5a2d', '#2f3d1c': '#28401d', '#4b5a2a': '#3f5c28', '#dcc79c': '#c0b184', '#bda57c': '#9b8d63', '#6e6747': '#57522f', '#57583f': '#434a2c', '#6f8d68': '#68784a', '#1c4f50': '#2a4c40' },
    next: 'The water is rising. The next valley will be wetlands: shallows everywhere, much small prey, but weak warm air over the water.', again: 'It stays wet. The next valley will be much like this one.', hello: 'You are thirsty, and there is water all around. Warm air is weak over water, so look for it above dry ground.' },
  green: { name: 'Green valley', wilt: 0, drop: 0, bars: 0, trees: 1, ferns: 1, storm: .42, cover: .36, lift: 1, sun: 1, night: 1, thirst: 1, fog: 1, haze: ['#ffffff', 0], prey: {}, swap: {}, leaf: ['.8,.86,.72', '1.2,1.1,.92'],
    next: 'The water is falling. The next valley will be green: one clear river, more open ground and stronger warm air.', again: 'The next valley will be green, much like this one.', hello: '', dim: [1, '#ffffff', 0], grey: 0, herds: 1, map: [[247, 231, 190], [195, 210, 139], [84, 134, 104]] },
  dry: { name: 'Drylands', wilt: .3, drop: 1.1, bars: 1.9, trees: .5, ferns: .5, storm: .07, cover: .2, lift: 1.3, sun: 1.25, night: 1.7, thirst: 2, fog: 1.7, haze: ['#e6cd9c', .45],
    prey: { fish: 1.8, minnow: 1.8, lizard: 1.5, multi: .6, mammal: .5, crab: .7, turtle: 1.5 }, leaf: ['1.25,.95,.6', '1.75,1.25,.8'],
    swap: { '#92794f': '#b8a074', '#6a523b': '#9a7c55', '#67703a': '#a3915a', '#97905a': '#bfa974', '#4b5a34': '#8d7d4c', '#2f3d1c': '#6b6236', '#4b5a2a': '#8a7b47', '#6e6747': '#8a7752', '#57583f': '#76684a', '#6f8d68': '#93936a', '#1c4f50': '#3b5f55' },
    next: 'The rains are failing. The next valley will be dry: water far apart, hot days and cold nights, but strong warm air.', again: 'It stays dry. The next valley will be much like this one.', hello: 'The rains have failed and the streams are gone. Drink whenever you can.', dim: [1, '#ffffff', 0], grey: 0, herds: 1, map: [[247, 231, 190], [214, 190, 122], [141, 136, 84]] },
  ash: { name: 'Ash years', wilt: .85, drop: 0, bars: 0, trees: .6, ferns: .22, storm: .5, cover: .62, lift: .6, sun: .45, night: 1.5, thirst: 1, fog: 2.7, haze: ['#a08a80', .8], ash: 1, dim: [.62, '#ff9a66', .45], grey: .55, herds: .6,
    prey: { fish: .5, minnow: .5, mussel: .6, snail: .5, crab: .6, turtle: .5, lizard: .6, multi: .6, mammal: .6, pachy: .7, hatchling: .7 }, leaf: ['.55,.5,.47', '.95,.85,.78'], map: [[205, 198, 192], [168, 160, 154], [112, 104, 102]],
    swap: { '#92794f': '#8d8580', '#6a523b': '#6d6560', '#67703a': '#7b756a', '#97905a': '#98918a', '#4b5a34': '#66625a', '#2f3d1c': '#4c4845', '#4b5a2a': '#625d57', '#dcc79c': '#aaa19a', '#bda57c': '#8f8781', '#6e6747': '#6b6661', '#57583f': '#5b5753', '#a08c74': '#8b837d', '#6f6058': '#655d59', '#9a917f': '#98928d', '#77706a': '#75706c', '#b98d74': '#a38c82', '#a3767a': '#907d7c', '#6f8d68': '#7f8580', '#1c4f50': '#39484a' },
    next: 'The mountain is waking. Ash will cover the next valley: dim light, weak warm air and little food, but fewer hunters.', again: 'The ash keeps falling. The next valley will be much like this one.', hello: 'Ash falls from Smoking Hill. Food is scarce and the air hardly carries you. The ground near the mountain is warm.' },
};
/* What a climate leaves out is as in the green valley. */
const PLAIN = { rise: 0, pools: 0, palms: 0, damp: 1, murk: 1.25, mist: 1 }; for (const c of Object.values(CLIMATES)) for (const k in PLAIN) c[k] ??= PLAIN[k];
/* A climate between two others, t from 0 to 1: numbers, lists, colours and lists of numbers written as text. Give it a name and texts of its own. */
function blend(a, b, t, own) {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), num = (x, y) => +(x + (y - x) * t).toFixed(4);
  const mix = (x, y) => typeof x === 'number' ? num(x, y) : Array.isArray(x) ? x.map((v, i) => mix(v, y[i])) : x[0] === '#' ? '#' + hex(x).map((v, i) => Math.round(num(v, hex(y)[i])).toString(16).padStart(2, '0')).join('') : x.split(',').map((v, i) => num(+v, +y.split(',')[i])).join();
  const both = (x, y, plain) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map(k => [k, mix(x[k] ?? plain(k), y[k] ?? plain(k))])), out = {};
  for (const k in a) if (k in own) continue; else out[k] = k === 'prey' ? both(a[k], b[k], () => 1) : k === 'swap' ? both(a[k], b[k], c => c) : mix(a[k], b[k]);
  return { ...out, ...own };
}
CLIMATES.drought = blend(CLIMATES.green, CLIMATES.dry, .5, { name: 'First drought', next: 'The rains are getting weaker. The next valley will be drier: dry streams, a lower river, warmer days and stronger warm air.', again: 'The rains stay weak. The next valley will be much like this one.', hello: 'The rains are getting weaker and the streams have run dry. The river still flows.' });
/* generation 1 to 6. The first drought stands in for ferns, and ash for the apocalypse, until those are built */
const LADDER = ['wet', 'green', 'drought', 'dry', 'ash', 'ash'], climateFor = gen => LADDER[Math.min(gen, LADDER.length) - 1] || 'green';
/* A save keeps the climate written in it. Saves from before climates have none: they keep what they had, green in the valley laid out by hand */
const BEFORE = ['green', 'green', 'green', 'dry', 'ash'], climateOf = s => CLIMATES[s?.climate] ? s.climate : !s?.seed ? 'green' : BEFORE[Math.min(s.p?.gen || 1, 5) - 1];
/* Whether the climate of a life was chosen in the test menu. Saves from before this was written down: when it is not the one of their generation */
const triedOf = s => !!(s?.tried ?? (!!s?.seed && climateOf(s) !== climateFor(s.p?.gen || 1)));
/* Smoking Hill erupts in the ash years, and never in endless play, unless you chose the ash years in the test menu */
const hotOf = s => !!CLIMATES[climateOf(s)].ash && (s.p.play !== 'endless' || triedOf(s));
let CLIMATE_ID = 'green', CLIMATE = CLIMATES.green, ERUPTS = false, TRIED = false;
