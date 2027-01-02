/* ───────── 3. Renderer, light and air ───────── */
const canvas = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { tripScreen.hide(); $('loadmsg').textContent = 'This browser could not start WebGL 2, which the valley needs. Try another browser or turn on hardware acceleration.'; throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .82;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, .3, 16000);
scene.fog = new THREE.FogExp2(0xffffff, .001); // only switches the fog chunks on; the maths is ours

const C3 = h => new THREE.Color(h), glC = h => { const c = C3(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const tex = (data, w, h, fmt, type, o = {}) => { const t = new THREE.DataTexture(data, w, h, fmt, type); Object.assign(t, { magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }, o); t.needsUpdate = true; return t; };
const REP = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4 };

const noiseTex = (() => { // R broad fbm, G fine fbm, B and A the slopes of a ripple field
  const S = 256, d = new Uint8Array(S * S * 4), r = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i; r[k] = fbm(i / 32, j / 32, 4, 8); d[k * 4] = clamp(fbm(i / 64 + 3, j / 64, 5, 4) * .8 + .5) * 255; d[k * 4 + 1] = clamp(fbm(i / 16, j / 16 + 5, 4, 16) * .8 + .5) * 255; }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, a = r[j * S + (i + 1) % S] - r[j * S + (i + S - 1) % S], b = r[((j + 1) % S) * S + i] - r[((j + S - 1) % S) * S + i]; d[k * 4 + 2] = clamp(a * 3.2 + .5) * 255; d[k * 4 + 3] = clamp(b * 3.2 + .5) * 255; }
  return tex(d, S, S, THREE.RGBAFormat, THREE.UnsignedByteType, REP);
})();
const detailTex = (() => { // R height of a stony, cracked ground, G litter: short strokes, B and A the slopes of R
  const S = 512, C = 22, r = rng(91), px = new Float32Array(C * C), pz = px.slice(), ph = px.slice(), h = new Float32Array(S * S), l = new Float32Array(S * S), d = new Uint8Array(S * S * 4), w = (i, n) => (i % n + n) % n;
  for (let i = 0; i < C * C; i++) { px[i] = r(); pz[i] = r(); ph[i] = r(); }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = (i + fbm(i / 32, j / 32, 2, 16) * 16) / S * C, v = (j + fbm(i / 32 + 7, j / 32, 2, 16) * 16) / S * C, a = floor(u), b = floor(v); let m = 9, n = 9, q = 0;
    for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const k = w(b + y, C) * C + w(a + x, C), e = (a + x + px[k] - u) ** 2 + (b + y + pz[k] - v) ** 2; if (e < m) { n = m; m = e; q = ph[k]; } else if (e < n) n = e; }
    const edge = min(1, (sqrt(n) - sqrt(m)) * 3.2); h[j * S + i] = clamp(sqrt(edge) * (.35 + .5 * q) + fbm(i / 8, j / 8, 3, 64) * .28 + .08); }
  for (let k = 0; k < 2600; k++) { const x = r() * S, z = r() * S, a = r() * TAU, n = 8 + r() * 22, c = .3 + r() * .7; for (let t = 0; t < n; t += .5) for (let o = -1; o < 1.1; o += .5) { const q = w(floor(z + sin(a) * t + cos(a) * o), S) * S + w(floor(x + cos(a) * t - sin(a) * o), S); l[q] = c * (1 - abs(o) * .5); } }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, H = (x, y) => h[w(y, S) * S + w(x, S)] + .35 * l[w(y, S) * S + w(x, S)]; d[k * 4] = h[k] * 255; d[k * 4 + 1] = l[k] * 255; d[k * 4 + 2] = clamp((H(i - 1, j) - H(i + 1, j)) * .9 + .5) * 255; d[k * 4 + 3] = clamp((H(i, j - 1) - H(i, j + 1)) * .9 + .5) * 255; }
  return tex(d, S, S, THREE.RGBAFormat, THREE.UnsignedByteType, REP);
})();
const TRN = 2048, shadeMap = new Uint8Array(TRN * TRN).fill(255); // how much sky the trees leave free, filled in 30-life.js
const bandTex = (() => { // mudstone beds: mauve, red, grey, bone. Alpha: how pale the beds of the mountain rock are (BEDS)
  const r = rng(12), S = 256, d = new Uint8Array(S * 4), pal = ['#8d7079', '#a4705c', '#b9ab9c', '#7f6872', '#bd917a', '#d3c7b2', '#94767e', '#aa7862', '#9c908c'].map(h => parseInt(h.slice(1), 16)); let i = 0, p = 0;
  while (i < S) { p = (p + 1 + floor(r() * (pal.length - 1))) % pal.length; const n = 4 + floor(r() * 20), c = pal[p]; for (let k = 0; k < n && i < S; k++, i++) { const q = .93 + r() * .1; d[i * 4] = min(255, (c >> 16) * q); d[i * 4 + 1] = min(255, (c >> 8 & 255) * q); d[i * 4 + 2] = min(255, (c & 255) * q); } }
  for (let k = 0, q = .5; k < S;) { const n = r() < .55 ? 2 + floor(r() * 4) : 6 + floor(r() * 13); q = clamp(q + (r() < .5 ? -1 : 1) * (.22 + r() * .4), 0, 1); for (let m = 0; m < n && k < S; m++, k++) d[k * 4 + 3] = (clamp(q + (r() - .5) * .16, 0, 1) * 255); }
  return tex(d, 1, S, THREE.RGBAFormat, THREE.UnsignedByteType, { ...REP, colorSpace: THREE.SRGBColorSpace });
})();
const halfH = (() => { const d = new Uint16Array(NB * NB), q = N / NB; for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) { let m = -9; for (let b = 0; b <= q; b++) for (let a = 0; a <= q; a++) m = max(m, H[(j * q + b) * NV + i * q + a]); d[j * NB + i] = THREE.DataUtils.toHalfFloat(m); } return tex(d, NB, NB, THREE.RedFormat, THREE.HalfFloatType); })();
const shadeRT = new THREE.WebGLRenderTarget(NB, NB, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });

