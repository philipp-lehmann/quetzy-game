/* ───────── The ash years: falling ash, a glowing crater, and a mountain that is not at rest ───────── */
const ASH = { flakes: 1800, box: 44, quiet: [70, 150], blast: 9 }; // flakes in a box this wide around the camera, seconds between rumbles, how long one lasts
const ember = CLIMATE.ash ? (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#ff9a48'); r.addColorStop(.25, '#c8431a'); r.addColorStop(.6, '#4a1206'); r.addColorStop(1, '#000000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 })), v = PLACES.volcano; s.position.set(v.x, 665, v.z); s.renderOrder = 5; scene.add(s);
  const n = ASH.flakes, L = ASH.box, p = new Float32Array(n * 3), q = rng(7); for (let i = 0; i < n * 3; i++) p[i] = q() * L; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const off = { value: V3() }, thick = { value: .6 };
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...G, uPx: { value: 900 }, uOff: off, uThick: thick },
    vertexShader: `uniform vec3 uOff;uniform float uPx,uTime,uThick;varying float va;varying vec3 vQ;void main(){float k=fract(position.x*7.31+position.z*3.7);vec3 w=position+uOff*vec3(1.,.7+.6*k,1.);w.xz+=.5*vec2(sin(uTime*(.6+k)+k*40.),cos(uTime*(.5+k)+k*70.));
      w=mod(w-cameraPosition,${L.toFixed(1)})-${(L / 2).toFixed(1)};float d=length(w);va=step(fract(k*13.7),uThick)*smoothstep(${(L / 2).toFixed(1)},${(L / 3).toFixed(1)},d)*smoothstep(.6,2.,d);vQ=cameraPosition+w;vec4 e=viewMatrix*vec4(vQ,1.);gl_Position=projectionMatrix*e;gl_PointSize=min((.04+.06*k)*uPx/max(-e.z,.5),14.);}`,
    fragmentShader: PARS + `varying float va;void main(){float a=smoothstep(.5,.2,length(gl_PointCoord-.5))*va*.85;if(a<.02)discard;gl_FragColor=vec4(vec3(.62,.59,.57)*(uAmb*1.2+uSunC*.6),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return { s, off: off.value, thick, wait: 40, t: 0 };
})() : null;
function stepAsh(dt) {
  if (!ember) return; const e = ember, v = PLACES.volcano; e.wait -= dt; e.t = max(0, e.t - dt); e.thick.value = .5 + .5 * weather.storm;
  e.off.x += wind.x * .5 * dt; e.off.z += wind.z * .5 * dt; e.off.y -= 1.3 * dt;
  if (e.wait < 0) { e.wait = rand(...ASH.quiet); e.t = ASH.blast; const d = hypot(P.pos.x - v.x, P.pos.z - v.z); snd.thunder(d < 1500 ? .9 : .45, min(4, d / 900)); if (mode === 'play') { shake = max(shake, d < 1500 ? .5 : .18); rumble(.5, .2, 700); hint('rumble', 'Smoking Hill rumbles', 400); } }
  const hot = e.t / ASH.blast, f = 1 + .12 * sin(G.uTime.value * 3.1) + .08 * sin(G.uTime.value * 7.7); e.s.material.opacity = clamp((.45 + .4 * (1 - light) + .4 * hot) * f); e.s.scale.setScalar((430 + 260 * hot) * f);
}
