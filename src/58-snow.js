/* ───────── In the snow ─────────
   Where it lies is worked out in 19-snow.js. Here is what happens when you stand in it: tracks, a soft landing, the cold, and somebody else's tracks.
   max: prints kept, and how many on the lowest graphics. The oldest makes room for the next one. see: metres from which they are drawn. deep: how much snow counts as snow.
   cold: how much colder you get while you stand in it, never below `floor`, so it does no harm by itself. soft: m/s that a landing may be harder.
   trail: another one of your kind walked here before you, at most one trail per spot. steps: strides, far: metres between two trails. */
const DRIFT = { max: [260, 640], see: 260, deep: .55, cold: 11, floor: 17, soft: 2.4, trail: { steps: 17, far: 500 } };
let inSnow = 0, snowT = 0;
const prints = (() => {
  const Q = 128, c = document.createElement('canvas'); c.width = Q * 4; c.height = Q; const g = c.getContext('2d');
  /* dark where the foot went in, light at the rim. Four shapes: your foot, your hand, three toes, a round foot. Forward is up */
  const toe = (i, x, y, a, l, w) => { g.save(); g.translate(i * Q + x, y); g.rotate(a); g.beginPath(); g.ellipse(0, -l / 2, w, l / 2 + w * .6, 0, 0, TAU); g.fill(); g.restore(); };
  const shapes = [() => { toe(0, 64, 104, 0, 52, 13); for (const a of [-.34, -.11, .11, .34]) toe(0, 64 + a * 30, 62, a, 42, 5.5); }, () => { toe(1, 64, 78, 0, 10, 14); toe(1, 66, 74, .5, 40, 6); toe(1, 70, 78, 1.35, 36, 6); toe(1, 62, 82, 2.6, 30, 6); },
    () => { toe(2, 64, 100, 0, 20, 12); for (const a of [-.55, 0, .55]) toe(2, 64, 84, a, a ? 46 : 58, 8); }, () => { toe(3, 64, 92, 0, 56, 36); }];
  g.lineJoin = g.lineCap = 'round'; for (const [w, a, col] of [[6, .55, '#ffffff'], [0, 1, '#404040']]) { g.globalAlpha = a; g.fillStyle = col; if (w) { g.shadowColor = '#ffffff'; g.shadowBlur = 11; } else g.shadowBlur = 0; for (const f of shapes) f(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; const geo = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), cell = new THREE.InstancedBufferAttribute(new Float32Array(DRIFT.max[1]), 1); geo.setAttribute('aC', cell);
  const mat = patch(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), 'print', { '#include <common>': '#include <common>\nattribute float aC;', '#include <uv_vertex>': '#include <uv_vertex>\nvMapUv=vec2((uv.x+aC)*.25,uv.y);', '#include <project_vertex>': '#include <project_vertex>\n{float d=length(mvPosition.xyz);vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-min(.45+d*.02,2.)/max(d,2.)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}' /* the ground is drawn a little coarser than it is, so a print counts as nearer than it lies */ },
    { '#include <map_fragment>': 'vec4 pt=texture2D(map,vMapUv);float pd=distance(vQ,cameraPosition);diffuseColor=vec4(pt.r>.6?qSnowC(.3)*1.08:qSnowC(.5)*mix(vec3(.34,.41,.54),vec3(.5,.47,.46),uSnow.w),pt.a*.95*(1.-smoothstep(120.,240.,pd)));if(diffuseColor.a<.01)discard;', '#include <normal_fragment_begin>': 'vec3 normal=normalize(viewMatrix[1].xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;' });
  const m = new THREE.InstancedMesh(geo, mat, DRIFT.max[1]); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 1; scene.add(m); let at = 0; const X = V3(), Y = V3(), Z = V3(), M = new THREE.Matrix4(), P0 = V3();
  return { mesh: m, n: () => m.count, at: V3(1e9, 0, 0), clear() { at = m.count = 0; },
    /* kind: which shape. yaw: where the toes point. l, w: size in metres. left: mirrored */
    add(kind, x, z, yaw, l, w, left) {
      if (snowAt(x, z) < DRIFT.deep) return false; const max1 = DRIFT.max[qNow > 0 ? 1 : 0]; if (at >= max1) at = 0; const [gx, gz] = gradAt(x, z, 1.5); Y.set(-gx, 1, -gz).normalize(); Z.set(sin(yaw), 0, cos(yaw)).addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z);
      P0.set(x, heightAt(x, z) + .03, z); M.makeBasis(X.multiplyScalar((left ? w : -w) * 1.35), Y, Z.multiplyScalar(-l * 1.35)); M.setPosition(P0); m.setMatrixAt(at, M); cell.array[at] = kind; at++; m.count = max(min(m.count, max1), at); m.instanceMatrix.needsUpdate = cell.needsUpdate = true; this.at.copy(P0); return true;
    } };
})();
prints.mesh.material.side = THREE.DoubleSide; // mirrored ones would be seen from behind
/* a dinosaur has put its foot down, called from foot() in 40-creatures.js */
function trod(o, F, l) { if (F.y < G.uSnow.value.x - 400) return; const s = o.k * max(.16, l.r?.[4] || .2) * 2.4, big = (o.c.legs?.length || 1) > 1 && o.k * o.c.legs[0].y > 1.2; prints.add(big ? 3 : 2, F.x, F.z, o.yaw, s * (big ? 1.3 : 1.5), s * 1.1, 0); }
/* the steps of a Quetzalcoatlus. The same sum as the gait in pose(): a limb comes down each time its phase passes a whole number */
function quetzSteps(o, pos, yaw, k) {
  const a = o.paces ||= [0, 0, 0, 0], duty = lerp(.68, .5, smooth(2, 6, o.spd)), amp = max(o.spd * 1.15 / (.55 + .2 * o.spd) * duty, o.wamp * .5) * o.wamp, c = cos(yaw), n = sin(yaw); let down1 = 0;
  for (let i = 0; i < 4; i++) { const w = i >> 1, hand = i % 2, q = floor(o.wph + (w ? 0 : .5) + hand * .16); if (q === a[i]) continue; a[i] = q; if (o.wamp < .15) continue; const s = w ? 1 : -1, X = s * (hand ? .6 : .26) * k, Z = ((hand ? .74 : -.48) + amp * .5) * k; if (prints.add(hand, pos.x + X * c + Z * n, pos.z + Z * c - X * n, yaw + (hand ? s * .25 : s * .1), (hand ? .5 : .58) * k, (hand ? .5 : .4) * k, s > 0)) down1 = 1; }
  return down1;
}
/* somebody walked here and took off. Laid out once you are close, so that it is there when you look */
let trails = [];
function strangeTrail(x, z, from = 14) {
  if (trails.some(t => hypot(t.x - x, t.z - z) < DRIFT.trail.far)) return null; const k = .92, stride = 1.9 * k;
  for (let i = 0; i < 40; i++) {
    const a0 = rand(TAU), d = from + rand(10), bend = rand(-.07, .07); let X = x + sin(a0) * d, Z = z + cos(a0) * d, a = a0 + rand(1.2, 2) * (i % 2 ? 1 : -1), ok = 1; const way = [];
    for (let s = 0; s < DRIFT.trail.steps && ok; s++) { way.push([X, Z, a]); if (snowAt(X, Z) < .8 || hypot(...gradAt(X, Z, 3)) > .75) ok = 0; X += sin(a) * stride; Z += cos(a) * stride; a += bend; } if (!ok) continue;
    way.forEach(([u, v, b], s) => { for (const e of [-1, 1]) { const l = (e > 0 ? .5 : 0) * stride, c = cos(b), n = sin(b); for (const hand of [0, 1]) { const A = e * (hand ? .6 : .26) * k, B = l + (hand ? .95 : 0); prints.add(hand, u + A * c + B * n, v + B * c - A * n, b + e * .12, (hand ? .5 : .58) * k, (hand ? .5 : .4) * k, e > 0); } } });
    const [u, v, b] = way[way.length - 1]; for (const e of [-1, 1]) prints.add(1, u + sin(b) * 2.6 + cos(b) * e * .8, v + cos(b) * 2.6 - sin(b) * e * .8, b + e * .3, .75 * k, .8 * k, e > 0); // both hands at once, pressed in hard: the launch
    const t = { x: u, z: v, x0: way[0][0], z0: way[0][1], told: 0 }; trails.push(t); return t;
  }
  return null;
}
function clearSnow() { prints.clear(); trails = []; inSnow = 0; snowT = 0; }
function stepSnow(dt) {
  const ground = P.mode === 'ground' && P.hp > 0, high = P.pos.y > G.uSnow.value.x - 400, k = kOf();
  if ((snowT -= dt) < 0) {
    snowT = .25; inSnow = ground && high ? snowAt(P.pos.x, P.pos.z) : 0;
    if (inSnow > DRIFT.deep && mode === 'play') { find('l-snow'); note('snow'); if (!staged && !trails.length && P.gs > .5) strangeTrail(P.pos.x, P.pos.z); for (const t of trails) if (!t.told && hypot(t.x - P.pos.x, t.z - P.pos.z) < 5) { t.told = 1; popup('The tracks of another one of your kind end here. It took off', 5); } }
  }
  if (ground && inSnow > .2 && mode === 'play') { if (quetzSteps(me, P.pos, P.yaw, k) && P.gs > 3) dust.puff(P.pos.x, heightAt(P.pos.x, P.pos.z) + .1, P.pos.z, 2, { spread: .5 * k, v: 1.2, up: 1, size: .5 }); } else if (me.paces) me.paces = null;
  if (high) for (const q of peers) if (q.mode === 'ground' && abs(q.pos.x - P.pos.x) + abs(q.pos.z - P.pos.z) < 200) quetzSteps(q.m, q.pos, q.yaw, q.k);
  const c = camera.position; prints.mesh.visible = prints.n() > 0 && hypot(prints.at.x - c.x, prints.at.y - c.y, prints.at.z - c.z) < DRIFT.see + 120;
}
/* the best place to stand in the snow: fairly level, white all round and with a view */
function snowSpot() {
  if (snowSpot.at !== undefined && snowSpot.line === G.uSnow.value.x) return snowSpot.at; let best = null, top = 0; const v = PLACES.volcano;
  for (let z = -3500; z < 3500; z += 24) for (let x = -3500; x < 3500; x += 24) {
    const h = heightAt(x, z); if (h < G.uSnow.value.x - 150 || hypot(x - v.x, z - v.z) < 1200 || snowAt(x, z) < .9) continue; let s = 0, r = 0; for (let a = 0; a < TAU; a += .785) { s += snowAt(x + sin(a) * 14, z + cos(a) * 14) + .6 * snowAt(x + sin(a) * 30, z + cos(a) * 30); r += heightAt(x + sin(a) * 120, z + cos(a) * 120) / 8; }
    s += clamp((h - r) / 30, -1.5, 2) - hypot(...gradAt(x, z, 10)) * 9; if (s > top) { top = s; best = [x, z]; } }
  snowSpot.line = G.uSnow.value.x; return snowSpot.at = best;
}
/* where the ground falls away most gently: the way you look */
function snowView([x, z]) { let b = [x, z + 9], low = 1e9; for (let a = 0; a < TAU; a += .2) { let m = -1e9; for (const d of [30, 60, 120, 260, 600]) m = max(m, (heightAt(x + sin(a) * d, z + cos(a) * d) - heightAt(x, z)) / d); if (m < low) { low = m; b = [x + sin(a) * 50, z + cos(a) * 50]; } } return b; }
NOTES.snow = ['Snow that was never here', 'This snow is the game speaking. Soils from this very area point to 21 to 23 °C over the year, and even a peak of 800 m would have stayed mild. Elsewhere in the same warm world there may have been ice: scratched stones in southern China hint at small glaciers on high mountains.'];
if (snowRow().line < SNOW.none) FINDS.Places.push(FIND['l-snow'] = ['l-snow', 'Snow', 'White ground, high in the mountains.', () => { const s = snowSpot(); return slice(s ? { x: s[0], z: s[1] } : 'crag', 260, 1.2)(); }]);
