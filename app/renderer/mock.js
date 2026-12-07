/* Browser-only stand-in for the desktop app, so the screens can be previewed in a normal browser.
   Not used inside the real app (window.petHouse exists there).
   Try: index.html?mode=house&pet=dog&level=4   or   ?mode=lock&phase=feeding */
(function () {
  if (window.petHouse) return;
  const q = new URLSearchParams(location.search);
  const SEC = 1000;
  const listeners = [];
  const s = {
    phase: q.get('phase') || 'setup',
    pet: q.get('pet') || 'cat',
    petNames: { cat: 'Mochi', dog: 'Biscuit' },
    work: 25, brk: 5,
    progress: { cat: +(q.get('level') || 0), dog: +(q.get('level') || 0) },
    muted: q.has('muted'),
    sessionId: 1, lastReward: null, skippedReset: false,
    startedAt: Date.now() - 40 * SEC, endsAt: Date.now() + 20 * SEC,
    platform: 'darwin',
  };
  if (s.phase === 'fed') s.lastReward = s.progress[s.pet];
  const snap = () => ({ ...s, petName: s.petNames[s.pet], level: s.progress[s.pet], now: Date.now() });
  const emit = () => { const x = snap(); listeners.forEach((f) => f(x)); return Promise.resolve(x); };
  // Preview speeds: 1 "minute" = 6 seconds
  const M = 6 * SEC;
  setInterval(() => {
    if (s.phase === 'working' && Date.now() >= s.endsAt) { s.phase = 'hungry'; emit(); }
    if (s.phase === 'feeding' && Date.now() >= s.endsAt) { s.progress[s.pet]++; s.lastReward = s.progress[s.pet]; s.phase = 'fed'; emit(); }
  }, 300);
  const work = () => { s.phase = 'working'; s.startedAt = Date.now(); s.endsAt = s.startedAt + s.work * M; s.sessionId++; return emit(); };
  window.PetMock = {
    getState: () => Promise.resolve(snap()),
    onState: (f) => listeners.push(f),
    savePrefs: (p) => { if (p.pet) s.pet = p.pet; if (p.petName) s.petNames[s.pet] = p.petName; if (p.work) s.work = p.work; if (p.brk) s.brk = p.brk; return emit(); },
    start: work,
    feed: () => { s.phase = 'feeding'; s.startedAt = Date.now(); s.endsAt = s.startedAt + s.brk * M; return emit(); },
    backToWork: work,
    skip: () => { s.progress[s.pet] = 0; s.skippedReset = true; s.lastReward = null; return work(); },
    stop: () => { s.phase = 'setup'; return emit(); },
    hide: () => emit(),
    setMuted: (m) => { s.muted = m; return emit(); },
  };
})();
