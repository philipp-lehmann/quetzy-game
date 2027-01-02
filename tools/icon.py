"""Draws desktop/icon.png: the game's own model, stalking in front of a low sun. Needs the same tools as playtest.py.

    python3 tools/icon.py
"""
import base64, os, shutil, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'desktop', 'icon.png')
DRAW = """() => {
  ART.w = ART.h = 2048;
  const bird = shoot(() => {
    const q = new Quetz({ sex: 'm', crest: '#e8412c', body: '#4f5b6c' }), turn = new THREE.Group();
    Object.assign(q, { tm: 1.3, stoop: .8, wamp: .6, wph: .4 }); for (let i = 0; i < 3; i++) q.pose(.016);
    turn.add(q.g); turn.rotation.y = 2; return [turn, () => q.dispose()];
  });
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = 824; c.width = c.height = 1024; // the margin macOS wants around an icon
  g.translate(100, 100); g.beginPath(); g.roundRect(0, 0, W, W, 185); g.clip();
  const sky = g.createLinearGradient(0, 0, 0, W); [[0, '#5e3a5c'], [.52, '#d9736a'], [1, '#f2c678']].forEach(s => sky.addColorStop(...s)); g.fillStyle = sky; g.fillRect(0, 0, W, W);
  g.fillStyle = '#fff1c8'; g.beginPath(); g.arc(.56 * W, .42 * W, .31 * W, 0, 7); g.fill();
  g.fillStyle = '#3e2242'; g.beginPath(); g.moveTo(0, .79 * W); g.quadraticCurveTo(.5 * W, .755 * W, W, .79 * W); g.lineTo(W, W); g.lineTo(0, W); g.fill();
  const d = bird.getContext('2d').getImageData(0, 0, 2048, 2048).data; let x0 = 2048, x1 = 0, y0 = 2048, y1 = 0;
  for (let y = 0; y < 2048; y++) for (let x = 0; x < 2048; x++) if (d[(y * 2048 + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = .86 * W / (x1 - x0); g.imageSmoothingQuality = 'high'; g.drawImage(bird, x0, y0, x1 - x0, y1 - y0, .07 * W, .17 * W, .86 * W, (y1 - y0) * k);
  return c.toDataURL('image/png').split(',')[1];
}"""
html = os.path.join(tempfile.mkdtemp(), 'icon.html')
subprocess.run(['node', os.path.join(ROOT, 'build.mjs'), '--test', html], check=True, stdout=subprocess.DEVNULL)
exe = next((p for p in map(shutil.which, ['google-chrome', 'chromium', 'chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) if p), None)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    page = b.new_page(); page.goto('file://' + html); page.wait_for_function('window.api', timeout=120000)
    open(OUT, 'wb').write(base64.b64decode(page.evaluate(DRAW))); b.close()
print('saved', OUT)
