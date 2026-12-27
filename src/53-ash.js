/* ───────── The ash years: falling ash, and Smoking Hill erupts all the time ─────────
   The column of ash uses the shared puffs of the clouds (30-life.js), lit red from below. The streaks on the slopes are painted into the ground (19-lava.js). The thrown blocks are one shared object. No light source: a real one would touch the whole valley. */
const ASH = { flakes: 1800, box: 44, quiet: [70, 150], blast: 9 }; // flakes in a box this wide around the camera, seconds between rumbles, how long one lasts
/* n: puffs in the column, half of it on low graphics. foot, top: metres. rise: share of the way up per second. wide: half its width at the foot and at the top. puff: size of a puff, the same. bend: how far the top leans per metre of height in a strong wind. red: metres up which the glow reaches.
   blocks: thrown pieces, none on low graphics. bolt: seconds between two flashes in the column. loud, hear: the deep rumble, and metres at which it is gone. */
const ERUPT = { n: 220, foot: 625, top: 1700, rise: .0062, wide: [34, 460], puff: [56, 330], bend: .95, red: 330, blocks: 36, bolt: [6, 19], loud: .42, hear: 3800 };
const SHARDS = 28, FALLING = 2; // glowing pieces of a fall in the same object as the blocks, and how many times the usual flakes there are for a heavy fall (53-ashfall.js)
const steady = matchMedia('(prefers-reduced-motion:reduce)'); // reduced motion: no flashes, no flicker
const ember = CLIMATE.ash ? (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#ff9a48'); r.addColorStop(.25, '#c8431a'); r.addColorStop(.6, '#4a1206'); r.addColorStop(1, '#000000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 })), v = PLACES.volcano; s.position.set(v.x, 665, v.z); s.renderOrder = 5; scene.add(s);
  const n = ASH.flakes * FALLING, L = ASH.box, p = new Float32Array(n * 3), q = rng(7); for (let i = 0; i < n * 3; i++) p[i] = q() * L; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const off = { value: V3() }, thick = { value: .6 }, big = { value: 1 }; geo.setDrawRange(0, ASH.flakes);
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...G, uPx: { value: 900 }, uOff: off, uThick: thick, uBig: big },
    vertexShader: `uniform vec3 uOff;uniform float uPx,uTime,uThick,uBig;varying float va;varying vec3 vQ;void main(){float k=fract(position.x*7.31+position.z*3.7);vec3 w=position+uOff*vec3(1.,.7+.6*k,1.);w.xz+=.5*vec2(sin(uTime*(.6+k)+k*40.),cos(uTime*(.5+k)+k*70.));
      w=mod(w-cameraPosition,${L.toFixed(1)})-${(L / 2).toFixed(1)};float d=length(w);va=step(fract(k*13.7),uThick)*smoothstep(${(L / 2).toFixed(1)},${(L / 3).toFixed(1)},d)*smoothstep(.6,2.,d);vQ=cameraPosition+w;vec4 e=viewMatrix*vec4(vQ,1.);gl_Position=projectionMatrix*e;gl_PointSize=min((.04+.06*k)*uBig*uPx/max(-e.z,.5),14.);}`,
    fragmentShader: PARS + `varying float va;void main(){float a=smoothstep(.5,.2,length(gl_PointCoord-.5))*va*.85;if(a<.02)discard;gl_FragColor=vec4(vec3(.62,.59,.57)*(uAmb*1.2+uSunC*.6),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m);
  // lightning: one forked line, drawn once, shown for a moment somewhere in the column
  const b = document.createElement('canvas'); b.width = 128; b.height = 256; const h = b.getContext('2d'), w = rng(19); h.fillStyle = '#000'; h.fillRect(0, 0, 128, 256); h.strokeStyle = '#cfd8ff'; h.shadowColor = '#8fa4ff'; h.shadowBlur = 9; h.lineCap = 'round';
  const fork = (x, y, to, k) => { h.lineWidth = 3.4 * k; h.beginPath(); h.moveTo(x, y); while (y < to) { y += 9 + w() * 11; x = clamp(x + (w() - .5) * 30, 14, 114); h.lineTo(x, y); if (k > .6 && w() < .3) { h.stroke(); fork(x, y, min(to, y + 50 + w() * 50), k * .5); h.lineWidth = 3.4 * k; h.beginPath(); h.moveTo(x, y); } } h.stroke(); }; fork(64, 10, 238, 1);
  const bt = new THREE.CanvasTexture(b); bt.colorSpace = THREE.SRGBColorSpace; const bolt = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false })); bolt.visible = false; bolt.renderOrder = 5; scene.add(bolt);
  // thrown blocks: each flies its own arc again and again, lies for a moment where it lands, and fades
  const rockShape = new THREE.IcosahedronGeometry(1, 0), sides = [], w2 = rng(5); for (let i = 0; i < rockShape.attributes.position.count; i += 3) { const k = .45 + .55 * w2(); for (let j = 0; j < 3; j++) sides.push(k, k, k); } rockShape.setAttribute('color', new THREE.Float32BufferAttribute(sides, 3)); // each side a little brighter or darker, or it looks flat
  const blocks = new THREE.InstancedMesh(rockShape, new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, vertexColors: true }), ERUPT.blocks + SHARDS); blocks.frustumCulled = false; blocks.castShadow = false; scene.add(blocks);
  const arcs = Array.from({ length: ERUPT.blocks }, () => ({ t: rand(-14, 0), v: V3(), p: V3(), s: 1, down: 0 })), one = C3('#ff8a30'); for (let i = 0; i < ERUPT.blocks + SHARDS; i++) blocks.setColorAt(i, one);
  return { s, geo, big, off: off.value, thick, wait: 40, t: 0, bolt, flash: 0, flashAt: 0, next: 5, blocks, arcs, lean: V3(wind.x, 0, wind.z), hot: 0 };
})() : null;
function stepAsh(dt) {
  if (!ember) return; const e = ember, v = PLACES.volcano; e.wait -= dt; e.t = max(0, e.t - dt); { const a = heave.here * (heave.safe ? .45 : 1); e.thick.value = max(.5 + .5 * weather.storm, min(1, .5 + 1.2 * a)); e.big.value = 1 + 1.3 * a; e.geo.setDrawRange(0, round(ASH.flakes * (1 + (qNow > 0 ? FALLING - 1 : 0) * a))); e.off.y -= 2.4 * a * dt; } stepHeave(dt);
  e.off.x += wind.x * .5 * dt; e.off.z += wind.z * .5 * dt; e.off.y -= 1.3 * dt;
  if (e.wait < 0) { e.wait = rand(...ASH.quiet); e.t = ASH.blast; const d = hypot(P.pos.x - v.x, P.pos.z - v.z); snd.thunder(d < 1500 ? .9 : .45, min(4, d / 900)); if (mode === 'play') { if (!steady.matches) shake = max(shake, d < 1500 ? .5 : .18); rumble(.5, .2, 700); hint('rumble', 'Smoking Hill rumbles', 400); } }
  const T = G.uTime.value, f = steady.matches ? 1 : 1 + .12 * sin(T * 3.1) + .08 * sin(T * 7.7); e.hot = damp(e.hot, e.t / ASH.blast, 1.5, dt);
  e.s.material.opacity = clamp((.55 + .4 * (1 - light) + .3 * e.hot) * f) * lerp(.3, 1, smooth(250, 1100, e.s.position.distanceTo(camera.position))); e.s.scale.setScalar((480 + 260 * e.hot) * f); lavaHeat.value = lerp(.5, 1, 1 - light) * (.92 + .08 * f) * (1 + .3 * e.hot);
  e.lean.x = damp(e.lean.x, wind.x, .02, dt); e.lean.z = damp(e.lean.z, wind.z, .02, dt); // slow: a gust must not swing a column two kilometres high
  stepBolt(e, dt); stepBlocks(e, dt);
}
/* the middle of the column at t, from 0 at the crater to 1 at the top */
function plumeAt(t, o) { const l = ember.lean, w = hypot(l.x, l.z) || 1, b = t ** 1.6 * ERUPT.top * ERUPT.bend * min(1, .25 + w / 9) / w; return o.set(PLACES.volcano.x + l.x * b, ERUPT.foot + t * ERUPT.top, PLACES.volcano.z + l.z * b); }
function stepBolt(e, dt) {
  e.flash *= exp(-9 * dt); if (steady.matches) { e.flash = 0; e.bolt.visible = false; return; }
  if ((e.next -= dt) < 0) { const again = Math.random() < .35; e.next = again ? rand(.12, .3) : rand(...ERUPT.bolt); e.flash = rand(.55, .8); if (!e.twice) e.flashAt = rand(.1, .5); e.twice = again; plumeAt(e.flashAt, e.bolt.position); const w = lerp(...ERUPT.wide, e.flashAt); e.bolt.position.x += rand(-.6, .6) * w; e.bolt.position.z += rand(-.6, .6) * w; e.bolt.scale.set(rand(150, 260) * (Math.random() < .5 ? -1 : 1), rand(330, 520), 1); e.bolt.material.rotation = rand(-.5, .5); }
  e.bolt.visible = e.flash > .04; e.bolt.material.opacity = min(1, e.flash * 1.6);
}
const blockM = new THREE.Matrix4(), blockQ = new THREE.Quaternion(), blockS = V3(), hotC = C3('#ffb04a'), coolC = C3('#a51d06'), stoneC = C3('#1d1412');
function stepBlocks(e, dt) {
  const b = e.blocks, v = PLACES.volcano, near = stepShards(b, dt), far = qNow > 0; b.visible = far || !!near; if (!b.visible) return; b.count = ERUPT.blocks + (near ? SHARDS : 0);
  e.arcs.forEach((a, i) => {
    a.t += dt; if (a.t >= 0 && !a.on) { const d = rand(TAU), out = rand(4, 34); a.on = 1; a.down = 0; a.t = 0; a.s = rand(2.6, 6.5); a.v.set(cos(d) * out, rand(52, 98) * (1 + .15 * e.hot), sin(d) * out); a.p.set(v.x + cos(d) * 20, ERUPT.foot + 5, v.z + sin(d) * 20); }
    if (a.on && !a.down) { a.v.y -= 9.8 * dt; a.p.addScaledVector(a.v, dt); if (a.v.y < 0 && a.p.y < heightAt(a.p.x, a.p.z)) { a.down = a.t; a.p.y = heightAt(a.p.x, a.p.z); } }
    const lying = a.down ? a.t - a.down : 0; if (lying > 7) { a.on = 0; a.down = 0; a.t = rand(-5, 0); }
    blockQ.setFromAxisAngle(T0.set(.6, .5, .62), a.down ? i : a.t * 2 + i); blockM.compose(a.p, blockQ, blockS.setScalar(a.on && far ? a.s * (1 - smooth(5, 7, lying)) * smooth(40, 130, a.p.distanceTo(camera.position)) : 0)); b.setMatrixAt(i, blockM);
    tmpC.copy(hotC).lerp(coolC, smooth(5, 26, a.t)).lerp(stoneC, smooth(1, 6, lying)); b.setColorAt(i, tmpC);
  }); b.instanceMatrix.needsUpdate = true; b.instanceColor.needsUpdate = true;
}
/* The puffs of the column, called by drawClouds() where the column stands among the clouds. n: puffs used so far. The last number of a puff: 0 to 1 is a cloud, 2 and more is ash with a red glow, 4 and more is ash lit by lightning */
const plumeC = V3(), plumePuffs = Array.from({ length: ERUPT.n }, () => ({ x: 0, y: 0, z: 0, r: 0, a: 0, w: 0, t: 0, i: 0, d: 0 }));
const plumeFar = cp => { plumeAt(clamp((cp.y - ERUPT.foot) / ERUPT.top), plumeC); return plumeC.distanceToSquared(cp); };
function plume(n) {
  const e = ember, cp = camera.position, N = qNow > 0 ? ERUPT.n : ERUPT.n / 2, L = plumePuffs, T = G.uTime.value, X = puffP.array, S = puffS.array;
  for (let i = 0; i < ERUPT.n; i++) {
    const q = L[i]; if (i >= N) { q.d = -1; continue; } const t = (i / N + T * ERUPT.rise) % 1, a = i * 2.4 + T * .015 * (i % 2 ? 1 : -1), c = plumeAt(t, plumeC), wide = lerp(...ERUPT.wide, t ** .8) * sqrt(i * .618 % 1); q.t = t; q.i = i;
    q.x = c.x + cos(a) * wide; q.y = c.y + 26 * sin(i * 5.1) * t; q.z = c.z + sin(a) * wide; q.r = lerp(...ERUPT.puff, t ** .85) * (.8 + .4 * (i * .379 % 1)) * (N < ERUPT.n ? 1.2 : 1); q.d = hypot(q.x - cp.x, q.y - cp.y, q.z - cp.z);
    q.a = smooth(0, .03, t) * (1 - smooth(.5, 1, t)) * smooth(q.r * 1.1, q.r * 2.6, q.d); // near the camera a puff fades, so nothing stands in the way when you fly past
    const lit = e.flash > .04 ? e.flash * exp(-(((t - e.flashAt) / .07) ** 2)) : 0, red = exp(-(q.y - ERUPT.foot) / ERUPT.red) * (.75 + .25 * e.hot); q.w = lit > .05 && lit > red ? 4 + min(.99, lit) : 2 + min(.99, red);
  }
  L.sort((a, b) => b.d - a.d);
  for (const q of L) { if (q.d < 0 || q.a < .01 || n >= NP) continue; const k = n * 4; X[k] = q.x; X[k + 1] = q.y; X[k + 2] = q.z; X[k + 3] = q.r; S[k] = q.i * .37 % 1; S[k + 1] = .25 + .6 * q.t; S[k + 2] = q.a; S[k + 3] = q.w; n++; }
  return n;
}
/* how loud the mountain is where you are, 0 to 1 */
const eruptHere = () => ember ? clamp(1 - hypot(P.pos.x - PLACES.volcano.x, P.pos.z - PLACES.volcano.z) / ERUPT.hear) ** 2 : 0;
