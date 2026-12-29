/* ───────── The end titles: what is left of you ─────────
   Asked for by Philipp: "a fossil reflection of your life". Ash settles over you, layers build up, the sea comes and goes, and 66 million years later wind and rain lay a bone bare. No human hand: Philipp's wish of 29 December 2026.
   live: 0 is the switch. Nothing in a real life calls startFossil() yet, only the scenes in the test menu. It belongs to the end of the last life.
   ash, layers, hill, bare: seconds of each part, 30 together. calm: seconds of each still picture when the player wants less motion. skip: seconds before it can be skipped. rise: metres of rock above you. sea: from and to, which part of the way up lies under water. close: seconds the light travels along the bones before the whole slab is seen. */
const FOSSIL = { ash: 7, layers: 12, hill: 4.5, bare: 6.5, calm: 5.5, skip: 1.5, rise: 46, sea: [.44, .7], close: 8 };

/* ───────── The skeleton of your animal, pressed flat in stone ─────────
   Not drawn by hand: the body of the game is laid down dead, and a bone goes between each pair of its joints. So it has your size and your proportions.
   Slab coordinates: u to the right, v up, w out of the stone, all in metres. An animal lies in the valley with x = -u and z = v, seen from above.
   Inherited steps, a little exaggerated so that one can be seen: finger, legs, keel, eye: share by which the part grows with each step. */
const BONE = { finger: .1, legs: .1, keel: .16, eye: .24, dark: C3('#3f2c20'), mid: C3('#6d4e36'), rust: C3('#94603a'), pale: C3('#cdb591'), shell: C3('#d9c9a8') };
const boneCol = (tint = 0, base = BONE.mid) => (u, a, s, k) => { k.copy(BONE.dark).lerp(base, .55 + .3 * a + .15 * sin(u * 23 + s * 3)); if (tint) k.lerp(BONE.rust, .34 + .11 * tint); };

/* ── how it lies, and what is left ── worked out from the life itself, so the same life always gives the same stone.
   ends: which poses fit how it ended, if that is known. couples: how two of them lie: the pose of each, how far the second one is turned, and at which bone of each neck they cross. */
const POSES = { ends: { fall: ['stretch', 'under'], heat: ['curl', 'back'], quiet: ['rest', 'curl'], '': ['back', 'curl', 'under', 'stretch', 'rest', 'side'] },
  couples: [['side', 'side', -1.2, 3, 3], ['rest', 'rest', .3, 4, 4], ['curl', 'side', 2.5, 3, 4]] };
