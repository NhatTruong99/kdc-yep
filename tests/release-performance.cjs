const assert = require('node:assert/strict');
const { open, assertClean } = require('./release-browser.cjs');

async function full(browser, base, report, gpu) {
  const { page, loadMs, network } = await open(browser, base, '?mode=presentation', true);
  await page.evaluate(() => {
    const samples = [], scenes = new Map(), quality = new Set(), buffer = [];
    let start = null, end, last, bufferStart, peakHeapBytes = 0, peakVramBytes = 0, maxAudio = 0;
    const tasks = [];
    const observer = new PerformanceObserver(list => tasks.push(...list.getEntries()));
    observer.observe({ type:'longtask', buffered:true });

    function vramEstimate() {
      const world = YEPWebGL.world;
      const renderer = YEPWebGL.renderer;
      if (!world || !renderer) return 0;
      const geometries = new Set(), textures = new Set();
      const collectGeometry = geometry => {
        if (!geometry) return;
        for (const data of [geometry.index, ...Object.values(geometry.attributes)]) {
          const array = data?.array || data?.data?.array;
          if (array) geometries.add(array);
        }
      };
      for (const resource of world.assets.resources) {
        if (resource.isTexture) textures.add(resource);
        else if (resource.isRenderTarget) textures.add(...resource.textures);
        else if (resource.isBufferGeometry) collectGeometry(resource);
        else if (resource.isInstancedMesh) geometries.add(resource.instanceMatrix.array);
      }
      for (const group of world.scenes.groups.values()) {
        const shadow = group.lighting.sun.shadow.map;
        if (shadow) textures.add(...shadow.textures);
      }
      let bytes = renderer.domElement.width * renderer.domElement.height * 8;
      for (const texture of textures) {
        if (!renderer.properties.has(texture)) continue;
        const { width, height } = texture.image || {};
        if (width && height) bytes += width * height * (texture.type === 1016 ? 8 : 4) * (texture.generateMipmaps ? 4/3 : 1);
      }
      for (const array of geometries) bytes += array.byteLength;
      return Math.round(bytes);
    }

    let nextMeasurement = 0;
    function measure(now) {
      const { player, buffering } = YEPApp;
      if (!player.playing && start === null) { requestAnimationFrame(measure); return; }
      if (start === null) start = now;
      if (last !== undefined) samples.push(now - last);
      last = now;
      const id = player.scene.id;
      const scene = scenes.get(id) || { start:player.time, frames:0, rendered:0, maxDrawCalls:0, maxTriangles:0, maxTextures:0, backends:[] };
      scenes.set(id, scene);
      scene.frames++;
      if (!buffering) {
        scene.rendered++;
        const info = YEPWebGL.info;
        const backend = info?.backend || 'Canvas 2D';
        if (!scene.backends.includes(backend)) scene.backends.push(backend);
        scene.maxDrawCalls = Math.max(scene.maxDrawCalls, info?.drawCalls || 0);
        scene.maxTriangles = Math.max(scene.maxTriangles, info?.triangles || 0);
        scene.maxTextures = Math.max(scene.maxTextures, info?.textureCount || 0);
      }
      quality.add(document.querySelector('#theater').dataset.quality);
      if (buffering && bufferStart === undefined) bufferStart = now;
      if (!buffering && bufferStart !== undefined) { buffer.push([id, now - bufferStart]); bufferStart = undefined; }
      if (now >= nextMeasurement) {
        nextMeasurement = now + 500;
        peakHeapBytes = Math.max(peakHeapBytes, performance.memory?.usedJSHeapSize || 0);
        peakVramBytes = Math.max(peakVramBytes, vramEstimate());
        if (window.qaAudio) {
          const { analyser, values } = qaAudio;
          analyser.getFloatTimeDomainData(values);
          for (const value of values) maxAudio = Math.max(maxAudio, Math.abs(value));
        }
      }
      if (player.time < 300 || player.playing) { requestAnimationFrame(measure); return; }
      end = now;
      observer.disconnect();
      const sorted = [...samples].sort((a,b) => a-b);
      const percentile = p => sorted[Math.ceil(sorted.length * p) - 1];
      const mean = values => values.reduce((a,b) => a+b, 0) / values.length;
      const middle = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 ? sorted[middle] : (sorted[middle-1] + sorted[middle]) / 2;
      window.qaPlayback = { elapsedSeconds:(end-start)/1000, time:player.time, speed:player.speed, playing:player.playing,
        frames:samples.length, averageFPS:1000/mean(samples), medianFPS:1000/median, medianFrameMs:median,
        onePercentLowFPS:1000/mean(sorted.slice(-Math.ceil(sorted.length*.01))), p95FrameMs:percentile(.95),
        p99FrameMs:percentile(.99), maxFrameMs:sorted.at(-1), peakHeapBytes:peakHeapBytes || null, peakVramBytes,
        longTasks:tasks.filter(task => task.startTime >= start && task.startTime < end).length,
        initial2DLoad:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd,
        shaderCompileMs:Object.fromEntries(YEPWebGL.world.scenes.compileMs),
        scenes:Object.fromEntries(scenes), quality:[...quality], buffer, maxAudio, voice:YEPApp.sound.voiceSupported,
        failed:[...YEPApp.assets.failed], errors:[...YEPWebGL.world.scenes.errors.keys()], frameTimesMs:samples };
    }
    requestAnimationFrame(measure);
  });
  await page.click('#start-auto');
  for (const time of [60,120,180,240,300]) {
    await page.waitForFunction(t => YEPApp.player.time >= t, time, { timeout: 180000 });
    console.log(`Realtime: ${time}/300 s`);
  }
  await page.waitForFunction(() => window.qaPlayback);
  const playback = await page.evaluate(() => window.qaPlayback);
  const renderer = await gpu(page);
  assert.equal(renderer.error, 0);
  assert.deepEqual([playback.time, playback.speed, playback.playing], [300,1,false]);
  assert.equal(Object.keys(playback.scenes).length, 49);
  for (const [id, scene] of Object.entries(playback.scenes)) assert(scene.rendered > 0, id);
  for (const id of ['F11A','F14','F41','F43','F44','F45','F46','F47']) assert(playback.scenes[id].backends.includes('3d'), id);
  assert(playback.elapsedSeconds >= 299 && playback.maxAudio > .002);
  assert.deepEqual([playback.failed, playback.errors], [[], []]);
  assertClean(network);
  assert.equal(playback.errors.length, 0);
  report('full-playback', { browser:browser.version(), renderer, loadMs, playback, network });
  console.log(`${playback.elapsedSeconds.toFixed(2)}s wall clock, ${playback.averageFPS.toFixed(2)} mean FPS`);
}

module.exports = { full };
