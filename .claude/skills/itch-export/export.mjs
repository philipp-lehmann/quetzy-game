// Exports the itch.io assets to export/itch. See SKILL.md. Usage: node export.mjs [zip] [cover] [banner] [icon] [shots]
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as scenes from './scenes.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../../..'), OUT = join(ROOT, 'export/itch'), TMP = mkdtempSync(join(tmpdir(), 'itch-'));
const ALL = ['zip', 'cover', 'banner', 'icon', 'shots'], want = process.argv.slice(2), parts = want.length ? want : ALL, problems = [];
for (const p of parts) if (!ALL.includes(p)) { console.error(`Unknown part "${p}". Use: ${ALL.join(', ')}`); process.exit(1); }
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/opt/pw-browsers/chromium'].find(p => p && existsSync(p));
if (!CHROME) { console.error('Chrome not found. Set CHROME to its path.'); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms)), node = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });

/* one Chrome of its own, driven over its debugging port */
async function browser(label) {
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + mkdtempSync(join(TMP, 'profile-')), '--no-first-run', '--hide-scrollbars', '--mute-audio', 'about:blank']);
  const base = await new Promise((ok, no) => { let s = ''; p.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/([^/]+)\//); if (m) ok(m[1]); }); p.on('exit', () => no(new Error('Chrome did not start: ' + s.slice(-300)))); });
  const page = (await (await fetch(`http://${base}/json`)).json()).find(t => t.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map(), contexts = [], requests = [], bad = m => problems.push(`${label}: ${m}`);
  ws.onmessage = e => {
    const m = JSON.parse(e.data), q = m.params; if (m.id) { wait.get(m.id)(m); wait.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') bad(q.exceptionDetails.exception?.description || q.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && q.type === 'error') bad(JSON.stringify(q.args).slice(0, 400));
    if (m.method === 'Runtime.executionContextCreated') contexts.push(q.context); if (m.method === 'Network.requestWillBeSent') requests.push(q.request.url);
  };
  const cmd = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression, contextId) => { const m = await cmd('Runtime.evaluate', { expression, contextId, awaitPromise: true, returnByValue: true, userGesture: true }), x = m.result?.exceptionDetails; if (x) { bad(`${expression.slice(0, 60)}: ${x.exception?.description || x.text}`); return; } return m.result?.result?.value; };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Network.enable');
  return { cmd, js, bad, contexts, requests,
    size: (width, height, deviceScaleFactor = 1) => cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }),
    until: async (test, s = 60) => { for (let i = 0; i < s * 5; i++) { if (await test()) return true; await sleep(200); } bad('waited too long'); return false; },
    shot: async file => { const m = await cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(file, Buffer.from(m.result.data, 'base64')); },
    close: async () => { cmd('Browser.close'); await Promise.race([new Promise(r => p.on('exit', r)), sleep(3000)]); p.kill(); } };
}

