const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const base = process.env.YEP_URL || 'http://localhost:4173';
const output = process.env.YEP_EVIDENCE || 'docs/evidence/v7.2';

async function measure() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => {
      if (msg.type() === 'error' || msg.text().includes('GL_INVALID')) errors.push(msg.text());
    });
    await page.goto(base + '/?pause=1&t=56.8');
    await page.waitForFunction(() => globalThis.YEPApp?.ready);
    const cuts = [];
    for (const t of [55.7, 59.2, 74.4, 79.3, 230.4, 236, 245.5, 250, 259.9, 268.7, 277.7, 285.9]) {
      await page.evaluate(t => YEPApp.seek(t, { pause: true }), t);
      await page.waitForFunction(() => !YEPApp.buffering);
      await page.evaluate(async () => {
        const { player } = YEPApp;
        const index = player.shots.indexOf(player.scene);
        await Promise.all(player.shots.slice(index, index + 3).map(s => YEPWebGL.prepare(s.id)));
        await YEPWebGL.resizing;
      });
      const cut = await page.evaluate(async time => {
        const gl = YEPWebGL.renderer.getContext();
        const m = YEPApp.metrics;
        const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
        await frame();
        m.samples = [];
        m.renders = [];
        m.longTasks = m.last = 0;
        const start = performance.now();
        YEPApp.play(true);
        while (YEPApp.player.time < time + 2.75) {
          if (performance.now() - start > 30000) throw Error('Playback stalled at ' + time);
          await frame();
        }
        YEPApp.play(false);
        return { time, end: YEPApp.player.time, elapsed: (performance.now() - start) / 1000,
          ...m.report(), preset: document.querySelector('#theater').dataset.quality,
          glError: gl.getError(), error: YEPWebGL.error };
      }, t);
      assert.equal(cut.glError, 0);
      assert.equal(cut.error, '');
      cuts.push(cut);
      console.log(t, cut.preset, cut.averageFPS.toFixed(1), 'FPS');
    }
    assert.deepEqual(errors, []);
    fs.mkdirSync(output, { recursive: true });
    fs.writeFileSync(output + '/playback.json', JSON.stringify({ browser: browser.version(), cuts, errors }, null, 2));
  } finally { await browser.close(); }
}
measure().catch(error => { console.error(error); process.exitCode = 1; });
