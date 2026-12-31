/* ───────── 8b. Wing patterns: every Quetzalcoatlus has its own ─────────
   A pattern is a row of twelve genes from 0 to 99, kept with the life as `marks`. Nothing about it is drawn by chance later, so the same life always looks the same.
   The fine grain and the soft clouds of the membrane are the same for all. The marks lie on top of them. No fossil shows the colours of these wings: all of this is invented. */
const GENE = { kind: 0, turn: 1, size: 2, slant: 3, bold: 4, tone: 5, ink: 6, tip: 7, edge: 8, fill: 9, x: 10, y: 11 }, GENES = 12;
const MEMBRANE = ['#6b4638', '#8a5344', '#a66a58', '#b8643c', '#bd8a48', '#cbb083', '#9a8c66', '#77706e'].map(C3); // umber, rust, the colour all of them had, red ochre, ochre, sand, khaki, slate
const marksFrom = (...from) => { let h = 23; for (const c of from.join()) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; const r = rng(h); r(); return Array.from({ length: GENES }, () => floor(r() * 100)); };
const newMarks = () => marksFrom(Math.random(), Math.random());
/* a life from before the patterns gets one from what never changes in it */
const marksOf = p => p.marks?.length === GENES ? p.marks : marksFrom(p.name, p.gen || 1, p.crest);
/* the young take each gene from one parent or from between the two, and a little is their own */
function youngMarks(a, b) {
  const own = newMarks(), side = Math.random() < .5 ? a : b; return own.map((n, i) => { const [p, q] = Math.random() < .5 ? [a[i], b[i]] : [b[i], a[i]];
    if (i === GENE.kind || i === GENE.ink) return Math.random() < .12 ? n : p; if (i >= GENE.x) return round(lerp(side[i], n, .12)); return clamp(round((Math.random() < .3 ? (p + q) / 2 : p) + rand(-11, 11)), 0, 99); });
}
/* what the genes look like. k: how much of blotches, bars, spots and streaks. One of them leads, and near its limits the next one mixes in */
function paintOf(genes, ash) {
  const g = Object.fromEntries(Object.entries(GENE).map(([k, i]) => [k, genes[i] / 99])), t = g.kind * 4, k = [0, 1, 2, 3].map(i => { const d = abs(t - i - .5), e = min(d, 4 - d); return 1 - smooth(.42, .6, e); });
  const tone = g.tone * (MEMBRANE.length - 1), i = min(floor(tone), MEMBRANE.length - 2), base = MEMBRANE[i].clone().lerp(MEMBRANE[i + 1], tone - i), light = base.r * .3 + base.g * .6 + base.b * .1;
  const pale = g.ink > .6 && light < .24 || k[3] > .5 && g.x > .55 && light < .4, /* two in five with streaks have pale ones, because streaks look more alike than the rest */ ink = pale ? C3('#ecdcbc').lerp(C3('#e0a860'), max(0, g.ink - .6) * 1.6) : C3('#3d2c2c').lerp(C3('#66331f'), g.ink * .8), dark = C3('#35292d').lerp(base, .14);
  if (ash) for (const c of [base, ink, dark]) c.lerp(ash, .45); return { base, ink, dark, k, g, pale };
}
const wingPaint = (genes, ash) => {
  const p = paintOf(genes, ash), g = p.g, a = (g.slant - .5) * 2.4, s = lerp(.72, 1.5, g.size);
  return { uW1: { value: new THREE.Vector4(...p.k) }, uW2: { value: new THREE.Vector4(cos(a), sin(a), s, lerp(.72, .95, g.bold)) }, uW3: { value: new THREE.Vector4(g.x * 7.3, g.y * 5.1, lerp(-.06, .1, g.fill), g.turn) },
    uW4: { value: new THREE.Vector4(lerp(.5, .95, g.tip), g.tip > .82 ? 0 : .85, lerp(.6, .97, g.edge), g.edge > .75 ? 0 : .8) }, uWi: { value: p.ink }, uWd: { value: p.dark } };
};
/* m: metres on the spread wing of a grown one, along the span and from front to back. Both wings have the same marks, but each is bent a little in its own way */
const WING_GLSL = `
uniform vec4 uW1,uW2,uW3,uW4;uniform vec3 uWi,uWd;varying float vW;
vec3 wingMarks(vec3 c,vec2 v){
  vec2 m=vec2(v.x*5.2,v.y*1.9),o=uW3.xy,w=vec2(texture2D(uN,m*.07+o.yx+vW*.31).r,texture2D(uN,m*.07+o+vW*.53).g)-.5;
  m+=w*vec2(.9,.7);vec2 q=vec2(m.x*uW2.x-m.y*uW2.y,m.x*uW2.y+m.y*uW2.x);float s=uW2.z,f=uW3.z,n=texture2D(uN,q*.21*s+o).r,e=texture2D(uN,m*.33+o.yx).g-.5,k=0.;
  k=max(k,uW1.x*smoothstep(.0,.07,n-.52+f+e*.12));
  float b=sin((m.x+m.y*(uW2.y*.55))*s*4.6+o.x*6.+e*1.5);k=max(k,uW1.y*smoothstep(-.12,.16,b+f*3.+e*1.1-.12));
  vec2 g=q*s*1.75+o,h=fract(sin(vec2(dot(floor(g),vec2(127.1,311.7)),dot(floor(g),vec2(269.5,183.3))))*43758.5),d=fract(g)-.5-(h-.5)*.36;float r=length(d)+e*.12;k=max(k,uW1.z*smoothstep(.05,-.03,r-.27-f*.9-.07*(h.x-.5))*mix(1.,smoothstep(.09,.15,r),step(.62,uW3.w)));
  // streaks: broad or fine, slanted, and in half of the animals broken into dashes
  float l=texture2D(uN,vec2(m.x*s*mix(.13,.95,uW3.w)+m.y*uW2.y*.4,m.y*.07)+o).g,z=texture2D(uN,vec2(m.x*.12,m.y*.42)*s+o.yx).r;k=max(k,uW1.w*smoothstep(.0,.06,l-.52+f*1.7)*mix(1.,smoothstep(-.02,.04,z-.47),step(uW2.y,0.))*smoothstep(.08,.5,v.y+e*.5));
  c=mix(c,uWi,k*uW2.w*smoothstep(.02,.13,v.x+e*.08));
  c=mix(c,uWd,uW4.y*smoothstep(-.03,.05,v.x+e*.13-uW4.x));
  return mix(c,uWd,uW4.w*smoothstep(-.05,.05,v.y+e*.16-uW4.z)*smoothstep(.05,.2,v.x));
}`;
