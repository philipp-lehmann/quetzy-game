/* ───────── Fighting back ─────────
   A strike always frightened small hunters off. Now it hurts them too. Courage (hp) and life are two things: a hurt animal runs, limping, and dies only if you follow it and strike again.
   Its body stays where it falls, and you can eat it. Driving it off is worth as much to your nest.
   life: strikes it takes at six metres of span. food: what its body gives. blow: your strength against your span, as [metres, strength]: below the first a strike only startles.
   open: how much more a strike does while a raptor picks itself up after a leap, slip: how many seconds that takes. lame: how slow a badly hurt one still is.
   back: days until another one lives in its place. lie: seconds a body stays, sink: seconds until it is gone, most: bodies at once. */
const FIGHT = { life: { troo: 2, sauro: 4 }, food: { troo: 26, sauro: 20 }, blow: [[4.5, .5], [6, 1], [10, 2]], open: 2, slip: 1, lame: .5, back: 1, lie: 300, sink: 7, most: 5 };
const PREYNAME = { troo: ['troodontid', 'troodontids'], sauro: ['raptor', 'raptors'] }, slain = []; // slain: the bodies
test.use.blow = 1; TESTS['How strong you are'] = [factor(test.use, 'blow', 'Your strikes against hunters')];
function blowNow() {
  const s = span(), B = FIGHT.blow; if (s < B[0][0]) return 0; let i = 1; while (i < B.length - 1 && s > B[i][0]) i++;
  return lerp(B[i - 1][1], B[i][1], clamp((s - B[i - 1][0]) / (B[i][0] - B[i - 1][0]))) * test.use.blow;
}
/* how many of a kind you have killed within the last day. Nobody has taken their place yet */
const missing = kind => { const t = P.flags.slain?.[kind], now = eggDay(); return t ? t.filter(d => now >= d && now - d < FIGHT.back).length : 0; };
/* your strike lands on a troodontid or a raptor */
function strikeHunter(c) {
  const open = c.slip > 0, b = blowNow() * (open ? FIGHT.open : 1), full = FIGHT.life[c.kind]; snd.squeal(); if (c.egg) { c.egg = 0; if (nest) nest.eggs++; }
  c.hp--; c.flee = c.hp > 0 ? 2.5 : 30; c.slip = 0; if (!b) return; c.life = (c.life ?? full) - b; snd.thud(.3); scratch(c); if (c.life <= 0) { slay(c); return; }
  const left = c.life / full; c.lame = lerp(FIGHT.lame, .85, left); if (!c.told2) { c.told2 = 1; popup(left > .5 ? 'It is hurt' : 'It limps'); hint('limps', 'A hurt hunter is slow. Follow it and strike again, or let it go.', 60); }
}
/* a dark mark where the beak went in */
function scratch(d) {
  const a = d.f.geo.attributes.color, { n, m, o } = d.f.d[0], j0 = round(n * rand(.4, .62)), i0 = round(m * rand()), raw = C3('#4a1f1a');
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = 0; i <= m; i++) { const far = min(abs(i - i0), m - abs(i - i0)) / m * 5 + abs(j - j0) * .45, f = .8 * (1 - smooth(.3, 1.2, far)), q = (o + clamp(j, 0, n - 1) * (m + 1) + i) * 3; a.array[q] = lerp(a.array[q], raw.r, f); a.array[q + 1] = lerp(a.array[q + 1], raw.g, f); a.array[q + 2] = lerp(a.array[q + 2], raw.b, f); }
  a.needsUpdate = true;
}
function slay(c) {
  const list = c.kind === 'troo' ? raiders : raptors, i = list.indexOf(c); if (i >= 0) list.splice(i, 1); if (c.kind === 'sauro') raptorWait = rand(80, 150);
  slain.push({ d: c, kind: c.kind, food: FIGHT.food[c.kind], full: FIGHT.food[c.kind], t: 0, end: 0 }); if (slain.length > FIGHT.most) dropBody(slain.shift());
  Object.assign(c, { dead: .01, v: 0, lame: 0, ny: 0, rear: 0, sw: 0, tm0: c.tm }); dust.puff(c.pos.x, max(c.pos.y, 0) + .1, c.pos.z, 8, { spread: .5, v: 1.2, size: .4, water: c.pos.y < -.05 });
  const s = (P.flags.slain ||= {}), k = (P.stats.kills ||= {}); s[c.kind] = [...(s[c.kind] || []).filter(d => eggDay() - d < FIGHT.back), eggDay()]; k[c.kind] = (k[c.kind] || 0) + 1;
  say(`You killed a ${PREYNAME[c.kind][0]}`, k[c.kind] > 1 ? '' : 'Hold E beside it to eat.', 4); P.flags.hunted = 1; note('fight'); find(c.kind === 'troo' ? 'e-fight' : 'e-turned');
  if (!nest) for (const r of raiders) if (hypot(r.pos.x - c.pos.x, r.pos.z - c.pos.z) < 30) { r.flee = max(r.flee, 9); r.t = rand(8, 14); } // the others have seen it
}
const dropBody = b => { scene.remove(b.d.g); b.d.f.geo.dispose(); };
const clearSlain = () => { while (slain.length) dropBody(slain.pop()); };
function stepSlain(dt) {
  for (let i = slain.length - 1; i >= 0; i--) {
    const b = slain[i], d = b.d, eaten = 1 - clamp(b.food / b.full); b.t += dt; if (d.dead < 1) { d.dead = min(1, d.dead + dt * (1.2 + d.dead * 3)); if (d.dead === 1) { snd.thud(.25); d.jawA = .35; } }
    d.np = damp(d.np, -.45, 5, dt); d.tm = d.tm0; if (abs(eaten - (b.shown || 0)) > .04 || eaten === 1 && b.shown < 1) { b.shown = eaten; d.slim = lerp(1, .55, eaten); d.c.sp.forEach((q, j) => { const w = j > 1 && j < d.c.neck + 1 ? lerp(1, .5, eaten) : 1; d.rx[j] = q.rx * w; d.ry[j] = q.ry * w; }); d.posed = 0; }
    if (b.food <= 0 || b.t > FIGHT.lie) b.end += dt; d.step(dt); d.g.position.y -= .9 * smooth(0, FIGHT.sink, b.end); if (b.end > FIGHT.sink || b.t > 40 && d.d > 500) { dropBody(b); slain.splice(i, 1); }
  }
}
/* eating it, bite by bite */
const mealAt = () => { const k = kOf(); let best = null, low = 1.4 + 2.6 * k; for (const b of slain) if (b.food > 0 && b.d.dead === 1) { const d = hypot(b.d.pos.x - P.pos.x, b.d.pos.z - P.pos.z); if (d < low) { low = d; best = b; } } return best; };
function eatSlain(dt) { const b = P.meal; if (!b) return; const m = min(b.food, 5.5 * dt); b.food -= m; eat(m); if (P.holdT > .9) { P.holdT = 0; snd.peck(); } if (b.food <= 0) say('Nothing left', '', 2); }
const killWords = s => { const k = Object.entries(s?.kills || {}).filter(([id]) => PREYNAME[id]); return k.length ? k.map(([id, n]) => `${n} ${PREYNAME[id][n > 1 ? 1 : 0]}`).join(' and ') : ''; };
/* its place in the lists */
NOTES.fight = ['A fair fight', 'Studies see animals like Quetzalcoatlus as stalkers of small prey, which they swallowed whole. The jaws were poorly suited to anything large that struggles. Hunters of 35 kilos are at the upper end of what is thinkable, so killing them is a guess. Hatzegopteryx, a stocky relative from Romania with a short, strong neck, may have taken larger prey.', 'wn', 'hatz'];
LINK.hatz = ['Its discoverers on Hatzegopteryx', 'https://blogs.scientificamerican.com/tetrapod-zoology/some-azhdarchid-pterosaurs-were-robust-necked-top-tier-predators/'];
const lying = (kind, o) => () => { const [g, off] = animal(kind, o)(), top = new THREE.Group(); g.rotation.z = 1.35; top.add(g); return [top, off]; };
FINDS.Events.push(FIND['e-fight'] = ['e-fight', 'Fair fight', 'Kill a troodontid. Hurt ones limp.', group([lying('troo', { np: -.45, jaw: .35 }), 0, 0, 0], [flier({ stoop: .5 }, {}, .3), -1.1, 0, -.5, 1])]);
FINDS.Events.push(FIND['e-turned'] = ['e-turned', 'The tables turned', 'Kill the raptor that follows you. After a leap it needs a moment to get up.', lying('sauro', { np: -.45, jaw: .35 })]);
