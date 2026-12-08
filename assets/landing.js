/* Secret Santa 2026 — landing page */
(function () {
  const REPO = 'secret-santa-2k26/secret-santa-2k26.github.io';
  const DL = {
    mac: `https://github.com/${REPO}/releases/latest/download/PetHouse-mac.zip`,
    windows: `https://github.com/${REPO}/releases/latest/download/PetHouse-windows.zip`,
  };
  const snd = window.PetSounds;
  const $ = (s) => document.querySelector(s);

  /* ---------- personal name from ?name=Riya ---------- */
  const raw = new URLSearchParams(location.search).get('name') || '';
  const name = raw.replace(/[<>{}\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (name) {
    $('#name').textContent = ', ' + name;
    $('#introTitle').textContent = `${name}, you've got a Christmas surprise!`;
    document.title = `🎅 Merry Christmas, ${name}!`;
  }

  /* ---------- which computer? ---------- */
  function detectOS() {
    const ua = navigator.userAgent || '';
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const touchMac = /Mac/i.test(plat) && navigator.maxTouchPoints > 1; // iPad
    if (/Android|iPhone|iPad|iPod/i.test(ua) || touchMac) return 'mobile';
    if (/Mac/i.test(plat) || /Macintosh/i.test(ua)) return 'mac';
    if (/Win/i.test(plat) || /Windows/i.test(ua)) return 'windows';
    return 'other';
  }
  const OS = detectOS();

  /* ---------- intro + sound ---------- */
  let soundOn = true;
  const santa = $('#santa');
  function laugh() {
    santa.classList.remove('laughing');
    void santa.offsetWidth;
    santa.classList.add('laughing');
    clearTimeout(laugh.t);
    laugh.t = setTimeout(() => santa.classList.remove('laughing'), 2600);
    if (soundOn) speak();
  }
  function speak() {
    if (!('speechSynthesis' in window)) return;
    const go = () => snd.sayHoHoHo(name);
    if (speechSynthesis.getVoices().length) go();
    else { let done = false; speechSynthesis.onvoiceschanged = () => { if (!done) { done = true; go(); } }; setTimeout(() => { if (!done) { done = true; go(); } }, 700); }
  }

  document.body.classList.add('locked');
  $('#open').onclick = () => {
    snd.unlock();
    $('#intro').classList.add('gone');
    document.body.classList.remove('locked');
    snd.playCarol({ loop: true });
    setTimeout(laugh, 500);
  };
  santa.onclick = () => { snd.unlock(); laugh(); };

  const muteBtn = $('#mute');
  muteBtn.onclick = () => {
    soundOn = !soundOn;
    snd.setMuted(!soundOn);
    if (!soundOn && 'speechSynthesis' in window) speechSynthesis.cancel();
    muteBtn.textContent = soundOn ? '🔊' : '🔇';
  };
  // Mute button readable on the light section
  const gift = $('#gift');
  new IntersectionObserver(([e]) => muteBtn.classList.toggle('dark', e.isIntersecting), { threshold: 0.15 }).observe(gift);

  /* ---------- snow ---------- */
  const cv = $('#snow'), cx = cv.getContext('2d');
  let flakes = [], W = 0, H = 0;
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(160, W / 9));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3, s: 0.4 + Math.random() * 1.2, w: Math.random() * Math.PI * 2 }));
  }
  function snow() {
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = 'rgba(255,255,255,.85)';
    for (const f of flakes) {
      f.y += f.s; f.w += 0.01; f.x += Math.sin(f.w) * 0.5;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, Math.PI * 2); cx.fill();
    }
    requestAnimationFrame(snow);
  }
  window.addEventListener('resize', size);
  size(); snow();

  /* ---------- the gift ---------- */
  const box = $('#giftBox');
  $('#peekCat').innerHTML = `<div class="pet wear-hat">${window.PetArt.svg('cat')}</div>`;
  $('#peekDog').innerHTML = `<div class="pet wear-hat">${window.PetArt.svg('dog')}</div>`;

  function burst() {
    const fx = $('#giftFx');
    const colors = ['#E63946', '#FFD166', '#2A9D8F', '#4CC9F0', '#F77F00', '#9B5DE5'];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('i');
      const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260;
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', Math.cos(a) * d + 'px');
      c.style.setProperty('--dy', Math.sin(a) * d - 80 + 'px');
      c.style.setProperty('--r', Math.random() * 720 + 'deg');
      fx.appendChild(c);
      setTimeout(() => c.remove(), 1700);
    }
  }

  function download(os) {
    // A hidden frame downloads the zip without ever leaving this page.
    const f = document.createElement('iframe');
    f.style.display = 'none';
    f.src = DL[os];
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 60000);
  }

  const STEPS = {
    mac: `<h4>🍎 Opening it on your Mac</h4><ol>
      <li>Open the downloaded <b>PetHouse-mac.zip</b> (usually in your <b>Downloads</b> folder). It unzips by itself.</li>
      <li>Drag <b>Pet House</b> into <b>Applications</b>, then double-click it.</li>
      <li>macOS says it <i>"could not verify"</i> the app, because it's a homemade gift and not from the App Store. Click <b>Done</b>.</li>
      <li>Open <b>System Settings → Privacy &amp; Security</b>, scroll down and click <b>Open Anyway</b>. You only do this once.</li></ol>
      <p class="note">Prefer Terminal? <code>xattr -dr com.apple.quarantine "/Applications/Pet House.app"</code> then open it normally. Your pet lives in the menu bar 🐾</p>`,
    windows: `<h4>🪟 Opening it on Windows</h4><ol>
      <li>Find <b>PetHouse-windows.zip</b> in your <b>Downloads</b> folder. Right-click it → <b>Extract All…</b></li>
      <li>Open the folder and double-click <b>Pet House.exe</b>.</li>
      <li>If you see <i>"Windows protected your PC"</i>, click <b>More info → Run anyway</b>. It's a homemade gift, not a store app. You only do this once.</li></ol>
      <p class="note">Your pet lives in the system tray, bottom-right (click the ^ arrow if you can't see the 🐾).</p>`,
    other: `<h4>💻 Pet House is a desktop app</h4><p class="note" style="margin:0">It runs on <b>Mac</b> and <b>Windows</b> computers. Open this page on your laptop to download it, or pick a version below.</p>`,
  };

  /* ---------- download pop-up ---------- */
  const modal = $('#dlModal');
  let chosen = null;
  const OS_LABEL = { mac: 'Mac', windows: 'Windows' };

  function openModal() {
    $('#dlPick').hidden = false;
    $('#dlDone').hidden = true;
    document.querySelectorAll('.choice').forEach((c) => c.classList.toggle('mine', c.dataset.os === OS));
    $('#dlMobile').hidden = OS !== 'mobile';
    modal.hidden = false;
    document.body.classList.add('locked');
    setTimeout(() => (modal.querySelector('.choice.mine') || modal.querySelector('.choice')).focus(), 350);
  }
  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('locked');
    showAfter();
  }
  function choose(os) {
    chosen = os;
    snd.pop();
    download(os);
    $('#dlDoneTitle').textContent = `Downloading for ${OS_LABEL[os]}… 🎉`;
    $('#dlSteps').innerHTML = STEPS[os];
    $('#dlPick').hidden = true;
    $('#dlDone').hidden = false;
    $('#dlGotIt').focus();
  }
  function showAfter() {
    const after = $('#after');
    $('#steps').innerHTML = STEPS[chosen || (OS === 'mac' || OS === 'windows' ? OS : 'other')];
    if (after.hidden) {
      after.hidden = false;
      setTimeout(() => after.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  }

  modal.querySelectorAll('.choice').forEach((c) => c.addEventListener('click', () => choose(c.dataset.os)));
  document.querySelectorAll('.dl-row [data-os]').forEach((b) => b.addEventListener('click', () => { chosen = b.dataset.os; download(chosen); $('#steps').innerHTML = STEPS[chosen]; }));
  $('#dlClose').onclick = closeModal;
  $('#dlGotIt').onclick = closeModal;
  $('#dlBack').onclick = () => { $('#dlPick').hidden = false; $('#dlDone').hidden = true; };
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  function unwrap() {
    if (box.classList.contains('open')) { openModal(); return; }
    snd.unlock();
    box.classList.add('open');
    $('#giftHint').style.opacity = 0;
    snd.pop(); burst();
    setTimeout(() => { snd.fanfare(); snd.voice('cat'); }, 350);
    setTimeout(() => snd.voice('dog', 2), 1100);
    setTimeout(openModal, 1500);
  }
  box.addEventListener('click', unwrap);
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); unwrap(); } });
})();