/* a number for each life, from what never changes in it */
const lifeMark = p => { let h = 11; for (const c of [p.name, p.gen, p.sex, p.crest, p.max].join()) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h >>> 0; };
const LONGS = ['humerus', 'forearm', 'palm', 'finger', 'f2', 'f3', 'claws', 'gird'], LEGS1 = ['thigh', 'shin', 'foot'], ALLBONES = [...[0, 1].flatMap(w => [...LONGS, ...LEGS1].map(n => n + w)), ...Array.from({ length: 6 }, (_, i) => 'neck' + i), ...Array.from({ length: 9 }, (_, i) => ['rib' + i + 'l', 'rib' + i + 'r']).flat(), ...Array.from({ length: 5 }, (_, i) => 'back' + i), 'tail', 'hipl', 'hipr', 'keel', 'skull', 'jaw', 'bill'];
/* which bones are gone, which lie somewhere else, and which are broken. need: bones that must stay, because they tell something */
function fateOf(seed, need = []) {
  const r = rng(seed), keep = new Set(need), gone = new Set(), moved = {}, broken = new Set(), words = [], coin = p => r() < p, w = coin(.5) ? 0 : 1, l = coin(.5) ? 0 : 1, free = l => !l.some(b => keep.has(b)), lose = (l, say) => { if (!free(l) || say && l.some(b => gone.has(b))) return false; l.forEach(b => gone.add(b)); if (say) words.push(say); return true; };
  // the large pieces: two or three of them. One wing always stays down to the knuckle, and so does one leg
  const large = [() => lose(['finger', 'f2', 'f3', 'claws'].map(b => b + w), 'one wing finger') || lose(['f2' + w, 'f3' + w], 'the tip of one wing'), () => lose(['shin' + l, 'foot' + l], 'one leg below the knee') || lose(['foot' + l], 'one foot'), () => lose(['skull', 'jaw', 'bill'], 'the skull') || lose(['bill'], 'the tip of the bill'), () => lose(['tail', 'hipl', 'hipr'], 'the hips'), () => lose(['palm', 'finger', 'f2', 'f3', 'claws'].map(b => b + w), 'one wing beyond the wrist'), () => lose(['neck1', 'neck2'], 'part of the neck') || lose(['neck5'], 'part of the neck')];
  for (let i = large.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [large[i], large[j]] = [large[j], large[i]]; } const n = coin(.45) ? 3 : 2; let got = 0; for (const f of large) if (got < n && f()) got++;
  // then the small ones, which get lost first
  if (!gone.has('bill') && coin(.45)) lose(['bill'], 'the tip of the bill'); if (coin(.35)) lose(['jaw'], gone.has('skull') ? '' : 'the lower jaw'); if (coin(.6)) lose(['f3' + (1 - w)]); lose(['claws' + (coin(.5) ? w : 1 - w)]); if (coin(.5)) lose(['tail']); if (coin(.5)) lose(['foot' + (1 - l)]); if (coin(.35)) lose(['gird' + w]);
  const ribs = .25 + .35 * r(), side = coin(.5) ? 'l' : 'r'; for (let i = 0; i < 9; i++) for (const s of ['l', 'r']) if (coin(s === side ? ribs * 1.35 : ribs * .7)) lose(['rib' + i + s]); for (let i = 0; i < 5; i++) if (coin(.16)) lose(['back' + i]);
  // what water and small animals have moved, and what the rock has cracked
  const there = ALLBONES.filter(b => !gone.has(b)); for (const b of there) { const rib = b.startsWith('rib'), small = /claws|foot|f2|f3|jaw|gird|tail/.test(b), long1 = /humerus|forearm|palm|finger|thigh|shin/.test(b), nk = /neck/.test(b) && !keep.has(b); if (!coin(rib ? .3 : small ? .4 : long1 ? .2 : nk ? .2 : 0)) continue; const a = r() * TAU, d = rib ? .1 + .3 * r() : small ? .15 + .3 * r() : .1 + .16 * r(); moved[b] = [cos(a) * d, sin(a) * d, (r() - .5) * (rib ? 2.4 : small ? 2 : .8)]; }
  const long2 = there.filter(b => /humerus|forearm|palm|finger|f2|thigh|shin/.test(b) && !keep.has(b)); for (let i = 0; i < 3 && long2.length; i++) broken.add(long2.splice(floor(r() * long2.length), 1)[0]);
  return { gone, moved, broken, words, share: there.length / ALLBONES.length };
}
/* the pose and the losses of one life. F is what fossilOf() is putting together */
function restOf(F, seed, end) {
  const r = rng(seed ^ 0x5bd1), two = F.pair && POSES.couples[floor(r() * POSES.couples.length)], l = POSES.ends[end] || POSES.ends[''], w = s => s > 0 ? 1 : 0, need = ['keel']; r();
  for (const [n, s] of F.breaks) need.push(n + w(s)); for (const [, n, s] of F.bites) need.push(n + w(s)); const t = F.traits; if (t.wings) need.push('finger' + (seed & 1)); if (t.legs) need.push('shin' + (seed >> 1 & 1)); if (t.eyes) need.push('skull'); if (F.way === 'puzzle') need.push('skull', 'bill', 'jaw'); if (F.pair) need.push('neck2', 'neck3', 'neck4', 'neck5');
  return { pose: two ? two[0] : l[floor(r() * l.length)], side: two || r() < .5 ? 1 : -1, two, fate: fateOf(seed, need), fate2: F.pair && fateOf(seed ^ 0x3c6e, ['neck2', 'neck3', 'neck4', 'neck5', 'skull']) };
}

