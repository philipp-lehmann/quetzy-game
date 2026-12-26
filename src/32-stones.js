/* ───────── Stones in the rivers ─────────
   Pebbles and cobbles lie on the banks and on the bed wherever water runs (or ran, in dry times), as a carpet around the camera like the ferns. Larger stones stand in the current, and the water breaks around them.
   n: how many large ones at most. size: metres. step: metres of river between two tries. */
const COBBLES = { n: 700, size: [.35, 1.5], step: 5, clear: 45, pebbles: 16000, far: 84 };
{ // the same broken stone as the boulders, worn round: colours of basalt, sandstone and quartz
  const a = new THREE.IcosahedronGeometry(1, 0), p = a.attributes.position, r = rng(12), far = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); if (!far.has(k)) far.set(k, .88 + r() * .2); const m = far.get(k); p.setXYZ(i, p.getX(i) * 1.15 * m, .12 + p.getY(i) * .55 * m, p.getZ(i) * .85 * m); }
  a.computeVertexNormals(); const n = a.attributes.normal; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i) * 2, p.getZ(i)).normalize().lerp(V3(n.getX(i), n.getY(i), n.getZ(i)), .35).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  a.setAttribute('aSw', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1)); a.setIndex([...Array(p.count).keys()]);
  const low = (-1.3).toFixed(2), high = (.5 + CLIMATE.drop).toFixed(2);
  carpets.push(carpet('pebble', a, COBBLES.far, COBBLES.pebbles, 21, `step(aO.w,${'texture2D(uFl,w/' + (HALF * 2).toFixed(1) + '+.5).b'}*smoothstep(.12,.5,.5+.5*sin(w.x*.31+2.*sin(w.y*.19))*sin(w.y*.27+2.*sin(w.x*.17))))*max(step(${low},gy)*(1.-smoothstep(${high}-.25,${high}+.25,gy+aO.w*.3)),step(6.,gy))`, '(.06+.3*pow(fract(aO.w*41.3),5.)+.1*fract(aO.w*13.7))', new THREE.MeshLambertMaterial(), {
    '#include <common>': '#include <common>\nvarying float vT;',
    '#include <color_fragment>': `float pk=fract(vT*57.31);vec3 pc=pk<.45?mix(${cl('#8a7f72')},${cl('#6b645d')},pk*2.2):pk<.8?mix(${cl('#a48a6c')},${cl('#84664f')},(pk-.45)*2.8):mix(${cl('#c9c0ae')},${cl('#4a4746')},step(.9,pk));diffuseColor.rgb=pc*(vQ.y<.03?mix(.62,.4,smoothstep(0.,-1.,vQ.y)):1.);`
  }));
  growing.push(true);
}

/* the large ones, in groups, mostly along the edges of the current. They count as rocks, so everything walks around them */
const rapids = [];
{
  const r = rng(77), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), keep = [...FLATS.filter(p => !p.roost).map(p => [p.x, p.z, p.flat[0] + 12]), [PLACES.start.x, PLACES.start.z, COBBLES.clear], [SHORE.x, SHORE.z, COBBLES.clear]];
  const lay = (x, z, big) => {
    if (abs(x) > PLAY || abs(z) > PLAY || keep.some(k => hypot(x - k[0], z - k[1]) < k[2])) return; const h = heightAt(x, z), [fx, fz, st] = currentAt(x, z), v = hypot(fx, fz); if (h < -1.15 || h > .25 + CLIMATE.drop || st < .4) return;
    // big enough to break the surface
    const s = max(lerp(...COBBLES.size, big ** 2.5), h < 0 ? (.2 - h) / .6 : 0), y = h - .1 * s; if (s > COBBLES.size[1] * 1.15) return;
    e.set((r() - .5) * .5, r() * TAU, (r() - .5) * .4); q.setFromEuler(e); m.compose(V3(x, y, z), q, V3(s, s * (.85 + r() * .3), s));
    const c = cells[floor((z + HALF) / CS) * NC + floor((x + HALF) / CS)], a = new Float32Array(c[4].length + 16); a.set(c[4]); a.set(m.elements, c[4].length); c[4] = a; if (h < -.12 && v > .25) rapids.push([x, z, s, fx / v, fz / v, v]);
  };
  const group = (x, z) => { const n = 1 + floor(r() * r() * 7); for (let i = 0; i < n && rapids.length < COBBLES.n; i++) lay(x + (r() - .5) * 11, z + (r() - .5) * 11, r()); };
  for (let u = -PLAY * 1.3; u < PLAY * 1.3; u += COBBLES.step) { const t = r(), side = r() < .5 ? -1 : 1, off = side * riverW(u) * (.45 + r() * .7), v = riverV(u) + off; if (t > .8 * smooth(-.35, .35, gn(u / 90, 5.5))) continue; group(u * CA - v * SA, u * SA + v * CA); }
  for (const b of BROOKS) for (let t = 30; t < b.len; t += 9) if (r() < .4) { const u = brookU(b, t) + (r() - .5) * 9, v = b.v + b.side * t; lay(u * CA - v * SA, u * SA + v * CA, r() * .55); }
}
/* the water behind each one: a bow wave in front and two streaks of foam that the current pulls apart */
{
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
  g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(rapids.flatMap(p => p.slice(0, 4))), 4)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(new Float32Array(rapids.flatMap(p => p.slice(4))), 2)); g.instanceCount = rapids.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: G,
    vertexShader: 'attribute vec4 aR;attribute vec2 aD;varying vec3 vQ;varying vec3 vp;void main(){float s=aR.z;vec2 d=vec2(aR.w,aD.x);vec2 p=vec2(position.x*2.6,position.z*4.2+2.8);vp=vec3(p,aD.y);vec2 w=aR.xy+(d*p.y+vec2(-d.y,d.x)*p.x)*s;vQ=vec3(w.x,.025,w.y);if(distance(vQ,cameraPosition)>320.)vQ.y=-99.;gl_Position=projectionMatrix*viewMatrix*vec4(vQ,1.);}',
    fragmentShader: PARS + `varying vec3 vp;void main(){float y=vp.y,x=abs(vp.x);float n=texture2D(uN,vec2(vp.x*.09+vQ.x*.07,vp.y*.05-uTime*.16*vp.z+vQ.z*.07)).g,n2=texture2D(uN,vQ.xz*.31-uTime*.05).g;
      float arm=exp(-pow((x-1.05-.17*max(y,0.))/(.2+.05*max(y,0.)),2.))*smoothstep(-.7,.5,y)*exp(-max(y,0.)*.42); float bow=exp(-pow((length(vec2(x,y))-1.25)/.2,2.))*smoothstep(.3,-.5,y); float eddy=smoothstep(1.,.2,x)*smoothstep(.6,1.4,y)*exp(-max(y-1.,0.)*.55)*.75;
      float a=clamp((arm+bow*.8+eddy)*vp.z*1.15,0.,1.)*smoothstep(.36,.62,n*.65+n2*.35+.12*arm); a*=smoothstep(2.6,2.,x)*smoothstep(7.,5.,y); if(a<.02)discard;
      gl_FragColor=vec4(qFog(vec3(.88,.95,.94)*(uAmb*1.05+uSunC*.42*qSun(vQ)),vQ),a*.8);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  m.frustumCulled = false; m.renderOrder = 2; scene.add(m);
}
