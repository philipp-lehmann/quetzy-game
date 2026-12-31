/* ───────── Small fliers on their way to the water ─────────
   When you grow thirsty, a small flock comes past you, flies to the nearest water that is safe and circles low above it. Then it comes back for you.
   They say nothing about it. In open country many small birds drink at fixed hours and fly there in groups. That small pterosaurs did so is a guess.
   from: below this much water they come. near: water closer than this needs no guide. far: how far they look. speed: metres per second. high: their height above the ground. stay: seconds above the water. rest: seconds until the next flock. */
const GUIDE = { from: 42, near: 35, far: 1500, speed: 13, high: 9, stay: 14, rest: [9, 16], n: 11 };
const guide = (() => {
  const m = new THREE.InstancedMesh(flock.mesh.geometry, patch(new THREE.MeshLambertMaterial({ color: '#e9e0cf', side: THREE.DoubleSide }), 'guide', { '#include <common>': '#include <common>\nuniform float uTime;', '#include <begin_vertex>': 'vec3 transformed=position;transformed.y+=abs(position.x)*(.1+.5*sin(uTime*15.+float(gl_InstanceID)*1.9));' }), GUIDE.n), o = new THREE.Object3D(); o.rotation.order = 'YXZ'; m.frustumCulled = false; m.visible = false; scene.add(m);
  return { mesh: m, o, on: false, x: 0, y: 0, z: 0, a: 0, to: null, there: 0, wait: 0, t: 0 };
})();
/* the nearest place to drink, away from crocodilians. In the drylands that may be a pool in the river bed or a creek in the hills */
function waterNear(x, z) {
  for (let r = 6; r < GUIDE.far; r += r < 80 ? 6 : 14) for (let j = 0, n = r < 80 ? 20 : 40; j < n; j++) { const a = j / n * TAU, X = x + sin(a) * r, Z = z + cos(a) * r; if (abs(X) > PLAY || abs(Z) > PLAY) continue; const h = heightAt(X, Z); if (!(h < -.06 && h > -.9 && !groundAt(X, Z) || h > .3 && r < 400 && creekAt(X, Z))) continue; if (!crocs.some(c => hypot(c.pos.x - X, c.pos.z - Z) < 26)) return { x: X, z: Z, d: r }; }
  return null;
}
function stepGuide(dt) {
  const g = guide, calls = P.water < GUIDE.from && P.hp > 0 && mode === 'play' && light > .2 && (!staged || staged.k === 'towater') && !waste.on && !impact.on && !parting.on && !heave.on && weather.rain < .5 && !P.fight && !dance;
  if (!g.on) {
    g.mesh.visible = false; if (!calls || (g.wait -= dt) > 0) return; g.wait = 3; const w = waterNear(P.pos.x, P.pos.z); if (!w || w.d < GUIDE.near) return;
    const a = atan2(w.x - P.pos.x, w.z - P.pos.z), s = pick([-1, 1]) * 7; Object.assign(g, { on: true, to: w, a, x: P.pos.x - sin(a) * 45 + cos(a) * s, z: P.pos.z - cos(a) * 45 - sin(a) * s, there: 0, t: 0 }); g.y = max(P.pos.y + 3, heightAt(g.x, g.z) + GUIDE.high); g.mesh.visible = true; snd.chirp(.5, .8);
  }
  g.t += dt; const dx = g.to.x - g.x, dz = g.to.z - g.z, d = hypot(dx, dz), you = hypot(P.pos.x - g.x, P.pos.z - g.z), far = hypot(P.pos.x - g.to.x, P.pos.z - g.to.z);
  if (!g.there && d < 9) g.there = .01;
  if (g.there) { g.there += dt; if (g.there > (far < 260 && calls ? 60 : GUIDE.stay) || !calls && g.there > 5 || far > 900) { g.on = false; g.wait = rand(...GUIDE.rest); return; } }
  else { g.a = atan2(dx, dz) + .16 * sin(g.t * .9); const v = GUIDE.speed * (you > 60 && g.t > 6 ? .72 : 1); g.x += sin(g.a) * v * dt; g.z += cos(g.a) * v * dt; if (g.t > 26 && you > 260) { g.on = false; g.wait = rand(...GUIDE.rest); return; } } // out of sight: the next flock starts from where you are
  let top = heightAt(g.x, g.z); for (const s of [20, 45]) top = max(top, heightAt(g.x + sin(g.a) * s, g.z + cos(g.a) * s)); g.y = damp(g.y, max(top, 0) + GUIDE.high + (!g.there && P.mode === 'air' && you < 200 ? clamp(P.agl * .7, 0, 45) : 0), 1.2, dt);
  if (Math.random() < dt * .5 && you < 90) snd.chirp(.5 * (1 - you / 90), rand(.75, .95));
  const { o } = g; for (let i = 0; i < GUIDE.n; i++) {
    const w = i * 2.4, own = g.t * (1 + i % 3 * .13) + w;
    if (g.there) { const R = 6 + i % 4 * 3, a = g.there * (1.1 + i % 3 * .14) + w, k = min(1, g.there / 2); o.position.set(lerp(g.x, g.to.x + sin(a) * R, k), g.y - k * 2 + 1.6 * sin(own), lerp(g.z, g.to.z + cos(a) * R, k)); o.rotation.set(0, a + PI / 2, -.4); }
    else { const back = 1.6 * i ** .9, side = (i % 2 ? 1 : -1) * i * .8 + sin(own) * .8; o.position.set(g.x - sin(g.a) * back + cos(g.a) * side, g.y + sin(own * 1.3) * .8 + i % 3 * .7, g.z - cos(g.a) * back - sin(g.a) * side); o.rotation.set(-.05, g.a, sin(own) * .2); }
    o.scale.setScalar(.95 * min(1, g.t * 2)); o.updateMatrix(); g.mesh.setMatrixAt(i, o.matrix);
  }
  g.mesh.instanceMatrix.needsUpdate = true;
}
