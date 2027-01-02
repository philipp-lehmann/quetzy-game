/* ───────── 8. Flesh: animals are smooth tubes run along joint chains and re-posed every frame ───────── */
const skinMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'skin', { '#include <common>': '#include <common>\nattribute vec2 aS;varying vec2 vS;', '#include <begin_vertex>': 'vec3 transformed=position;vS=aS;' },
  { '#include <common>': '#include <common>\nvarying vec2 vS;', '#include <color_fragment>': '#include <color_fragment>\nfloat q1=texture2D(uN,vS*vec2(.9,1.)).g,q2=texture2D(uN,vS*vec2(4.3,5.)).g;diffuseColor.rgb*=.72+.34*smoothstep(.3,.7,q1)+.22*q2;',
    '#include <aomap_fragment>': 'float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);reflectedLight.indirectDiffuse*=.72+.28*smoothstep(-.9,.6,(vec4(normal,0.)*viewMatrix).y);reflectedLight.indirectDiffuse+=rim*(uAmb*.3+uSunC*.2*qSun(vQ))*(.3+diffuseColor.rgb);\n#include <aomap_fragment>' });
const T0 = V3(), T1 = V3(), T2 = V3(), T3 = V3(), SD = V3(), UP = V3();
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
class Flesh {
  constructor(defs, col) { // defs: [rings, segments]
    this.d = []; let nv = 0; const ix = [];
    defs.forEach(([n, m], t) => { this.d.push({ n, m, o: nv }); for (let j = 0; j < n - 1; j++) for (let i = 0; i < m; i++) { const a = nv + j * (m + 1) + i, c = a + m + 1; ix.push(a, a + 1, c, a + 1, c + 1, c); } for (let i = 1, e = nv + (n - 1) * (m + 1); i < m - 1; i++) ix.push(nv, nv + i + 1, nv + i, e, e + i, e + i + 1); /* both ends closed */ nv += n * (m + 1); });
    this.P = new Float32Array(nv * 3); this.Q = new Float32Array(nv * 3); const C = new Float32Array(nv * 3), S = new Float32Array(nv * 2), k = C3(0);
    defs.forEach(([n, m], t) => { const o = this.d[t].o; for (let j = 0; j < n; j++) for (let i = 0; i <= m; i++) { const q = o + j * (m + 1) + i, th = i / m * TAU; col(t, j / (n - 1), sin(th), cos(th), k); C.set([k.r, k.g, k.b], q * 3); S[q * 2] = j / n * 4 + t * .37; S[q * 2 + 1] = i / m * 1.0; } });
    const g = this.geo = new THREE.BufferGeometry(); this.pa = new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage); this.na = new THREE.BufferAttribute(this.Q, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pa); g.setAttribute('normal', this.na); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 2)); g.setIndex(ix);
  }
  // p: array of Vector3; rx, ry: half width and half height at each
  tube(t, p, rx, ry, sx = 1, sy = 0, sz = 0) {
    const { n, m, o } = this.d[t], K = p.length, P = this.P, Q = this.Q; SD.set(sx, sy, sz); let v = o * 3;
    for (let j = 0; j < n; j++) {
      const f = j / (n - 1) * (K - 1), i = min(f | 0, K - 2), u = f - i, a = p[max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[min(i + 2, K - 1)], i0 = max(i - 1, 0), i3 = min(i + 2, K - 1);
      const x = cr(a.x, b.x, c.x, d.x, u), y = cr(a.y, b.y, c.y, d.y, u), z = cr(a.z, b.z, c.z, d.z, u), e = .02, w = u + e > 1 ? u - e : u + e, sg = u + e > 1 ? -1 : 1;
      T0.set((cr(a.x, b.x, c.x, d.x, w) - x) * sg, (cr(a.y, b.y, c.y, d.y, w) - y) * sg, (cr(a.z, b.z, c.z, d.z, w) - z) * sg).normalize();
      SD.addScaledVector(T0, -SD.dot(T0)); if (SD.lengthSq() < 1e-6) SD.set(T0.z, 0, -T0.x); SD.normalize(); UP.crossVectors(T0, SD);
      const A = max(.002, cr(rx[i0], rx[i], rx[i + 1], rx[i3], u)), B = max(.002, cr(ry[i0], ry[i], ry[i + 1], ry[i3], u));
      for (let k = 0; k <= m; k++) { const th = k / m * TAU, cs = cos(th), sn = sin(th), nx = SD.x * cs / A + UP.x * sn / B, ny = SD.y * cs / A + UP.y * sn / B, nz = SD.z * cs / A + UP.z * sn / B, l = 1 / sqrt(nx * nx + ny * ny + nz * nz); P[v] = x + SD.x * cs * A + UP.x * sn * B; P[v + 1] = y + SD.y * cs * A + UP.y * sn * B; P[v + 2] = z + SD.z * cs * A + UP.z * sn * B; Q[v] = nx * l; Q[v + 1] = ny * l; Q[v + 2] = nz * l; v += 3; }
    }
  }
  done() { this.pa.needsUpdate = this.na.needsUpdate = true; }
}
/* Fixed parts (heads, horns, small animals) from the same tubes plus blobs, baked into one geometry */
function bake(parts) {
  const P = [], Q = [], C = [], S = [], X = [], c = C3(0);
  for (const q of parts) {
    const b = P.length / 3;
    if (q.pts) { const f = new Flesh([[q.n || q.pts.length * 3, q.m || 8]], (t, u, a, s, k) => q.col.isColor ? k.copy(q.col) : q.col(u, a, s, k)); f.tube(0, q.pts.map(p => V3(p[0], p[1], p[2])), q.pts.map(p => p[3]), q.pts.map(p => p[4] ?? p[3])); P.push(...f.P); Q.push(...f.Q); C.push(...f.geo.attributes.color.array); S.push(...f.geo.attributes.aS.array); for (const i of f.geo.index.array) X.push(i + b); }
    else { const g = new THREE.SphereGeometry(1, q.m || 10, q.n || 7), a = g.attributes.position, m = new THREE.Matrix4().compose(V3(...q.at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(q.rot || [0, 0, 0]))), V3(...q.r)), nm = new THREE.Matrix3().getNormalMatrix(m), v = V3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); if (q.col.isColor) c.copy(q.col); else q.col(v.x, v.y, v.z, c); C.push(c.r, c.g, c.b); S.push(v.x, v.y); T1.copy(v).applyMatrix3(nm).normalize(); Q.push(T1.x, T1.y, T1.z); v.applyMatrix4(m); P.push(v.x, v.y, v.z); } for (const i of g.index.array) X.push(i + b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2)); g.setIndex(X); return g;
}
/* two-bone reach: writes the middle joint into out */
function knee(a, c, l1, l2, px, py, pz, out) {
  T1.subVectors(c, a); let d = T1.length(); const M = (l1 + l2) * .999; if (d > M) { c.copy(a).addScaledVector(T1, M / d); d = M; } T1.divideScalar(d || 1);
  const x = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1, l1), h = sqrt(max(0, l1 * l1 - x * x)); T2.set(px, py, pz); T2.addScaledVector(T1, -T2.dot(T1)).normalize(); return out.copy(a).addScaledVector(T1, x).addScaledVector(T2, h);
}
const nl = (o, a, b, t) => { o.set(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t)); const l = o.length(); return l < 1e-4 ? o.copy(b) : o.divideScalar(l); };
const blk = C3('#15100f'), glint = C3('#ffffff');
const eye = (x, y, z, r, iris) => [-1, 1].flatMap(s => [{ at: [x * s, y, z], r: [r * .7, r, r], col: C3(iris), m: 10, n: 8 }, { at: [x * s + r * .32 * s, y, z + r * .06], r: [r * .5, r * .62, r * .62], col: blk, m: 8, n: 6 }, { at: [x * s + r * .72 * s, y + r * .3, z + r * .3], r: [r * .14, r * .16, r * .16], col: glint, m: 5, n: 4 }]);

/* ───────── 9. Quetzalcoatlus ───────── */
/* how a dead one lies. Seen from above, angles in radians, the side to which the neck bends first.
   arm: from the shoulder to the last finger joint, 0 straight out, positive to the front. leg: thigh, shin, foot, 0 straight back, positive outwards. neck: six bones and the head, 0 straight ahead.
   side: dying in the game. The others are for the end titles (58-fossil-bones.js) */
const LAY = {
  side: { arm: [[-.35, .5, .15, -.55, -.8, -1], [-.75, .85, -.2, -1.25, -1.4, -1.5]], neck: [.1, .25, .45, .6, .7, .75, .95], leg: [[.47, .16, .05], [.47, .16, .05]] },
  back: { arm: [[-.55, .05, -.25, -.95, -1.15, -1.3], [.1, .75, .45, -.35, -.7, -.95]], neck: [-.35, .15, .85, 1.6, 2.25, 2.7, 2.95], leg: [[.2, .1, 0], [.65, .3, .15]] },
  curl: { arm: [[-.95, 1.15, .2, -1.15, -1.45, -1.6], [-1.05, .95, -.35, -1.45, -1.6, -1.75]], neck: [.45, .9, 1.35, 1.75, 2.05, 2.2, 2.35], leg: [[1.75, .15, .5], [-.95, -1.5, -.6]] },
  under: { arm: [[-1.45, 2.7, 2.95, 3.75, 3.95, 4.1], [.3, .95, .75, .05, -.3, -.6]], neck: [.2, .45, .6, .55, .35, .1, -.15], leg: [[.3, .45, .3], [.75, .05, -.1]] },
  stretch: { arm: [[.05, .35, .2, -.15, -.35, -.5], [-.15, .2, .3, 0, -.25, -.5]], neck: [.05, .12, .1, 0, -.12, -.2, -.4], leg: [[.22, .3, .2], [.3, .12, .05]] },
  rest: { arm: [[-1, 1.1, -.25, -1.35, -1.5, -1.6], [-.85, 1.25, .1, -1.2, -1.4, -1.55]], neck: [.25, .55, .8, .85, .65, .35, .15], leg: [[.5, .1, .1], [.35, .3, .2]] },
};
const LEN = [.62, .9, 1.42, 1.32, .74, .32], SPAN = 10.5, STAND = 2.15, NECK = .37, HEADL = 1.9;
const wingSkin = (genes, ash) => patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'wing', { '#include <common>': '#include <common>\nattribute vec2 aS;attribute float aW;varying vec2 vS;varying float vW;', '#include <begin_vertex>': 'vec3 transformed=position;vS=aS;vW=aW;' }, { '#include <common>': '#include <common>\nvarying vec2 vS;', 'void main() {': WING_GLSL + '\nvoid main() {',
  '#include <color_fragment>': '#include <color_fragment>\ndiffuseColor.rgb=wingMarks(diffuseColor.rgb,vS);float fb=sin(vS.x*150.+vS.y*9.+texture2D(uN,vS*1.7).r*9.);diffuseColor.rgb*=.86+.08*fb+.3*(texture2D(uN,vS*vec2(1.3,.7)).r-.4);',
  '#include <aomap_fragment>': 'vec3 qd=normalize(vQ-cameraPosition);vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);float bl=max(-dot(wn,uSun),0.);reflectedLight.directDiffuse+=uSunC*qSun(vQ)*vec3(1.,.42,.24)*(.16+.5*pow(max(dot(qd,uSun),0.),2.))*bl*(.8+.2*fb)*(.1+1.7*diffuseColor.rgb);\n#include <aomap_fragment>' }, wingPaint(genes, ash));
