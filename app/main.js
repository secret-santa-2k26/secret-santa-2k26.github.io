// Pet House — Electron main process.
// Owns the timer, the saved progress, the tray icon and the full-screen break lock.
const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage, Notification, powerMonitor, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const IS_MAC = process.platform === 'darwin';
const IS_WIN = process.platform === 'win32';
const RENDERER = path.join(__dirname, 'renderer', 'index.html');
const PRELOAD = path.join(__dirname, 'preload.js');
const MINUTE = Number(process.env.PETHOUSE_MINUTE_MS) || 60 * 1000;

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (IS_WIN) app.setAppUserModelId('com.secretsanta2k26.pethouse');

/* ---------------- state ---------------- */
const DEFAULTS = {
  pet: 'cat',
  petNames: { cat: 'Mochi', dog: 'Biscuit' },
  work: 25,
  brk: 5,
  progress: { cat: 0, dog: 0 },
  muted: false,
};
let saved = { ...DEFAULTS };
const state = {
  phase: 'setup',     // setup | working | hungry | feeding | fed
  startedAt: null,    // start of current working / feeding period
  endsAt: null,       // end of current working / feeding period
  sessionId: 0,       // bumps for every new work session (renderer plays the "suit up" animation)
  lastReward: null,   // level reached at the last feeding (for the reward card)
  skippedReset: false // true when the previous break was skipped (progress reset)
};
let warnedHungry = false;
let toldAboutTray = false;

const storeFile = () => path.join(app.getPath('userData'), 'pet-house.json');
function load() {
  try {
    const data = JSON.parse(fs.readFileSync(storeFile(), 'utf8'));
    saved = {
      ...DEFAULTS, ...data,
      petNames: { ...DEFAULTS.petNames, ...(data.petNames || {}) },
      progress: { ...DEFAULTS.progress, ...(data.progress || {}) },
    };
  } catch (e) { saved = { ...DEFAULTS }; }
}
function persist() {
  try {
    fs.mkdirSync(path.dirname(storeFile()), { recursive: true });
    fs.writeFileSync(storeFile(), JSON.stringify(saved, null, 2));
  } catch (e) { /* best effort */ }
}

const locked = () => ['hungry', 'feeding', 'fed'].includes(state.phase);
const petName = () => saved.petNames[saved.pet] || DEFAULTS.petNames[saved.pet];
const snapshot = () => ({ ...state, ...saved, petName: petName(), level: saved.progress[saved.pet], now: Date.now(), platform: process.platform });

function broadcast() {
  const s = snapshot();
  BrowserWindow.getAllWindows().forEach(w => { if (!w.isDestroyed()) w.webContents.send('state', s); });
  updateTray();
}

/* ---------------- phases ---------------- */
function clampMinutes(v, lo, hi, dflt) {
  const n = Number(v);
  if (!Number.isFinite(n)) return dflt;
  return Math.min(hi, Math.max(lo, Math.round(n)));
}

function startWork() {
  state.phase = 'working';
  state.startedAt = Date.now();
  state.endsAt = state.startedAt + saved.work * MINUTE;
  state.sessionId += 1;
  warnedHungry = false;
  closeLocks();
  broadcast();
}

function toHungry() {
  state.phase = 'hungry';
  state.startedAt = Date.now();
  state.endsAt = null;
  if (houseWin && !houseWin.isDestroyed()) houseWin.hide();
  openLocks();
  broadcast();
}

function tick() {
  const now = Date.now();
  if (state.phase === 'working') {
    const left = state.endsAt - now;
    if (!warnedHungry && left <= MINUTE && saved.work > 2) {
      warnedHungry = true;
      notify(`${petName()} is getting hungry…`, 'Feeding time in 1 minute. Save your work! 🍼');
    }
    if (left <= 0) toHungry();
  } else if (state.phase === 'feeding' && now >= state.endsAt) {
    saved.progress[saved.pet] += 1;
    persist();
    state.phase = 'fed';
    state.lastReward = saved.progress[saved.pet];
    state.skippedReset = false;
    broadcast();
  }
  if (locked()) enforceLock();
  updateTray();
}