const G = { // uniforms shared by every material
  uH: { value: tex(H, NV, NV, THREE.RedFormat, THREE.FloatType, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter }) },
  uHs: { value: halfH }, uNm: { value: tex(nrm, N, N, THREE.RGBAFormat, THREE.UnsignedByteType, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4 }) },
  uB: { value: tex(bio, NB, NB, THREE.RGBAFormat, THREE.UnsignedByteType) }, uTS: { value: shadeRT.texture }, uN: { value: noiseTex }, uBand: { value: bandTex },
  uD: { value: detailTex }, uTr: { value: tex(shadeMap, TRN, TRN, THREE.RedFormat, THREE.UnsignedByteType, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }) },
  uFl: { value: tex(flow, NF, NF, THREE.RGBAFormat, THREE.UnsignedByteType) }, // the current, 19-flow.js
  uSun: { value: V3(.5, .5, .5) }, uSunC: { value: C3(0) }, uZen: { value: C3(0) }, uHor: { value: C3(0) }, uGlow: { value: C3(0) }, uAmb: { value: C3(0) },
  uFog: { value: 1.1e-4 }, uMist: { value: 0 }, uTime: { value: 0 }, uCover: { value: .4 }, uDrift: { value: new THREE.Vector2() }, uWind: { value: new THREE.Vector2(1, 0) }, uWhite: { value: 0 }, uStar: { value: 0 }, uWet: { value: 0 }, uFade: { value: 0 }, uLift: { value: 1 }, uReach: { value: 90 },
  uSnow: { value: (r => new THREE.Vector4(r.line, r.hollow, r.shade, r.dirt))(snowRow()) }, // 19-snow.js
  uGap: { value: new THREE.Vector4(0, 1, 0, 0) }, uNova: { value: 0 }, uBlast: { value: new THREE.Vector4(.7, .015, .7, 0) }, // the gap in the ash and the star in it (58-star.js), and the flash of the strike (58-impact.js): direction and strength
};
const PARS = /* glsl */`
#define QW ${(HALF * 2).toFixed(1)}
uniform vec3 uSun,uSunC,uZen,uHor,uGlow,uAmb; uniform float uFog,uMist,uTime,uCover,uWhite,uStar,uWet,uFade,uLift,uReach,uWaste; uniform vec2 uDrift,uWind,uYear; uniform vec4 uSnow;
/* fresh snow is a little blue, old snow under ash grey-brown */
vec3 qSnowC(float n){return mix(vec3(.80,.85,.92),vec3(.25,.235,.225),uSnow.w*(.55+.9*n));}
/* what grows turns yellow in a dry year, greener in a wet one and grey under ash (58-years.js) */
vec3 qYear(vec3 c){if(uYear.x==0.&&uYear.y==0.)return c;float l=dot(c,vec3(.3,.59,.11)),g=smoothstep(-.012,.02,c.g-c.r);
  c=mix(c,l*vec3(1.5,1.13,.5),max(uYear.x,0.)*(.12+.68*g));c*=mix(vec3(1.),vec3(.74,1.03,.72),max(-uYear.x,0.)*g);return mix(c,l*vec3(.72,.68,.65)+.05,uYear.y*.55);}
uniform sampler2D uTS,uN,uB,uNm,uHs,uBand,uFl,uD,uTr;
/* light thrown back by sunlit ground, from the side away from the sun */
vec3 qBounce(vec3 n,vec3 p){return uSunC*vec3(1.,.86,.62)*(.17+.2*max(dot(n,normalize(vec3(-uSun.x,.35,-uSun.z))),0.))*smoothstep(0.,.25,uSun.y);}
varying vec3 vQ;
vec3 qSky(vec3 d){
  float h=max(d.y,0.), s=max(dot(d,uSun),0.);
  vec3 c=mix(uHor,uZen,1.-exp(-h*3.4));
  return c+uGlow*(pow(s,5.)*.35*exp(-h*3.)+pow(s,48.)*.5+exp(-h*9.)*.12*(.4+.6*s));
}
float qSun(vec3 p){
  float sh=texture2D(uTS,p.xz/QW+.5).r, lit=smoothstep(-5.,1.,p.y-sh+.4);
  vec2 q=p.xz+uSun.xz/max(uSun.y,.12)*(760.-p.y)-uDrift;
  float c=texture2D(uN,q*.00021).r*.7+texture2D(uN,q*.0009).g*.3;
  return lit*mix(1.,1.-smoothstep(1.-uCover-.1,1.-uCover+.12,c)*.72,step(p.y,760.));
}
// Night, like the picture of a wildlife camera: colours go first and blue stays longest, a gamma curve (uLift) brightens the dark parts, and what is near is bright while the distance (L, in metres, up to uReach) sinks into the dark
vec3 qFade(vec3 c,float L){
  if(uFade<.001)return c;
  c=pow(max(c,0.),vec3(uLift))*mix(1.,mix(1.3,.3,smoothstep(.06,1.,L/uReach)),uFade);
  return mix(c,dot(c,vec3(.2126,.7152,.0722))*vec3(.96,1.06,1.26),uFade);
}
vec3 qFog(vec3 c,vec3 p){
  vec3 r=p-cameraPosition; float L=length(r); vec3 d=r/max(L,.001);
  float a=d.y/620.; float od=uFog*exp(-max(cameraPosition.y,0.)/620.)*(abs(a*L)<.001?L:(1.-exp(-a*L))/a);
  float b=d.y/26.; od+=uMist*exp(-clamp(cameraPosition.y/26.,-1.,20.))*(abs(b*L)<.001?L:(1.-exp(-clamp(b*L,-20.,20.)))/b);
  vec3 f=1.-exp(-max(od,0.)*vec3(.82,.98,1.2));
  c=mix(c,qSky(normalize(vec3(d.x,max(d.y,.015),d.z))),f);
  return qFade(mix(c,uAmb*1.6+uSunC*.12,uWhite*(1.-exp(-L*.05))),L);
}`;
const SC = THREE.ShaderChunk;
SC.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vQ;\n#endif';
SC.fog_vertex = '#ifdef USE_FOG\n#ifdef USE_INSTANCING\nvQ=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvQ=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n#endif';
SC.fog_pars_fragment = '#ifdef USE_FOG\n' + PARS + '\n#endif';
SC.fog_fragment = '';
SC.opaque_fragment += '\n#ifdef USE_FOG\ngl_FragColor.rgb=qFog(gl_FragColor.rgb,vQ);\n#endif';
SC.lights_fragment_begin = SC.lights_fragment_begin.replace(/(directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;\s*#endif)/, '$1\n#ifdef USE_FOG\n#ifdef LEAFY\ndirectLight.color*=vLit;\n#else\ndirectLight.color*=qSun(vQ);\n#endif\n#endif');
/* LEAFY: plants that work out the sun once per corner (VSUN in 30-life.js) instead of once per pixel */
if (!SC.lights_fragment_begin.includes('qSun')) console.error('light patch missed');

/* Wrap a stock material: shared uniforms plus text replacements in its shaders. */
const patch = (m, name, vs = {}, fs = {}, extra = {}) => {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, G, extra); for (const k in vs) s.vertexShader = s.vertexShader.replace(k, () => vs[k]); for (const k in fs) s.fragmentShader = s.fragmentShader.replace(k, () => fs[k]); };
  m.customProgramCacheKey = () => name; return m;
};
const HV = /* glsl */`
uniform highp sampler2D uH;
float tH(ivec2 t){return texelFetch(uH,clamp(t,ivec2(0),ivec2(${N})),0).r;}
float qH(vec2 p){vec2 g=(p+${HALF.toFixed(1)})/${CELL.toFixed(3)};vec2 f=floor(g);ivec2 i=ivec2(f);f=g-f;
  return mix(mix(tH(i),tH(i+ivec2(1,0)),f.x),mix(tH(i+ivec2(0,1)),tH(i+ivec2(1,1)),f.x),f.y);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`;

