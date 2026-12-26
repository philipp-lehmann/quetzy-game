/* ───────── Waterfalls ─────────
   09-erosion.js has cut the course into the rock. Here the water is drawn: ribbons for the stream, sheets for the fall, a disc for the pool. t runs with the water, in seconds, so it moves fast where it is steep.
   tau in the shader is that time: the pattern stands still in tau - uTime. */
const SPRAY = { see: 420, mist: 13, hear: 260, loud: .15, drink: 1 }; // metres at which mist is drawn, puffs per second, metres at which you hear it, how loud, and how close to the water you have to stand to drink
const fallG = new THREE.Group(); scene.add(fallG);
{
  const thin = CLIMATE.drop ? lerp(1, .5, min(1, CLIMATE.drop / 1.1)) : 1, mat = patch(new THREE.MeshLambertMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false }), 'falls', {
    '#include <common>': '#include <common>\nattribute vec4 aF;varying vec4 vF;',
    '#include <begin_vertex>': 'vec3 transformed=position;vF=aF;float gd=distance(cameraPosition,position);if(aF.z<1.5)transformed.y+=min(gd*.0035,3.5);' // the ground is drawn coarser from afar and would swallow a narrow stream
  }, {
    '#include <common>': '#include <common>\nvarying vec4 vF;', // across, time, foam (+2 for the sheets of the fall), how opaque
    '#include <map_fragment>': /* glsl */`
    float sheet=step(1.5,vF.z), fm=vF.z-sheet*2., tm=vF.y-uTime; float n=texture2D(uN,vec2(vF.x*.045,tm*.075)).g*.6+texture2D(uN,vec2(vF.x*.13+.3,tm*.21)).r*.4;
    float str=texture2D(uN,vec2(vF.x*.11,tm*.11)).g*.55+texture2D(uN,vec2(vF.x*.31+.6,tm*.19)).g*.45; float dp=max(sheet,smoothstep(.75,1.,fm)); n=mix(n,str,dp);
    float foam=smoothstep(.66-.34*fm,.8-.26*fm,n); vec3 wc=mix(mix(${cl('#6f8d68')},${cl('#1c4f50')},.62),vec3(.86,.93,.93),foam);
    diffuseColor.rgb=wc; diffuseColor.a=vF.w*mix(mix(.74,.95,foam),smoothstep(.3,.56,str)*.92,dp);`,
    '#include <normal_fragment_begin>': 'vec2 fq=vec2(vF.x*.16,(vF.y-uTime)*.17);vec3 fN=normalize(vec3((texture2D(uN,vQ.xz*.21+vec2(0.,uTime*.05)).b-.5)*.5+(texture2D(uN,fq).b-.5)*1.1+(texture2D(uN,fq*2.7).b-.5)*.7,1.,(texture2D(uN,vQ.xz*.17-vec2(uTime*.04,0.)).a-.5)*.5+(texture2D(uN,fq).a-.5)*1.1+(texture2D(uN,fq*2.7).a-.5)*.7));vec3 normal=normalize((viewMatrix*vec4(fN,0.)).xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;',
    '#include <opaque_fragment>': 'vec3 fV=normalize(cameraPosition-vQ);float fR=(1.-dp)*(1.-foam)*(.03+.8*pow(1.-max(dot(fN,fV),0.),4.));vec3 rd=reflect(-fV,fN);rd.y=abs(rd.y)+.01;outgoingLight=mix(outgoingLight,qSky(rd)*.8,fR);\n#include <opaque_fragment>'
  });
  const add = (p, f, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(f, 4)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 5; const m = new THREE.Mesh(g, mat); m.renderOrder = 2; fallG.add(m); return m; };
  /* a stream along points [x, bed, z]. Its edges run into the banks, so the banks draw the shoreline */
  const ribbon = (pts, wide, open) => {
    const p = [], f = [], ix = [], n = pts.length; let t = 0; for (let i = 0; i < n; i++) {
      const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], c = pts[i], dx = b[0] - a[0], dz = b[2] - a[2], l = hypot(dx, dz) || 1, fall = clamp((a[1] - b[1]) / l), w = wide * thin * lerp(.85, 1.15, min(1, i / 60)) * (1 + .25 * smooth(.35, .8, fall)), v = 1.1 + 9 * fall; if (i) t += hypot(c[0] - pts[i - 1][0], c[1] - pts[i - 1][1], c[2] - pts[i - 1][2]) / v;
      const end = open ? smooth(0, 7, n - 1 - i) * smooth(-.5, 3, i) : smooth(0, 5, i), foam = min(1, .1 + fall * 2.2); for (const s of [-1, -.7, 0, .7, 1]) { p.push(c[0] + s * dz / l * w, c[1] + .3, c[2] - s * dx / l * w); f.push(s * w, t, foam, end * [1, .85, 0][s ? abs(s) < 1 ? 1 : 2 : 0]); }
      if (i) for (let s = 0; s < 4; s++) { const k = i * 5 + s; ix.push(k - 5, k, k - 4, k - 4, k, k + 1); } }
    add(p, f, ix);
  };
  for (const F of falls) {
    ribbon(F.up, 2.8, 0); const d = CLIMATE.drop ? F.down.slice(0, Math.round(lerp(120, 45, min(1, CLIMATE.drop / 1.1)))) : F.down; ribbon(d, 3.5, 1); // in dry times it seeps away
    const drop = F.ly - F.y, reach = F.lip - 2.5, T = sqrt(2 * drop / 9.8); for (let q = 0; q < 3; q++) { // three sheets, one behind the other
      const p = [], f = [], ix = [], w = (2.7 - q * .45) * thin, M = 16, o = (q - 1) * .55; for (let i = 0; i <= M; i++) { const s = i / M, out = -1.5 + (reach + 1.5 + o) * s, X = F.lx - F.ux * out, Z = F.lz - F.uz * out, y = F.ly + .1 - drop * s * s, W = w * (1 + s * .55); for (const e of [-1, -.4, .4, 1]) { p.push(X - F.uz * e * W, y, Z + F.ux * e * W); f.push(e * w + q * 7, s * T * 1.6 + q * 3.3, 3, abs(e) > .9 ? 0 : smooth(0, .06, s)); } if (i) for (let e = 0; e < 3; e++) { const k = i * 4 + e; ix.push(k - 4, k, k - 3, k - 3, k, k + 1); } } add(p, f, ix); }
    { const p = [F.x, F.y, F.z], f = [0, 0, .9, .9], ix = [], M = 28, R = FALLS.pool; [.3, .65, 1.03].forEach((r, a) => { for (let i = 0; i < M; i++) { const b = i / M * TAU; p.push(F.x + cos(b) * r * R, F.y, F.z + sin(b) * r * R); f.push(sin(i / M * TAU) * 9, r * 6, [.8, .3, .05][a], [.95, .9, 0][a]); const k = 1 + a * M + i, n = 1 + a * M + (i + 1) % M; if (!a) ix.push(0, n, k); else ix.push(k - M, n - M, k, k, n - M, n); } }); add(p, f, ix); }
    F.hit = V3(F.lx - F.ux * reach, F.y, F.lz - F.uz * reach);
  }
}
const freshAt = (x, z) => { for (let a = 0; a < 5; a++) if (creekAt(x + (a && a < 3 ? SPRAY.drink * (a * 2 - 3) : 0), z + (a > 2 ? SPRAY.drink * (a * 2 - 7) : 0))) return true; return false; };
/* how near the closest fall is, for the sound, and its mist */
let fallNear = 1e9;
function stepFalls(dt) {
  fallNear = 1e9; const c = camera.position; for (const F of falls) {
    const d = hypot(F.hit.x - c.x, F.hit.y - c.y, F.hit.z - c.z); fallNear = min(fallNear, d); if (d > SPRAY.see || Math.random() > dt * SPRAY.mist) continue; const big = clamp((F.ly - F.y) / 30, .5, 1.3);
    dust.puff(F.hit.x, F.y + .6, F.hit.z, 1, { dry: 1, col: MIST, spread: 2.2, v: 1.3, up: 2.6, size: 3.4 * big, life: 3, a: .5 }); if (d < 90) dust.puff(F.hit.x, F.y + .1, F.hit.z, 2, { water: 1, spread: 2, v: 2.4, up: 2.6, size: .7 });
    if (d < 130 && mode === 'play' && frustum.containsPoint(F.hit)) { find('l-fall'); note('fall'); }
  }
}
const MIST = C3('#e6f1f2').multiplyScalar(1.7); // most falls lie in the shade of their own wall