/* ---------------- house window ---------------- */
let houseWin = null;
function showHouse() {
  if (locked()) { focusLock(); return; }
  if (houseWin && !houseWin.isDestroyed()) {
    if (houseWin.isMinimized()) houseWin.restore();
    houseWin.show(); houseWin.focus();
    return;
  }
  houseWin = new BrowserWindow({
    width: 1040, height: 760, minWidth: 780, minHeight: 600,
    show: false, title: 'Pet House', backgroundColor: '#20163a',
    autoHideMenuBar: true,
    webPreferences: { preload: PRELOAD, contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  guardWebContents(houseWin.webContents);
  houseWin.loadFile(RENDERER, { query: { mode: 'house' } });
  houseWin.once('ready-to-show', () => { houseWin.show(); houseWin.focus(); });
  houseWin.on('close', (e) => {
    if (app.isQuitting) return;
    if (state.phase === 'setup') { app.isQuitting = true; app.quit(); return; }
    e.preventDefault();
    houseWin.hide();
    if (!toldAboutTray) {
      toldAboutTray = true;
      notify(`${petName()} is still working with you`, IS_MAC ? 'Find them in the menu bar at the top of your screen 🐾' : 'Find them in the system tray (bottom-right) 🐾');
    }
  });
  houseWin.on('closed', () => { houseWin = null; });
}

/* ---------------- break lock ---------------- */
let lockWins = [];
let lockPrimary = null;

function openLocks() {
  closeLocks();
  const primaryId = screen.getPrimaryDisplay().id;
  screen.getAllDisplays().forEach((d) => {
    const isPrimary = d.id === primaryId;
    const b = d.bounds;
    const w = new BrowserWindow({
      x: b.x, y: b.y, width: b.width, height: b.height,
      show: false, frame: false, resizable: false, movable: false, minimizable: false, maximizable: false,
      closable: true, fullscreenable: !IS_MAC, skipTaskbar: true, alwaysOnTop: true, hasShadow: false,
      enableLargerThanScreen: true, title: 'Pet House — feeding time', backgroundColor: '#20163a',
      webPreferences: { preload: PRELOAD, contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false },
    });
    guardWebContents(w.webContents, true);
    w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    w.setAlwaysOnTop(true, 'screen-saver');
    w.loadFile(RENDERER, { query: { mode: isPrimary ? 'lock' : 'cover' } });
    w.once('ready-to-show', () => {
      w.setBounds(b);
      if (IS_WIN) w.setKiosk(true);
      if (IS_MAC && isPrimary) w.setSimpleFullScreen(true);
      w.show();
      w.setAlwaysOnTop(true, 'screen-saver');
      if (isPrimary) { app.focus({ steal: true }); w.focus(); }
    });
    w.on('close', (e) => { if (locked() && !w._allowClose) e.preventDefault(); });
    w.on('minimize', () => { if (locked()) setTimeout(() => { if (!w.isDestroyed()) { w.restore(); w.show(); } }, 50); });
    w.on('leave-full-screen', () => { if (locked() && IS_WIN) w.setKiosk(true); });
    if (isPrimary) {
      lockPrimary = w;
      w.on('blur', () => { if (locked()) setTimeout(focusLock, 120); });
    }
    lockWins.push(w);
  });
}

function closeLocks() {
  const wins = lockWins;
  lockWins = []; lockPrimary = null;
  wins.forEach((w) => {
    if (w.isDestroyed()) return;
    w._allowClose = true;
    try { if (IS_WIN) w.setKiosk(false); if (IS_MAC) w.setSimpleFullScreen(false); } catch (e) {}
    w.close();
  });
}

function focusLock() {
  if (!locked() || !lockPrimary || lockPrimary.isDestroyed()) return;
  if (!lockPrimary.isFocused()) {
    app.focus({ steal: true });
    lockPrimary.focus();
  }
}

function enforceLock() {
  if (lockWins.length === 0) { openLocks(); return; }
  lockWins.forEach((w) => {
    if (w.isDestroyed()) return;
    if (w.isMinimized()) w.restore();
    if (!w.isVisible()) w.show();
    w.setAlwaysOnTop(true, 'screen-saver');
    w.moveTop();
  });
  focusLock();
}

// Lock windows ignore the usual close / quit / hide shortcuts.
function guardWebContents(wc, isLock = false) {
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e) => e.preventDefault());
  if (!isLock) return;
  wc.on('before-input-event', (e, input) => {
    if (!locked() || input.type !== 'keyDown') return;
    const k = (input.key || '').toLowerCase();
    const mod = input.meta || input.control;
    if ((input.alt && k === 'f4') || (mod && ['q', 'w', 'h', 'm', 'r', 'n', 't'].includes(k)) || k === 'f11' || (mod && input.shift && k === 'i')) {
      e.preventDefault();
    }
  });
}

/* ---------------- tray ---------------- */
let tray = null;
function fmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}
function heart() {
  const now = Date.now();
  if (state.phase === 'working') return Math.round(100 * Math.max(0, state.endsAt - now) / (state.endsAt - state.startedAt));
  if (state.phase === 'hungry') return 0;
  if (state.phase === 'feeding') return Math.round(100 * Math.min(1, (now - state.startedAt) / (state.endsAt - state.startedAt)));
  return 100;
}
function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', IS_MAC ? 'trayTemplate.png' : 'tray.png'));
  if (IS_MAC) icon.setTemplateImage(true);
  tray = new Tray(icon);
  tray.on('click', () => showHouse());
  updateTray(true);
}
let lastMenuKey = '';
function updateTray(force) {
  if (!tray) return;
  const emoji = saved.pet === 'dog' ? '🐶' : '🐱';
  let label = `${emoji} ${petName()} is waiting`;
  if (state.phase === 'working') label = `${emoji} ❤️ ${heart()}% · ${fmt(state.endsAt - Date.now())}`;
  else if (state.phase === 'hungry') label = `${emoji} Feed me…`;
  else if (state.phase === 'feeding') label = `${emoji} Eating · ${fmt(state.endsAt - Date.now())}`;
  else if (state.phase === 'fed') label = `${emoji} Woohooo!`;
  tray.setToolTip(`Pet House — ${label}`);
  if (IS_MAC) tray.setTitle(state.phase === 'setup' ? '' : ` ${label.replace(emoji + ' ', '')}`);
  const key = `${state.phase}|${petName()}`;
  if (!force && key === lastMenuKey) return;
  lastMenuKey = key;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: `Open ${petName()}'s house`, click: showHouse },
    { type: 'separator' },
    { label: 'Quit Pet House', enabled: !locked(), click: () => { app.isQuitting = true; app.quit(); } },
  ]));
}