const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { near: 1, far: 2600 }); sun.shadow.bias = -.00006; sun.shadow.normalBias = .06;
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(sun, sun.target, hemi);

/* Terrain self-shadow: for each spot, the height below which hills block the sun. Trees, animals and clouds read it too. */
const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const shadeMat = new THREE.ShaderMaterial({ uniforms: { uHs: G.uHs, uSun: G.uSun }, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D uHs;uniform vec3 uSun;void main(){vec2 L=uSun.xz/max(length(uSun.xz),.001);float te=max(uSun.y,.01)/max(length(uSun.xz),.001);
  float j=fract(sin(dot(v,vec2(127.1,311.7))*917.)*4375.),t=13.*(1.+.13*j),m=-50.;for(int i=0;i<44;i++){m=max(m,texture2D(uHs,v+L*t/${(HALF * 2).toFixed(1)}).r-t*te);t*=1.13;}gl_FragColor=vec4(m,0.,0.,1.);}` });
fsScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shadeMat));
let strip = 0; const STRIPS = 16;
function shadeTerrain(all) {
  const s = NB / STRIPS, ac = renderer.autoClear; renderer.autoClear = false; shadeRT.scissorTest = true;
  for (let i = 0; i < (all ? STRIPS : 1); i++) { shadeRT.scissor.set(0, strip * s, NB, s); renderer.setRenderTarget(shadeRT); renderer.render(fsScene, fsCam); strip = (strip + 1) % STRIPS; }
  renderer.setRenderTarget(null); renderer.autoClear = ac;
}

/* Sky dome */
const sky = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { ...G, uMoon: { value: V3() } },
  vertexShader: 'varying vec3 vQ;void main(){vQ=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: PARS + /* glsl */`uniform vec3 uMoon;${ERUPTS ? 'uniform vec4 uGap,uBlast;uniform float uNova;' : ''}
  void main(){vec3 d=normalize(vQ-cameraPosition);vec3 c=qSky(d);float up=smoothstep(-.01,.12,d.y);
    if(uStar>.01){vec3 q=d*170.;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.98,78.23,37.71)))*43758.5);float s=smoothstep(.36,.0,length(fract(q)-.5))*step(.985,r);
      c+=vec3(.8,.88,1.)*s*uStar*up*max(.1,.4+.6*sin(uTime*3.+r*900.))*1.3; float m=dot(d,uMoon);c+=vec3(.9,.92,1.)*(smoothstep(.9995,.9997,m)*.95*(.75+.25*texture2D(uN,d.xy*9.).r)+pow(max(m,0.),300.)*.12)*uStar;}
    float s=dot(d,uSun);c+=uSunC*(smoothstep(.99955,.9998,s)*4.+pow(max(s,0.),900.)*.5)*(1.-uStar)*smoothstep(-.02,.01,d.y);
    if(d.y>.01){vec2 p=d.xz/(d.y+.14)*.35+uDrift*.00006;float n=texture2D(uN,p*vec2(.5,1.1)).r*.62+texture2D(uN,p*2.3).r*.38;float k=smoothstep(.55-.35*uCover,.95,n)*smoothstep(.01,.25,d.y);
      c=mix(c,uAmb*1.1+uSunC*(.2+.35*pow(max(s,0.),6.)),k*(.35+.5*uCover));}
    ${ERUPTS ? `if(uGap.w>.004){float a=acos(clamp(dot(d,uGap.xyz),-1.,1.)),e=texture2D(uN,d.xz*.9).r-.5+(texture2D(uN,d.xy*2.7).r-.5)*.5;float g=uGap.w*smoothstep(.36,.17,a+e*.16);vec3 q=d*170.;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.98,78.23,37.71)))*43758.5);
      vec3 o=vec3(.012,.02,.05)+vec3(.8,.88,1.)*smoothstep(.36,.0,length(fract(q)-.5))*step(.985,r)*.45;c=mix(c,o,g);c+=vec3(1.,.95,.86)*uNova*(3.*exp(-a*a/(.0000045*(1.+uNova)))+.38*exp(-a/.007)+.05*exp(-a/.035));}
    if(uBlast.w>.003){float a=acos(clamp(dot(d,uBlast.xyz),-1.,1.));c+=vec3(1.,.98,.94)*uBlast.w*(9.*exp(-a*5.)+1.6*exp(-a*1.6));}` : ''}
    c=mix(c,uAmb*1.6+uSunC*.12,uWhite);
    gl_FragColor=vec4(qFade(c,uReach*.8),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

/* ───────── 4. Ground: a quadtree of grid patches that morph between levels (CDLOD) ───────── */
const GRID = 32, LEVELS = 6, LEAF = 160;
const nodeMM = []; // min/max height per node per level
for (let l = 0; l < LEVELS; l++) {
  const n = HALF * 2 / (LEAF << l), a = new Float32Array(n * n * 2), step = N / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let lo = 1e9, hi = -1e9; if (l === 0) for (let b = 0; b <= step; b++) for (let c = 0; c <= step; c++) { const h = H[(j * step + b) * NV + i * step + c]; if (h < lo) lo = h; if (h > hi) hi = h; } else { const p = nodeMM[l - 1], m = n * 2; for (const [q, w] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = ((j * 2 + w) * m + i * 2 + q) * 2; lo = min(lo, p[k]); hi = max(hi, p[k + 1]); } } a[(j * n + i) * 2] = lo; a[(j * n + i) * 2 + 1] = hi; }
  nodeMM.push(a);
}
const tGeo = new THREE.InstancedBufferGeometry(), nodeAttr = new THREE.InstancedBufferAttribute(new Float32Array(700 * 4), 4).setUsage(THREE.DynamicDrawUsage);
{ const p = [], ix = [], w = GRID + 1; for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) p.push(i / GRID, 0, j / GRID); for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) { const a = j * w + i; (i + j) % 2 ? ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) : ix.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); }
  const rim = []; for (let i = 0; i < GRID; i++) rim.push(i); for (let j = 0; j < GRID; j++) rim.push(j * w + GRID); for (let i = GRID; i > 0; i--) rim.push(GRID * w + i); for (let j = GRID; j > 0; j--) rim.push(j * w); // an apron hangs from the edge of every tile (y = 1): between two levels of detail the sky showed through small gaps on steep slopes
  const low = p.length / 3; rim.forEach((a, n) => { p.push(p[a * 3], 1, p[a * 3 + 2]); const m = (n + 1) % rim.length, b = rim[m]; ix.push(a, b, low + m, a, low + m, low + n); });
  tGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); tGeo.setIndex(ix); tGeo.setAttribute('aNode', nodeAttr); }
