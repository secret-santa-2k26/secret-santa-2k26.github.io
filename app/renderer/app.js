/* Pet House — renderer. One page, three modes:
   house = the normal window (setup + working), lock = full-screen break on the main screen,
   cover = full-screen break on any other screens. */
(function () {
  const MODE = new URLSearchParams(location.search).get('mode') || 'house';
  const api = window.petHouse || window.PetMock;
  const { svg: petSVG, TOYS, OUTFITS, unlocked, rewardFor } = window.PetArt;
  const snd = window.PetSounds;
  document.body.dataset.mode = MODE;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, el = document) => el.querySelector(sel);
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  // Where each toy sits: x = centre (% of width), y = bottom (% of height), h = height (% of room height)
  const SPOTS = {
    cat: { yarn: [30, 3, 14], mouse: [72, 4, 11], fish: [81, 14, 12], feather: [25, 0, 15], box: [90, 2, 17],
      bell: [64, 21, 11], post: [32, 21, 34], pillow: [88, 19, 12], tree: [76, 22, 30], cattree: [6, 24, 44] },
    dog: { ball: [30, 3, 12], bone: [72, 4, 12], rope: [81, 14, 12], frisbee: [26, 0, 13], duck: [90, 2, 15],
      snowman: [64, 21, 13], stick: [37, 22, 10], teddy: [88, 19, 14], tree: [76, 22, 30], sofa: [31, 23, 18] },
  };

  let S = null;            // latest state from the app
  let built = null;        // { pet } of the current scene
  let lastPhase = null, lastSession = null, lastLevel = null;
  let suitTimer = null, bubbleTimer = null, loopTimer = null, hungryTimer = null, lapTimer = null;

  /* ---------------- layout ---------------- */
  const root = document.getElementById('app');
  if (MODE === 'house') {
    root.innerHTML = `
      <header class="topbar">
        <h1 id="title">🏠 Pet House</h1>
        <span class="chip" id="lvl"></span>
        <span class="chip" id="toycount"></span>
        <span class="spacer"></span>
        <button class="icon-btn" id="mute" title="Sound on/off">🔊</button>
      </header>
      <div class="stage"><div class="scene" id="scene"></div></div>
      <div class="panel" id="panel"></div>`;
    $('#mute').onclick = () => api.setMuted(!S.muted);
  } else {
    root.innerHTML = `<div class="stage"><div class="scene" id="scene"></div></div>`;
  }
  const scene = $('#scene');

  /* ---------------- scene ---------------- */
  function garland() {
    let wire = 'M0 8', bulbs = '';
    const colors = ['#E63946', '#FFD166', '#2A9D8F', '#4CC9F0', '#F77F00'];
    let ci = 0;
    for (let i = 0; i < 8; i++) {
      const x0 = i * 200, x1 = x0 + 200;
      wire += ` Q${x0 + 100} 86 ${x1} 8`;
      for (let k = 1; k <= 4; k++) {
        const t = k / 5, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + 100) + t * t * x1;
        const y = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 86 + t * t * 8;
        bulbs += `<g class="bulb"><rect x="${x - 4}" y="${y - 2}" width="8" height="8" rx="2" fill="#555"/><ellipse cx="${x}" cy="${y + 14}" rx="8" ry="12" fill="${colors[ci++ % colors.length]}"/></g>`;
      }
    }
    return `<div class="garland"><svg viewBox="0 0 1600 120" preserveAspectRatio="xMidYMin slice"><path d="${wire}" fill="none" stroke="#2D6A4F" stroke-width="6"/>${bulbs}</svg></div>`;
  }

  function windowHTML() {
    let flakes = '';
    for (let i = 0; i < 18; i++) flakes += `<i class="flake" style="left:${Math.random() * 100}%;animation-duration:${4 + Math.random() * 5}s;animation-delay:${-Math.random() * 8}s;opacity:${0.5 + Math.random() * 0.5}"></i>`;
    return `<div class="curtain l"></div><div class="window"><div class="moon"></div><div class="hill"></div>${flakes}</div><div class="curtain r"></div>`;
  }

  function decorHTML(pet, name) {
    if (pet === 'dog') {
      const plate = esc(name.toUpperCase()).slice(0, 12);
      return `
      <div class="decor" style="left:13%;bottom:14%;width:38cqh;height:34cqh;transform:translateX(-50%)">
        <svg viewBox="0 0 200 180"><polygon points="100,6 4,78 196,78" fill="#E63946" stroke="#B5172A" stroke-width="6" stroke-linejoin="round"/>
        <rect x="22" y="74" width="156" height="102" fill="#C68B59"/><g stroke="#A0693D" stroke-width="3">${[92, 110, 128, 146, 164].map(y => `<path d="M22 ${y} H178"/>`).join('')}</g>
        <path d="M66 176 V122 a34 34 0 0 1 68 0 V176 Z" fill="#3b2a1e"/>
        <rect x="56" y="80" width="88" height="22" rx="6" fill="#FFF3D6" stroke="#A0693D" stroke-width="2"/>
        <text x="100" y="96" text-anchor="middle" font-size="14" font-weight="700" fill="#8B5A2B" font-family="Fredoka, sans-serif">${plate}</text>
        <path d="M4 78 Q100 64 196 78" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>
      </div>
`;
    }
    return `
      <div class="decor" style="left:14%;bottom:5%;width:38cqh;height:21cqh;transform:translateX(-50%)">
        <svg viewBox="0 0 200 110"><ellipse cx="100" cy="74" rx="96" ry="34" fill="#9C6644"/><ellipse cx="100" cy="64" rx="92" ry="34" fill="#E07A5F"/>
        <ellipse cx="100" cy="62" rx="66" ry="20" fill="#F2CC8F"/><ellipse cx="100" cy="58" rx="60" ry="15" fill="#F4D9A6"/>
        <path d="M20 58 Q100 20 180 58" fill="none" stroke="#C8614A" stroke-width="5" opacity=".5"/></svg>
      </div>
      <div class="shelf" style="left:4%;top:44%"></div>
      <div class="shelf" style="left:16%;top:30%"></div>
      <div class="decor" style="left:7%;top:33%;width:9cqh;height:11cqh"><svg viewBox="0 0 60 70"><rect x="14" y="26" width="32" height="40" rx="6" fill="#2A9D8F"/><path d="M30 26 q-14 -22 -2 -24 q8 8 2 24 q4 -18 14 -18 q2 12 -14 18" fill="#52B788"/></svg></div>`;
  }

  function buildScene() {
    const pet = S.pet;
    const name = S.petName;
    scene.dataset.pet = pet;
    scene.innerHTML = `
      <div class="wall">${garland()}</div>
      <div class="skirting"></div>
      ${windowHTML()}
      <div class="frame">${pet === 'dog' ? TOYS.dog[1].svg : TOYS.cat[2].svg}</div>
      <div class="floor"></div>
      <div class="rug"></div>
      <div id="decor">${decorHTML(pet, name)}</div>
      <div class="toys" id="toys"></div>
      <div class="pet" id="pet" data-mood="normal">${petSVG(pet)}</div>
      <div class="bubble" id="bubble"></div>
      <div class="fx" id="fx"></div>
      <div class="heart" id="heart"><span class="h-ico">❤️</span><div class="h-bar"><i></i></div><b>100%</b></div>
      ${MODE === 'lock' ? '<div class="lock-ui" id="lockui"></div>' : ''}
      ${MODE === 'cover' ? '<div class="cover-msg" id="covermsg"></div>' : ''}`;
    $('.frame', scene).querySelector('svg').style.cssText = 'width:80%;height:80%';
    built = { pet, name };
    lastLevel = null;
    renderToys(false);
  }

  function renderToys(animateNew) {
    const box = $('#toys');
    if (!box) return;
    const list = unlocked(S.pet, S.level).toys;
    const have = new Set([...box.children].map((c) => c.dataset.id));
    // remove toys that went back in the box (progress reset)
    [...box.children].forEach((c) => {
      if (!list.find((t) => t.id === c.dataset.id)) {
        c.classList.add('leaving');
        setTimeout(() => c.remove(), 650);
      }
    });
    list.forEach((t, i) => {
      if (have.has(t.id)) return;
      const [x, y, h] = SPOTS[S.pet][t.id] || [50, 2, 12];
      const node = el(`<div class="toy" data-id="${t.id}" style="left:${x}%;bottom:${y}%;height:${h}cqh;z-index:${y < 6 ? 6 : 3}">${t.svg}</div>`);
      if (animateNew && i === list.length - 1) {
        node.classList.add('drop');
        node.appendChild(el(`<span class="new-tag">NEW!</span>`));
        setTimeout(() => { const tag = node.querySelector('.new-tag'); if (tag) tag.remove(); }, 9000);
      }
      box.appendChild(node);
    });
  }

  /* ---------------- pet look ---------------- */
  function heartPct() {
    const now = Date.now();
    switch (S.phase) {
      case 'working': return Math.round(100 * Math.max(0, S.endsAt - now) / (S.endsAt - S.startedAt));
      case 'hungry': return 0;
      case 'feeding': return Math.round(100 * Math.min(1, (now - S.startedAt) / (S.endsAt - S.startedAt)));
      default: return 100;
    }
  }

  function setPetLook() {
    const pet = $('#pet');
    if (!pet) return;
    const outfits = unlocked(S.pet, S.level).outfits.map((o) => o.slot);
    const h = heartPct();
    const cls = ['pet'];
    outfits.forEach((slot) => cls.push('wear-' + slot));
    let mood = 'normal';
    if (S.phase === 'working') {
      cls.push('working');
      if (pet.dataset.suited !== '0') cls.push('wear-headphones', 'wear-glasses');
      mood = h < 20 ? 'sad' : 'normal';
    } else if (S.phase === 'hungry') { cls.push('hungry', 'show-bowl'); mood = 'sad'; }
    else if (S.phase === 'feeding') { cls.push('feeding', 'show-bowl', 'bowl-full'); mood = 'eating'; }
    else if (S.phase === 'fed') { cls.push('energetic'); mood = 'happy'; }
    else { mood = 'happy'; }
    if (pet.classList.contains('suiting')) cls.push('suiting');
    pet.className = cls.join(' ');
    pet.dataset.mood = mood;
    // new outfit pops on
    pet.querySelectorAll('.newly').forEach((n) => n.classList.remove('newly'));
    if (S.phase === 'fed' && S.lastReward === S.level) {
      const r = rewardFor(S.pet, S.level).outfit;
      if (r) { const a = pet.querySelector('.acc-' + r.slot); if (a) a.classList.add('newly'); }
    }
    const fill = pet.querySelector('.bowl-fill');
    if (fill && S.phase === 'feeding') fill.style.transform = `scale(${Math.max(0.08, 1 - h / 100)})`;
  }

  function say(text, ms) {
    const b = $('#bubble');
    if (!b) return;
    clearTimeout(bubbleTimer);
    b.textContent = '';
    void b.offsetWidth;
    b.textContent = text || '';
    if (ms) bubbleTimer = setTimeout(() => { b.textContent = ''; }, ms);
  }

  function hearts(n = 6) {
    const fx = $('#fx'); if (!fx) return;
    for (let i = 0; i < n; i++) {
      const hh = el(`<span class="float-heart">${['❤️', '💖', '💕', '✨'][i % 4]}</span>`);
      hh.style.left = 40 + Math.random() * 20 + '%';
      hh.style.bottom = 30 + Math.random() * 20 + '%';
      hh.style.animationDelay = i * 0.12 + 's';
      fx.appendChild(hh);
      setTimeout(() => hh.remove(), 2200);
    }
  }

  function confetti(n = 90) {
    const fx = $('#fx'); if (!fx) return;
    const colors = ['#E63946', '#FFD166', '#2A9D8F', '#4CC9F0', '#F77F00', '#ffffff', '#9B5DE5'];
    for (let i = 0; i < n; i++) {
      const c = el('<i class="confetti"></i>');
      c.style.left = Math.random() * 100 + '%';
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', (Math.random() * 30 - 15) + 'cqh');
      c.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg');
      c.style.animationDuration = 2.2 + Math.random() * 2 + 's';
      c.style.animationDelay = Math.random() * 0.8 + 's';
      fx.appendChild(c);
      setTimeout(() => c.remove(), 5200);
    }
  }

  /* ---------------- heart + timers ---------------- */
  const fmt = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  function liveUpdate() {
    if (!S) return;
    const h = heartPct();
    const heart = $('#heart');
    if (heart) {
      heart.querySelector('i').style.width = h + '%';
      heart.querySelector('b').textContent = h + '%';
      heart.classList.toggle('low', h > 0 && h < 25);
      heart.classList.toggle('empty', h === 0);
      heart.querySelector('.h-ico').textContent = h === 0 ? '🤍' : h < 25 ? '❤️‍🩹' : '❤️';
    }
    const left = S.endsAt ? S.endsAt - Date.now() : 0;
    document.querySelectorAll('[data-countdown]').forEach((n) => { n.textContent = fmt(left); });
    if (S.phase === 'working' || S.phase === 'feeding') setPetLook();
  }
  setInterval(liveUpdate, 250);

  /* ---------------- panels (house window) ---------------- */
  function renderHousePanel() {
    const p = $('#panel');
    const lvl = S.level;
    $('#title').textContent = `🏠 ${S.petName}'s House`;
    $('#lvl').textContent = `⭐ Level ${lvl + 1}`;
    $('#toycount').textContent = `🧸 ${unlocked(S.pet, lvl).toys.length} toy${unlocked(S.pet, lvl).toys.length === 1 ? '' : 's'}`;
    $('#mute').textContent = S.muted ? '🔇' : '🔊';
    snd.setMuted(S.muted);

    if (S.phase === 'setup') {
      const pills = (list, cur, key) => list.map(([v, lab]) => `<button class="pill ${+cur === v ? 'on' : ''}" data-${key}="${v}">${lab}</button>`).join('');
      const workOpts = [[1, '1 min <small>(try it)</small>'], [15, '15 min'], [25, '25 min'], [45, '45 min'], [60, '60 min']];
      const brkOpts = [[1, '1 min'], [3, '3 min'], [5, '5 min'], [10, '10 min']];
      const isCustom = (list, v) => !list.find(([x]) => x === +v);
      p.innerHTML = `
        <div class="row">
          <span class="label">Your buddy</span>
          <div class="toggle" id="pettoggle">
            <button data-pet="cat" class="${S.pet === 'cat' ? 'on' : ''}">🐱 Cat</button>
            <button data-pet="dog" class="${S.pet === 'dog' ? 'on' : ''}">🐶 Dog</button>
          </div>
          <input class="name-in" id="petname" maxlength="20" value="${esc(S.petName)}" aria-label="Pet name">
          <span class="hint">← give them a name</span>
        </div>
        <div class="row"><span class="label">Work time</span>${pills(workOpts, S.work, 'work')}
          <input class="num" id="workc" type="number" min="1" max="240" placeholder="mins" value="${isCustom(workOpts, S.work) ? S.work : ''}"></div>
        <div class="row"><span class="label">Feeding break</span>${pills(brkOpts, S.brk, 'brk')}
          <input class="num" id="brkc" type="number" min="1" max="60" placeholder="mins" value="${isCustom(brkOpts, S.brk) ? S.brk : ''}"></div>
        <div class="row" style="margin-top:16px">
          <button class="go" id="start">Start working ▶</button>
          <span class="hint">When the timer ends, ${esc(S.petName)} takes over your screen until they've been fed. 🍼</span>
        </div>`;
      p.querySelectorAll('[data-pet]').forEach((b) => b.onclick = () => { snd.pop(); api.savePrefs({ pet: b.dataset.pet }); });
      p.querySelectorAll('[data-work]').forEach((b) => b.onclick = () => api.savePrefs({ work: +b.dataset.work }));
      p.querySelectorAll('[data-brk]').forEach((b) => b.onclick = () => api.savePrefs({ brk: +b.dataset.brk }));
      $('#workc').onchange = (e) => e.target.value && api.savePrefs({ work: +e.target.value });
      $('#brkc').onchange = (e) => e.target.value && api.savePrefs({ brk: +e.target.value });
      $('#petname').onchange = (e) => api.savePrefs({ petName: e.target.value });
      $('#start').onclick = async () => {
        snd.unlock();
        const n = $('#petname').value;
        if (n !== S.petName) await api.savePrefs({ petName: n });
        api.start();
      };
    } else if (S.phase === 'working') {
      p.innerHTML = `
        <div class="row working-row">
          <div><div class="hint">Feeding time in</div><div class="timer" data-countdown></div></div>
          <div class="hint" style="max-width:340px">${esc(S.petName)}'s heart drains while you work. When it hits 0%, it's feeding time — your screen will be locked for a ${S.brk}-minute break. ☕</div>
          <div class="row">
            <button class="ghost" id="stop">End session</button>
            <button class="go green" id="hide">Hide to ${S.platform === 'darwin' ? 'menu bar' : 'tray'} ↘</button>
          </div>
        </div>`;
      $('#stop').onclick = () => api.stop();
      $('#hide').onclick = () => api.hide();
    } else {
      p.innerHTML = `<div class="row"><span class="timer" style="font-size:26px">🍼 Feeding time!</span></div>`;
    }
    liveUpdate();
  }

  /* ---------------- lock screen ---------------- */
  function renderLock() {
    const ui = $('#lockui');
    if (!ui) return;
    const name = esc(S.petName);
    const food = S.pet === 'dog' ? 'food' : 'milk';
    if (S.phase === 'hungry') {
      ui.innerHTML = `
        <button class="close-x" id="skip" title="Skip this break">✕</button>
        <div class="lock-title"><h2>${name} is hungry… 🥺</h2><p>Their heart is empty. Time to step away and feed them.</p>
        <div class="lock-actions"><button class="go feed-btn" id="feed">Feed me.. ${S.pet === 'dog' ? '🦴' : '🥛'}</button></div></div>`;
      $('#feed').onclick = () => { snd.unlock(); snd.pop(); snd.voice(S.pet); api.feed(); };
      $('#skip').onclick = confirmSkip;
    } else if (S.phase === 'feeding') {
      ui.innerHTML = `
        <button class="close-x" id="skip" title="Skip this break">✕</button>
        <div class="lock-title"><h2>Nom nom nom… ${S.pet === 'dog' ? '🦴' : '🥛'}</h2>
          <p>${name} is enjoying the ${food}. Stretch, sip some water, look out a window.</p>
          <div class="big-timer" data-countdown></div></div>`;
      $('#skip').onclick = confirmSkip;
    } else if (S.phase === 'fed') {
      const r = rewardFor(S.pet, S.level);
      const items = [];
      if (r.toy) items.push(`<div class="item"><span class="thumb">${r.toy.svg}</span><div>New toy: <b>${esc(r.toy.name)}</b><small>It's in the room now!</small></div></div>`);
      if (r.outfit) items.push(`<div class="item"><span class="thumb">${r.outfit.emoji}</span><div>New outfit: <b>${esc(r.outfit.name)}</b><small>For the next work session</small></div></div>`);
      if (!items.length) items.push(`<div class="item"><span class="thumb">🏆</span><div>The room is full of toys!<small>${name} is the happiest pet ever.</small></div></div>`);
      ui.innerHTML = `
        <div class="lock-title"><h2>Woohooo!! 🎉</h2><p>${name} is full of energy again — heart at 100%!</p>
        <div class="lock-actions"><button class="go green" id="back">Back to work 💼</button></div></div>
        <div class="reward"><h3>⭐ Level ${S.level + 1} unlocked</h3>${items.join('')}</div>`;
      $('#back').onclick = () => { snd.pop(); api.backToWork(); };
    } else {
      ui.innerHTML = '';
    }
    liveUpdate();
  }

  function confirmSkip() {
    if (document.querySelector('.modal-bg')) return;
    const name = esc(S.petName);
    const m = el(`
      <div class="modal-bg"><div class="modal">
        <h3>Skip ${name}'s break?</h3>
        <p>${name} will start again from <b>Level 1</b> — every toy and outfit goes back in the box. Your next work timer starts right away.</p>
        <div class="row"><button class="ghost" id="keep">Keep feeding 🍼</button><button class="go" id="doskip">Skip &amp; start over</button></div>
      </div></div>`);
    document.body.appendChild(m);
    $('#keep', m).onclick = () => m.remove();
    $('#doskip', m).onclick = () => { m.remove(); api.skip(); };
  }

  function renderCover() {
    const c = $('#covermsg');
    if (!c) return;
    const name = esc(S.petName);
    if (S.phase === 'hungry') c.innerHTML = `<h2>${name} is hungry 🥺</h2><p>Look at your main screen to feed them.</p>`;
    else if (S.phase === 'feeding') c.innerHTML = `<h2>Shh… ${name} is eating 🍼</h2><p>Screens are on a break · <b data-countdown></b></p>`;
    else if (S.phase === 'fed') c.innerHTML = `<h2>Woohooo! 🎉</h2><p>${name} is full of energy again.</p>`;
    else c.innerHTML = '';
    liveUpdate();
  }

  /* ---------------- sounds & moments ---------------- */
  function clearLoops() { clearInterval(hungryTimer); clearInterval(lapTimer); hungryTimer = lapTimer = null; }

  function onPhaseEnter(phase) {
    clearLoops();
    const name = S.petName;
    if (MODE === 'house') {
      if (phase === 'working' && S.sessionId !== lastSession) {
        lastSession = S.sessionId;
        playSuitUp();
      } else if (phase === 'setup') {
        say(`Hi! I'm ${name} 💕`, 4000);
      }
    }
    if (MODE === 'lock') {
      if (phase === 'hungry') {
        snd.hungry(S.pet);
        say('Feed me..');
        hungryTimer = setInterval(() => snd.hungry(S.pet), 20000);
      } else if (phase === 'feeding') {
        say(S.pet === 'dog' ? 'Crunch crunch! 😋' : 'Slurp slurp! 😋');
        const burst = () => { for (let i = 0; i < 4; i++) setTimeout(() => snd.lap(S.pet), i * 550); };
        burst();
        lapTimer = setInterval(burst, 7000);
      } else if (phase === 'fed') {
        snd.fanfare();
        setTimeout(() => snd.voice(S.pet, 2), 700);
        say('');
        confetti(); hearts(10);
      }
    }
    if (MODE === 'cover' && phase === 'fed') confetti(50);
  }

  function playSuitUp() {
    const pet = $('#pet');
    if (!pet) return;
    clearTimeout(suitTimer);
    const name = S.petName;
    pet.dataset.suited = '0';
    pet.classList.remove('suiting');
    setPetLook();
    const newOutfit = S.lastReward && S.lastReward === S.level ? rewardFor(S.pet, S.level).outfit : null;
    say(S.skippedReset ? `Starting over… let's do this! 💪` : newOutfit ? `Look, my new ${newOutfit.name.toLowerCase()}! ✨` : 'Headphones on… 🎧', 2600);
    suitTimer = setTimeout(() => {
      pet.dataset.suited = '1';
      pet.classList.add('suiting');
      setPetLook();
      snd.chime();
      setTimeout(() => snd.voice(S.pet), 900);
      suitTimer = setTimeout(() => {
        pet.classList.remove('suiting');
        say(`Let's focus, ${S.pet === 'dog' ? 'hooman' : 'human'}! 💪`, 3500);
        hearts(5);
      }, 2200);
    }, 900);
  }

  /* ---------------- main render ---------------- */
  function render(next) {
    const prev = S;
    S = next;
    snd.setMuted(S.muted);
    if (!built || built.pet !== S.pet || built.name !== S.petName) buildScene();
    const levelUp = lastLevel !== null && S.level > lastLevel;
    renderToys(levelUp && S.phase === 'fed');
    lastLevel = S.level;
    if (S.phase === 'working' && S.sessionId !== lastSession && MODE === 'house') $('#pet').dataset.suited = '0';
    setPetLook();
    if (MODE === 'house') renderHousePanel();
    if (MODE === 'lock' && (!prev || prev.phase !== S.phase)) renderLock();
    if (MODE === 'cover' && (!prev || prev.phase !== S.phase)) renderCover();
    if (S.phase !== lastPhase || (S.phase === 'working' && S.sessionId !== lastSession)) {
      lastPhase = S.phase;
      onPhaseEnter(S.phase);
    }
  }

  // Clicking the pet makes it happy
  scene.addEventListener('click', (e) => {
    if (!S || !e.target.closest('#pet')) return;
    snd.unlock();
    if (S.phase === 'setup' || S.phase === 'working' || S.phase === 'fed') { snd.voice(S.pet); hearts(4); }
  });

  api.onState(render);
  api.getState().then(render);
})();
