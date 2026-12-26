"""Headless play-test. Needs Node, Python with playwright, and Chrome or Chromium.

    from playtest import play
    play([('js', "api.newLife(); sim(60); st()"), ('shot', '/tmp/a.png')])

The page is paused: sim(n, dt) advances n steps, K('KeyW', 'Space') holds exactly those keys, st() reports the
player, fly(x, z, y, yaw) puts it in the air. A step that draws must call draw(.03) before a screenshot.
After api.travel() use ('reload', script): it waits for the new valley, then runs the script.
Everything listed in build.mjs under --test is a global. Returns a list of page errors; it must be empty.
"""
import json, os, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HELP = """window.sim=(n,dt=.0333)=>{for(let i=0;i<n;i++)tick(dt)};
window.K=(...k)=>{for(const q of k)if(!keys[q])hits.add(q);for(const q in keys)keys[q]=false;for(const q of k)keys[q]=true};
window.st=()=>({page:api.mode,mode:P.mode,x:+P.pos.x.toFixed(0),z:+P.pos.z.toFixed(0),up:+(P.agl||0).toFixed(1),speed:+(P.V||0).toFixed(1),hp:+P.hp.toFixed(0),food:+P.food.toFixed(0),water:+P.water.toFixed(0),stamina:+P.stam.toFixed(0),span:+span().toFixed(1),goal:P.goal});
window.fly=(x,z,y,yaw)=>{P.mode='air';api.me.air=1;P.pos.set(x,y,z);P.yaw=yaw;P.vel.set(Math.sin(yaw)*17,0,Math.cos(yaw)*17);api.cam(yaw,-.12)};1"""

def play(steps, w=1280, h=720, touch=False, quiet=False):
    html = os.path.join(tempfile.mkdtemp(), 'test.html')
    subprocess.run(['node', os.path.join(ROOT, 'build.mjs'), '--test', html], check=True, stdout=subprocess.DEVNULL)
    exe = next((p for p in map(shutil.which, ['google-chrome', 'chromium', 'chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) if p), None)
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, offline=True).new_page()
        pg.on('pageerror', lambda e: errors.append(f'{e} {(e.stack or "")[:500]}'))
        pg.on('console', lambda m: m.type == 'error' and errors.append(m.text[:800]))
        pg.goto('file://' + html); pg.wait_for_function('window.api', timeout=120000); pg.evaluate(HELP)
        for kind, arg in steps:
            t = time.time()
            try:
                if kind == 'js': r = json.dumps(pg.evaluate(arg)); quiet or print(' '.join(arg.split())[:70], '=>', r[:1500])
                elif kind == 'reload': pg.wait_for_function('!window.st', timeout=60000); pg.wait_for_function('window.api', timeout=120000); pg.evaluate(HELP); arg and pg.evaluate(arg)
                else: pg.screenshot(path=arg, timeout=120000); quiet or print('saved', arg, f'{time.time() - t:.1f}s')
            except Exception as e: errors.append(f'{arg[:80]}: {str(e)[:500]}')
        b.close()
    return errors

# Run directly for a smoke test of the main loop of the game.
SMOKE = [
    ('js', "api.newLife();P.invul=1e9;sim(60);st()"),
    ('js', "K('KeyW');sim(90);K();st()"),
    ('js', "const bad=[];for(const h of Object.values(HERDS))for(const r of h.list){const d=r.body||r;if(!d.pose)continue;d.pose(.03);let low=9;for(let i=1;i<d.f.P.length;i+=3)low=Math.min(low,d.f.P[i]);if(!(low<.3*d.c.legs[0].y))bad.push(d.kind)}if(bad.length)throw new Error('no feet on the ground: '+bad);'every animal has legs'"),
    ('js', "const g=P.grow,x=P.pos.clone(),N=NESTS.isle;P.mate=1;P.mateQ=peers.find(q=>q.sex!==P.sex);P.pos.set(N.x,heightAt(N.x,N.z)+2,N.z);layEggs();sim(120);const n=api.nest?.eggs;P.mate=0;P.mateQ=null;api.embody();P.pos.copy(x);if(n!==6)throw new Error('no eggs: '+n);'six eggs'"),
    ('js', "P.pos.set(PLACES.dance.x,2,PLACES.dance.z);sim(20);K('Space');sim(120);const a=st();K();sim(150);[a,st()]"),
    ('js', "['map','book','test','how','pause','binds'].map(p=>{api.openPanel(p);const m=api.mode;api.closePanel();if(api.mode==='panel')api.closePanel();return p+':'+m})"),
    ('js', "P.mode='ground';P.hour=12;for(let i=0;i<8;i++){P.hour=(P.hour+3)%24;sim(40,.05)}draw(.03);st()"),
    ('js', "weather.kind=1;weather.storm=1;weather.next=99;fly(0,0,120,.9);sim(90);draw(.03);st()"),
    ('js', "api.save();P.invul=0;P.hp=1;P.food=0;P.water=0;sim(60);api.mode"),
]
if __name__ == '__main__':
    e = play(SMOKE); print('ERRORS' if e else 'no errors', *e, sep='\n'); sys.exit(bool(e))