const lodR = { value: 330 };
/* The same courses as brookNear() in 10-core.js. From afar the grid is wider than a side stream, so it is held open here. */
const f1 = v => v.toFixed(4), BROOK = `float qBrook(vec2 p){float u=p.x*${f1(CA)}+p.y*${f1(SA)},v=p.y*${f1(CA)}-p.x*${f1(SA)},m=1e9,t,d;${BROOKS.map(b => `t=(v-(${f1(b.v)}))*${f1(b.side)};if(t>0.&&t<${f1(b.len - (b.spring ? 130 : 0))}){d=-.35+.442*cos(t/95.)+.324*cos(t/37.);m=min(m,abs(u-(${f1(b.u)}-.35*t+42.*sin(t/95.)+12.*sin(t/37.)))/sqrt(1.+d*d));}`).join('')}return m;}`.replace('return m;', CLIMATE.drop ? 'return 1e9;' : 'return m;'); // dry beds hold no water
/* In the wetlands, shallow ground sinks with distance: the depth buffer can't tell 20 cm apart from far away, and the water would flicker. */
const cl = h => glC(CLIMATE.swap[h] || h); // a colour as this climate has it
const lean = t => f1(1 - 1 / Math.sqrt(1 + t * t)); // metres up per metre along, as the shader measures it
/* FINE is off on the lowest quality: then the ground does without the stones and clumps */
/* The beds of the mountain rock, as plates pushing together leave them: broken into blocks along faults, each tilted, folded and shifted in its own way.
   x: metres across the beds, y: metres to the next fault. WIDE: metres from fault to fault, on average. */
const BEDS = /* glsl */`
#define WIDE 380.
vec2 qBeds(vec3 p,float n){float u=p.x*.82+p.z*.57,v=p.z*.82-p.x*.57,w=(u+p.y*.45+85.*sin(v/290.)+30.*sin(v/83.))/WIDE; w+=.28*sin(w*2.3);
  float b=floor(w),f=w-b; vec3 r=fract(sin(vec3(b*12.99+3.1,b*78.23+1.7,b*37.72+5.3))*4375.85);
  float s=p.y+(f-.5)*WIDE*(r.x<.5?-.4-1.9*r.x:-.55+1.95*r.x)+v*(r.y-.5)*1.1+r.z*400.;
  s+=mix(8.,58.,r.y*r.y)*sin(u/mix(48.,90.,r.z)+p.y/130.+v/210.+r.x*6.)+5.*sin(v/61.+p.y/53.)+(n-.5)*24.;
  return vec2(s,min(f,1.-f)*WIDE);}`;