function notify(title, body) {
  try { if (Notification.isSupported()) new Notification({ title, body, silent: false }).show(); } catch (e) {}
}

/* ---------------- IPC ---------------- */
ipcMain.handle('get-state', () => snapshot());

ipcMain.handle('save-prefs', (_e, p = {}) => {
  if (state.phase !== 'setup') return snapshot();
  if (p.pet === 'cat' || p.pet === 'dog') saved.pet = p.pet;
  if (typeof p.petName === 'string') {
    const n = p.petName.replace(/[<>]/g, '').trim().slice(0, 20);
    saved.petNames[saved.pet] = n || DEFAULTS.petNames[saved.pet];
  }
  if (p.work != null) saved.work = clampMinutes(p.work, 1, 240, DEFAULTS.work);
  if (p.brk != null) saved.brk = clampMinutes(p.brk, 1, 60, DEFAULTS.brk);
  persist(); broadcast();
  return snapshot();
});

const actions = {
  start() { if (state.phase === 'setup') { persist(); startWork(); } },
  feed() {
    if (state.phase !== 'hungry') return;
    state.phase = 'feeding';
    state.startedAt = Date.now();
    state.endsAt = state.startedAt + saved.brk * MINUTE;
    broadcast();
  },
  backToWork() { if (state.phase === 'fed') { startWork(); showHouse(); } },
  skip() {
    if (!['hungry', 'feeding'].includes(state.phase)) return;
    saved.progress[saved.pet] = 0;
    persist();
    state.lastReward = null;
    state.skippedReset = true;
    startWork();
    showHouse();
  },
  stop() {
    if (state.phase !== 'working') return;
    state.phase = 'setup'; state.startedAt = null; state.endsAt = null;
    broadcast();
  },
};
['start', 'feed', 'backToWork', 'skip', 'stop'].forEach((name) => {
  const channel = name === 'backToWork' ? 'back-to-work' : name;
  ipcMain.handle(channel, () => { actions[name](); return snapshot(); });
});

ipcMain.handle('hide', (e) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (w && w === houseWin && state.phase === 'working') w.close();
  return snapshot();
});

ipcMain.handle('set-muted', (_e, m) => { saved.muted = !!m; persist(); broadcast(); return snapshot(); });

/* ---------------- app lifecycle ---------------- */
app.on('second-instance', () => showHouse());
app.on('activate', () => showHouse());
app.on('before-quit', (e) => { if (locked()) { e.preventDefault(); app.isQuitting = false; focusLock(); } else app.isQuitting = true; });
app.on('window-all-closed', () => { /* stay alive in the tray */ });

app.whenReady().then(() => {
  load();
  if (IS_MAC) {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Pet House', submenu: [{ role: 'about' }, { type: 'separator' }, { label: 'Quit Pet House', accelerator: 'Cmd+Q', click: () => app.quit() }] },
      { role: 'editMenu' },
    ]));
  } else {
    Menu.setApplicationMenu(null);
  }
  createTray();
  showHouse();
  setInterval(tick, 1000);
  powerMonitor.on('resume', tick);
  powerMonitor.on('unlock-screen', tick);
  const relock = () => { if (locked()) { openLocks(); broadcast(); } };
  screen.on('display-added', relock);
  screen.on('display-removed', relock);
});

// Developer self-test (never runs for recipients): PETHOUSE_SELFTEST=1 npx electron .
if (process.env.PETHOUSE_SELFTEST) {
  app.whenReady().then(() => require('./selftest.js')({ app, state, saved, actions, lockWins: () => lockWins, houseWin: () => houseWin }));
}
