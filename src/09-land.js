/* ───────── The land, made ahead ─────────
   Working out a valley keeps the page busy for seconds. When a life moves on, a worker does it while the old valley is still in view (58-flights.js).
   The worker runs the game's own source up to the renderer, so it lays down exactly the same land. The result waits in the browser's database for the reload, and is deleted once it is read. */
const LANDSOURCE = (() => { const s = document.currentScript?.textContent || '', a = s.indexOf("'use strict';"), b = s.indexOf('/* ───────── 3. ' + 'Renderer'); return a < 0 || b < 0 ? '' : s.slice(a, b); })();
const LANDPARTS = '{ H, bio, nrm, POOL, CREEK, flow, falls, shelves }'; // everything the files before the renderer work out slowly
/* go: { n, seed } as in a trip. life: the saved life as text. Calls at(0 to 1) on the way. Fails if the browser cannot do it: then the next page does the work */
function makeLand(go, life, at) {
  return new Promise((done, fail) => {
    if (!LANDSOURCE) throw new Error('no source');
    const own = `'use strict'; (async () => { const node = { style: {}, firstElementChild: { style: {} } }, document = { getElementById: () => node }, tripScreen = { at: p => postMessage(p) }, THREE = { Vector3: class { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } } },
      sessionStorage = { getItem: () => ${JSON.stringify(JSON.stringify(go))}, removeItem() { } }, localStorage = { getItem: k => k === 'quetzal-life-${go.n}' ? ${JSON.stringify(life)} : null };
      ${LANDSOURCE}
      const made = ${LANDPARTS}; postMessage(made, [H, bio, nrm, POOL, CREEK, flow].map(a => a.buffer)); })().catch(e => postMessage({ error: String(e) }));`;
    const url = URL.createObjectURL(new Blob([own], { type: 'text/javascript' })), w = new Worker(url), end = () => { w.terminate(); URL.revokeObjectURL(url); };
    w.onmessage = ({ data }) => { if (typeof data === 'number') { at(data); return; } end(); if (data.error) fail(new Error(data.error)); else done(data); };
    w.onerror = e => { e.preventDefault(); end(); fail(new Error(e.message)); };
  });
}
/* f gets the drawer the land lies in, and returns the request whose result counts */
function landDrawer(f) {
  return new Promise((done, fail) => {
    const o = indexedDB.open('quetzal-land', 1); o.onupgradeneeded = () => o.result.createObjectStore('land'); o.onerror = o.onblocked = () => fail(o.error);
    o.onsuccess = () => { const db = o.result, t = db.transaction('land', 'readwrite'), r = f(t.objectStore('land')); t.oncomplete = () => { db.close(); done(r.result); }; t.onerror = t.onabort = () => { db.close(); fail(t.error); }; };
  });
}
const keepLand = (key, land) => landDrawer(s => { s.clear(); return s.put(land, key); });
async function takeLand(key) { try { return await landDrawer(s => { const r = s.get(key); s.clear(); return r; }); } catch (e) { return null; } }
