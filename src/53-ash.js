/* ───────── The ash years: falling ash, a glowing crater, and a mountain that is not at rest ───────── */
const ASH = { flakes: 16, quiet: [70, 150], blast: 9 }; // flakes per second around the camera, seconds between rumbles, how long one lasts
const ember = CLIMATE.ash ? (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#ffd9a0'); r.addColorStop(.25, '#ff7a3c'); r.addColorStop(1, '#00000000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 })), v = PLACES.volcano; s.position.set(v.x, 665, v.z); s.renderOrder = 5; scene.add(s); return { s, wait: 40, t: 0 };
})() : null;
const ashC = C3('#8f8a86');
function stepAsh(dt) {
  if (!ember) return; const e = ember, v = PLACES.volcano, c = camera.position, fall = .55 + weather.storm; e.wait -= dt; e.t = max(0, e.t - dt);
  if (e.wait < 0) { e.wait = rand(...ASH.quiet); e.t = ASH.blast; const d = hypot(P.pos.x - v.x, P.pos.z - v.z); snd.thunder(d < 1500 ? .9 : .45, min(4, d / 900)); if (mode === 'play') { shake = max(shake, d < 1500 ? .5 : .18); rumble(.5, .2, 700); hint('rumble', 'Smoking Hill rumbles', 400); } }
  const hot = e.t / ASH.blast, f = 1 + .12 * sin(G.uTime.value * 3.1) + .08 * sin(G.uTime.value * 7.7); e.s.material.opacity = clamp((.25 + .6 * (1 - light) + .5 * hot) * f); e.s.scale.setScalar((430 + 260 * hot) * f);
  if (Math.random() < dt * ASH.flakes * fall) { const a = rand(TAU), d = 3 + rand(22); dust.puff(c.x + cos(a) * d + wind.x, c.y + rand(1, 8), c.z + sin(a) * d + wind.z, 1, { v: .5, up: -1.6, size: rand(.05, .13), life: 6, a: .85, col: ashC, dry: 1 }); }
}
