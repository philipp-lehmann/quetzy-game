/* ───────── Changing years ─────────
   Only in endless play, and only once your first clutch has hatched: good years, a drought, a wet year and light ash come and go in the same valley.
   The climate itself is fixed while the page loads. What can change without that is changed here: weather, light, warmth, thirst, warm air, how many small animals there are, and the colour of what grows. The water stays where it is.
   P.endless.from: the day it began. Everything else follows from the date, so nothing more has to be saved. through: days you lived through in a drought and in the ash.
   Each row: kind and length in days. turn: days it takes to change over. */
const YEARS = { row: [['', 2], ['dry', 3], ['', 2], ['wet', 2], ['', 2], ['ash', 2]], turn: .7, dry: 2, ash: 1.3 };
/* times the value of the valley. haze and dim: a colour, and how much of it */
const YEAR = {
  dry: { name: 'A dry year', head: 'The rains stay away', text: 'The ferns turn yellow. The days are hotter and make you thirsty, but the warm air is strong.', over: ['It rains again', 'The valley turns green.'],
    storm: .1, cover: .6, sun: 1.3, night: 1.3, thirst: 1.8, lift: 1.2, light: 1.04, fog: 1.4, haze: ['#e6cd9c', .32], dim: ['#ffe2b0', .12], grey: 0, prey: { lizard: 1.4, fish: 1.2, minnow: .7, crab: .6, snail: .5, multi: .7, mammal: .7 } },
  wet: { name: 'A wet year', head: 'A wet year begins', text: 'Dark clouds come often, everything grows, and the shallows are full of small animals.', over: ['The rains ease', 'The valley dries off a little.'],
    storm: 1.7, cover: 1.25, sun: .92, night: .9, thirst: .8, lift: .88, light: .97, fog: 1.35, haze: ['#dde6da', .2], dim: ['#ffffff', 0], grey: .05, prey: { minnow: 1.4, crab: 1.4, snail: 1.4, mussel: 1.4, turtle: 1.3, multi: 1.2 } },
  ash: { name: 'Ash in the air', head: 'Ash in the air', text: 'Far away a mountain burns. The light is dim, warm air is weak and there is less to eat. It will pass.', over: ['The air clears', 'The ash is washed away.'],
    storm: 1, cover: 1.5, sun: .6, night: 1.25, thirst: 1, lift: .72, light: .74, fog: 2, haze: ['#a08a80', .55], dim: ['#ff9a66', .3], grey: .35, prey: { minnow: .7, crab: .7, snail: .7, mussel: .8, lizard: .75, multi: .75, mammal: .75, turtle: .8, fish: .8 } },
};
/* A year on top of a valley that is already dry or full of ash goes no further than this, unless the valley itself does */
const YEAR_MOST = { storm: .85, cover: .8, grey: .7, thirst: 2.2, night: 1.9, sun: 1.45, fog: 3 }, YEAR_LEAST = { sun: .45, lift: .6, light: .6, prey: .5 };
const within = (k, v, home = HOME[k]) => clamp(v, min(YEAR_LEAST[k] ?? -99, home), max(YEAR_MOST[k] ?? 99, home));
G.uYear = { value: new THREE.Vector2(0, 0) }; // x: how yellow it is, below 0 greener. y: how much ash lies on it
const HOME = CLIMATE, homeW = thermals.map(t => t.W), homeHaze = C3(HOME.haze[0]), homeDim = C3(HOME.dim[1]); CLIMATE = { ...HOME, haze: [...HOME.haze], dim: [...HOME.dim], prey: { ...HOME.prey } };
const year = { dry: 0, wet: 0, ash: 0, kind: '', i: -1, t: 0, set: '', force: '' };
/* flakes in the air, a box that goes along with the camera */
const flakes = (() => {
  const n = 700, L = 30, p = new Float32Array(n * 3), r = rng(7); for (let i = 0; i < n * 3; i++) p[i] = r() * L; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const uK = { value: 0 };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, uWind: G.uWind, uAmb: G.uAmb, uSunC: G.uSunC, uK }, vertexShader: `uniform float uTime,uK;uniform vec2 uWind;varying float vA;void main(){vec3 v=vec3(uWind.x*.6,-.9,uWind.y*.6);vec3 p=mod(position+v*uTime+.5*sin(uTime*.7+position.yzx*3.)-cameraPosition,${L}.)-${L / 2}.;float d=length(p);vA=uK*smoothstep(${L / 2}.,8.,d)*smoothstep(1.,3.,d);gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);gl_PointSize=clamp(46./gl_Position.w,1.5,9.);}`, fragmentShader: 'uniform vec3 uAmb,uSunC;varying float vA;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4((uAmb*.9+uSunC*.25)*.8,vA*.6*smoothstep(.5,.2,r));}' }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m); return { m, uK };
})();
/* where the row stands on day d after the beginning: which entry, and how far each kind has come */
function yearOn(d) {
  const R = YEARS.row, all = R.reduce((a, r) => a + r[1], 0); let t = ((d % all) + all) % all, i = 0; while (t >= R[i][1]) { t -= R[i][1]; i++; }
  const k = smooth(0, YEARS.turn, t), out = { i, n: floor(d / all) * R.length + i, kind: R[i][0], dry: 0, wet: 0, ash: 0 }, was = d < R[0][1] ? '' : R[(i + R.length - 1) % R.length][0]; if (was) out[was] += 1 - k; if (out.kind) out[out.kind] += k; return out;
}
const yearsOn = () => !staged && !waste.on && !!longLife()?.from;
const yearWords = () => yearsOn() && YEAR[year.kind] ? YEAR[year.kind].name + '.' : '';
function setYear(w) {
  const key = ['dry', 'wet', 'ash'].map(k => w[k].toFixed(2)).join(); Object.assign(year, w); if (key === year.set) return; year.set = key; const on = ['dry', 'wet', 'ash'].filter(k => w[k] > .001).map(k => [YEAR[k], w[k]]), f = k => on.reduce((a, [Y, q]) => a * lerp(1, Y[k], q), 1);
  for (const k of ['storm', 'sun', 'night', 'thirst', 'fog']) CLIMATE[k] = within(k, HOME[k] * f(k)); CLIMATE.cover = within('cover', HOME.cover * f('cover')); CLIMATE.grey = within('grey', HOME.grey + on.reduce((a, [Y, q]) => a + Y.grey * q, 0));
  hazeC.copy(homeHaze); dimC.copy(homeDim); CLIMATE.haze[1] = HOME.haze[1]; CLIMATE.dim[2] = HOME.dim[2]; CLIMATE.dim[0] = within('light', HOME.dim[0] * f('light'), HOME.dim[0]);
  for (const [Y, q] of on) for (const [c, l, [hex, k]] of [[hazeC, 1, Y.haze], [dimC, 2, Y.dim]]) { const at = l === 1 ? CLIMATE.haze : CLIMATE.dim, a = at[l], b = k * q; if (a + b > 0) c.lerp(tmpC.set(hex), b / (a + b)); at[l] = a + b * (1 - a); }
  for (const k of new Set([...Object.keys(HOME.prey), ...on.flatMap(([Y]) => Object.keys(Y.prey))])) CLIMATE.prey[k] = within('prey', (HOME.prey[k] ?? 1) * on.reduce((a, [Y, q]) => a * lerp(1, Y.prey[k] ?? 1, q), 1), HOME.prey[k] ?? 1);
  thermals.forEach((t, i) => { t.W = homeW[i] * (t.volcano ? 1 : within('lift', HOME.lift * f('lift')) / HOME.lift); }); G.uYear.value.set(w.dry - .8 * w.wet, w.ash); { const r = snowRow(); G.uSnow.value.x = r.line + SNOW.years.dry * w.dry + SNOW.years.wet * w.wet; G.uSnow.value.w = min(1, r.dirt + SNOW.years.ash * w.ash); } flakes.uK.value = w.ash; flakes.m.visible = w.ash > .02;
}
const NOYEAR = { i: -1, n: -1, kind: '', dry: 0, wet: 0, ash: 0 };
function stepYears(dt) {
  if (!staged) year.force = ''; if (year.force) { setYear({ ...NOYEAR, kind: year.force, [year.force]: 1 }); return; }
  if (!yearsOn()) { setYear(NOYEAR); return; }
  const e = P.endless, now = eggDay(), w = yearOn(now - e.from); setYear(w);
  if (year.day !== undefined && P.hp > 0) { const q = clamp(now - year.day, 0, .5); e.through ||= {}; for (const k of ['dry', 'ash']) if (w[k] > .5) e.through[k] = min(9, (e.through[k] || 0) + q); } year.day = now;
  if (e.told === undefined) e.told = w.n; if (e.told < w.n && mode === 'play' && !talking() && !hunted() && !nest?.t && !dance && !P.fight && G.uTime.value > newsT) { const was = YEARS.row[(w.i + YEARS.row.length - 1) % YEARS.row.length][0], Y = YEAR[w.kind]; e.told = w.n; if (Y) say(Y.head, Y.text, 7); else if (YEAR[was]) say(...YEAR[was].over, 5); newsT = G.uTime.value + 8; }
}