const WS = 18, WC = 6; // wing membrane grid
const wingIndex = (() => { const X = []; for (let w = 0; w < 2; w++) for (let i = 0; i < WS - 1; i++) for (let j = 0; j < WC - 1; j++) { const a = w * WS * WC + i * WC + j, s = a + WC, r = a + 1, d = s + 1; w ? X.push(a, s, r, s, d, r) : X.push(a, r, s, s, r, d); /* the front faces up */ } return X; })();
function quetzHead(crest, body, fem) {
  if (fem) crest = crest.clone().lerp(C3('#7a5a44'), .55);
  const horn = C3('#d8b25e'), hornD = C3('#6b4a34'), iv = C3('#efe6d4'), cr2 = crest.clone().multiplyScalar(.55), sl = body.clone();
  const upper = bake([
    { pts: [[0, -.02, -.16, .06, .08], [0, .02, 0, .12, .16], [0, .05, .2, .125, .19], [0, .04, .5, .085, .13], [0, .015, .95, .052, .078], [0, -.015, 1.45, .03, .046], [0, -.035, 1.9, .006, .01]], n: 22, m: 12, col: (u, a, s, k) => { k.copy(iv).lerp(sl, smooth(.0, .5, a) * (1 - smooth(.22, .4, u))); k.lerp(horn, smooth(.27, .42, u)).lerp(hornD, smooth(.82, 1, u) * .8); if (a > .5) k.lerp(crest, smooth(.2, .32, u) * (1 - smooth(.5, .68, u))); } },
    fem ? { pts: [[0, .12, -.16, .012, .03], [0, .19, 0, .02, .05], [0, .2, .2, .022, .055], [0, .16, .42, .018, .045], [0, .11, .62, .008, .02]], n: 12, m: 7, col: (u, a, s, k) => k.copy(crest).lerp(cr2, smooth(.2, -.8, a) * .7) } :
    { pts: [[0, .1, -.3, .012, .05], [0, .33, -.16, .022, .17], [0, .44, .1, .026, .27], [0, .34, .4, .022, .2], [0, .18, .72, .014, .075], [0, .11, .86, .006, .01]], n: 16, m: 8, col: (u, a, s, k) => k.copy(crest).lerp(cr2, smooth(.2, -.8, a) * .7 + .25 * smooth(.6, .9, abs(sin(u * 16)))) },
    ...eye(.112, .1, .2, .034, '#f2b632')]);
  const lower = bake([{ pts: [[0, 0, 0, .1, .06], [0, -.03, .22, .085, .06], [0, -.035, .6, .05, .042], [0, -.03, 1.2, .028, .026], [0, -.03, 1.78, .005, .007]], n: 14, m: 9, col: (u, a, s, k) => k.copy(iv).lerp(horn, smooth(.2, .4, u)).lerp(hornD, smooth(.85, 1, u) * .7) }]);
  return [upper, lower];
}
const DEG = PI / 180, NG = [40, 64, 80, 84, 74, 50], NA = [16, 14, 9, 4, 0, -4], NS = [26, 24, 18, 8, -4, -14], NZ = [112, 158, 172, 104, 24, -8];
class Quetz {
  constructor(o = {}) {
    const fem = this.fem = o.sex === 'f', body = this.body = C3(o.body || '#59606e'), belly = C3('#efe6d6'), dark = C3('#2c2a33'), limb = C3('#4b4048'), crest = this.crest = C3(o.crest || '#e8412c');
    this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.k = 1;
    // tubes: spine, arms, wing fingers, legs, hands
    this.f = new Flesh([[34, 14], [16, 8], [16, 8], [14, 6], [14, 6], [17, 8], [17, 8], [5, 5], [5, 5]], (t, u, a, s, k) => {
      if (t === 0) { k.copy(belly).lerp(body, smooth(-.35, .35, a)); const n = smooth(.42, .56, u); k.lerp(belly, n * .85).lerp(dark, n * smooth(.72, .95, a)); if (u > .5) k.lerp(dark, .55 * smooth(.55, .95, sin(u * 58)) * smooth(-.1, .6, a)); if (!fem) k.lerp(crest, smooth(.72, .92, u) * smooth(.25, -.5, a) * .9); else if (u < .5) k.lerp(dark, .3 * smooth(.3, .9, sin(u * 70)) * smooth(0, .6, a)); }
      else if (t < 3) k.copy(body).lerp(limb, smooth(.15, .6, u)).lerp(belly, smooth(-.2, -.9, a) * (1 - u) * .5); else if (t < 5) k.copy(limb).lerp(dark, u); else if (t < 7) k.copy(body).lerp(limb, smooth(.3, .7, u)); else k.copy(dark); });
    this.mesh = new THREE.Mesh(this.f.geo, skinMat);
    const wg = this.wg = new THREE.BufferGeometry(), n = WS * WC * 2; this.wp = new Float32Array(n * 3); this.wn = new Float32Array(n * 3); const wc = new Float32Array(n * 3), ws = new Float32Array(n * 2), wo = new Float32Array(n), marks = this.marks = o.marks || marksFrom(o.sex, o.body, o.crest), a = paintOf(marks, o.ash).base, b = a.clone().lerp(C3('#2f2026'), .6), k = C3(0);
    for (let w = 0; w < 2; w++) for (let i = 0; i < WS; i++) for (let j = 0; j < WC; j++) { const q = w * WS * WC + i * WC + j, u = i / (WS - 1), v = j / (WC - 1); k.copy(a).lerp(b, clamp(smooth(.7, 1, v) * .8 + smooth(.55, 1, u) * .5)).lerp(body, (1 - smooth(0, .14, u)) * .7); wc.set([k.r, k.g, k.b], q * 3); ws[q * 2] = u; ws[q * 2 + 1] = v; wo[q] = w; }
    wg.setAttribute('position', new THREE.BufferAttribute(this.wp, 3).setUsage(THREE.DynamicDrawUsage)); wg.setAttribute('normal', new THREE.BufferAttribute(this.wn, 3).setUsage(THREE.DynamicDrawUsage)); wg.setAttribute('color', new THREE.BufferAttribute(wc, 3)); wg.setAttribute('aS', new THREE.BufferAttribute(ws, 2)); wg.setAttribute('aW', new THREE.BufferAttribute(wo, 1)); wg.setIndex(wingIndex);
    this.wing = new THREE.Mesh(wg, wingSkin(marks, o.ash)); this.head = new THREE.Group(); const [up, lo] = quetzHead(crest, body, fem); this.headM = new THREE.Mesh(up, skinMat); this.jaw = new THREE.Mesh(lo, skinMat); this.jaw.position.set(0, -.07, .05); this.head.add(this.headM, this.jaw);
    this.g.add(this.mesh, this.wing, this.head); for (const m of [this.mesh, this.wing, this.headM, this.jaw]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; }
    this.J = Array.from({ length: 40 }, () => V3()); this.D = Array.from({ length: 24 }, () => V3()); this.tip = V3(); this.mouth = V3();
    // pose state
    Object.assign(this, { air: 0, tuck: 0, brake: 0, fph: 0, famp: 0, wph: 0, wamp: 0, spd: 0, crouch: 0, stoop: 0, sleep: 0, reach: 0, goal: V3(0, 0, 3), hy: 0, hp: 0, jawA: 0, load: 1, bank: 0, tm: rand(9), hs: STAND, feet: null, spread: 0, throat: 0, dead: 0, deadW: 0, deadN: 0, limp: 0, side: 1, lame: 0, lameS: 1, droop: 0, lay: LAY.side, swim: 0, low: 0, push: 0 });
    scene.add(this.g);
  }
  gait(ph, duty, amp, lift) { ph -= floor(ph); if (ph < duty) return [(.5 - ph / duty) * amp, 0]; const t = (ph - duty) / (1 - duty), e = t * t * (3 - 2 * t); return [(e - .5) * amp, sin(t * PI) * lift]; }
  pose(dt) {
    const J = this.J, D = this.D, A = this.air, dd = this.dead, dw = this.deadW, dn = this.deadN, lp = this.limp, sw0 = this.swim * (1 - A) * (1 - dd), pu = this.push, pad0 = this.wph * TAU, Aw = max(A, this.spread, dw, sw0 * .85), Gd = 1 - A, th = this.throat * .1; this.tm += dt; const br = sin(this.tm * 1.5) * .012 * (1 - dd), sl = this.sleep;
    // lm: how lame. Up while the sore arm bears weight, down onto the good one
    const lm = this.lame * (1 - dd) * (1 - sl) * Gd, nod = cos((this.wph + (this.lameS > 0 ? 0 : .5) - .06) * TAU); this.roll = lm * this.lameS * (.03 + .05 * this.wamp * (.5 + .5 * nod));
    const hs = this.hs = lerp(lerp(STAND - .85 * this.crouch, .64, sl) - .12 * this.stoop, .36, dd) + br * Gd + abs(sin(this.wph * TAU * 2)) * .05 * this.wamp * (1 - sw0) + lm * (nod * .09 * this.wamp - .06), tilt = lerp(lerp(lerp(lerp(.5, .26, this.stoop) * (1 - .55 * this.crouch) * (1 - sl * .8), .05, dd), .1 + .22 * pu, sw0), .03, A), by = sin(tilt), bz = cos(tilt), cy = hs * Gd;
    const S = J[0].set(0, cy + by * .62, bz * .62), Hp = J[1].set(0, cy - by * .62, -bz * .62);
    const duty = lerp(.68, .5, smooth(2, 6, this.spd)), T = 1.15 / (.55 + .2 * this.spd), amp = max(this.spd * T * duty, this.wamp * .5) * this.wamp;
    for (let s = -1, w = 0; w < 2; w++, s = 1) {
      const o = w * 6, E = w * 9 + 2, sh = J[E].set(s * .22, S.y + .05, S.z), q = w ? 0 : .5; // joints E..E+6: shoulder, elbow, wrist, knuckle, finger joints, tip
      // ground: hand planted, wing finger folded up behind
      const sore = s * this.lameS > 0 ? lm : 0, dt2 = duty * (1 - .4 * sore); let [gz, gy] = this.gait(this.wph + q + .16 - sore * .2 * duty, dt2, amp * dt2 / duty, .34 - .12 * sore); gy += sore * .16 * (1 - this.wamp); const fy = this.feet ? this.feet[w * 2] : 0;
      const hand = T3.set(s * (.6 + .18 * this.crouch), gy + fy, S.z + .16 + gz - .25 * this.crouch); T0.set(s * .06, 1, -.14 - gz * .16 - .95 * this.crouch - sl * 1.3 + gy * .7).normalize();
      const wr = J[38].copy(hand).addScaledVector(T0, LEN[2]); const el = knee(sh, wr, LEN[0], LEN[1], s * .75, .15, -1, J[39]);
      D[o].subVectors(el, sh).normalize(); D[o + 1].subVectors(wr, el).normalize(); D[o + 2].copy(T0).negate(); D[o + 3].set(s * .16, .8 - .3 * this.crouch, -.58).normalize(); D[o + 4].set(s * .1, .7, -.7).normalize(); D[o + 5].set(s * .05, .55, -.84).normalize(); if (sore && this.droop > .01) for (let i = 3; i < 6; i++) nl(D[o + i], D[o + i], T1.set(s * .42, i < 4 ? .3 : -.12, -.85).normalize(), this.droop * sore * .8);
      // swimming: wings half folded on the water, hands stroking in turn, both down for a push
      if (sw0) for (let i = 0; i < 6; i++) { const st = sin(pad0 + (w ? PI : 0)) * this.wamp * (1 - pu), e = [-.02, -.1, -.2, .1, .06, .02][i] - (i < 3 ? .1 * max(0, st) + .55 * pu : -.1 * pu), a = [-.55, .7, .15, -1.2, -1.4, -1.5][i] + (i < 3 ? [.1, .16, .2][i] * st : 0); nl(D[o + i], D[o + i], T0.set(s * cos(e) * cos(a), sin(e), cos(e) * sin(a)), sw0); }
      // air: spread, with the outer wing lagging through the stroke
      const f = this.famp, ph = this.fph, up = max(0, cos(ph)) * f, tk = this.tuck, bk = this.brake, asy = s * this.bank;
      let x = sh.x, y = sh.y, z = sh.z; const row = lerp(this.tm * 1.3, pad0, smooth(.1, .5, this.wamp)) + (w ? PI : 0), rw = sw0 * lerp(.35, 1, this.wamp) * (1 - pu); // swimming: a slow stroke from shoulder to tip, one wing after the other. It lifts on the way forward and presses back. Afloat it only sculls
      for (let i = 0; i < 6; i++) {
        let el2 = [.2, .12, .05, .0, -.02, -.04][i] + this.load * [.0, .015, .03, .07, .13, .2][i] * .8 + bk * .16 + f * [.5, .66, .74, .78, .78, .78][i] * sin(ph - [0, .22, .45, .75, .95, 1.15][i]) + asy * .05 * i - tk * .06;
        let sw = lerp([-.15, .42, .2, -.28, -.5, -.72][i], [-.75, .98, .12, -1.22, -1.38, -1.5][i], tk) + up * [-.12, .34, -.1, -.5, -.6, -.65][i] - asy * .05 + bk * [.0, .12, .12, .1, .1, .1][i];
        if (rw) { const r = row - i * .28; el2 += rw * ([.06, .1, .12, .13, .13, .13][i] * cos(r) + .02); sw += rw * [.1, .16, .18, .16, .14, .12][i] * sin(r); }
        if (lp) { el2 += lp * [.25, .4, .6, .85, 1, 1.05][i]; sw -= lp * [.1, .1, .15, .2, .2, .2][i]; }
        if (dw) { el2 = lerp(el2, [-.34, -.2, -.03, -.01, 0, 0][i], dw); sw = lerp(sw, this.lay.arm[s * this.side > 0 ? 0 : 1][i], dw); }
        T0.set(s * cos(el2) * cos(sw), sin(el2), cos(el2) * sin(sw)); nl(T1, D[o + i], T0, Aw); x += T1.x * LEN[i]; y += T1.y * LEN[i]; z += T1.z * LEN[i]; J[E + 1 + i].set(x, y, z);
      }
      // leg
      const L = J[E + 7].set(s * .17, Hp.y - .04, Hp.z); [gz, gy] = this.gait(this.wph + q, duty, amp, .3); const hy = this.feet ? this.feet[w * 2 + 1] : 0;
      const an = J[38].set(s * .26, gy + hy + .15 + gy * .3, Hp.z + .06 + gz), kn = knee(L, an, .76, 1.12, s * .3, .2, 1, J[39]);
      D[20].subVectors(kn, L).normalize(); D[21].subVectors(an, kn).normalize(); D[22].set(s * .08, -.32 - gy * 2, 1).normalize(); if (sw0) { const kick = sin(pad0 + (w ? 0 : PI)) * this.wamp * (1 - pu); nl(D[20], D[20], T0.set(s * .35, -.4 - .25 * kick - .5 * pu, -.7).normalize(), sw0); nl(D[21], D[21], T0.set(s * .1, -.45 + .4 * kick - .6 * pu, -.9).normalize(), sw0); nl(D[22], D[22], T0.set(s * .06, -.5 + .3 * kick, -.8).normalize(), sw0); }
      const lg = this.lay.leg[s * this.side > 0 ? 0 : 1]; if (dd && this.lay !== LAY.side) for (let i = 0; i < 3; i++) nl(D[20 + i], D[20 + i], T0.set(s * sin(lg[i]), [-.24, -.05, -.02][i], -cos(lg[i])).normalize(), dd); /* any other pose */ const lf = this.lay === LAY.side ? max(A, dd) : A * (1 - dd); nl(T1, D[20], T0.set(s * .45, -.12 - bk * .5 - dd * .12, -.88).normalize(), lf); const K = J[20 + w * 3].copy(L).addScaledVector(T1, .76); nl(T1, D[21], T0.set(s * .16, -.02 - bk * .5 - dd * .03, -1).normalize(), lf); const Ak = J[21 + w * 3].copy(K).addScaledVector(T1, 1.12); nl(T1, D[22], T0.set(s * .05, -.12 + dd * .1, -1).normalize(), lf); J[22 + w * 3].copy(Ak).addScaledVector(T1, .4);
    }
    // neck and head
    const nb = J[26].set(0, S.y + .1 * Gd + by * .16, S.z + bz * .16); let np = nb; const hy = this.hy, bob = sin(this.wph * TAU * 2 + .6) * 3 * this.wamp;
    const R = this.reach; let jx; if (R > .01) { const g = J[37].copy(this.goal); jx = knee(nb, g, NECK * 6 * .98, HEADL, 0, 1, .15, J[36]); D[12].subVectors(jx, nb).normalize(); D[13].subVectors(g, jx).normalize(); }
    for (let i = 0; i <= 6; i++) {
      const hd = i === 6, air = hd ? -3 : NA[i], gr = hd ? -13 : NG[i], st = hd ? -24 : NS[i], zz = hd ? -34 : NZ[i];
      let e = lerp(lerp(lerp(lerp(gr + (i < 3 ? bob : -bob * .7) + (hd ? -4 : 7) * lm * nod * this.wamp, st, this.stoop), zz, sl), sw0 ? lerp([48, 60, 60, 50, 34, 18, -8][i], [10, 7, 3, 0, -2, -3, 1][i], this.low) : 0, sw0), air, A) * DEG + this.hp * (hd ? .5 : .12) + lp * .4, yw = hy * (hd ? 1 : (i + 1) / 7) * (sl ? .3 : 1); if (dn) { e = lerp(e, [2, -8, -14, -13, -8, -3, -1][i] * DEG, dn); yw = lerp(yw, this.side * this.lay.neck[i], dn); } T0.set(sin(yw) * cos(e), sin(e), cos(yw) * cos(e));
      if (R > .01) { const src = hd ? D[13] : D[12]; if (!hd) { T2.copy(src); T2.y += (i - 2.5) * -.16; T2.normalize(); } else T2.copy(src); nl(T0, T0, T2, R); }
      if (hd) { D[14].copy(T0); break; } np = J[27 + i].copy(np).addScaledVector(T0, NECK);
    }
    // spine tube, tail to skull
    this.sp ||= [V3(), V3(), Hp, V3(), S, nb, J[27], J[28], J[29], J[30], J[31], J[32]]; const b = T1.subVectors(S, Hp).normalize(); this.sp[0].copy(Hp).addScaledVector(b, -.5); this.sp[1].copy(Hp).addScaledVector(b, -.24); this.sp[3].addVectors(Hp, S).multiplyScalar(.5).addScaledVector(T2.set(0, -bz, by), .05);
    const hip = this.fem ? 1.28 : 1; this.f.tube(0, this.sp, [.01, .1 * hip, .2 * hip, .29, .3, .19, .13 + th, .105 + th * 1.3, .1 + th * 1.2, .1 + th * .6, .1, .1], [.01, .12, .24, .33, .34, .22, .15 + th, .12 + th * 1.3, .11 + th * 1.2, .11 + th * .6, .115, .13]);
    for (let w = 0; w < 2; w++) { const E = w * 9 + 2; this.f.tube(1 + w, [J[E], J[E + 1], J[E + 2], J[E + 3]], [.17, .1, .07, .055], [.2, .1, .075, .055]); this.f.tube(3 + w, [J[E + 3], J[E + 4], J[E + 5], J[E + 6]], [.055, .042, .03, .008], [.06, .045, .03, .008]); J[36].copy(J[E + 7]).add(T0.set(w ? -.07 : .07, .2, .02)); { const ft = J[22 + w * 3]; J[37].subVectors(ft, J[21 + w * 3]).setLength(.07).add(ft); this.f.tube(5 + w, [J[36], J[E + 7], J[20 + w * 3], J[21 + w * 3], ft, J[37]], [.02, .15, .1, .05, .07, .004], [.03, .2, .11, .055, .025, .004]); }
      const h = J[E + 3]; T0.set(0, lerp(-.05, .02, A), .3); J[33].copy(h); J[34].copy(h).addScaledVector(T0, .6); J[35].copy(h).add(T0); this.f.tube(7 + w, [J[33], J[34], J[35]], [.06, .06, .01], [.045, .035, .01]); }
    this.f.done(); this.membrane(Aw);
    const h = this.head, fw = D[14]; h.position.copy(np); T1.set(cos(hy), 0, -sin(hy)); T1.addScaledVector(fw, -T1.dot(fw)).normalize(); T2.crossVectors(fw, T1); h.matrixAutoUpdate = false; h.matrix.set(T1.x, T2.x, fw.x, np.x, T1.y, T2.y, fw.y, np.y, T1.z, T2.z, fw.z, np.z, 0, 0, 0, 1); this.jaw.rotation.x = -.032 + this.jawA * .5; this.tip.copy(np).addScaledVector(fw, HEADL);
  }
  membrane(A) {
    const J = this.J, P = this.wp, Q = this.wn, ss = [0, .12, .29, .57, .82, .95, 1], sp = 1 - this.tuck; T3.set(0, 0, 0);
    for (let w = 0; w < 2; w++) {
      const E = w * 9 + 2, s = w ? 1 : -1, ank = J[21 + w * 3], tip = J[E + 6], hip = J[E + 7], kne = J[20 + w * 3], sh = J[E], o0 = w * WS * WC;
      for (let i = 0; i < WS; i++) {
        const u = i / (WS - 1); let k = 0; while (k < 5 && ss[k + 1] < u) k++; const t = (u - ss[k]) / (ss[k + 1] - ss[k]), a = J[E + k], b = J[E + k + 1]; const lx = lerp(a.x, b.x, t), ly = lerp(a.y, b.y, t), lz = lerp(a.z, b.z, t);
        const cc = sin(PI * Math.pow(u, .8)) * .78 * (.4 + .6 * sp), ax = lerp(ank.x, tip.x, u), ay = lerp(ank.y, tip.y, u), az = lerp(ank.z, tip.z, u) + cc; const gx = lx - s * (.04 + .08 * u), gy = ly - lerp(.2, .1, u), gz = lz - lerp(.34, -.1, smooth(.2, .7, u)); const g0 = 1 - smooth(0, .13, u);
        const tx = lerp(lerp(gx, hip.x, g0 * .9), ax, A), ty = lerp(lerp(gy, hip.y, g0 * .8), ay, A), tz = lerp(lerp(gz, hip.z, g0 * .8), az, A), ch = abs(tz - lz) + .2;
        const root = A * (1 - smooth(0, .34, u)), tight = lerp(1, smooth(0, .2, u), A); // spread, the inner edge follows flank, thigh and shin instead of cutting straight to the ankle
        for (let j = 0; j < WC; j++) { const r = j / (WC - 1), q = (o0 + i * WC + j) * 3, bl = A * (this.load * (1 - this.dead) * .06 * ch * sin(PI * Math.pow(r, .7)) + sin(this.tm * 17 + u * 14 + r * 3) * .018 * (1 - this.dead) * r * r * (1 + this.brake * 3)); P[q] = lerp(lx, tx, r); P[q + 1] = lerp(ly, ty, r) + bl * tight; P[q + 2] = lerp(lz, tz, r);
          if (root > .001) { const f = r < .4 ? r / .4 : r < .64 ? (r - .4) / .24 : (r - .64) / .36, a = r < .4 ? sh : r < .64 ? hip : kne, b = r < .4 ? hip : r < .64 ? kne : ank; P[q] += (lerp(a.x, b.x, f) - lerp(sh.x, ank.x, r)) * root; P[q + 1] += (lerp(a.y, b.y, f) - lerp(sh.y, ank.y, r)) * root; P[q + 2] += (lerp(a.z, b.z, f) - lerp(sh.z, ank.z, r)) * root; } }
      }
      for (let i = 0; i < WS; i++) for (let j = 0; j < WC; j++) { const q = (o0 + i * WC + j) * 3, a = (o0 + min(i + 1, WS - 1) * WC + j) * 3, b = (o0 + max(i - 1, 0) * WC + j) * 3, c = (o0 + i * WC + min(j + 1, WC - 1)) * 3, d = (o0 + i * WC + max(j - 1, 0)) * 3; const x1 = P[a] - P[b], y1 = P[a + 1] - P[b + 1], z1 = P[a + 2] - P[b + 2], x2 = P[c] - P[d], y2 = P[c + 1] - P[d + 1], z2 = P[c + 2] - P[d + 2]; let nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; const l = (w ? 1 : -1) / (hypot(nx, ny, nz) || 1); Q[q] = nx * l; Q[q + 1] = ny * l; Q[q + 2] = nz * l; }
    }
    this.wg.attributes.position.needsUpdate = this.wg.attributes.normal.needsUpdate = true;
  }
  // body centre position, heading, pitch up, bank right
  put(p, yaw, pitch, bank, k) { this.k = k; this.g.scale.setScalar(k); const A = this.air; this.g.rotation.set(-pitch * A, yaw, bank * A + (this.roll || 0) + this.swim * (1 - A) * .05 * sin(this.tm * 1.1)); this.g.position.set(p.x, p.y - this.hs * k * (1 - A), p.z); }
  tipWorld(o) { return o.copy(this.tip).applyMatrix4(this.g.matrixWorld); }
  dispose() { scene.remove(this.g); this.f.geo.dispose(); this.wg.dispose(); this.wing.material.dispose(); this.headM.geometry.dispose(); this.jaw.geometry.dispose(); }
}