const GROUND = /* glsl */`
vec2 uvw=vQ.xz/QW+.5; vec4 nm=texture2D(uNm,uvw), bi=texture2D(uB,uvw); float gd=length(vQ-cameraPosition);
vec3 gN; gN.xz=nm.xy*2.-1.; gN.y=sqrt(max(.03,1.-dot(gN.xz,gN.xz)));
float steep=1.-gN.y, hh=vQ.y; float wall=smoothstep(.2,.42,steep); vec2 qw=vec2(vQ.x+vQ.z,vQ.y*1.4); // on walls the pattern runs up the face. Two looks blended, not one bent into the other: that drew swirls
// Reads are skipped where their share is nothing. At the edge of such an area a read can go wrong, but there its share is still close to nothing
#define ON(q) (wall>0.?mix(texture2D(uN,vQ.xz*q),texture2D(uN,qw*q),wall):texture2D(uN,vQ.xz*q))
vec4 a1=texture2D(uN,vQ.xz*.0023), a2=ON(.019), a3=ON(.13), a4;
float nr=exp(-gd*.012), md=exp(-gd*.0022), mk=smoothstep(12.,70.,gd)*(1.-smoothstep(500.,1500.,gd)), dk=1.-smoothstep(45.,110.,gd); vec4 dt=vec4(.5,.2,.5,.5), dm=vec4(.55,.2,.5,.5);
#ifdef FINE
if(mk>0.)dm=mix(dm,texture2D(uD,vec2(vQ.x*.031+vQ.z*.017,vQ.z*.031-vQ.x*.017)+(a1.rg-.5)*.6),mk); // the same pattern far larger: clumps of plants and boulders where the real ones are too far away to draw
if(dk>0.){vec4 d=texture2D(uD,vQ.xz*.31);if(wall>0.)d=mix(d,texture2D(uD,qw*.31),wall);dt=mix(dt,d,dk);} a4=dt;
a2.rg=clamp(a2.rg+(dm.r-.55)*.35+(dt.r-.5)*.3,0.,1.); // stones stand out of the soil: the edge between two kinds of ground follows them
#else
a4=ON(.61);
#endif
vec3 soil=mix(${cl('#92794f')},${cl('#6a523b')},a2.r), fern=mix(mix(${cl('#67703a')},${cl('#97905a')},smoothstep(.35,.7,a1.r)),${cl('#4b5a34')},smoothstep(.4,.7,a2.g)*mix(1.,.35+.6*smoothstep(.35,.65,a1.g),smoothstep(30.,160.,gd)));
vec3 g=mix(soil,fern*(.8+.4*a3.r),smoothstep(.1,.5,bi.g+(a2.r-.5)*.55));
float can=smoothstep(.08,.5,bi.r+(a2.g-.5)*.3); g=mix(g,mix(${cl('#2f3d1c')},${cl('#4b5a2a')},a3.g),can*.85);
float bank=1.-smoothstep(${f1(1 - CLIMATE.rise * 1.6)},${f1(2.3 - CLIMATE.rise * 2)},hh+(a2.r-.5)*1.7); g=mix(g,mix(${cl('#dcc79c')},${cl('#bda57c')},a2.g)*(.88+.24*a3.r),bank);
float volc=bi.b, bad=smoothstep(.12,.6,bi.a+(a2.r-.5)*.25);
vec3 bed=texture2D(uBand,vec2(.5,(hh+a1.r*16.+a2.r*2.6)/92.)).rgb; bed=mix(bed*(.86+.28*a3.r),mix(${cl('#b98d74')},${cl('#a3767a')},a2.r),(1.-smoothstep(.03,.2,steep))*.62);
g=mix(g,bed,bad*(1.-bank));
float up=smoothstep(${f1(STEEP.high[0] - CLIMATE.rise)},${f1(STEEP.high[1] - CLIMATE.rise)},hh), st=steep+(a2.r-.5)*.1+(a1.g-.5)*.05-(bi.g-.3)*.04; // steep ground: first dry grass and stones, then bare rock, and scree at its foot
float drg=smoothstep(${lean(STEEP.dry[0])},${lean(STEEP.dry[1])},st)*up*(1.-bad); vec3 grit=mix(${cl('#a08c74')},${cl('#6f6058')},a4.r); g=mix(g,mix(mix(${cl('#97905a')},${cl('#92794f')},a2.g),grit,smoothstep(.52,.6,a3.g)*.75)*(.8+.4*a3.r),drg);
float scr=smoothstep(.78,.66,nm.b)*smoothstep(.03,.08,steep)*up*(1.-bad)*(1.-can); g=mix(g,grit*(.72+.5*a4.g),scr*.6);
float rk=mix(smoothstep(.2,.38,steep+(a2.r-.5)*.16),smoothstep(${lean(STEEP.rock[0])},${lean(STEEP.rock[1])},st),up)*(1.-bad*.8); float rf=mix(.15,1.,exp(-gd*.008)), gr=mix(.5,a3.r,rf); vec3 rock=mix(${cl('#a08c74')},${cl('#6f6058')},a2.r)*(.75+.5*gr); float ldg=0.; // the grain repeats every 8 m, so it fades before that shows as a weave
if(rk>.004){vec2 bd=qBeds(vQ,a1.r); bd.x+=(a2.r-.5)*3.; float fine=texture2D(uBand,vec2(.5,bd.x/150.)).a, thick=texture2D(uBand,vec2(.5,bd.x/1130.+.37)).a; ldg=(fine-.5)*md; // thin beds, and the thick formations they belong to, which still show from far away
float bare=smoothstep(.25,.6,abs(thick-.5)*2.); ldg*=1.-.6*bare; // the palest and the darkest formations are massive, the ones between them thinly layered
rock=mix(rock,${cl('#9a917f')}*(.95+.4*gr),smoothstep(.55,.72,thick)*.75); rock=mix(rock,${cl('#77706a')}*(.55+.4*gr),smoothstep(.42,.24,thick)*.7);
rock*=mix(.62+.62*fine,.84+.24*fine,bare)*(1.-.45*smoothstep(8.,1.,bd.y+(a2.g-.5)*9.));}
g=mix(g,rock,rk); g=mix(g,mix(${cl('#9a917f')},${cl('#77706a')},a2.g),smoothstep(360.,520.,hh+a1.r*90.)*(1.-rk)*.85);
vec3 bas=mix(${cl('#4b4442')},${cl('#2f2a2b')},a2.r)*(.8+.4*a3.r); bas=mix(bas,${cl('#8a4a30')},smoothstep(430.,640.,hh)*a2.g); g=mix(g,bas,smoothstep(.15,.6,volc+(a2.r-.5)*.3));
g=mix(g,mix(${cl('#6e6747')},${cl('#57583f')},a3.r),1.-smoothstep(-.6,.05,hh));
float grv=texture2D(uFl,uvw).b*smoothstep(-1.5,-.7,hh)*max(1.-smoothstep(${f1(.35 + CLIMATE.drop)},${f1(.95 + CLIMATE.drop)},hh+(a2.r-.5)*.8),step(6.,hh)*(1.-rk))*smoothstep(.3,.55,a2.g*.6+a3.r*.4); // gravel where water runs or ran
if(grv>.01){vec4 s1=texture2D(uN,vQ.xz*.83),s2=texture2D(uN,vQ.xz*2.3+.4);float pb=mix(.5,smoothstep(.36,.6,s1.g*.45+s2.g*.55),nr);g=mix(g,mix(${cl('#5b5146')},mix(${cl('#b3a48c')},${cl('#857a6e')},s1.r),pb),grv*.85);}
g*=mix(1.,.55,(1.-smoothstep(.02,.5,hh+(a3.r-.5)*.25))*smoothstep(-1.,-.05,hh)); g*=1.-uWet*.32;
float leafy=smoothstep(.1,.5,bi.g)*(1.-rk)*(1.-bank)*(1.-bad); g*=mix(1.,.35+1.3*dt.r,.9*(1.-.5*leafy)); g*=mix(1.,.5+.95*dm.r,mk*(.35+.5*leafy)*(1.-bank)); g=mix(g,g*1.5+vec3(.02,.014,.004),dt.g*leafy*.7*dk); g*=mix(1.,.82+.36*a4.g,nr*.6);
float sn=0.; vec2 gS=vec2(0.); if(hh>${SNOW_GL.low}){float sk=${SNOW_GL.rise}; sn=smoothstep(-22.,22.,sk)*${SNOW_GL.hold}; if(sn>.01){vec2 wv=vec2(vQ.x*.8+vQ.z*.6,vQ.z*.8-vQ.x*.6); vec4 rp=texture2D(uN,vec2(wv.x*.085+a1.r*3.,wv.y*.19)), sb=texture2D(uN,wv*.021); /* reads of its own: on smooth snow the seams of the ones above would show */ g=mix(g,qSnowC(sb.r)*(.88+.1*rp.r+.07*rp.g),sn); gS=(rp.ba-.5)*.5*md+(sb.ba-.5)*.45;}} vec3 gB=normalize(gN+vec3(gS.x,0.,gS.y)); // the wind has combed it
diffuseColor.rgb=mix(g,mix(vec3(.3,.29,.28),vec3(.56,.55,.53),smoothstep(.25,.7,a2.r))*(.72+.5*a3.r),uWaste*(1.-.55*rk)*smoothstep(-.35,.2,hh)*.86); diffuseColor.rgb=qYear(diffuseColor.rgb); // ash over everything after the strike
gN.y+=ldg*rk*.5; gN.xz+=((a3.ba-.5)*(.5+1.1*(rk+bad*.6))*md*mix(1.,rf,rk)+(a4.ba-.5)*.55*nr+(a2.ba-.5)*.5*(rk+bad*.5+volc)); gN.xz+=(dt.ba-.5)*2.2*(1.-.4*leafy)+(dm.ba-.5)*mk*(.5+.9*leafy)*(1.-bank); gN=normalize(mix(gN,gB,sn*.9)); // snow smooths what lies under it
float tr=mix(texture2D(uTr,uvw).r,1.,uWaste), gAO=nm.b*mix(.38,1.,tr)*mix(1.,.72+.42*dt.r,dk*(1.-sn));`;
const lavaHeat = { value: 1 }; // how bright the streaks on Smoking Hill are
const LAVA_GROUND = lavaMap ? `
vec4 lv=texture2D(uLava,(vQ.xz-vec2(${f1(PLACES.volcano.x)},${f1(PLACES.volcano.z)}))/${f1(LAVA.R * 2)}+.5); vec3 lava=vec3(0.); if(lv.r>.01){float fl=texture2D(uN,vec2(lv.g*7.-uTime*.006,vQ.x*.011+vQ.z*.007)).r, ht=clamp(lv.r*(.35+1.1*fl)); lava=mix(vec3(.75,.05,.005),vec3(1.,.27,.03),smoothstep(.4,.95,ht))*ht*uLavaHeat*exp(-gd*uFog*.45); diffuseColor.rgb*=1.-.75*smoothstep(0.,.35,lv.r);}`.replace('clamp(lv.r*(.35+1.1*fl))', 'clamp(lv.r*(.35+1.1*fl),0.,1.)') : '';
const tMat = patch(Object.assign(new THREE.MeshLambertMaterial(), { defines: { FINE: 1 } }), 'ground', {
  '#include <common>': '#include <common>\nattribute vec4 aNode;uniform float uLod;' + HV + BROOK,
  '#include <beginnormal_vertex>': 'vec3 objectNormal=vec3(0.,1.,0.);',
  '#include <begin_vertex>': `vec2 wp=aNode.xy+position.xz*aNode.z;float rg=uLod*exp2(aNode.w);float k=clamp((distance(cameraPosition,vec3(wp.x,qH(wp),wp.y))-rg*.66)/(rg*.28),0.,1.);
    wp-=fract(position.xz*${GRID / 2}.)*${(2 / GRID).toFixed(5)}*aNode.z*k; vec3 transformed=vec3(wp.x,qH(wp),wp.y); float gs=aNode.z*${(1 / GRID).toFixed(5)}*(1.+k)-${CELL.toFixed(2)}; if(gs>.01&&transformed.y<9.&&qBrook(wp)<min(gs*1.3,22.))transformed.y=min(transformed.y,-.3);${CLIMATE.pools ? 'if(transformed.y<-.04){float q=distance(cameraPosition,transformed);transformed.y-=min(q*q*8e-7,6.);}' : ''}transformed.y-=position.y*aNode.z*.09;`
}, { '#include <common>': '#include <common>' + BEDS + (lavaMap ? '\nuniform sampler2D uLava;uniform float uLavaHeat;' : ''), ...(lavaMap && { '#include <tonemapping_fragment>': 'gl_FragColor.rgb+=lava;\n#include <tonemapping_fragment>' }), '#include <map_fragment>': GROUND + LAVA_GROUND, '#include <normal_fragment_begin>': 'vec3 normal=normalize((viewMatrix*vec4(gN,0.)).xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;', '#include <aomap_fragment>': 'reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectDiffuse+=diffuseColor.rgb*qBounce(gN,vQ)*gAO; reflectedLight.directDiffuse*=(.6+.4*nm.b)*mix(.62,1.,smoothstep(.0,.9,tr+(1.-smoothstep(150.,330.,gd))));' }, { uLod: lodR, uLavaHeat: lavaHeat, uLava: { value: lavaMap && tex(lavaMap, LAVA.n, LAVA.n, THREE.RGBAFormat, THREE.UnsignedByteType, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }) } });
const terrain = new THREE.Mesh(tGeo, tMat); terrain.frustumCulled = false; terrain.receiveShadow = true; scene.add(terrain);
const frustum = new THREE.Frustum(), box = new THREE.Box3(), pvm = new THREE.Matrix4();
function selectNodes() {
  const cp = camera.position, A = nodeAttr.array; let c = 0;
  const visit = (l, i, j) => {
    const s = LEAF << l, n = HALF * 2 / s, m = nodeMM[l], k = (j * n + i) * 2, x0 = i * s - HALF, z0 = j * s - HALF;
    box.min.set(x0, m[k] - 1, z0); box.max.set(x0 + s, m[k + 1] + 1, z0 + s); if (!frustum.intersectsBox(box)) return;
    const dx = max(x0 - cp.x, 0, cp.x - x0 - s), dy = max(m[k] - cp.y, 0, cp.y - m[k + 1]), dz = max(z0 - cp.z, 0, cp.z - z0 - s);
    if (l > 0 && dx * dx + dy * dy + dz * dz < (lodR.value * (1 << (l - 1))) ** 2) { for (let q = 0; q < 4; q++) visit(l - 1, i * 2 + (q & 1), j * 2 + (q >> 1)); return; }
    if (c < 700) { A[c * 4] = x0; A[c * 4 + 1] = z0; A[c * 4 + 2] = s; A[c * 4 + 3] = l; c++; }
  };
  const t = HALF * 2 / (LEAF << (LEVELS - 1)); for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) visit(LEVELS - 1, i, j);
  tGeo.instanceCount = c; nodeAttr.clearUpdateRanges(); nodeAttr.addUpdateRange(0, c * 4); nodeAttr.needsUpdate = true;
}
{ // far country beyond the playable map, coarse
  const S = 72, R = 13000, w = S + 1, p = [], c = [], ix = [], col = C3(0), a = C3('#5f6b35'), b = C3('#a08c74'), m = C3('#b08a80');
  const q = i => { const t = i / S * 2 - 1; return Math.sign(t) * (abs(t) < .5 ? abs(t) * 2 * HALF * .985 : HALF * .985 + (abs(t) - .5) * 2 * (R - HALF)); };
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const x = q(i), z = q(j), h = world(x, z), inside = max(abs(x), abs(z)) < HALF * .97; p.push(x, inside ? -30 : h - (max(abs(x), abs(z)) < HALF ? 2 : 0), z); col.copy(a).lerp(F.bad > .3 ? m : b, clamp(h / 420 + F.bad)); c.push(col.r, col.g, col.b); }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * w + i; ix.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'far', {}, { '#include <color_fragment>': '#include <color_fragment>\nif(vQ.y>uSnow.x-200.){vec4 w=texture2D(uN,vQ.xz*.0009);diffuseColor.rgb=mix(diffuseColor.rgb,qSnowC(.5),smoothstep(-60.,90.,vQ.y-uSnow.x+(w.r-.5)*260.+(w.g-.5)*160.)*.9*smoothstep(' + (HALF - 120).toFixed(1) + ',' + HALF.toFixed(1) + ',max(abs(vQ.x),abs(vQ.z))));}' })));
}