/* the paused test copy of the game, with the helpers of the two python tools */
const py = f => readFileSync(join(ROOT, 'tools', f), 'utf8'), help = f => py(f).match(/HELP = """([\s\S]*?)"""/)[1], TEST = join(TMP, 'test.html');
const shared = Object.fromEntries([...py('screenshots.py').matchAll(/js\("([^"]*)"\), wait\((\d+)\), shot\('([\w-]+)'\)/g)].map(m => [m[3], { js: m[1], wait: +m[2] }]));
async function game(label, [w, h, k = 1]) {
  const b = await browser(label), started = () => b.js("!window.stale&&!!window.api&&document.querySelector('#loading').hidden"), helpers = async () => { await b.js(help('playtest.py')); await b.js(help('screenshots.py')); };
  await b.size(w, h, k); await b.cmd('Page.navigate', { url: pathToFileURL(TEST).href }); await b.until(started); await sleep(700); await helpers();
  b.climate = async (id, gen) => { await b.js(`adultLife();P.gen=${gen};window.stale=1;api.tryClimate('${id}');1`); await sleep(500); await b.until(async () => { try { return await started(); } catch { return false; } }); await sleep(500); await helpers(); await b.js('P.invul=1e9;P.rest=100;run(2);quiet();1'); };
  return b;
}
async function art(name) { const s = scenes[name], b = await game(name, s.size); await b.js(s.js); await b.js('document.fonts.ready.then(()=>1)'); await sleep(300); await b.shot(join(OUT, name === 'cover' ? 'cover@2x.png' : name + '.png')); await b.close(); }

async function shots(list, label) {
  if (!list.length) return; const b = await game(label, [1920, 1080]);
  for (const s of list) {
    const scene = s.js ? s : shared[s.name]; if (!scene) { b.bad(`no scene "${s.name}" in tools/screenshots.py`); continue; }
    if (s.climate) { await b.climate(s.climate, s.gen); const c = await b.js('api.climate'); if (c !== s.climate) b.bad(`expected climate ${s.climate}, got ${c}`); }
    await b.js(`(()=>{${scene.js}})()`); await sleep(scene.wait || 600); await b.js("document.querySelectorAll('#hud *').forEach(e=>{if(!e.children.length||e.querySelector('b,kbd'))if(/^First time/.test(e.textContent.trim()))e.style.visibility='hidden'});1"); await b.shot(join(OUT, 'screenshots', `${String(s.n).padStart(2, '0')}-${s.name}.png`));
  }
  await b.close();
}

/* the zip, and a test of it in an iframe from another port, as on itch.io */
async function zip() {
  const dir = join(TMP, 'zip'), file = join(OUT, 'quetzals-quest.zip'); mkdirSync(join(dir, 'licences'), { recursive: true });
  copyFileSync(join(ROOT, 'index.html'), join(dir, 'index.html')); for (const f of ['three-license.txt', 'jost-license.txt']) copyFileSync(join(ROOT, 'vendor', f), join(dir, 'licences', f));
  rmSync(file, { force: true }); execFileSync('zip', ['-q', '-X', '-9', '-r', file, 'index.html', 'licences'], { cwd: dir });
  const un = join(TMP, 'unzipped'); mkdirSync(un); execFileSync('unzip', ['-q', file, '-d', un]); if (!existsSync(join(un, 'index.html'))) problems.push('zip: index.html is not at the top level');
  const serve = body => new Promise(r => { const s = createServer((q, a) => { const x = body(q.url); a.writeHead(x ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); a.end(x || ''); }).listen(0, '127.0.0.1', () => r(s)); });
  const inner = await serve(u => u.split('?')[0] === '/index.html' && readFileSync(join(un, 'index.html'))), port = inner.address().port;
  const outer = await serve(u => u === '/' && `<body style="margin:0"><iframe src="http://127.0.0.1:${port}/index.html" allow="autoplay; fullscreen; gamepad" style="border:0;width:100vw;height:100vh"></iframe>`), b = await browser('zip');
  await b.size(1280, 720); await b.cmd('Page.navigate', { url: `http://127.0.0.1:${outer.address().port}/` });
  const inside = x => { const c = b.contexts.findLast(c => c.origin === `http://127.0.0.1:${port}` && c.auxData?.isDefault); return c ? b.js(x, c.id) : false; };
  const up = await b.until(() => inside("!!document.querySelector('#loading')&&document.querySelector('#loading').hidden&&!document.querySelector('#go').hidden"));
  if (up) { // begin a life, choose the first animal, and see whether the valley is really there
    await inside("document.querySelector('#b-new').click();1"); await sleep(900); await inside("[...document.querySelectorAll('.panel:not([hidden]) button')].find(b=>/Female/.test(b.textContent))?.click();1"); await sleep(2500); await b.shot(join(TMP, 'zip-test.png'));
    if (!await inside("document.querySelector('#title').hidden&&[...document.querySelectorAll('.panel')].every(p=>p.hidden)&&/Wingspan/.test(document.querySelector('#hud').innerText)")) b.bad('no life began after "Begin a life"');
  }
  const away = b.requests.filter(u => /^(https?|wss?):/.test(u) && !u.startsWith('http://127.0.0.1:')); if (away.length) b.bad('asks the internet for ' + away.join(', '));
  await b.close(); inner.close(); outer.close(); return up;
}

mkdirSync(join(OUT, 'screenshots'), { recursive: true }); writeFileSync(join(ROOT, 'export/.gitignore'), '*\n');
node('build.mjs'); if (parts.some(p => p !== 'zip')) node('build.mjs', '--test', TEST);
copyFileSync(join(HERE, 'page.html'), join(OUT, 'description.html')); copyFileSync(join(HERE, 'page.md'), join(OUT, 'page.md'));
const list = scenes.shots.map((s, i) => ({ ...(typeof s === 'string' ? { name: s } : s), n: i + 1 })), near = list.filter(s => !s.climate), far = list.filter(s => s.climate);
if (parts.includes('shots')) for (const f of readdirSync(join(OUT, 'screenshots'))) if (/^\d\d-[\w-]+\.png$/.test(f)) rmSync(join(OUT, 'screenshots', f)); // only our own numbered pictures
const jobs = [parts.includes('shots') && (() => shots(near, 'shots')), parts.includes('shots') && (() => shots(far, 'climates')), parts.includes('zip') && zip, ...['cover', 'banner', 'icon'].filter(p => parts.includes(p)).map(p => () => art(p))].filter(Boolean);
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { problems.push(String(e.stack || e)); } } })); // three browsers at a time

const resize = (from, to, w, h) => { try { execFileSync('sips', ['-z', h, w, join(OUT, from), '--out', join(OUT, to)], { stdio: 'ignore' }); } catch { try { execFileSync('magick', [join(OUT, from), '-resize', `${w}x${h}!`, join(OUT, to)]); } catch { problems.push(`could not make ${to}: needs sips or ImageMagick`); } } };
if (parts.includes('cover')) resize('cover@2x.png', 'cover.png', 630, 500); if (parts.includes('icon')) for (const s of [128, 32]) resize('icon.png', `icon-${s}.png`, s, s);
const show = (d, pre = '') => { for (const f of readdirSync(d).sort()) { const p = join(d, f), s = statSync(p); s.isDirectory() ? show(p, pre + f + '/') : console.log(`${(s.size / 1024).toFixed(0).padStart(6)} KB  ${pre}${f}`); } };
show(OUT); console.log(problems.length ? 'PROBLEMS\n' + problems.join('\n') : parts.includes('zip') ? 'No problems. The zip starts in an iframe and asks for nothing from the internet.' : 'No problems.');
if (process.env.KEEP) console.log('Kept: ' + TMP); else rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); process.exit(+!!problems.length);
