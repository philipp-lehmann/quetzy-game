/* ───────── Eyes in the dark ─────────
   At night the eyes of hunters throw back what light there is: crocodilians red, as they really do, troodontids and raptors golden and tyrannosaurs a faint orange, which are guesses. You see an eye only while it looks your way, and never one that is asleep or dead.
   Plant-eaters stay dark, so that a glow always means: careful. dark: daylight between which they fade in, from nothing to full. size: metres across. least: the same for every metre of distance, so that they still show from afar. far: metres over which they fade out. blink: seconds between two blinks. reach: metres up to which you see well at night. From up high it is further. */
const SHINE = { dark: [.42, .2], size: .2, least: .0125, far: [90, 170], reach: 110, blink: [2.5, 7] };
/* at: where the right eye sits on the head. out: the way it looks. core, glow: colours. wide: how far round you still see it. size, most: larger or fainter than the others. Another animal needs nothing but a row here and a place in the list in stepEyes */
const EYES = { troo: { at: [.068, .024, .068], out: [.75, .05, .65], core: '#ffe9a6', glow: '#e8a83c', wide: 0 }, croc: { at: [.1, .135, .09], out: [.6, .35, .7], core: '#ff8f5a', glow: '#f03a14', wide: -.35 },
  sauro: { at: [.07, .032, .058], out: [.75, .05, .65], core: '#ffe9a6', glow: '#e8a83c', wide: 0 }, rex: { at: [.35, .28, .39], out: [.6, .02, .8], core: '#ffd9a0', glow: '#d9762b', wide: 0, size: 2.2, most: .5 } };
EYES.rexy = { ...EYES.rex, size: 1.5 }; // the young one has the same head, only smaller
const shineMap = (core, glow) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(.2, core); r.addColorStop(.38, glow + '66'); r.addColorStop(1, glow + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
const shining = new Set();
function addShine(r) {
  const G1 = EYES[r.kind], map = G1.map ||= shineMap(G1.core, G1.glow);
  r.shine = [-1, 1].map(s => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 })); e.position.set(s * G1.at[0], G1.at[1], G1.at[2]); e.renderOrder = 5; /* after the water */ e.visible = false; r.head.add(e); return e; }); r.wink = rand(...SHINE.blink);
}
const eyeOut = V3(), eyeAt = V3(), toCam = V3();
function stepEyes(dt) {
  { const p = camera.position; G.uReach.value = SHINE.reach + 5 * max(0, p.y - max(0, heightAt(p.x, p.z)) - 4); }
  const dark = smooth(...SHINE.dark, light), all = dark > 0 ? [...troos, ...raiders, ...crocs, ...raptors, ...rexes] : [];
  for (const r of shining) if (!all.includes(r)) { for (const e of r.shine) e.visible = false; shining.delete(r); }
  for (const r of all) {
    const G1 = EYES[r.kind]; if (!G1) continue; if (!r.shine) addShine(r); shining.add(r); if ((r.wink -= dt) < 0) r.wink = rand(...SHINE.blink);
    const awake = !r.dead && !(r.doze > .3) && !(r.nap > 0) && r.wink > .13; r.shine.forEach((e, i) => {
      e.visible = false; if (!awake) return; eyeAt.copy(e.position).applyMatrix4(r.head.matrixWorld); toCam.copy(camera.position).sub(eyeAt); const d = toCam.length(); if (d > SHINE.far[1]) return;
      eyeOut.set(i ? G1.out[0] : -G1.out[0], G1.out[1], G1.out[2]).transformDirection(r.head.matrixWorld); const a = dark * (G1.most || 1) * smooth(G1.wide, G1.wide + .45, eyeOut.dot(toCam) / d) * smooth(SHINE.far[1], SHINE.far[0], d); if (a < .02) return;
      e.visible = true; e.material.opacity = a; e.scale.setScalar(max(SHINE.size * (G1.size || 1), d * SHINE.least * (r.stalk ? 1.7 : 1)) / r.k);
    });
  }
}