/* ───────── 10. The neighbours ───────── */
const tubeRow = (z, y, rx, ry) => ({ z, y, rx, ry });
const cshade = (top, bot, fn) => (t, u, a, s, k) => { k.copy(bot).lerp(top, smooth(-.45, .35, a)); fn && fn(t, u, a, s, k); };
const spikes = (list, col, m = 6) => list.map(p => ({ pts: p, col, m, n: 7 }));
/* gait: share of a stride that a foot is on the ground, walking and at speed. Below .5 on two legs there is a moment in the air. The third is 1 for those that really run */
const SPEC = {
  rex: { len: 12, gait: [.66, .5, 0], sp: [tubeRow(-6.3, 3.0, .02, .02), tubeRow(-4.8, 3.1, .2, .26), tubeRow(-3.2, 3.2, .38, .5), tubeRow(-1.5, 3.3, .58, .8), tubeRow(-.2, 3.3, .62, .92), tubeRow(1.2, 3.25, .7, .98), tubeRow(2.2, 3.5, .52, .74), tubeRow(2.95, 3.95, .38, .56), tubeRow(3.55, 4.25, .32, .46)], tail: 4, neck: 6, piv: [2, 3.5],
    legs: [{ x: .52, y: 3.05, z: -.35, l: [1.2, 1.25, .75], r: [.5, .74, .24, .16, .19], fz: .25 }], arms: [.42, 2.65, 1.75, .55], stride: 1, head: [3.55, 4.25], bite: 4.6,
    col: cshade(C3('#54453d'), C3('#b39a80'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#2b211f'), smooth(.35, .85, sin(u * 44 + a * 1.2)) * smooth(.0, .6, a) * .8); }),
    skull: () => { const t = C3('#5a4238'), b = C3('#a88f76'), c = (u, a, s, k) => k.copy(b).lerp(t, smooth(-.5, .1, a)).lerp(C3('#7e3526'), smooth(.6, .95, a) * smooth(.15, .4, u) * (1 - smooth(.6, .8, u)) * .6); const teeth = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) teeth.push([[s * (.235 - i * .012), -.12, .42 + i * .095, .022], [s * (.235 - i * .012), -.195 - (i % 3) * .02, .43 + i * .095, .004]]); return [bake([{ pts: [[0, .02, -.35, .24, .3], [0, .08, 0, .36, .38], [0, .1, .3, .36, .37], [0, .06, .75, .25, .3], [0, .02, 1.2, .2, .25], [0, -.04, 1.42, .06, .08]], n: 18, m: 12, col: c }, { at: [.24, .38, .3], r: [.07, .1, .2], col: C3('#6b2f22') }, { at: [-.24, .38, .3], r: [.07, .1, .2], col: C3('#6b2f22') }, ...eye(.29, .27, .34, .055, '#e0a020'), ...spikes(teeth, C3('#efe6cf'), 5)]), bake([{ pts: [[0, 0, 0, .28, .14], [0, -.05, .4, .24, .13], [0, -.03, .9, .16, .1], [0, 0, 1.28, .04, .05]], n: 12, m: 10, col: b }])]; }, jaw: [0, -.17, .1] },
  toro: { len: 7.5, curl: [1.1, .35], gait: [.74, .5, 1], heel: .6, sp: [tubeRow(-3.3, 1.35, .02, .02), tubeRow(-2.3, 1.65, .18, .22), tubeRow(-1.4, 1.95, .5, .6), tubeRow(-.3, 2.05, .82, .9), tubeRow(.9, 1.95, .8, .86), tubeRow(1.7, 1.85, .5, .56), tubeRow(2.15, 1.85, .34, .4)], tail: 3, neck: 5, piv: [1.5, 1.85],
    legs: [{ x: .52, y: 1.75, z: -1.2, l: [.82, .72, .3], r: [.36, .46, .2, .15, .19], fz: .05 }, { x: .52, y: 1.35, z: 1.05, l: [.62, .58, .18], r: [.28, .32, .16, .13, .16], fz: .05, fore: 1 }], stride: .8, head: [2.15, 1.85], bite: 3.6,
    col: cshade(C3('#7a6547'), C3('#c4b08a'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#4c3f35'), smooth(.4, .9, sin(u * 30 + s * 2)) * smooth(.2, .8, a) * .6); }),
    skull: () => { const t = C3('#84694a'), h = C3('#e8dcc0'), hd = C3('#6b5a48'); const horn = p => ({ pts: p, m: 7, n: 9, col: (u, a, s, k) => k.copy(h).lerp(hd, smooth(.55, 1, u)) }); return [bake([{ pts: [[0, 0, -.2, .3, .3], [0, 0, .2, .34, .36], [0, -.08, .7, .24, .3], [0, -.16, 1.1, .12, .2], [0, -.26, 1.3, .03, .06]], n: 14, m: 10, col: (u, a, s, k) => k.copy(t).lerp(hd, smooth(.75, .9, u)) }, { at: [0, .75, -.62], rot: [-.62, 0, 0], r: [1.0, 1.12, .1], m: 18, n: 12, col: (x, y, z, k) => { const e = min(hypot(abs(x) - .45, y - .25), 1); k.copy(t).lerp(C3('#e0cb9e'), .65).lerp(C3('#d0502f'), 1 - smooth(.3, .42, e)).lerp(C3('#241c28'), 1 - smooth(.14, .22, e)).lerp(C3('#5d3f45'), smooth(.78, .95, hypot(x, y))); } }, horn([[.24, .28, .3, .11], [.36, .62, .62, .075], [.4, .78, 1.12, .01]]), horn([[-.24, .28, .3, .11], [-.36, .62, .62, .075], [-.4, .78, 1.12, .01]]), horn([[0, .14, .86, .08], [0, .36, .98, .015]]), ...eye(.31, .14, .36, .045, '#8a5a20')]), null]; } },
  alamo: { len: 26, curl: [1.3, 1.9], gait: [.8, .77, 0], heel: .3, sp: [tubeRow(-13, 2.5, .03, .03), tubeRow(-9.5, 3.4, .21, .23), tubeRow(-6, 3.8, .48, .54), tubeRow(-3.2, 4.3, 1.05, 1.12), tubeRow(-.6, 4.95, 1.55, 1.7), tubeRow(2, 5.75, 1.5, 1.9), tubeRow(3.8, 7.1, 1.05, 1.42), tubeRow(5.4, 8.6, .8, 1.04), tubeRow(7.0, 10.1, .62, .78), tubeRow(8.6, 11.45, .48, .58), tubeRow(9.9, 12.3, .35, .42)], tail: 4, neck: 6, piv: [3, 6.4],
    legs: [{ x: .95, y: 4.3, z: -2.7, l: [2.1, 1.75, .5], r: [.72, .85, .44, .36, .46], fz: 0 }, { x: 1.0, y: 4.85, z: 2.1, l: [2.35, 2.05, .5], r: [.66, .78, .43, .35, .42], fz: 0, fore: 1 }], stride: 1.5, head: [9.9, 12.3], bite: 6,
    col: cshade(C3('#6f6a68'), C3('#bdb09c'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#474350'), smooth(.45, .95, sin(u * 40 + a * 2)) * smooth(.1, .7, a) * .6).lerp(C3('#a5563f'), smooth(.93, 1, u) * smooth(0, .8, a) * .7); }),
    skull: () => { const t = C3('#7a6e68'), b = C3('#c4b8a4'); return [bake([{ pts: [[0, 0, -.3, .22, .24], [0, .05, .1, .25, .28], [0, -.03, .55, .2, .2], [0, -.1, .95, .17, .13], [0, -.13, 1.1, .05, .05]], n: 14, m: 10, col: (u, a, s, k) => k.copy(b).lerp(t, smooth(-.3, .3, a)) }, ...eye(.22, .1, .2, .04, '#6b4a20')]), null]; } },
  croc: { len: 4.4, gait: [.72, .55, 0], float: .4, pitch: 0, sp: [tubeRow(-2.3, .2, .01, .03), tubeRow(-1.7, .26, .035, .13), tubeRow(-1.1, .3, .1, .17), tubeRow(-.5, .33, .24, .2), tubeRow(.1, .34, .32, .2), tubeRow(.65, .33, .27, .19), tubeRow(1.05, .34, .19, .16), tubeRow(1.3, .36, .17, .14)], tail: 3, neck: 6, piv: [.8, .33],
    legs: [{ x: .24, y: .3, z: -.5, l: [.26, .26, .08], r: [.09, .1, .055, .04, .055], fz: .06, sp: 1.75 }, { x: .23, y: .29, z: .62, l: [.2, .2, .06], r: [.07, .08, .045, .035, .05], fz: .04, fore: 1, sp: 1.75 }], stride: .5, head: [1.3, .36], bite: 1.6,
    col: cshade(C3('#4a4a33'), C3('#a99f78'), (t, u, a, s, k) => { if (t === 0) k.lerp(C3('#26281c'), smooth(.3, .8, sin(u * 46)) * smooth(-.1, .5, a) * .75).lerp(C3('#6b6a48'), smooth(.8, 1, a) * smooth(.2, .9, sin(u * 120)) * .6); }),
    skull: () => { const t = C3('#4d4d36'), b = C3('#b0a680'), teeth = []; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) teeth.push([[s * (.125 - i * .008), -.03, .2 + i * .075, .011], [s * (.128 - i * .008), -.085, .2 + i * .075, .003]]); return [bake([{ pts: [[0, 0, -.18, .16, .12], [0, .02, 0, .18, .11], [0, .01, .2, .14, .075], [0, -.005, .5, .1, .05], [0, 0, .78, .09, .055], [0, -.01, .88, .03, .03]], n: 20, m: 10, col: (u, a, s, k) => k.copy(b).lerp(t, smooth(-.5, 0, a)).lerp(C3('#2b2c1f'), smooth(.4, .9, sin(u * 40)) * smooth(0, .6, a) * .4) }, { at: [0, .055, .8], r: [.05, .03, .05], col: C3('#3c3c2a') }, ...eye(.085, .115, .08, .032, '#c9a52a'), ...spikes(teeth, C3('#efe6cf'), 4)]), bake([{ pts: [[0, 0, -.05, .16, .05], [0, -.01, .25, .12, .04], [0, 0, .6, .085, .032], [0, 0, .84, .03, .02]], n: 12, m: 8, col: b }])]; }, jaw: [0, -.06, -.02] },
  troo: { len: 2.2, gait: [.62, .38, 1], swim: 1, sp: [tubeRow(-1.25, .82, .1, .012), tubeRow(-.8, .8, .07, .04), tubeRow(-.35, .8, .07, .08), tubeRow(0, .8, .12, .16), tubeRow(.32, .84, .12, .16), tubeRow(.5, .98, .06, .08), tubeRow(.6, 1.16, .05, .06), tubeRow(.68, 1.28, .05, .055)], tail: 3, neck: 4, piv: [.36, .88],
    legs: [{ x: .1, y: .74, z: -.02, l: [.3, .36, .24], r: [.08, .11, .035, .022, .03], fz: .06 }], arms: [.1, .78, .34, .24, 1], stride: .42, head: [.68, 1.28], bite: 1.5,
    col: cshade(C3('#3f4a5a'), C3('#d8cbb0'), (t, u, a, s, k) => { if (t === 0 && u < .45) k.lerp(C3('#c4703a'), smooth(.3, .8, sin(u * 40)) * .8); }),
    skull: () => [bake([{ pts: [[0, 0, -.06, .04, .05], [0, .01, .02, .055, .06], [0, 0, .12, .035, .04], [0, -.015, .25, .008, .012]], n: 10, m: 8, col: (u, a, s, k) => k.copy(C3('#46505e')).lerp(C3('#e0d3b8'), smooth(.1, -.4, a)) }, ...eye(.045, .02, .06, .022, '#f0c040')]), null] },
};
const PADDLE = .34; // speed in deep water, against running
/* A limb begins inside the body and swells into a rounded shoulder or hip, so its end never shows. Two points above the joint q, on the way to a spot well inside the flank: s is the side, x, y, z the joint at rest, rz its thickness.
   to: how far in and up that spot lies, worked out once for each limb. Used in pose */
const DOME = [V3(), V3()];
function innerSpot(sp, x, y, z, rz) { let i = 1; while (i < sp.length - 1 && sp[i].z < z) i++; const a = sp[i - 1], b = sp[i], u = clamp((z - a.z) / (b.z - a.z)); return [x - lerp(a.rx, b.rx, u) * .28, clamp(lerp(a.y, b.y, u) + lerp(a.ry, b.ry, u) * .5 - y, rz * .5, rz * 1.25)]; }
const dome = (q, s, to) => { DOME[0].set(q.x - s * to[0], q.y + to[1], q.z); DOME[1].set(q.x - s * to[0] * .5, q.y + to[1] * .66, q.z); return DOME; };
class Dino {
  constructor(kind, k = 1) {
    const c = this.c = SPEC[kind]; this.kind = kind; this.k = k; const L = this.L = c.legs.length; this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.g.scale.setScalar(k);
    const defs = [[c.sp.length * 4, kind === 'troo' ? 8 : 14]]; for (let i = 0; i < L * 2; i++) defs.push([19, c.len > 4 ? 12 : 8]); if (c.arms) defs.push([10, 6], [10, 6]);
    const skin = C3(0), joint = (t, u, a, s, k) => { // the shoulder takes the colour of the flank around it and passes into that of the leg
      if (!t) { c.col(t, u, a, s, k); return; } const leg = c.legs[(t - 1) >> 1], n = leg ? 6 : 4, q = (u * n - 2) / (n - 2); c.col(t, max(0, q), lerp(.22, a, smooth(0, .6, q)), s, k); if (!leg || q > .3) return;
      const P = c.sp; let i = 1; while (i < P.length - 1 && P[i].z < leg.z) i++; const v = clamp((leg.z - P[i - 1].z) / (P[i].z - P[i - 1].z)), h = (leg.y - lerp(P[i - 1].y, P[i].y, v)) / lerp(P[i - 1].ry, P[i].ry, v);
      c.col(0, (i - 1 + v) / (P.length - 1), clamp(h - q * 1.1, .12, .6), s, skin); k.lerp(skin, 1 - smooth(-.1, .3, q)); };
    this.f = new Flesh(defs, joint); this.mesh = new THREE.Mesh(this.f.geo, skinMat); c.geo ||= c.skull(); this.head = new THREE.Group(); this.head.matrixAutoUpdate = false; this.head.add(new THREE.Mesh(c.geo[0], skinMat)); if (c.geo[1]) { this.jaw = new THREE.Mesh(c.geo[1], skinMat); this.jaw.position.set(...c.jaw); this.head.add(this.jaw); }
    if (c.plates) this.plates = (c.plateGeo ||= c.plates()).map(([n, geo]) => { const m = new THREE.Mesh(geo, skinMat); m.rotation.order = 'YXZ'; this.g.add(m); return [n, m]; }); // bony plates ride on the spine
    this.g.add(this.mesh, this.head); this.g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } }); scene.add(this.g);
    this.P = c.sp.map(() => V3()); this.J = Array.from({ length: 6 }, () => V3()); this.pos = V3(); this.yaw = rand(TAU); this.v = 0; this.wph = rand(); this.tm = rand(20); this.np = 0; this.ny = 0; this.jawA = 0; this.dead = 0; this.vis = true; this.far = 0; this.rx = c.sp.map(q => q.rx); this.ry = c.sp.map(q => q.ry);
  }
  /* How it moves is taken from where it really went since the last pose, so the legs also fit when something blocks or turns it.
     A foot on the ground keeps its place in the world. In the air it swings to where the body will need it next. */
  motion(dt) {
    const p = this.pos, was = this.was ||= { x: p.x, z: p.z, yaw: this.yaw, on: 0 }, s = sin(this.yaw), c = cos(this.yaw), dx = (p.x - was.x) / dt / this.k, dz = (p.z - was.z) / dt / this.k, ok = was.on && hypot(dx, dz) * this.k < 16;
    this.vz = ok ? damp(this.vz, dx * s + dz * c, 14, dt) : this.v / this.k; this.vx = ok ? damp(this.vx, dx * c - dz * s, 14, dt) : 0; this.turn = ok ? damp(this.turn || 0, clamp(angDiff(was.yaw, this.yaw) / dt, -3, 3), 9, dt) : 0; was.x = p.x; was.z = p.z; was.yaw = this.yaw; was.on = 1;
  }
  foot(i, l, s, ph, g, dt) {
    const F = this.feet[i] ||= { up: 0, q: 0, q0: 0, x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, set: 0 }, k = this.k, p = this.pos, c = cos(this.yaw), n = sin(this.yaw), X = s * l.x * (l.sp || .82), Z = l.z + l.fz;
    const lx = X + (this.vx + this.turn * Z) * g.down / 2, lz = Z + (this.vz - this.turn * X) * g.down / 2; // where it should land
    const slope = Math.tan(this.tilt || 0), high = (y, z) => this.afloat ? 0 : clamp((y - p.y) / k - slope * z, -.3 * g.h, .35 * g.h), at = (x, z) => heightAt(p.x + (x * c + z * n) * k, p.z + (z * c - x * n) * k); // the ground under a foot, seen from the body
    const plant = (x, z) => { F.set = 1; F.up = 0; F.x = p.x + (x * c + z * n) * k; F.z = p.z + (z * c - x * n) * k; F.y = heightAt(F.x, F.z); };
    if (!F.set) plant(X, Z); let x = ((F.x - p.x) * c - (F.z - p.z) * n) / k, z = ((F.x - p.x) * n + (F.z - p.z) * c) / k;
    if (!F.up) {
      if (hypot(x - X, z - Z) > g.h * 1.2) { plant(X, Z); x = X; z = Z; } // it was moved elsewhere
      const far = g.h * .62, d = hypot(x - X, z - Z); if (d > far) { x = X + (x - X) * far / d; z = Z + (z - Z) * far / d; plant(x, z); }
      if (g.go && ph >= g.duty) { F.up = 1; F.q = F.q0 = min(.6, (ph - g.duty) / (1 - g.duty)); F.fx = x; F.fz = z; F.fy = high(F.y, z); }
    }
    if (F.up) {
      F.q = g.go ? (ph >= g.duty ? max(F.q, (ph - g.duty) / (1 - g.duty)) : 1) : F.q + dt * 2.6; const q = clamp((F.q - F.q0) / (1 - F.q0)), e = q * q * (3 - 2 * q); x = lerp(F.fx, lx, e); z = lerp(F.fz, lz, e);
      if (F.q >= 1) { plant(x, z); trod(this, F, l); } else return [x - X, z - Z, lerp(F.fy, high(at(lx, lz), lz), e) + sin(q * PI) * g.lift, q];
    }
    return [x - X, z - Z, high(F.y, z), -1];
  }
  pose(dt) {
    const c = this.c, P = this.P, k = this.k, S = this.sw || 0, h = c.legs[0].y, [d0, d1, kind] = c.gait || [.64, .5, 0]; this.tm += dt; this.feet ||= []; this.motion(max(dt, 1e-3));
    // stride length grows with speed as in living animals (Alexander 1976), as far as the legs reach
    const sp = hypot(this.vz, this.vx) + abs(this.turn) * h * .5, Fr = sp * sp / (9.8 * h), run = kind ? smooth(.5, 1.5, Fr) : 0, duty = lerp(d0, d1, smooth(.35, 1.5, Fr)), travel = clamp(2.3 * h * Math.pow(Fr, .3) * duty, .22 * h, .98 * h), down = travel / max(sp, .05), T = down / duty, go = sp > .05 * sqrt(h);
    const g = { h, duty, down: sp > .02 ? down : 0, go, lift: h * lerp(.13, .24, run) * (.5 + .5 * smooth(.05, .5, Fr)) }; if (go) this.wph += dt / T; const am = this.am = damp(this.am || 0, go ? smooth(.0, .06, Fr) * .7 + .3 : 0, 6, dt), D = this.dead;
    const wv = (this.wph - duty / 2) * TAU, mid = cos(wv * 2), two = this.L < 2 ? 1 : .45, wv2 = this.tm * .6; // mid: 1 while the body passes over a foot
    const bob = h * am * (mid * lerp(.014, -.032, run) - .012 - .03 * run) * two * (1 - S * .5), sink = (this.sit || 0) * h * .6, sway = -h * two * (am * cos(wv) * lerp(.04, .015, run) + (1 - am) * sin(this.tm * .37) * .018) * (1 - D); // walking it rises over the leg, running it sinks into it. sway: over the leg that carries
    c.sp.forEach((q, i) => { let x = sway, y = q.y + bob, z = q.z; if (i < c.tail) { const f = (c.tail - i) / c.tail; x = sway * (1 - f) - cos(wv - f * 1.5) * f * f * c.len * am * lerp(.05, .022, run) + this.turn * f * f * c.len * .07 + sin(wv2 - i) * f * .012 * c.len; y += sin(wv * 2 - f * 2) * f * .012 * c.len * am * two - D * f * q.y * .6; if (S) { x += sin(this.tm * 5 - f * 2.5) * f * f * .1 * c.len * S; y -= S * f * .13; } if (this.swipe || this.low) { const b = c.sp[c.tail].z, l = b - q.z, a = (this.swipe || 0) * (.5 + .5 * f); x += sin(a) * l; z = b - cos(a) * l; y = lerp(y, .8 + (1 - f) * 3.4, (this.low || 0) * f); } } // the tail swings to the side of the leg that moves back, and lags in turns. swipe, low: the tail as a weapon
      if (i >= c.neck) { const n = c.sp.length - c.neck, f = (i - c.neck + 1) / n, a = this.np * (.45 + .55 * f), b = this.ny * f + this.turn * f * .12, dz = z - c.piv[0], dy = q.y - c.piv[1]; y = c.piv[1] + dy * cos(a) + dz * sin(a) + bob * lerp(1, .25, f); const zz = dz * cos(a) - dy * sin(a); z = c.piv[0] + zz * cos(b); x = zz * sin(b) + sway * (1 - f); } // the head stays calm
      if (this.bip) y += max(0, z - c.legs[0].z) * c.biped * this.bip; // running on two legs, the front comes up
      P[i].set(x, y - sink * (i < c.tail ? 1 - .5 * (c.tail - i) / c.tail : 1), z); });
    const Z = this.doze || 0, bed = Z ? this.lieDown(Z) : null;
    this.f.tube(0, P, this.rx, this.ry);
    if (this.plates) for (const [n, m] of this.plates) { const a = P[n - 1], b = P[min(n + 1, P.length - 1)], q = c.sp[n - 1], e = c.sp[min(n + 1, P.length - 1)], X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z; m.position.copy(P[n]); m.rotation.set(atan2(e.y - q.y, e.z - q.z) - atan2(Y, hypot(X, Z)), atan2(X, Z), 0); }
    let t = 1; const [j0, j1, j2, j3, j4, j5] = this.J;
    for (const l of c.legs) for (let s = -1, w = 0; w < 2; w++, s = 1) {
      const R = this.slim < 1 ? l.r.map(v => v * this.slim) : l.r; let ph = this.wph + (l.fore ? lerp(.75, .5, smooth(.35, 1.2, Fr)) : 0) + w * .5; ph -= floor(ph); // four legs: one after the other in a walk, crosswise pairs in a trot
      let [gx, gz, gy, q] = D ? [0, l.fore ? .5 : -.4, l.y * .1 * D, -1] : this.foot(t - 1, l, s, ph, g, dt), curl = q >= 0 ? sin(min(1, q * 1.25) * PI) * .9 : 0; // the toes hang while the foot is in the air
      if (S) { gx *= 1 - S; gz = lerp(gz, -cos(ph * TAU) * l.y * .5, S); gy = lerp(gy, l.y * (.32 + .2 * sin(ph * TAU)), S); } // kicking below the water: forward above, back below
      const up = this.bip && l.fore ? this.bip : 0, rise = up ? up * (l.z - c.legs[0].z) * c.biped : 0; if (up) { gx *= 1 - up; gz = lerp(gz, -.12 * l.y - .1 * l.y * sin(ph * TAU), up); gy = lerp(gy, l.y * .5 + rise, up); } // and the hands are tucked in
      const f = l.r[4], b = clamp(gz / (.5 * l.y), -1, 1), a = l.fore ? .1 : (c.heel ?? 1) * clamp(.42 + .42 * b + (q >= 0 ? .35 * sin(q * PI) : 0), -.2, .9); // the foot rolls from flat to the toes as the leg goes back
      j0.set(s * l.x + sway, l.y + bob + rise - sink + s * h * am * two * cos(wv) * -.012, l.z); j3.set(s * l.x * (l.sp || .82) + gx, gy + f * .5, l.z + l.fz + gz); j2.set(j3.x, j3.y + l.l[2] * sqrt(1 - a * a), j3.z - l.l[2] * a); knee(j0, j2, l.l[0], l.l[1], 0, .1, l.fore ? -1 : 1, j1); j4.set(j3.x, max(j3.y - f * .3 - f * 1.5 * sin(curl), .02 + gy * .3), j3.z + f * 1.5 * cos(curl));
      if (Z) this.foldLeg(Z, l, s, bed);
      this.f.tube(t++, [...dome(j0, s, l.to ||= innerSpot(c.sp, l.x, l.y, l.z, l.r[1])), j0, j1, j2, j3, j4], [R[0] * .1, R[0] * .72, R[0], R[2] * 1.15, R[3], R[4] * .9, R[4] * .5], [R[1] * .1, R[1] * .74, R[1], R[2] * 1.3, R[3], R[4], R[4] * .25], ...(Z && l.fore ? [cos(PI * Z), sin(PI * Z)] : [])); // a folded foreleg turns its dark side up
    }
    if (c.arms) { const [x, y0, z, L2, fe] = c.arms, y = y0 - sink - (bed ? bed.drop * Z * .82 : 0); for (const s of [-1, 1]) { j0.set(s * x + sway, y + bob, z); j1.set(s * (x + L2 * .35), y - L2 * .55 + bob, z + L2 * (.1 + sin(this.tm + s) * .05)); j2.set(s * (x + L2 * .2), y - L2 * .7 + bob, z + L2 * .75); const A = fe ? .03 : L2 * .22, B = fe > 1 ? .045 : fe ? .05 : L2 * .24; this.f.tube(t++, [...dome(j0, s, c.armTo ||= innerSpot(c.sp, x, y0, z, B)), j0, j1, j2], fe ? [.003, .022, A, .025, .012] : [A * .1, A * .72, A, L2 * .15, L2 * .05], fe > 1 ? [.005, .034, B, .08, .006] : fe ? [.005, .037, B, .09, .04] : [B * .1, B * .74, B, L2 * .15, L2 * .05]); } }
    this.f.done();
    const n = P.length, a = P[n - 2], b = P[n - 1]; T0.subVectors(b, a).normalize(); const pitch = (c.pitch !== undefined ? c.pitch : c === SPEC.alamo ? -.5 : c === SPEC.toro ? -.32 : -.28) * (1 - Z) + this.np * .6 * (1 - Z), yw = atan2(T0.x, T0.z) + this.ny * .2; T0.set(sin(yw) * cos(pitch), sin(pitch), cos(yw) * cos(pitch)); T1.set(cos(yw), 0, -sin(yw)); T2.crossVectors(T0, T1); this.head.matrix.set(T1.x, T2.x, T0.x, b.x, T1.y, T2.y, T0.y, b.y, T1.z, T2.z, T0.z, b.z, 0, 0, 0, 1); if (this.jaw) this.jaw.rotation.x = .04 + this.jawA * .55;
    this.f.geo.boundingSphere ||= new THREE.Sphere(V3(0, c.sp[c.tail].y, 0), c.len * .7);
  }
  /* asleep: the belly rests on the ground, the tail curls round to one side and the neck to the same side, until the chin lies down.
     curl in SPEC: how far tail and neck come round, in radians. Returns how far the body has sunk */
  lieDown(Z) {
    const c = this.c, P = this.P, S = c.sp, n = S.length, side = this.side2 || 1, [ct, cn] = c.curl || [1.1, .9]; if (!c.lie) { c.geo[0].computeBoundingBox(); c.lie = { drop: min(...S.slice(c.tail, c.neck).map(q => q.y - q.ry)), chin: max(-c.geo[0].boundingBox.min.y, S[n - 1].ry * .8) }; }
    const { drop, chin } = c.lie, breath = .012 * c.legs[0].y * sin(this.tm * 1.1), e = smooth(0, 1, Z), go = (i, x, y, z) => P[i].set(lerp(P[i].x, x, e), lerp(P[i].y, y, e), lerp(P[i].z, z, e));
    for (let i = c.tail; i < c.neck; i++) go(i, 0, S[i].y - drop + breath, S[i].z);
    let x = 0, y = S[c.tail].y - drop, z = S[c.tail].z; for (let i = c.tail - 1, a = 0; i >= 0; i--) { const f = (c.tail - i) / c.tail, Y = lerp(S[c.tail].y - drop, S[i].ry + .02, smooth(0, .75, f)), L = hypot(S[i + 1].z - S[i].z, S[i + 1].y - S[i].y), l = sqrt(max(L * L * .2, L * L - (Y - y) ** 2)); a += ct / c.tail; x += sin(a) * l * side; z -= cos(a) * l; y = Y; go(i, x, y, z); }
    const m = n - c.neck; x = 0; y = S[c.neck - 1].y - drop; z = S[c.neck - 1].z; const y0 = y; for (let i = c.neck, a = 0; i < n; i++) { const f = (i - c.neck + 1) / m, Y = lerp(y0, chin, smooth(0, m > 3 ? .7 : 1, f)), L = hypot(S[i].z - S[i - 1].z, S[i].y - S[i - 1].y), l = sqrt(max(L * L * .2, L * L - (Y - y) ** 2)); a += cn / m; x += sin(a) * l * side; z += cos(a) * l; y = Y; go(i, x, y, z); }
    return c.lie;
  }
  /* a folded leg beside the belly: the hind knee points forward, the elbow back */
  foldLeg(Z, l, s, bed) {
    const [j0, j1, j2, j3, j4] = this.J, S = this.c.sp, e = smooth(0, 1, Z), f = l.r[4]; let w = 0; for (let i = 1; i < S.length; i++) if (S[i].z >= l.z) { w = lerp(S[i - 1].rx, S[i].rx, (l.z - S[i - 1].z) / (S[i].z - S[i - 1].z)); break; }
    const at = (j, x, y, z) => j.set(lerp(j.x, x, e), lerp(j.y, y, e), lerp(j.z, z, e)), X = s * (w * .92 + f * .7), far = l.l[1] * (l.fore ? .3 : -.12);
    const h = [l.x * s, max(l.y - bed.drop, l.r[3]), l.z]; h[0] = s * max(l.x, w * .62); const foot = [X, f * .5, l.z + far + l.fz]; T3.set(X, f * .5 + l.l[2] * .45, foot[2] - l.l[2] * .85);
    const a0 = V3(...h), k = V3(); knee(a0, T3, l.l[0], l.l[1], s * .35, .12, l.fore ? -1 : 1, k); k.y = max(k.y, l.r[2]); const ax = T3.x, ay = T3.y, az = T3.z;
    at(j0, ...h); at(j1, k.x, k.y, k.z); at(j2, ax, ay, az); at(j3, ...foot); at(j4, X, .02 + f * .15, foot[2] + f * 1.5);
  }
  // stand on the ground at pos, tilted to the slope for four-legged animals
  step(dt) {
    const p = this.pos, d = hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z); this.d = d; const h = heightAt(p.x, p.z), F = this.floats(); p.y = max(h, -F); this.afloat = -F > h + .1; if (this.c.swim) this.paddle(dt, -h / F); const f = 1.6 * this.k * this.c.stride, sx = sin(this.yaw), cz = cos(this.yaw), h1 = heightAt(p.x + sx * f, p.z + cz * f), h0 = heightAt(p.x - sx * f, p.z - cz * f);
    this.tilt = damp(this.tilt || 0, atan2(h1 - h0, 2 * f) * (this.L > 1 ? .85 : .25) * (1 - (this.sw || 0)), 3, dt); this.g.rotation.set(-this.tilt - (this.rear || 0) * .2, this.yaw, this.dead * 1.35 + (this.lame ? .16 * (1 - this.lame) * sin(this.wph * TAU) : 0)); this.g.position.set(p.x, p.y - (this.L < 2 ? .05 * this.k : 0) + this.dead * this.c.sp[this.c.tail].rx * this.k * .3, p.z);
    const vis = d < 2400 && !this.gone; this.g.visible = vis; if (!vis) return; this.acc = (this.acc || 0) + dt; box.min.set(p.x - this.c.len * this.k, p.y - 2, p.z - this.c.len * this.k); box.max.set(p.x + this.c.len * this.k, p.y + this.c.len * this.k, p.z + this.c.len * this.k);
    if ((frustum.intersectsBox(box) || !this.posed) && (this.dead < 1 || !this.posed || d < 40) && this.acc >= (d < 160 ? 0 : d < 500 ? .05 : .15)) { this.pose(this.acc); this.acc = 0; this.posed = 1; } else if (this.acc > .3) { this.acc = 0; if (this.was) this.was.on = 0; }
  }
  // how deep it stands: a crocodilian floats, a swimmer lies with its back at the surface, the large ones wade to the hip
  floats() { const c = this.c; return (c.float ? c.float + (this.sink || 0) : c.swim ? c.sp[c.tail].y * .95 : c.legs[0].y * .85) * this.k; }
  // wet: 1 where its feet leave the ground. It slows down on the way there and swims from there on
  paddle(dt, wet) {
    this.drag = lerp(1, PADDLE, smooth(.25, 1, wet)); this.sw = damp(this.sw || 0, wet > .98 ? 1 : 0, 6, dt); if (this.sw < .01) this.sw = 0; if (this.sw < .5 || this.d > 110 || this.gone || this.dead) return;
    const p = this.pos, L = this.c.len * .3 * this.k, x = sin(this.yaw), z = cos(this.yaw); p.y += sin(this.tm * 3.2) * .025 * this.sw; if (Math.random() < dt * (4 + this.v * 3)) dust.puff(p.x - x * L, .02, p.z - z * L, 1, { water: 1, spread: .25, v: .5, up: .7, size: .32, a: .5 });
    if (this.d < 32 && Math.random() < dt * 1.3) snd.splash(.1 * (1 - this.d / 32));
  }
  walk(dt, tx, tz, speed, turn = 1) { speed *= (this.drag ?? 1) * (this.lame || 1); /* lame: hurt, see 58-fight.js */ const p = this.pos, a = atan2(tx - p.x, tz - p.z), d = angDiff(this.yaw, a); this.yaw += clamp(d, -turn * dt, turn * dt); this.v = damp(this.v, speed * (abs(d) > 1.2 ? .35 : 1), 2.2, dt); p.x += sin(this.yaw) * this.v * dt; p.z += cos(this.yaw) * this.v * dt; return hypot(tx - p.x, tz - p.z); }
  headWorld(o) { return o.setFromMatrixPosition(this.head.matrixWorld); }
}
/* small animals, fixed shape */
const small = (() => { const ex = (c, y, z, r) => eye(c, y, z, r, '#1a1210'); const fur = C3('#7a5d45'), fb = C3('#c9b195'), lz = C3('#6d7d3a'), lb = C3('#d9c98a'), sh = C3('#5c5136'), ss = C3('#8a7c48'), fs = C3('#58717a'), fw = C3('#cfd6cc');
  const S = {
    mammal: bake([{ pts: [[0, .07, -.3, .006], [0, .07, -.16, .012], [0, .1, -.1, .05, .06], [0, .11, .02, .058, .066], [0, .12, .11, .04, .046], [0, .1, .19, .006]], n: 16, m: 8, col: (u, a, s, k) => k.copy(fb).lerp(fur, smooth(-.4, .2, a)) }, { at: [.03, .165, .1], r: [.018, .025, .012], col: fb }, { at: [-.03, .165, .1], r: [.018, .025, .012], col: fb }, ...ex(.032, .13, .14, .009), ...spikes([[[.04, .08, .06, .014], [.045, 0, .08, .008]], [[-.04, .08, .06, .014], [-.045, 0, .08, .008]], [[.045, .08, -.08, .02], [.05, 0, -.06, .009]], [[-.045, .08, -.08, .02], [-.05, 0, -.06, .009]]], fur, 5)]),
    lizard: bake([{ pts: [[0, .03, -.48, .004], [0, .035, -.28, .018], [0, .06, -.12, .045, .035], [0, .065, .04, .05, .038], [0, .07, .14, .03, .026], [0, .075, .21, .034, .024], [0, .065, .29, .008]], n: 20, m: 8, col: (u, a, s, k) => k.copy(lb).lerp(lz, smooth(-.3, .2, a)).lerp(C3('#3a3420'), smooth(.4, .8, sin(u * 60)) * smooth(0, .5, a) * .7) }, ...ex(.03, .09, .22, .008), ...spikes([[[.04, .06, .08, .013], [.1, .05, .1, .01], [.12, 0, .13, .006]], [[-.04, .06, .08, .013], [-.1, .05, .1, .01], [-.12, 0, .13, .006]], [[.04, .06, -.1, .015], [.1, .05, -.1, .011], [.13, 0, -.07, .006]], [[-.04, .06, -.1, .015], [-.1, .05, -.1, .011], [-.13, 0, -.07, .006]]], lz, 5)]),
    turtle: bake([{ at: [0, .1, 0], r: [.2, .11, .25], m: 14, n: 8, col: (x, y, z, k) => k.copy(ss).lerp(sh, smooth(-.1, .3, y)).lerp(ss, smooth(.8, 1, abs(sin(x * 7) * cos(z * 7)))) }, { pts: [[0, .08, .2, .035], [0, .1, .3, .04], [0, .09, .37, .01]], col: ss, m: 7 }, ...ex(.034, .115, .32, .008), ...spikes([[[.14, .06, .14, .035], [.24, 0, .18, .015]], [[-.14, .06, .14, .035], [-.24, 0, .18, .015]], [[.14, .06, -.14, .035], [.22, 0, -.18, .015]], [[-.14, .06, -.14, .035], [-.22, 0, -.18, .015]]], ss, 5)]),
    fish: bake([{ pts: [[0, 0, -.42, .006, .1], [0, 0, -.34, .01, .035], [0, 0, -.1, .045, .075], [0, 0, .12, .052, .08], [0, 0, .28, .03, .04], [0, 0, .42, .008]], n: 18, m: 9, col: (u, a, s, k) => k.copy(fw).lerp(fs, smooth(-.3, .3, a)) }, { at: [0, .08, -.16], r: [.005, .05, .06], col: fs }, ...ex(.034, .02, .27, .01)]),
    crab: bake([{ at: [0, .05, 0], r: [.1, .04, .075], col: C3('#a8543a'), m: 10, n: 6 }, ...ex(.03, .1, .06, .012), ...spikes([-1, 1].flatMap(s => [0, 1, 2].map(i => [[s * .08, .05, -.04 + i * .035, .012], [s * .15, .07, -.06 + i * .05, .01], [s * .19, 0, -.08 + i * .07, .004]]).concat([[[s * .07, .05, .06, .014], [s * .11, .05, .12, .016], [s * .06, .05, .17, .02]]])), C3('#b8623f'), 5)]),
    // rodent-like: blunt head, round ears, bare tail, a dark stripe down the back
    multi: bake([{ pts: [[0, .05, -.42, .004], [0, .03, -.3, .009], [0, .06, -.17, .016], [0, .1, -.1, .062, .07], [0, .115, .02, .07, .078], [0, .125, .12, .052, .058], [0, .115, .19, .034, .038], [0, .1, .235, .01]], n: 20, m: 9, col: (u, a, s, k) => { k.copy(C3('#d6c3a4')).lerp(C3('#96683f'), smooth(-.5, .1, a)).lerp(C3('#3f2c20'), smooth(.8, .97, a) * smooth(.3, .4, u) * .8); if (u < .28) k.set('#b58d78'); } }, { at: [.045, .185, .09], r: [.028, .03, .012], col: C3('#b98f78') }, { at: [-.045, .185, .09], r: [.028, .03, .012], col: C3('#b98f78') }, { at: [0, .078, .222], r: [.009, .016, .006], col: C3('#e8dfc0'), m: 6, n: 4 }, ...ex(.042, .14, .155, .011), ...spikes([[[.045, .07, .08, .016], [.05, 0, .1, .009]], [[-.045, .07, .08, .016], [-.05, 0, .1, .009]], [[.055, .08, -.07, .026], [.06, 0, -.04, .011]], [[-.055, .08, -.07, .026], [-.06, 0, -.04, .011]]], C3('#7d5636'), 5)]),
    minnow: bake([{ pts: [[0, 0, -.17, .003, .042], [0, 0, -.13, .005, .014], [0, 0, -.03, .018, .034], [0, 0, .06, .02, .034], [0, 0, .13, .01, .016], [0, 0, .165, .003]], n: 14, m: 7, col: (u, a, s, k) => k.set('#e6ece4').lerp(C3('#4e7f7d'), smooth(0, .6, a)).lerp(C3('#f3c06a'), .5 * smooth(.25, 0, abs(a - .1))) }, { at: [0, .036, -.01], r: [.003, .02, .025], col: C3('#5b8583'), m: 6, n: 4 }, ...ex(.014, .008, .115, .005)]),
    snail: bake([{ pts: Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = t * TAU * 3.2, R = .055 * (1 - t) ** .9; return [cos(a) * R, .06 + sin(a) * R + .012 * t, .055 - t * .2, .052 * (1 - t) + .004]; }), n: 66, m: 8, col: (u, a, s, k) => k.set('#7a5a37').lerp(C3('#d9bd84'), smooth(-.2, .8, a)).lerp(C3('#4a3222'), .55 * smooth(.6, .95, sin(u * 90))) }, { pts: [[0, .014, -.07, .02, .008], [0, .016, .03, .034, .014], [0, .022, .11, .026, .014], [0, .03, .15, .008]], n: 10, m: 7, col: C3('#8d8a72') }, ...spikes([[[.012, .035, .13, .004], [.024, .07, .15, .003]], [[-.012, .035, .13, .004], [-.024, .07, .15, .003]]], C3('#8d8a72'), 4)]),
    mussel: bake([-1, 1].map(s => ({ at: [s * .026, .055, 0], r: [.03, .062, .115], rot: [0, 0, s * .2], m: 12, n: 8, col: (x, y, z, k) => k.set('#2f3a3a').lerp(C3('#6b6a48'), smooth(-.4, .9, y)).lerp(C3('#a89b74'), .4 * smooth(.55, .95, sin(hypot(y + 1, z * .8) * 24))) })).concat([{ at: [0, .06, .012], r: [.012, .05, .1], col: C3('#e3cdb8'), m: 8, n: 6 }])) }; return S; })();
await progress(.97, 'Waking the animals');
