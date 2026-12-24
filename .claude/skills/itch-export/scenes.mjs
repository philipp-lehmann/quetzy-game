// Scenes that only the itch.io page needs. The others come from tools/screenshots.py, by name.
const type = (css, text) => `document.querySelectorAll('.itch').forEach(e=>e.remove());{const d=document.createElement('div');d.className='itch';d.style.cssText=${JSON.stringify('position:fixed;inset:0;z-index:99;pointer-events:none;' + css)};d.innerHTML=${JSON.stringify(text)};document.body.append(d)}`;
const bare = "for(const id of ['title','hud','say'])document.getElementById(id).style.display='none';";
// the banked glide of the title screen, seen by a camera of our own. a: angle around the animal, d: distance, h: camera height, f: field of view, up and side: where it looks
const glide = ({ a, d, h, f, up, side = 0 }) => `for(let i=0;i<90;i++)tick(.03);{const p=P.pos,a=P.yaw+${a},c=Math.cos(a),s=Math.sin(a),v=[p.x+s*${d}+c*${side},p.y+${h},p.z+c*${d}-s*${side},p.x+c*${side},p.y+${up},p.z-s*${side},${f}];look(...v);look(...v)}1`;
const h1 = 'font:300 1em/1 Jost;text-transform:uppercase;letter-spacing:.14em;margin-right:-.14em;color:#46284a';

export const cover = { size: [630, 500, 2], js: bare + type('background:linear-gradient(#fbe6d4e6,#fbe6d480 34%,#fbe6d400 56%),linear-gradient(#5e3a5c00 72%,#5e3a5ccc);display:flex;flex-direction:column;align-items:center;padding-top:28px;font-size:84px', `<div style="${h1}">Quetzal’s</div><div style="${h1}">Quest</div>`) + glide({ a: 2.15, d: 13.5, h: -.5, f: 50, up: 2.7, side: .4 }) };
export const banner = { size: [1920, 480, 1], js: bare + type('background:linear-gradient(90deg,#fbe6d4e6,#fbe6d480 45%,#fbe6d400 65%);display:flex;align-items:center;padding-left:90px;font-size:112px', `<div style="${h1}">Quetzal’s<br>Quest</div>`) + glide({ a: 2.15, d: 18, h: -.5, f: 36, up: .6, side: -9 }) };
// only the head, against the sky
export const icon = { size: [512, 512, 1], js: bare + "for(let i=0;i<90;i++)tick(.03);scene.updateMatrixWorld(true);{const m=api.me.head.matrixWorld.elements,n=Math.hypot(m[8],m[9],m[10]),k=.12,x=m[12]+m[8]/n*k,y=m[13]+m[9]/n*k+.12,z=m[14]+m[10]/n*k,a=Math.atan2(m[8],m[10])+1.05,v=[x+Math.sin(a)*6,y-.9,z+Math.cos(a)*6,x,y,z,19];look(...v);look(...v)}1" };

// screenshots in the order of the page: a name from tools/screenshots.py, or a scene of its own
export const shots = ['soaring', 'hunting', 'tyrannosaurus', 'dance', 'nest',
  { name: 'drylands', climate: 'dry', gen: 4, js: "hudOn(0);P.hour=15.5;fly(PLACES.start.x-250,PLACES.start.z-150,120,1.9);for(let i=0;i<70;i++){P.stam=88;tick(.03)}quiet();const p=P.pos,a=P.yaw+2.7;look(p.x+Math.sin(a)*14,p.y+4,p.z+Math.cos(a)*14,p.x+Math.sin(P.yaw)*8,p.y-2.2,p.z+Math.cos(P.yaw)*8,62)" },
  { name: 'ash', climate: 'ash', gen: 5, js: "hudOn(0);P.hour=16.6;const V=PLACES.volcano;fly(V.x+1000,V.z+1700,430,Math.PI+.53);for(let i=0;i<60;i++){P.stam=88;tick(.03)}quiet();const p=P.pos,a=P.yaw+2.75;look(p.x+Math.sin(a)*15,p.y+2.5,p.z+Math.cos(a)*15,p.x+Math.sin(P.yaw)*8,p.y+1.6,p.z+Math.cos(P.yaw)*8,58)" }];
