const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { failedRequest } = require('./release-browser.cjs');
require('../config/edit.js');

const base = process.env.YEP_URL || 'http://localhost:4173';
const output = path.resolve(process.env.YEP_EVIDENCE || 'docs/evidence/v7.2');
const times = [56.8, 58.5, 58.84, 59.5, 60.05, 74.7, 75, 76, 77.5, 78, 79.5, 80.1,
  231, 232.68, 233, 235.9, 236.5, 237.9, 246.1, 249, 250.6, 251.9, 252, 254, 255.9, 258, 260.4,
  261, 262.2, 264.9, 265.1, 269.4, 270, 271.5, 273, 273.9, 278.4, 279, 279.5, 280.5, 281.3,
  284, 285, 285.8, 286.5, 286.9, 287.8];
fs.mkdirSync(output, { recursive: true });

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const errors = [], failures = [], external = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error' || /GL_INVALID|GL_OUT_OF_MEMORY/.test(message.text())) errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
    page.on('requestfailed', request => {
      const failure = failedRequest(request);
      if (failure) failures.push(failure);
    });
    await page.route('**/*', route => {
      if (new URL(route.request().url()).origin === new URL(base).origin) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    await page.addInitScript(() => {
      window.webglCanvases = new Set();
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        const result = original.call(this, type, ...args);
        if (/^(webgl2?|experimental-webgl)$/.test(type) && result) window.webglCanvases.add(this);
        return result;
      };
    });

    async function open(params) {
      if (page.url().startsWith(base + '/')) {
        await page.waitForFunction(() => !YEPApp.buffering && YEPApp.assets.pending.size === 0);
      }
      await page.goto(`${base}/?${params}&pause=1`);
      await page.waitForFunction(() => globalThis.YEPApp?.ready);
    }
    async function seek(time) {
      await page.evaluate(t => YEPApp.seek(YEPEdit.toShow(t), { pause: true }), time);
      await page.waitForFunction(t => !YEPApp.buffering && Math.abs(YEPWebGL.info?.time - t) < 1e-7, time, { timeout: 15000 });
      return page.evaluate(() => ({ ...YEPWebGL.info, playerGems: YEPApp.player.gems, error: YEPWebGL.error }));
    }
    async function pixels() {
      return page.evaluate(() => YEPApp.snapshot().toDataURL());
    }

    await open('renderer=3d&t=56.8');
    await page.addStyleTag({ content: '.chrome,#toast{display:none!important}' });
    const frames = {};
    for (const time of times) {
      const info = frames[time] = await seek(time);
      assert.equal(info.backend, '3d', info.error);
      assert.equal(info.error, '');
      assert(info.drawCalls > 0 && info.textureCount > 0);
      assert.deepEqual(info.collected, info.playerGems);
      await page.locator('#screen').screenshot({ path: path.join(output, `${info.scene}-${time.toFixed(2)}.png`) });
    }
    assert.equal(frames[78].distance, 30);
    for (const time of [232.68, 233, 235.9]) {
      assert.equal(frames[time].speed, 0);
      assert(Math.abs(frames[time].distance - frames[233].distance) < 1e-7);
    }
    assert(frames[236.5].speed > 0);
    assert(frames[249].actors[1].x > frames[249].actors[0].x + frames[249].actors[0].height);
    assert(frames[264.9].lane < 0);
    assert.equal(frames[285].door, 2);
    assert.equal(frames[286.5].door, 6.3);
    assert(frames[287.8].distance > 350);
    assert.deepEqual(frames[284].gemColors, ['#329AFF','#FF8427','#00ECBF','#FF3159','#B970FF','#FFD436']);
    for (const [i, hit] of [255.9,260.4,264.9,269.4,273.9,278.4].entries()) {
      assert.equal((await seek(hit - .001)).gems, i);
      assert.equal(frames[hit].gems, i + 1);
    }
    assert(Math.abs(frames[58.84].distance - 26.4) < 1e-6);
    assert.equal(frames[58.84].camera.pan, 0);
    assert(frames[59.5].camera.pan > 0);
    assert(frames[254].lane > 0);
    assert.deepEqual(frames[255.9].gemColors.slice(0, 2), ['#329AFF', '#FF8427']);
    assert.equal(frames[255.9].gems, 1);
    assert.equal(frames[260.4].gems, 2);
    assert(frames[254].headlightAngle < frames[255.9].headlightAngle);
    assert(frames[255.9].headlightAngle < frames[260.4].headlightAngle);
    assert.equal((await seek(255.899)).gems, 0);
    assert.equal((await seek(260.399)).gems, 1);
    const near = await seek(255.9);
    const expected = await pixels();
    for (const boundary of [261, 270, 279]) {
      const before = await seek(boundary - .001);
      const after = await seek(boundary);
      assert.equal(before.world, 'tunnel');
      assert.equal(after.world, 'tunnel');
      assert(Math.abs(after.distance - before.distance) < .02);
      assert(Math.abs(after.camera.x - before.camera.x) < .02);
      assert(Math.abs(after.camera.z - before.camera.z) < .02);
    }
    assert.equal((await seek(280)).gems, 6);
    assert.deepEqual(await seek(255.9), near);
    assert.equal(await pixels(), expected, 'The same absolute time must produce identical pixels after a reverse seek');
    await seek(58.84);
    assert.equal((await seek(60.05)).scene, 'F12');
    await page.locator('#screen').screenshot({ path: path.join(output, 'F12-60.05.png') });
    assert.equal((await seek(233)).backend, '3d');
    for (const [level, width] of Object.entries({low:1280, medium:1600, ultra:2560, high:1920})) {
      await page.evaluate(level => {
        const control = document.querySelector('#quality');
        control.value = level;
        control.dispatchEvent(new Event('change'));
      }, level);
      await page.waitForFunction(level => YEPWebGL.info?.quality === level, level);
      await page.evaluate(() => YEPWebGL.resizing);
      const sizes = await page.evaluate(() => {
        const assets = YEPWebGL.world.assets;
        return Array.from(assets.sources.keys(), tex => tex.image.width);
      });
      assert.equal(Math.max(...sizes), { low:512, medium:768, high:1024, ultra:2048 }[level]);
      assert.deepEqual(await page.evaluate(() => [YEPWebGL.canvas.width, document.querySelector('#screen').width]), [width,width]);
    }
    for (const time of [56.33,60.3,74,80.7,230.94,238.07,245.93,288.06,289.1,291.2]) {
      await page.evaluate(t => YEPApp.seek(YEPEdit.toShow(t), { pause:true }), time);
      await page.waitForFunction(() => !YEPApp.buffering && !YEPWebGL.active);
      await page.locator('#screen').screenshot({ path:path.join(output, 'cut-' + time + '.png') });
    }
    assert.equal((await seek(254)).backend, '3d');
    const context = await page.evaluate(() => {
      const gl = YEPWebGL.renderer.getContext();
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      return { preserved:gl.getContextAttributes().preserveDrawingBuffer, count: webglCanvases.size, version: gl.getParameter(gl.VERSION),
        renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null };
    });
    assert.equal(context.count, 1);
    assert.equal(context.preserved, false);
    assert.match(context.version, /WebGL 2\.0/);

    await open('t=58');
    assert.equal((await seek(58)).backend, '3d');
    await page.waitForFunction(() => YEPWebGL.ready('F13'));
    await open('renderer=legacy&t=58');
    assert.equal((await seek(58)).backend, 'legacy');
    assert.equal(await page.evaluate(() => webglCanvases.size), 1);
    assert.deepEqual({ errors, failures, external }, { errors: [], failures: [], external: [] });

    const degraded = await browser.newPage();
    await degraded.route('**/resort-gate.glb', route => route.abort());
    await degraded.goto(`${base}/?renderer=3d&t=58&pause=1`);
    await degraded.waitForFunction(() => globalThis.YEPApp?.ready);
    assert.equal(await degraded.evaluate(() => YEPWebGL.info.backend), 'legacy');
    assert.match(await degraded.evaluate(() => YEPWebGL.error), /Cinematic 3D \(F11A\)/);
    await degraded.evaluate(() => YEPApp.seek(254, { pause: true }));
    await degraded.waitForFunction(() => YEPWebGL.info?.time === 254);
    assert.equal(await degraded.evaluate(() => YEPWebGL.info.backend), '3d');
    const fallback = { missingGate: 'legacy', tunnel: '3d' };
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ browser: browser.version(), context, frames, fallback, errors, failures, external }, null, 2));
    console.log(`PASS ${times.length} WebGL2 frames, reverse seek, chapter boundaries, gem timings and legacy selection`);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
