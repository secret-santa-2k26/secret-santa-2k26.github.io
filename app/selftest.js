// Drives one full round automatically and saves screenshots. Dev only; not packaged.
const fs = require('fs');
module.exports = async ({ app, state, saved, actions, lockWins, houseWin }) => {
  const out = process.env.PETHOUSE_SHOTS || '/tmp/pethouse';
  fs.mkdirSync(out, { recursive: true });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms = 20000) => { const t = Date.now(); while (!fn()) { if (Date.now() - t > ms) throw new Error('timeout waiting; phase=' + state.phase); await wait(100); } };
  const shot = async (w, name) => { const img = await w.webContents.capturePage(); fs.writeFileSync(`${out}/${name}.png`, img.toPNG()); };
  const log = (...a) => console.log('[selftest]', ...a);
  try {
    saved.work = 1; saved.brk = 1; saved.progress.cat = 0; saved.pet = 'cat';
    await wait(1500);
    actions.start(); log('start ->', state.phase);
    await wait(1800); await shot(houseWin(), '1-working');
    await until(() => state.phase === 'hungry'); log('hungry; lock windows:', lockWins().length);
    await wait(1500); await shot(lockWins()[0], '2-hungry');
    app.quit(); await wait(500); log('quit blocked while locked:', state.phase === 'hungry');
    const closeTry = lockWins()[0]; closeTry.close(); await wait(300); log('close blocked:', !closeTry.isDestroyed());
    actions.feed(); log('feed ->', state.phase);
    await wait(1500); await shot(lockWins()[0], '3-feeding');
    await until(() => state.phase === 'fed'); log('fed; level', saved.progress.cat);
    await wait(1800); await shot(lockWins()[0], '4-fed');
    actions.backToWork(); await wait(800); log('back ->', state.phase, 'locks:', lockWins().length);
    await until(() => state.phase === 'hungry');
    actions.skip(); await wait(500); log('skip ->', state.phase, 'level', saved.progress.cat, 'locks:', lockWins().length);
    actions.stop(); log('stop ->', state.phase);
    log('PASS');
  } catch (e) { log('FAIL', e.message); }
  app.exit(0);
};