/* Water: one plane, in a grid because the depth of a single huge square is too coarse for shallow streams; how deep it is comes from the height map, reflections from the sky function and a short march over the hills. */
const WAKE = { uWk: { value: new THREE.Vector4() }, uWs: { value: V3() } }; // a swimmer: place and heading; how much it swims, speed, size
const water = new THREE.Mesh(new THREE.PlaneGeometry(26000, 26000, 104, 104).rotateX(-PI / 2), patch(new THREE.MeshLambertMaterial({ transparent: true }), 'water', {}, {
  '#include <common>': '#include <common>\nuniform vec4 uWk;uniform vec3 uWs;',
  '#include <map_fragment>': /* glsl */`
  vec2 uvw=vQ.xz/QW+.5; float dep=max(abs(uvw.x-.5),abs(uvw.y-.5))>.499?1.5:-(texture2D(uNm,uvw).a-.5)*12.; if(dep<-.12)discard;
  float gd=length(vQ-cameraPosition); vec2 fl=vec2(uTime*.011,uTime*.007);
  vec2 rp=(texture2D(uN,vQ.xz*.06+fl).ba-.5)+(texture2D(uN,vQ.xz*.15-fl*1.7).ba-.5)*.8+(texture2D(uN,vQ.xz*.013+fl*.4).ba-.5)*1.1;
  vec2 cu=(texture2D(uFl,uvw).rg-.50196)*2.; float run=min(length(cu),1.)*smoothstep(-.02,.12,dep), shal=1.-smoothstep(.15,1.1,dep), crest=0.; // running water: two looks that drift with the current and take turns, so neither is ever pulled too far
  if(run>.04){float nearW=exp(-gd*.006); for(int i=0;i<2;i++){float t=fract(uTime*.32+float(i)*.5), w=1.-abs(t*2.-1.); vec2 o=vQ.xz-cu*(t-.5)*(5.+3.*shal)+float(i)*vec2(17.3,9.1);
    vec4 b1=texture2D(uN,o*.085), b2=texture2D(uN,o*.27+b1.ba*.12); rp+=w*run*((b1.ba-.5)*2.4+(b2.ba-.5)*(1.7+1.5*shal)*nearW); crest+=w*(b1.g*.45+b2.g*.55);}
    crest=smoothstep(.6-.09*shal,.74-.07*shal,crest)*run*(.25+.75*shal)*smoothstep(.03,.14,dep)*exp(-gd*.0035);}
  rp+=(texture2D(uN,vQ.xz*.9+fract(uTime*vec2(3.1,2.3))).ba-.5)*uWet*.9;
  float wk=0.; if(uWs.x>.01){vec2 r=vQ.xz-uWk.xy; float z=uWs.z, L=length(r); if(L<40.*z+6.){float a=-dot(r,uWk.zw), b=abs(r.x*uWk.w-r.y*uWk.z), sp=smoothstep(.2,1.8,uWs.y), wd=z*(.14+.05*max(a,0.)/z), q=(b-z*.45-a*.34)/wd;
    float arm=exp(-q*q)*step(0.,a+z*.6)*exp(-max(a,0.)/(3.5*z))*sp, ring=sin(L/z*4.5-uTime*4.)*exp(-L/(2.2*z))*(1.-.6*sp); vec2 od=r/max(L,.01); rp+=uWs.x*(od*ring*.5+vec2(uWk.w,-uWk.z)*sign(r.x*uWk.w-r.y*uWk.z)*-q*arm*.45);
    wk=uWs.x*exp(-b*b/(z*z*.5))*smoothstep(-.2*z,.6*z,a)*exp(-max(a,0.)/(.7*z))*.3*sp*smoothstep(.36,.62,texture2D(uN,vQ.xz*.3/sqrt(z)+fl).g);}}
  vec3 wN=normalize(vec3(rp*(.2+.03*length(uWind))/(1.+gd*.012),1.).xzy); vec3 wF=normalize(vec3(wN.x*.35,1.,wN.z*.35)); vec3 wV=normalize(cameraPosition-vQ);
  float fr=.02+.98*pow(1.-max(dot(wN,wV),0.),5.); float dp=max(dep,0.); float al=1.-exp(-dp*${f1(CLIMATE.murk)});
  diffuseColor.rgb=mix(${cl('#6f8d68')},${cl('#1c4f50')},1.-exp(-dp*.95));`,
  '#include <normal_fragment_begin>': 'vec3 normal=normalize((viewMatrix*vec4(normalize(wN+vec3(0.,1.,0.)),0.)).xyz);vec3 nonPerturbedNormal=normal;float faceDirection=1.;',
  '#include <opaque_fragment>': /* glsl */`
  vec3 wR=reflect(-wV,wN); wR.y=abs(wR.y)+.005; vec3 rf=qSky(wR); float t=14.; vec3 wM=reflect(-wV,wF); wM.y=max(abs(wM.y),.004); float hz=0.; vec3 hq=vec3(0.);
  for(int i=0;i<10;i++){vec3 p=vQ+wM*t; vec2 u=p.xz/QW+.5; float f=texture2D(uB,u).r; float h=texture2D(uHs,u).r+f*17.; float cv=smoothstep(-.5-t*.012,.5+t*.012,h-p.y)*step(0.,min(min(u.x,u.y),1.-max(u.x,u.y))); if(cv>hz){vec3 hc=mix(mix(${glC('#6f7436')},${glC('#a5736c')},texture2D(uB,u).a),${glC('#2f3f1f')},smoothstep(.1,.4,f));if(h>uSnow.x)hc=mix(hc,qSnowC(.5),smoothstep(0.,90.,h-uSnow.x));hq=qFog(hc*(uAmb*.8+uSunC*.28),p);hz=cv;if(cv>.98)break;} t*=1.62;} rf=mix(rf,hq,hz);
  float vis=qSun(vQ); vec3 gl=uSunC*vis*(pow(max(dot(wR,uSun),0.),260.)*2.6+pow(max(dot(wR,uSun),0.),40.)*.12);
  float fo=smoothstep(.13,.0,abs(dep-.05-.04*sin(uTime*.9+vQ.x*.2+vQ.z*.13)))*smoothstep(.45,.6,texture2D(uN,vQ.xz*.22+fl).g); fo=max(fo,max(wk*.6,crest*.75));
  float a=clamp(max(al,fr)+fo*.5,0.,1.); vec3 wc=mix(outgoingLight,rf,clamp(fr/max(a,.01),0.,1.))+gl*(1.-fo)+(uAmb+uSunC*vis*.3)*fo*.4;
  outgoingLight=wc; diffuseColor.a=a*smoothstep(-.12,.02,dep);
  #include <opaque_fragment>`
}, WAKE));
water.receiveShadow = true; water.renderOrder = 1; scene.add(water);