/* the joints, laid flat. pose: one of LAY. side: to which side the neck is bent. at: { yaw, x, z } moves and turns the whole animal */
function layJoints(look, k, traits, side, at = { yaw: 0, x: 0, z: 0 }, pose = 'side') {
  const q = new Quetz(look), t = n => traits[n] || 0; Object.assign(q, { dead: 1, deadW: 1, deadN: 1, side, tm: 0, load: 0, lay: LAY[pose] }); q.pose(.001);
  const c = cos(at.yaw), s = sin(at.yaw), put = (x, z) => [-(x * c + z * s) * 1 - at.x, -x * s + z * c + at.z], flat = v => put(v.x * k, v.z * k);
  const chain = (list, grow) => { const o = [[list[0].x, list[0].z]]; for (let i = 1; i < list.length; i++) o.push([o[i - 1][0] + (list[i].x - list[i - 1].x) * (grow[i - 1] || 1), o[i - 1][1] + (list[i].z - list[i - 1].z) * (grow[i - 1] || 1)]); return o.map(([x, z]) => put(x * k, z * k)); };
  const J = q.J, f = 1 + BONE.finger * t('wings'), l = 1 + BONE.legs * t('legs');
  const o = { k, fem: look.sex === 'f', t, shoulder: flat(J[0]), hip: flat(J[1]), neck: J.slice(26, 33).map(flat), head: flat(q.tip),
    arms: [0, 1].map(w => chain(J.slice(w * 9 + 2, w * 9 + 9), [1, 1, 1, f, f, f])), legs: [0, 1].map(w => chain([J[w * 9 + 9], J[20 + w * 3], J[21 + w * 3], J[22 + w * 3]], [l, l, 1])) };
  q.dispose(); return o;
}

