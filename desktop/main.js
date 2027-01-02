// The game in a window of its own. It loads the same index.html as the website and needs no internet.
const { app, BrowserWindow, Menu, protocol, screen, session, shell } = require('electron');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

// Saved lives belong to this address. Changing it, or the product name in package.json, would leave them behind.
const HOME = 'app://game/', PAGE = join(__dirname, app.isPackaged ? 'index.html' : '../index.html');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu'); // laptops with two graphics chips

const PLACE = () => join(app.getPath('userData'), 'window.json');
function readPlace() {
  try {
    const p = JSON.parse(readFileSync(PLACE(), 'utf8')), a = screen.getDisplayMatching(p.bounds).workArea, b = p.bounds;
    const seen = b.x < a.x + a.width - 80 && b.x + b.width > a.x + 80 && b.y >= a.y - 20 && b.y < a.y + a.height - 80;
    return { full: !!p.full, max: !!p.max, bounds: seen ? b : { width: b.width, height: b.height } };
  } catch { return { bounds: { width: 1280, height: 800 } }; }
}

const HIDE = `Object.defineProperty(document, 'hidden', { value: true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); 1`;
let win = null;
function open() {
  const place = readPlace();
  win = new BrowserWindow({ ...place.bounds, minWidth: 640, minHeight: 400, title: 'Quetzal’s Quest', backgroundColor: '#2c1220', autoHideMenuBar: true, ...(place.full && { fullscreen: true }) }); // fullscreen: false would forbid it on a Mac
  const page = win.webContents;
  if (place.max && !place.full) win.maximize();
  // The game saves when its page is hidden, but closing a window does not count as hiding here. So say it is, then close.
  let saved = false;
  win.on('close', async e => {
    if (saved) return; saved = true; e.preventDefault();
    try { writeFileSync(PLACE(), JSON.stringify({ bounds: win.getNormalBounds(), full: win.isFullScreen(), max: win.isMaximized() })); } catch { }
    await Promise.race([page.executeJavaScript(HIDE).catch(() => { }), new Promise(r => setTimeout(r, 2000))]);
    page.session.flushStorageData();
    win?.destroy();
  });
  win.on('closed', () => { win = null; });

  // Sources in the field book open in the normal browser. Nothing but the game loads in here.
  page.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  page.on('will-navigate', (e, url) => { if (url !== HOME) e.preventDefault(); });
  page.on('before-input-event', (e, k) => {
    if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || k.key === 'Enter' && k.alt)) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  });
  win.loadURL(HOME);
}

const MENU = [
  { role: 'appMenu' },
  { label: 'View', submenu: [{ role: 'togglefullscreen' }] },
  { role: 'windowMenu' },
];

// Two windows at once would overwrite each other's saved lives
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    protocol.handle('app', req => new URL(req.url).pathname === '/'
      ? new Response(readFileSync(PAGE), { headers: { 'content-type': 'text/html; charset=utf-8' } })
      : new Response('', { status: 404 }));
    session.defaultSession.setPermissionRequestHandler((_, what, done) => done(what === 'pointerLock' || what === 'fullscreen'));
    Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate(MENU) : null); // elsewhere F11 and Alt+F4 do
    open();
  });
}
