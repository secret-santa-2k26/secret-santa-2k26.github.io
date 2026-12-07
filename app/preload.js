// Pet House — the small, safe bridge between the page and the app.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petHouse', {
  getState: () => ipcRenderer.invoke('get-state'),
  savePrefs: (p) => ipcRenderer.invoke('save-prefs', p),
  start: () => ipcRenderer.invoke('start'),
  feed: () => ipcRenderer.invoke('feed'),
  backToWork: () => ipcRenderer.invoke('back-to-work'),
  skip: () => ipcRenderer.invoke('skip'),
  stop: () => ipcRenderer.invoke('stop'),
  hide: () => ipcRenderer.invoke('hide'),
  setMuted: (m) => ipcRenderer.invoke('set-muted', m),
  onState: (fn) => {
    const h = (_e, s) => fn(s);
    ipcRenderer.on('state', h);
    return () => ipcRenderer.removeListener('state', h);
  },
});