/* all bones of one animal. Returns { parts } for bake, { flats } for the skull, { segs } for the hollow around them, and where to point for each trace */
function layBones(j, marks = {}, fate = { gone: new Set(), moved: {}, broken: new Set() }) {
  let cur = null; const segs = { list: [], push(s) { if (cur?.gone) return; const a = xf(s), b = xf([s[2], s[3]]); this.list.push([a[0], a[1], b[0], b[1], s[4]]); } };
  // which bone the next parts belong to, from a to b. false if it is gone
  const bone = (id, a, b = a) => { cur = id && { id, gone: fate.gone.has(id), mv: fate.moved[id], c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return !cur?.gone; };
  const xf = p => { const m = cur?.mv; if (!m) return p; const c = cos(m[2]), s = sin(m[2]), x = p[0] - cur.c[0], y = p[1] - cur.c[1], o = [cur.c[0] + x * c - y * s + m[0] * j.k, cur.c[1] + x * s + y * c + m[1] * j.k]; if (p.length > 2) o.push(p[2]); return o; };
  const parts = [], at = {}, k = j.k, W = .02, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], dirOf = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
  const tube = (pts, r, col, m = 7) => cur?.gone || parts.push({ pts: pts.map(xf).map((p, i) => [p[0], p[1], p[2] ?? W, r[i] * k, r[i] * k * .8]), n: pts.length * 2, m, col });
  const lump = (q, r, rot, col, w = W, p = xf(q)) => cur?.gone || parts.push({ at: [p[0], p[1], w], r: r.map(v => v * k), rot: [0, 0, rot + (cur?.mv?.[2] || 0)], m: 9, n: 7, col: (x, y, z, c) => col(x * .5 + .5, z, y, c) });
  // a long bone: thin in the middle, thick at both ends, and never quite straight
  const long = (a, b, r, tint = 0, bow = .02) => {
    const [dx, dy, l] = dirOf(a, b), n = [-dy, dx], T = [0, .05, .16, .38, .62, .84, .95, 1], R = [1, 1.55, 1.05, .74, .74, 1.05, 1.5, .95], gap = min(.03 * k, l * .04), A = mix(a, b, gap / l), B = mix(b, a, gap / l);
    const pt = t => { const p = mix(A, B, t), h = bow * l * sin(t * PI); return [p[0] + n[0] * h, p[1] + n[1] * h]; };
    if (cur && fate.broken.has(cur.id)) { // cracked in the rock: two halves that no longer meet
      const at1 = .42 + .02 * (cur.id.length % 5), g = .035, q = pt(at1), c = cos(.16), s = sin(.16) * (cur.id.length % 2 ? 1 : -1), off = p => { const x = p[0] - q[0], y = p[1] - q[1]; return [q[0] + x * c - y * s + n[0] * .05 * k, q[1] + x * s + y * c + n[1] * .05 * k]; };
      tube([0, .05, .16, .3, at1 - g, at1 - g * .4].map(pt), [1, 1.55, 1.05, .76, .8, .3].map(v => v * r), boneCol(tint)); tube([at1 + g * .2, at1 + g, .66, .84, .95, 1].map(pt).map(off), [.35, .8, .76, 1.05, 1.5, .95].map(v => v * r), boneCol(tint)); if (r > .035) lump([q[0] - n[0] * .1 * k, q[1] - n[1] * .1 * k], [r * .8, r * .4, r * .4], .7, boneCol(tint));
    } else tube(T.map(pt), R.map(v => v * r), boneCol(tint)); segs.push([...a, ...b, r * k * 1.5]);
  };
  const T = j.t, fing = T('wings'), leg = T('legs'), keel = T('chest');
  // back, tail and ribs
  const back = mix(j.shoulder, j.neck[0], .5), [bx, by, bl] = dirOf(j.hip, back), px = -by, py = bx, rot = atan2(by, bx), sp = (t, o = 0) => [j.hip[0] + bx * bl * t + px * o * k, j.hip[1] + by * bl * t + py * o * k];
  for (let i = 0; i < 15; i++) if (bone('back' + floor(i / 3), sp(i / 14))) lump(sp(i / 14, .012 * sin(i * 2.1)), [.052, .05, .05], rot + .1 * sin(i * 1.7), boneCol(), W + .012 * k);
  if (bone('tail', sp(-.24))) for (let i = 1; i < 8; i++) lump(sp(-i * .06, .01 * sin(i)), [.034 - i * .003, .03 - i * .003, .03], rot, boneCol());
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const t = .97 - i * .075, L = [.24, .33, .39, .42, .42, .39, .34, .27, .2][i] * (1 + .03 * sin(i * 5 + s)), a = sp(t, s * .05), pts = [0, .3, .62, 1].map(u => { const o = s * (.05 + L * sin(u * 1.45) * .98), b = -.2 * u * u * k / bl - .03 * sin(i * 3 + s) * u; return sp(t + b, o); }); if (!bone('rib' + i + (s < 0 ? 'l' : 'r'), a, pts[3])) continue; tube(pts, [.019, .017, .014, .009], boneCol(), 5); segs.push([...a, ...pts[3], .02 * k]); }
  bone('keel', sp(.8, .02)); const kw = 1 + BONE.keel * keel, kp = sp(.8, .02); lump(kp, [.19 * kw, .115 * kw, .03], rot, boneCol(keel, C3('#8a6a4b')), W + .035 * k); lump(sp(.8, .02), [.18 * kw, .012, .045], rot, boneCol(keel), W + .045 * k); at.chest = kp; segs.push([...j.hip, ...back, .16 * k]);
  // hips
  for (const s of [-1, 1]) if (bone('hip' + (s < 0 ? 'l' : 'r'), sp(0, s * .1))) { lump(sp(.02, s * .1), [.17, .062, .04], rot + s * .25, boneCol()); lump(sp(-.1, s * .1), [.07, .075, .03], rot, boneCol()); }
  // neck: seven very long vertebrae
  for (let i = 0; i < 6; i++) if (bone('neck' + i, j.neck[i], j.neck[i + 1])) long(j.neck[i], j.neck[i + 1], [.062, .058, .054, .05, .048, .046][i], 0, .01); bone(''); long(back, j.neck[0], .06, 0, 0);
  // arms: upper arm with its crest, forearm of two, palm, three small fingers, and the one long finger that carries the wing
  j.arms.forEach((p, w) => {
    const [dx, dy, l] = dirOf(p[0], p[1]), s = w ? -1 : 1, crest = 1 + .22 * keel; if (bone('gird' + w, back, p[0])) long(back, p[0], .04, keel, 0); bone('humerus' + w, p[0], p[1]); long(p[0], p[1], .062, keel, .015); lump([p[0][0] + dx * l * .24 - dy * s * .06 * k, p[0][1] + dy * l * .24 + dx * s * .06 * k], [.1 * crest, .075 * crest, .03], atan2(dy, dx), boneCol(keel));
    const [ex, ey] = dirOf(p[1], p[2]), off = (q, d) => [q[0] - ey * d * k, q[1] + ex * d * k]; bone('forearm' + w, p[1], p[2]); long(off(p[1], .035), off(p[2], .03), .042); long(off(p[1], -.035), off(p[2], -.03), .03); lump(p[2], [.062, .06, .05], 0, boneCol());
    bone('palm' + w, p[2], p[3]); long(p[2], p[3], .043, 0, .005); const [hx, hy] = dirOf(p[2], p[3]); for (const d of [-.05, -.075]) tube([.05, .5, .97].map(t => { const q = mix(p[2], p[3], t); return [q[0] - hy * d * k * s, q[1] + hx * d * k * s]; }), [.008, .007, .009], boneCol(), 5);
    if (bone('claws' + w, p[3], [p[3][0] + hx * .15 * k, p[3][1] + hy * .15 * k])) for (let i = 0; i < 3; i++) { const a = atan2(hy, hx) - s * (.55 + i * .33), L = .16 + .03 * i, q = [p[3][0] + cos(a) * L * k, p[3][1] + sin(a) * L * k], c1 = a - s * .7; tube([p[3], mix(p[3], q, .55), q], [.016, .011, .014], boneCol(), 5); tube([q, [q[0] + cos(c1) * .05 * k, q[1] + sin(c1) * .05 * k], [q[0] + cos(c1 - s * .7) * .085 * k, q[1] + sin(c1 - s * .7) * .085 * k]], [.015, .011, .002], boneCol(0, BONE.dark), 5); segs.push([...p[3], ...q, .02 * k]); }
    if (bone('finger' + w, p[3], p[4])) { long(p[3], p[4], .04, fing, .01); at.finger ||= xf(mix(p[3], p[4], .5)); } if (bone('f2' + w, p[4], p[5])) long(p[4], p[5], .03, fing, .015); if (bone('f3' + w, p[5], p[6])) long(p[5], p[6], .018, fing, .03);
  });
  // legs: thigh, shin with its thin partner, foot
  j.legs.forEach((p, w) => {
    const r = 1 + .12 * leg; bone('thigh' + w, p[0], p[1]); long(p[0], p[1], .05 * r, leg, .03); if (bone('shin' + w, p[1], p[2])) at.leg ||= xf(mix(p[1], p[2], .4)); long(p[1], p[2], .043 * r, leg, .01); const [sx, sy] = dirOf(p[1], p[2]); tube([.04, .35, .7].map(t => { const q = mix(p[1], p[2], t); return [q[0] - sy * .05 * k, q[1] + sx * .05 * k]; }), [.014, .01, .004], boneCol(leg), 5);
    const [fx, fy] = dirOf(p[2], p[3]), a = atan2(fy, fx); bone('foot' + w, p[2], p[3]); for (let i = 0; i < 4; i++) { const b = a + (i - 1.5) * .13, q = [p[2][0] + cos(b) * .24 * k, p[2][1] + sin(b) * .24 * k], e = [q[0] + cos(b) * .15 * k, q[1] + sin(b) * .15 * k]; tube([p[2], mix(p[2], q, .5), q], [.014, .009, .013], boneCol(), 5); tube([q, mix(q, e, .6), e], [.012, .009, .003], boneCol(), 5); } segs.push([...p[2], p[2][0] + fx * .4 * k, p[2][1] + fy * .4 * k, .07 * k]);
  });
  // where a named bone lies
  const boneAt = (n, side) => { const w = side > 0 ? 1 : 0, A = j.arms[w], L = j.legs[w], o = { humerus: [A[0], A[1], .062], forearm: [A[1], A[2], .06], palm: [A[2], A[3], .043], finger: [A[3], A[4], .04], thigh: [L[0], L[1], .05], shin: [L[1], L[2], .043], foot: [L[2], L[3], .05] }[n]; bone(n + w, o[0], o[1]); return o; };
  /* a healed break: a thick knot around the shaft */
  (marks.breaks || []).forEach(([n, side], i) => { const [a, b, r] = boneAt(n, side), [dx, dy] = dirOf(a, b), p = mix(a, b, .56 - .1 * (i % 2)); lump(p, [r * 1.9, r * 1.42, r * 1.25], atan2(dy, dx) + .16, boneCol(0, BONE.pale)); lump([p[0] + dx * r * k * .7, p[1] + dy * r * k * .7], [r * 1.1, r * 1.55, r * 1.2], atan2(dy, dx) - .3, boneCol(0, BONE.pale)); at.break ||= xf(p); });
  /* a bite: a short row of pits across the bone, with a pale rim */
  (marks.bites || []).forEach(([who, n, side], i) => { const [a, b, r] = boneAt(n, side), [dx, dy] = dirOf(a, b), big = who === 'troo' || who === 'sauro' ? .55 : 1, c = .36 + .13 * (i % 4); for (let h = 0; h < (big < 1 ? 4 : 3); h++) { const p = mix(a, b, c), o = (h - 1.2) * .046 * big * k, q = [p[0] + dx * o - dy * .3 * r * k * (h % 2 ? 1 : -.4), p[1] + dy * o + dx * .3 * r * k * (h % 2 ? 1 : -.4)]; lump(q, [.02 * big, .015 * big, .02], atan2(dy, dx) + 1, (u, s, y, k1) => k1.copy(BONE.shell), W + r * k * .66); lump(q, [.012 * big, .009 * big, .02], atan2(dy, dx) + 1, (u, s, y, k1) => k1.set('#140c08'), W + r * k * .66 + .006 * k); at.bite ||= xf(p); } }); bone('');
  /* what it had eaten, beside the ribs */
  const meal = marks.meal && layMeal(marks.meal), belly = sp(.36, .3); if (meal) { meal(belly, k, tube, lump, rot); at.meal = belly; segs.push([...belly, ...belly, .14 * k]); }
  if (T('gut')) at.belly = sp(.38, 0);
  const way1 = marks.way; if (way1 === 'river') { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = .16 + .34 * sqrt(i / 26); lump([belly[0] + cos(a) * d * k, belly[1] + sin(a) * d * k], [.021, .017, .006], a, (u, s, y, c) => c.copy(BONE.shell).lerp(BONE.mid, .5 * u), .012); } at.way = [belly[0] + .3 * k * px, belly[1] + .3 * k * py]; }
  if (way1 === 'scav') { const q = sp(.1, -.85); for (let i = 0; i < 3; i++) { const a = rot + [.3, 1.9, 1.1][i], c = [q[0] + [-.22, .05, .24][i] * k, q[1] + [-.05, .2, -.14][i] * k], e = [cos(a) * .19 * k, sin(a) * .19 * k]; long([c[0] - e[0], c[1] - e[1]], [c[0] + e[0], c[1] + e[1]], .036); for (let h = 0; h < 4; h++) lump([c[0] + e[0] * (h - 1.5) * .4, c[1] + e[1] * (h - 1.5) * .4], [.03, .006, .02], a + 1.4, (u, s, y, k1) => k1.copy(BONE.shell), W + .025 * k); } at.way = q; }
  const [hx, hy] = dirOf(j.neck[6], j.head); if (way1 === 'puzzle') { const q = [j.neck[6][0] + hx * 1.35 * k, j.neck[6][1] + hy * 1.35 * k]; for (const s of [-1, 1]) lump([q[0] - hy * s * .055 * k, q[1] + hx * s * .055 * k], [.075, .045, .035], atan2(hy, hx) + s * .5, (u, z, y, c) => c.copy(BONE.shell).lerp(BONE.mid, .3 + .3 * sin(u * 26)), .05 * k); at.way = q; }
  const sk = !fate.gone.has('skull'), cut = fate.gone.has('bill'); if (sk) segs.push([...j.neck[6], ...(cut && fate.gone.has('jaw') ? mix(j.neck[6], j.head, .7) : j.head), .1 * k]); if (sk) at.eye = [j.neck[6][0] + hx * .14 * k, j.neck[6][1] + hy * .14 * k]; if (sk) at.skull = [j.neck[6][0] + hx * .62 * k, j.neck[6][1] + hy * .62 * k];
  return { parts, segs: segs.list, at, mid: [j.neck[3], kp], skull: { on: sk, cut, jaw: !fate.gone.has('jaw') && (fate.moved.jaw || [0, 0, 0]), p: j.neck[6], d: [hx, hy], k, fem: j.fem, eye: 1 + BONE.eye * T('eyes'), tint: T('eyes') } };
}