/* Clouds: soft puffs in clumps. Those over thermals are the tops of the rising air. */
const puffGeo = new THREE.InstancedBufferGeometry(), NP = ERUPTS ? 1770 : 1500, puffP = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4).setUsage(THREE.DynamicDrawUsage), puffS = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4).setUsage(THREE.DynamicDrawUsage);
puffGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); puffGeo.setIndex([0, 1, 2, 0, 2, 3]); puffGeo.setAttribute('aP', puffP); puffGeo.setAttribute('aS', puffS);
const clouds = new THREE.Mesh(puffGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: G,
  vertexShader: `attribute vec4 aP,aS;varying vec3 vQ,vR,vU;varying vec2 vv;varying vec4 vS;void main(){vv=position.xy;vS=aS;vR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vU=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
    float a=aS.x*6.28,s=sin(a),c=cos(a);vec2 p=position.xy;vQ=aP.xyz+(vR*p.x+vU*p.y*.86)*aP.w;gl_Position=projectionMatrix*viewMatrix*vec4(vQ,1.);}`,
  fragmentShader: PARS + `varying vec3 vR,vU;varying vec2 vv;varying vec4 vS;void main(){float r=dot(vv,vv);if(r>1.)discard;vec2 nu=vv*.2+vS.x*vec2(7.3,3.1)+uTime*.0012;float n=texture2D(uN,nu).r*.65+texture2D(uN,nu*2.7).r*.35;
    float a=smoothstep(.02,.5,(1.-r)*1.25-(1.-n)*.8+.1)*vS.z;if(a<.01)discard;vec3 nn=normalize(vR*vv.x+vU*vv.y+cross(vR,vU)*sqrt(1.-r)+(n-.5)*.9);vec3 d=normalize(vQ-cameraPosition);
    float l=clamp(dot(nn,uSun)*.5+.5,0.,1.);l=l*l*mix(.4,1.,vS.y);float ft=pow(max(dot(d,uSun),0.),7.);float gy=min(vS.w,1.);vec3 c=uAmb*mix(1.1,1.9,vS.y)*(1.-.5*gy)+uSunC*(.12+l*.95+ft*.6*(1.-a*.7))*(1.-.7*gy);${ERUPTS ? 'float ash=step(1.5,vS.w),zap=step(3.5,vS.w);c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.62,.53,.48),gy);c*=1.-ash*(.62-.4*l-.25*n);' : ''}
    gl_FragColor=vec4(qFog(c,vQ),a);${ERUPTS ? 'float hot=ash*(vS.w-2.-2.*zap),low=.35+.65*clamp(.5-nn.y*.6-vv.y*.3,0.,1.),far=exp(-length(vQ-cameraPosition)*uFog*.45);gl_FragColor.rgb+=far*(1.-zap)*hot*hot*low*mix(vec3(.8,.1,.02),vec3(1.,.34,.08),hot*n)*(1.3-.5*clamp(uSunC.g,0.,1.))+far*zap*hot*hot*vec3(.3,.34,.6)*(.15+1.1*n*n);' : ''}
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }));
clouds.frustumCulled = false; clouds.renderOrder = 3; scene.add(clouds);
await progress(.84, 'Planting ferns');
