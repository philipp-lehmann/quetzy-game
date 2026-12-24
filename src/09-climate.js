/* ───────── Climates ─────────
   One per generation, each harder than the one before. A valley keeps its climate in the save. 1 is the valley as it was built.
   drop: how far the water has sunk, in metres. bars: how high the river bed rises
   between the pools that are left, 0 for an unbroken river. trees, ferns: how much still grows. storm: chance that dark clouds build. cover: small
   clouds. lift: strength of thermals. sun: warmth at midday. night: cooling after dark. thirst: extra need for water in the heat.
   fog: haze. haze: its colour, and how strong. prey: how often small animals appear. swap: ground and water colours. leaf: plants, darkest and lightest. */
const CLIMATES = {
  green: { name: 'Green valley', drop: 0, bars: 0, trees: 1, ferns: 1, storm: .42, cover: .36, lift: 1, sun: 1, night: 1, thirst: 1, fog: 1, haze: ['#ffffff', 0], prey: {}, swap: {}, leaf: ['.8,.86,.72', '1.2,1.1,.92'],
    next: 'The next valley will be green, much like this one.', again: 'The next valley will be green, much like this one.', hello: '' },
  dry: { name: 'Drylands', drop: 1.1, bars: 1.9, trees: .5, ferns: .5, storm: .07, cover: .2, lift: 1.3, sun: 1.25, night: 1.7, thirst: 2, fog: 1.7, haze: ['#e6cd9c', .45],
    prey: { fish: 1.8, minnow: 1.8, lizard: 1.5, multi: .6, mammal: .5, crab: .7, turtle: 1.5 }, leaf: ['1.25,.95,.6', '1.75,1.25,.8'],
    swap: { '#92794f': '#b8a074', '#6a523b': '#9a7c55', '#67703a': '#a3915a', '#97905a': '#bfa974', '#4b5a34': '#8d7d4c', '#2f3d1c': '#6b6236', '#4b5a2a': '#8a7b47', '#6e6747': '#8a7752', '#57583f': '#76684a', '#6f8d68': '#93936a', '#1c4f50': '#3b5f55' },
    next: 'The rains are failing. The next valley will be dry: water far apart, hot days and cold nights, but strong warm air.', again: 'It stays dry. The next valley will be much like this one.', hello: 'The rains have failed and the streams are gone. Drink whenever you can.' },
};
/* generation 1 to 6: wetlands, green valley, ferns, drylands, ash, apocalypse. Those not built yet borrow the nearest one */
const LADDER = ['green', 'green', 'green', 'dry', 'dry', 'dry'], climateFor = gen => LADDER[Math.min(gen, LADDER.length) - 1] || 'green';
const climateOf = s => !s?.seed ? 'green' : CLIMATES[s.climate] ? s.climate : climateFor(s.p?.gen || 1); // the valley laid out by hand stays green
let CLIMATE_ID = 'green', CLIMATE = CLIMATES.green;