/* remains of the last meal, or nothing if no hard part would be left */
function layMeal(kind) {
  const pale = (u, a, s, c) => c.copy(BONE.shell).lerp(BONE.mid, .25 + .2 * sin(u * 19)), fish = (p, k, tube, lump, r) => { const L = .3, d = [cos(r + 1), sin(r + 1)], at = (t, o) => [p[0] + (d[0] * t - d[1] * o) * k, p[1] + (d[1] * t + d[0] * o) * k]; tube([at(-L / 2, 0), at(0, .012), at(L / 2, 0)], [.011, .01, .006], pale, 5); for (let i = -4; i < 5; i++) for (const s of [-1, 1]) tube([at(i * .026, 0), at(i * .026 - .028, s * (.055 - .005 * abs(i)))], [.005, .003], pale, 4); lump(at(L / 2 + .02, 0), [.05, .034, .02], r + 1, pale); for (const s of [-1, 1]) tube([at(-L / 2, 0), at(-L / 2 - .05, s * .045)], [.006, .003], pale, 4); };
  const shell = (p, k, tube, lump, r) => { for (let i = 0; i < 6; i++) { const a = i * 2.4 + r; lump([p[0] + cos(a) * .035 * i ** .6 * 1.3 * k, p[1] + sin(a) * .035 * i ** .6 * 1.3 * k], [.05, .032, .014], a * 1.7, (u, z, s, c) => c.copy(BONE.shell).lerp(BONE.mid, .2 + .35 * (.5 + .5 * sin(u * 30)))); } };
  const small1 = (p, k, tube, lump, r) => { for (let i = 0; i < 8; i++) { const a = i * 2.4 + r, d = .03 * i ** .7, q = [p[0] + cos(a) * d * k, p[1] + sin(a) * d * k], b = a * 1.3; tube([[q[0] - cos(b) * .035 * k, q[1] - sin(b) * .035 * k], q, [q[0] + cos(b) * .035 * k, q[1] + sin(b) * .035 * k]], [.011, .006, .011], pale, 5); } lump([p[0] + .03 * k, p[1] + .05 * k], [.032, .02, .02], r, pale); };
  const big1 = (p, k, tube, lump, r) => { const d = [cos(r + .7) * .15 * k, sin(r + .7) * .15 * k]; tube([[p[0] - d[0], p[1] - d[1]], p, [p[0] + d[0], p[1] + d[1]]], [.045, .03, .012], pale); };
  return { minnow: fish, fish, bowfin: fish, melv: fish, turtle: shell, mussel: shell, snail: shell, crab: shell, egg: shell, cegg: shell, mammal: small1, multi: small1, lizard: small1, gecko: small1, frog: small1, newt: small1, cimi: small1, hatchling: big1, carcass: big1 }[kind];
}

