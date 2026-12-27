"""Retakes the pictures in docs/screenshots for the README. Needs the same tools as playtest.py, plus Pillow.

    python3 tools/screenshots.py
"""
import os, sys, tempfile
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playtest import play, ROOT
OUT, TMP = os.path.join(ROOT, 'docs', 'screenshots'), tempfile.mkdtemp()
shots = []
ONLY = sys.argv[1:]  # name one or more pictures to retake only those
def shot(name): shots.append(name); return ('shot', os.path.join(TMP, name + '.png'))
def js(s): return ('js', '(()=>{' + s + '})()')
wait = lambda ms: ('js', f'new Promise(r=>setTimeout(()=>r(1),{ms}))')
pictures = ('js', "new Promise(r=>{const w=()=>document.querySelectorAll('#bookpage canvas').length>=20?setTimeout(()=>r(1),900):setTimeout(w,150);w()})")
HELP = """window.hudOn=v=>{document.getElementById('hud').style.opacity=v?'':0};
window.run=(n,s=.03)=>{for(let i=0;i<n;i++)tick(s)};window.ground=(x,z)=>Math.max(heightAt(x,z),0);
window.look=(x,y,z,tx,ty,tz,f=50)=>{for(let i=0;i<3;i++){camera.fov=f;camera.updateProjectionMatrix();camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);draw(.02)}};
window.orbit=(p,dist,h,a,up,f)=>{const g=ground(p.x,p.z),x=p.x+Math.sin(a)*dist,z=p.z+Math.cos(a)*dist;look(x,Math.max(ground(x,z)+.6,g+h),z,p.x,g+up,p.z,f)};
window.stand=(x,z,yaw)=>{P.mode='ground';P.gs=0;P.vel.set(0,0,0);P.pos.set(x,ground(x,z)+2.15*kOf(),z);P.yaw=yaw};
window.close1=()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('.panel:not([hidden]) [data-close]')][0];if(b)b.click()}};
window.menu=(id,hour)=>{close1();P.hour=hour;run(3);P.hour=hour;const page={finds:'Animals',notes:'Notes'}[id];if(page){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'}));document.getElementById('book-'+page).click()}else api.openPanel(id);run(30);for(let i=0;i<4;i++)draw(.5);document.activeElement.blur()};
window.adultLife=()=>{api.newLife(1,{sex:'m',crest:'#e8412c',body:'#4f5b6c'});P.grow=1;P.invul=1e9;P.rest=100;run(2);quiet()};window.quiet=()=>{document.getElementById('say').className='';hudOn(0)};1"""
steps = [wait(2600), ('js', "draw(.03);1"), shot('title'), ('js', HELP),
  js("adultLife();hudOn(0);P.hour=9.8;fly(-420,-420,95,.75);for(let i=0;i<70;i++){P.stam=88;tick(.03)}const p=P.pos,a=P.yaw+2.5;look(p.x+Math.sin(a)*13,p.y+3.2,p.z+Math.cos(a)*13,p.x+Math.sin(P.yaw)*5,p.y-1.2,p.z+Math.cos(P.yaw)*5,60)"), wait(700), shot('soaring'),
  js("adultLife();P.hour=9.6;const r=rexes.find(r=>!r.kill),X=PLACES.dance.x+12,Z=PLACES.dance.z,a=-.15;for(const o of peers){o.mode='air';o.t=99;o.pos.set(X+900,300,Z)}r.mode='roam';r.cool=99;P.pos.set(X+400,200,Z);run(5);r.pos.set(X,ground(X,Z),Z);r.yaw=-1.1;r.v=0;stand(X+Math.sin(a)*26,Z+Math.cos(a)*26,a+Math.PI);api.cam(a+Math.PI,0);run(2);orbit(r.pos,14,1.2,r.yaw+.95,2.7,45)"), wait(700), shot('tyrannosaurus'),
  js("adultLife();P.hour=8.6;const r=toros[0];P.pos.set(r.pos.x+60,120,r.pos.z);run(30);orbit(r.pos,13,1.5,r.yaw+.7,1.6,48)"), wait(700), shot('torosaurus'),
  js("adultLife();P.hour=8.2;const q=peers.find(q=>q.sex==='f'),X=PLACES.dance.x,Z=PLACES.dance.z;rexes.forEach((o,i)=>o.pos.set(X+900+i*60,0,Z));for(const o of peers)if(o!==q){o.mode='air';o.t=99;o.pos.set(X+900,300,Z)}q.mode='ground';q.site='dance';q.t=99;q.coy=0;q.pos.set(X,ground(X,Z)+2,Z);stand(X+6.5,Z,-Math.PI/2);K();run(20);K('KeyE');run(1);K();run(66);const x=(q.pos.x+P.pos.x)/2,z=(q.pos.z+P.pos.z)/2,g=ground(x,z);look(x-1.5,g+1.5,z+11,x,g+2.5,z,48)"), wait(700), shot('dance'),
  js("adultLife();const q=peers.find(q=>q.sex==='f'),X=PLACES.isle.x,Z=PLACES.isle.z;q.mated=1;P.mate=1;P.mateQ=q;P.hour=10.5;q.mode='ground';q.site='isle';q.pos.set(X+3,ground(X+3,Z)+2,Z+4);stand(X,Z,0);run(5);api.layEggs();const n=api.nest;P.pos.x=n.x-5;P.pos.z=n.z-3;P.yaw=.5;n.next=0;const near=()=>raiders.find(r=>!(r.flee>0)&&Math.hypot(r.pos.x-n.x,r.pos.z-n.z)<14);for(let k=0;k<1200&&!near();k++){if(!raiders.length)n.next=0;tick(.0333)}quiet();const r=(near()||raiders[0]||q).pos,a=Math.atan2(r.x-n.x,r.z-n.z),x=n.x+Math.sin(a)*3,z=n.z+Math.cos(a)*3,b=a+2.5,g=ground(x,z);stand(n.x+Math.sin(b+2)*4.5,n.z+Math.cos(b+2)*4.5,b-1.2);run(2);quiet();look(x+Math.sin(b)*12,g+3.4,z+Math.cos(b)*12,x,g+1.2,z,55);window.dbg=[r.x-n.x,r.z-n.z,raiders.map(r=>[r.flee,Math.hypot(r.pos.x-n.x,r.pos.z-n.z)]),n.eggs]"), wait(700), shot('nest'),
  js("api.newLife(1,{sex:'m',crest:'#e8412c',body:'#4f5b6c'});P.invul=1e9;P.hour=10;for(let i=0;i<200;i++){P.food=70;P.water=80;tick(.0333)}document.getElementById('say').className='';P.goal=1;const c=critters.filter(c=>!c.gone&&['lizard','mammal','turtle','crab'].includes(c.kind)).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0],a=2.2;c.v=0;c.t=9;stand(c.pos.x-Math.sin(a)*3.4,c.pos.z-Math.cos(a)*3.4,a);api.cam(a-.4,-.1);K('KeyC');for(let i=0;i<30;i++){tick(.0333);api.cam(a-.4,-.1)}K();hudOn(1);for(let i=0;i<3;i++)draw(.02)"), wait(2600), shot('hunting'),
  js("adultLife();hudOn(1);for(const id of ['kin','rex','toro','croc','fish','mammal','p-arau','p-jav','p-palm','p-ground','l-start','l-dance','l-lake','l-isle','l-needle','l-volcano','e-catch','e-flight','e-warm','e-mate','e-track'])find(id,1);for(const id of ['alamo','troo','lizard','p-fern','l-bad'])everFound.add(id);for(const n of ['walk','rex','toro','kin','sexes','nest','soar','launch','dung'])api.notes.add(n);for(let i=0;i<24;i++){fly(-2700+(i%8)*780,-2500+Math.floor(i/8)*1500,430,.8);run(3,.05)}Object.keys(PLACES).forEach(k=>P.seen.add(k));fly(-420,-420,95,.75);P.stam=90;P.hour=17.4;run(40);menu('finds',17.4)"), pictures, shot('accomplishments'),
  js("menu('map',13)"), wait(900), shot('map'), js("menu('notes',7)"), wait(900), shot('field-notes'), js("menu('pause',21.5)"), wait(900), shot('night'),
  # situations from the test menu, see src/59-scenes.js
  js("adultLife();startScene('eyes');quiet();P.invul=1e9;run(30);const c=P.yaw;api.cam(c-.25,-.03);for(let i=0;i<30;i++)tick(.03);quiet();const l=[...troos.filter(r=>r.pos.distanceTo(P.pos)<60),...raiders].slice(0,5);l.forEach((r,i)=>{const a=c+[-.5,.12,.34,-.2,.55][i],d=[10,9,14,16,11][i];r.pos.set(P.pos.x+Math.sin(a)*d,0,P.pos.z+Math.cos(a)*d);r.pos.y=heightAt(r.pos.x,r.pos.z);r.yaw=Math.atan2(camera.position.x-r.pos.x,camera.position.z-r.pos.z)-.35;r.v=0;r.ny=0;r.np=.1;r.was=r.feet=null;r.posed=0;r.wink=5;r.step(.016)});l.forEach(r=>r.g.updateMatrixWorld(true));stepEyes(.01);for(let i=0;i<3;i++)draw(.02)"), wait(700), shot('eyes'),
  js("adultLife();startScene('horns');quiet();P.invul=1e9;const r=rexes.find(r=>r.mode==='charge'),l=toros.filter(o=>o.k>.7).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos)),t=l[0],{x,z}=t.pos,put1=(o,X,Z,yaw)=>{o.pos.set(X,ground(X,Z),Z);o.yaw=yaw;o.v=0;o.was=o.feet=null;o.posed=0};stand(x-9,z-26,0);put1(t,x,z,Math.PI/2);put1(r,x+9.5,z,-Math.PI/2);l.slice(1).forEach((o,i)=>put1(o,x-6+i*13,z-22,1));r.mode='charge';r.t=9;t.foe=r;t.brace=9;for(let i=0;i<14;i++)tick(.02);t.pos.x=x;r.pos.x=x+9.5;t.np=-.35;r.jawA=.7;r.np=-.1;t.step(.001);r.step(.001);look(x+4.5,ground(x+4.5,z+15)+1.7,z+15,x+4.5,ground(x,z)+2.6,z,50)"), wait(700), shot('horns'),
  js("adultLife();P.hour=9;const l=ducks.list,c=l[Math.floor(l.length/2)].pos;P.pos.set(c.x+90,ground(c.x+90,c.z)+60,c.z);run(20);const n=l.slice().sort((a,b)=>a.pos.distanceTo(c)-b.pos.distanceTo(c))[3].pos;orbit(n,24,5,2.2,1.5,55)"), wait(700), shot('herd'),
  js("adultLife();startScene('fall');P.hour=9.5;quiet();run(30);quiet();const f=falls[0],a=Math.atan2(P.pos.x-f.x,P.pos.z-f.z);api.cam(a+Math.PI-.3,.02);for(let i=0;i<40;i++)tick(.03);quiet();for(let i=0;i<3;i++)draw(.02)"), wait(700), shot('waterfall'),
  js("adultLife();P.hour=14;hudOn(1);menu('test',14)"), wait(900), shot('scenes')]
