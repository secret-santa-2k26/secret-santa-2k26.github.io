/* Pet House — every sound is generated live with the Web Audio API.
   No audio files, no third-party audio, nothing to license.
   The carol is "We Wish You a Merry Christmas", a traditional public-domain melody. */
(function () {
  let ctx = null, master = null, muted = false;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.8;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  const NOTE = { C: -9, 'C#': -8, D: -7, 'D#': -6, E: -5, F: -4, 'F#': -3, G: -2, 'G#': -1, A: 0, 'A#': 1, B: 2 };
  function freq(n) {
    const m = /^([A-G]#?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (NOTE[m[1]] + (parseInt(m[2], 10) - 4) * 12) / 12);
  }

  function noiseBuffer(c) {
    const len = c.sampleRate * 0.5, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  let _noise = null;
  const noise = (c) => (_noise ||= noiseBuffer(c));

  /* Bell / glockenspiel-ish tone */
  function bell(f, t, dur, vol = 0.18, dest = master) {
    const c = ctx;
    [1, 2, 3.01, 4.2].forEach((h, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i === 0 ? 'triangle' : 'sine';
      o.frequency.value = f * h;
      const v = vol / (1 + i * 1.8);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (i === 0 ? 1.6 : 0.8));
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + dur * 1.7);
    });
  }

  function pluck(f, t, dur, vol = 0.12, type = 'triangle', dest = master) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }

  function sleigh(t, vol = 0.05, dest = master) {
    const s = ctx.createBufferSource(); s.buffer = noise(ctx);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    s.connect(hp); hp.connect(g); g.connect(dest); s.start(t); s.stop(t + 0.15);
  }

  /* ---------- the carol ---------- */
  // [note, beats] in 3/4. Pickup + 8 bars.
  const MELODY = [
    ['D4', 1],
    ['G4', 1], ['G4', .5], ['A4', .5], ['G4', .5], ['F#4', .5],
    ['E4', 1], ['E4', 1], ['E4', 1],
    ['A4', 1], ['A4', .5], ['B4', .5], ['A4', .5], ['G4', .5],
    ['F#4', 1], ['D4', 1], ['D4', 1],
    ['B4', 1], ['B4', .5], ['C5', .5], ['B4', .5], ['A4', .5],
    ['G4', 1], ['E4', 1], ['D4', .5], ['D4', .5],
    ['E4', 1], ['A4', 1], ['F#4', 1],
    ['G4', 3],
  ];
  const BASS = ['G2', 'C3', 'A2', 'D3', 'B2', 'E3', 'C3', 'G2']; // one per bar

  let carol = null; // { bus, timer }

  function playCarol({ loop = true, tempo = 132 } = {}) {
    if (!ac()) return;
    stopCarol();
    const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
    const beat = 60 / tempo;
    const once = (start) => {
      let t = start;
      MELODY.forEach(([n, b]) => { bell(freq(n), t, Math.max(0.35, b * beat), 0.16, bus); t += b * beat; });
      const barStart = start + beat; // after pickup
      BASS.forEach((n, i) => {
        const bt = barStart + i * 3 * beat;
        pluck(freq(n), bt, beat * 1.6, 0.11, 'triangle', bus);
        pluck(freq(n) * 1.5, bt + beat, beat * 0.8, 0.05, 'sine', bus);
        pluck(freq(n) * 2, bt + 2 * beat, beat * 0.8, 0.05, 'sine', bus);
        for (let k = 0; k < 6; k++) sleigh(bt + k * beat / 2, k % 2 ? 0.025 : 0.045, bus);
      });
      return t;
    };
    const length = MELODY.reduce((s, [, b]) => s + b, 0) * beat + beat * 2;
    let next = ctx.currentTime + 0.1;
    once(next);
    const timer = loop ? setInterval(() => {
      if (ctx.currentTime > next + length - 1.5) { next += length; once(next); }
    }, 400) : null;
    carol = { bus, timer };
  }

  function stopCarol() {
    if (!carol) return;
    clearInterval(carol.timer);
    try { carol.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.1); } catch (e) {}
    const b = carol.bus; setTimeout(() => b.disconnect(), 600);
    carol = null;
  }

  /* ---------- pet voices & effects ---------- */
  function meow(t0, vol = 0.22) {
    const c = ac(); if (!c) return;
    const t = t0 ?? c.currentTime;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(520, t);
    o.frequency.linearRampToValueAtTime(820, t + 0.18);
    o.frequency.linearRampToValueAtTime(560, t + 0.55);
    const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 6;
    f1.frequency.setValueAtTime(900, t); f1.frequency.linearRampToValueAtTime(1800, t + 0.2); f1.frequency.linearRampToValueAtTime(1100, t + 0.55);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(f1); f1.connect(g); g.connect(master); o.start(t); o.stop(t + 0.65);
  }

  function woof(t0, vol = 0.35) {
    const c = ac(); if (!c) return;
    const t = t0 ?? c.currentTime;
    const o = c.createOscillator(); o.type = 'square';
    o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.16);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 4;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    const n = c.createBufferSource(); n.buffer = noise(c);
    const ng = c.createGain(); ng.gain.setValueAtTime(vol * 0.5, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600;
    o.connect(lp); lp.connect(g); g.connect(master);
    n.connect(bp); bp.connect(ng); ng.connect(master);
    o.start(t); o.stop(t + 0.22); n.start(t); n.stop(t + 0.1);
  }

  function voice(pet, times = 1) {
    const c = ac(); if (!c) return;
    for (let i = 0; i < times; i++) {
      const t = c.currentTime + i * (pet === 'dog' ? 0.28 : 0.7);
      pet === 'dog' ? woof(t) : meow(t);
    }
  }

  function lap(pet) { // one slurp (cat) or crunch (dog)
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(); n.buffer = noise(c);
    const f = c.createBiquadFilter();
    const g = c.createGain();
    if (pet === 'dog') {
      f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 1;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    } else {
      f.type = 'bandpass'; f.Q.value = 8;
      f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(2200, t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    }
    n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + 0.16);
  }

  function fanfare() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => bell(freq(n), t + i * 0.11, 0.5, 0.2));
    ['E5', 'G5', 'C6', 'E6'].forEach((n, i) => bell(freq(n), t + 0.55 + i * 0.07, 0.8, 0.14));
    for (let k = 0; k < 14; k++) sleigh(t + k * 0.09, 0.06);
  }

  function pop() {
    const c = ac(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.15);
  }

  function chime() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    bell(freq('G5'), t, 0.4, 0.15); bell(freq('D6'), t + 0.12, 0.6, 0.12);
  }

  function hungry(pet) { // sad little sound
    const c = ac(); if (!c) return;
    if (pet === 'dog') {
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(900, t); o.frequency.linearRampToValueAtTime(1300, t + 0.3); o.frequency.linearRampToValueAtTime(800, t + 0.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.8);
    } else {
      meow(c.currentTime, 0.16);
    }
  }

  function setMuted(m) {
    muted = !!m;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.05);
  }

  /* Santa's voice, via the device's own speech engine (no files). */
  function sayHoHoHo(name) {
    if (!('speechSynthesis' in window) || muted) return;
    try {
      speechSynthesis.cancel();
      const text = `Ho ho ho! Merry Christmas${name ? ', ' + name : ''}!`;
      const u = new SpeechSynthesisUtterance(text);
      u.pitch = 0.2; u.rate = 0.82; u.volume = 1;
      const voices = speechSynthesis.getVoices();
      const pick = voices.find(v => /en[-_](GB|US)/i.test(v.lang) && /male|daniel|fred|alex|google uk english male|david|george/i.test(v.name))
        || voices.find(v => /^en/i.test(v.lang));
      if (pick) u.voice = pick;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  window.PetSounds = {
    unlock: () => !!ac(),
    playCarol, stopCarol, voice, lap, fanfare, pop, chime, hungry, setMuted, sayHoHoHo,
    get muted() { return muted; },
  };
})();