/* the skull from the side, as it always comes to lie: the bill, the large opening in front of the eye, the eye and the crest */
function skullMeshes(s, mat, dark) {
  const S = new THREE.Shape(), top = s.fem ? [[0, .2], [.2, .245], [.42, .2], [.62, .13]] : [[-.24, .12], [-.27, .3], [-.17, .53], [.08, .69], [.32, .6], [.55, .38], [.74, .2], [.86, .125]], k = s.k, g = [];
  S.moveTo(-.16, .02); S.lineTo(...top[0]); S.splineThru(top.slice(1).map(p => new THREE.Vector2(...p))); if (s.cut) { S.splineThru([[.95, .09], [1.24, .057]].map(p => new THREE.Vector2(...p))); for (const p of [[1.31, .03], [1.25, .008], [1.33, -.02], [1.22, -.061]]) S.lineTo(...p); } else { S.splineThru([[.95, .09], [1.45, .035], [1.9, -.028]].map(p => new THREE.Vector2(...p))); S.lineTo(1.9, -.045); } S.splineThru([...(s.cut ? [] : [[1.45, -.06]]), [.95, -.062], [.5, -.09], [.2, -.14], [0, -.14]].map(p => new THREE.Vector2(...p))); S.lineTo(-.16, .02);
  const hole = (x, y, a, b, r) => { const h = new THREE.Path(); h.absellipse(x, y, a, b, 0, TAU, true, r); S.holes.push(h); }; hole(.58, .02, .25, .055, -.03); hole(.14, .075, .062 * s.eye, .058 * s.eye, 0);
  const lower = new THREE.Shape(); lower.moveTo(0, -.17); lower.splineThru([[.3, -.17], [.95, -.115], [1.78, -.082]].map(p => new THREE.Vector2(...p))); lower.lineTo(1.78, -.095); lower.splineThru([[.95, -.16], [.35, -.26], [.05, -.25]].map(p => new THREE.Vector2(...p))); lower.lineTo(0, -.17);
  const flip = s.d[0] < 0 ? -1 : 1; for (const [sh, h] of [[S, .035], ...(s.jaw ? [[lower, .03]] : [])]) { const G1 = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: .022, bevelSize: .014, bevelSegments: 3, curveSegments: 14 }), a = G1.attributes.position; if (flip < 0) { for (let i = 0; i < a.count; i++) a.setY(i, -a.getY(i)); for (let i = 0; i < a.count; i += 3) { const p = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...p); } } G1.computeVertexNormals(); const one = new THREE.Mesh(G1, mat); if (sh === lower) { one.position.set(s.jaw[0] * .5, s.jaw[1] * .35 - .04 * flip, 0); one.rotation.z = s.jaw[2] * .18; } g.push(one); }
  const pit = new THREE.Mesh(new THREE.ShapeGeometry(S.clone()), dark); pit.geometry.dispose(); pit.geometry = new THREE.PlaneGeometry(1.15, .2); pit.position.set(.4, .02 * flip, .006); g.push(pit);
  const box = new THREE.Group(); box.add(...g); box.position.set(s.p[0], s.p[1], .012); box.rotation.z = atan2(s.d[1], s.d[0]); box.scale.set(k, k, k); return box;
}