# The climates: one valley number that works in all of them, seen from the same spot. In the ash years you look at the mountain
for climate, name, hour in [('wet', 'wet', 10.5), ('green', 'green', 10.5), ('drought', 'drought', 10.5), ('dry', 'dry', 10.5), ('ash', 'ash', 10.5), ('wet', 'mist', 7)]:
    steps += [js("close1();api.newLife(1,{sex:'m'});api.travel(1,10,'start','','" + climate + "')"), ('reload', HELP),
      js("for(let i=0;i<3000&&api.mode!=='play';i++)tick(.05);adultLife();P.hour=%s;fly(-1000,-100,150,ember?Math.atan2(PLACES.volcano.x+1000,PLACES.volcano.z+100)+.12:1.75);for(let i=0;i<60;i++){P.stam=88;tick(.03)}P.hour=%s;tick(.03);const p=P.pos,a=P.yaw+2.75;look(p.x+Math.sin(a)*19,p.y+5.5,p.z+Math.cos(a)*19,p.x+Math.sin(P.yaw)*24,p.y+(ember?5:-6),p.z+Math.cos(P.yaw)*24,60)" % (hour, hour)), wait(700), shot('climate-' + name)]
if __name__ == '__main__':
    if ONLY:
        keep, part = [], []
        for s in steps[3:]:
            part.append(s)
            if s[0] == 'shot':
                if os.path.basename(s[1])[:-4] in ONLY: keep += part
                part = []
        steps, shots = steps[:2] + ([steps[2]] if 'title' in ONLY else []) + [steps[3]] + [s for s in keep if s is not steps[3]], ONLY
    errors = play(steps, w=1440, h=810, quiet=True); os.makedirs(OUT, exist_ok=True)
    for n in shots: Image.open(os.path.join(TMP, n + '.png')).convert('RGB').save(os.path.join(OUT, n + '.jpg'), quality=86, optimize=True, progressive=True)
    print('\n'.join(errors) or f'{len(shots)} pictures in docs/screenshots')