/* Cimi, curled up with its nose under its tail. r: half the width in metres */
function cimiBones(x, y, r) {
  const parts = [], c = boneCol(0, BONE.pale), col = (u, v, w, k) => c(u, w, v, k), at = (a, d) => [x + cos(a) * r * d * 1.12, y + sin(a) * r * d * .94], lump = (a, d, R, rot, w = .02) => parts.push({ at: [...at(a, d), w], r: R.map(v => v * r), rot: [0, 0, rot], m: 8, n: 6, col });
  const tube = (l, R) => parts.push({ pts: l.map(([a, d], i) => [...at(a, d), .022, R[i] * r, R[i] * r]), n: l.length * 4, m: 6, col: c });
  for (let i = 0; i < 24; i++) { const a = -.15 + i * .145; lump(a, .8 + .05 * sin(a), [.062, .048, .05], a + 1.57 + .15 * (i % 2)); } // neck and back
  for (let i = 0; i < 11; i++) { const a = .75 + i * .13; tube([[a, .76], [a + .05, .56], [a + .17, .38], [a + .34, .29]], [.02, .02, .017, .01]); }
  tube([[3.3, .8], [3.8, .93], [4.4, 1], [5, .98], [5.6, .9], [6.15, .76], [6.6, .6]], [.055, .048, .042, .036, .03, .022, .01]);
  lump(3.05, .68, [.15, .075, .06], 1.9); tube([[3.1, .62], [3.6, .28], [4.1, .2]], [.05, .036, .04]); tube([[4.1, .2], [3.7, .62], [3.75, .78]], [.036, .025, .028]); tube([[3.75, .78], [4.2, .8], [4.5, .76]], [.026, .018, .01]); // hip and hind leg
  tube([[.35, .6], [-.1, .2], [-2.4, .12]], [.042, .03, .032]); tube([[-2.4, .12], [-1.6, .42], [-1.35, .56]], [.026, .02, .012]); lump(.45, .62, [.12, .06, .035], .9); // shoulder and arm
  lump(-.62, .66, [.21, .16, .12], 3.6, .03); lump(-1.02, .66, [.17, .085, .075], 3.35, .028); lump(-1.28, .7, [.09, .05, .05], 3.3, .026); parts.push({ at: [...at(-.86, .69), .03 + r * .09], r: [r * .05, r * .042, r * .04], m: 6, n: 5, col: C3('#17100b') }); return parts;
}
