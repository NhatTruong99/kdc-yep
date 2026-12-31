const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { once } = require('node:events');
const { open, serve, assertClean, withBrowser } = require('./release-browser.cjs');
const { shots, assets, duration } = require('../timeline.json');
const manifest = require('../assets/driving-3d/config/asset-manifest.json');
const { GEM_TIMES } = require('../src/core.js');
require('../config/edit.js');
const { toShow, toSource } = YEPEdit;

const root = path.resolve(process.env.YEP_ROOT || 'dist');
const evidence = path.resolve(process.env.YEP_EVIDENCE || 'docs/evidence/v7.1/release');
const previews = path.resolve(process.env.YEP_PREVIEWS || 'previews/v7.1');
const build = JSON.parse(fs.readFileSync(path.join(root, 'BUILD.json')));
const times = [54,56.39,56.4,56.8,57.2,57.5,58,58.5,58.84,59,59.5,59.99,60,60.2,
  72.7,74.45,75,76,77,78,79,79.9,80,82,231,232,232.68,234,235.9,237.9,238,
  246,247,249,251.9,252,254,255.8,255.9,256,260.4,260.99,261,264.9,269.4,269.99,270,
  273.9,276,278.4,278.99,279,280,282,284,285,286,286.5,287,287.9,288,299.99];
const stills = { F11A: 57.5, F14: 77, F41: 234, F43: 249, F44: 256, F45: 264.9, F46: 273.9, F47: 286.5 };
const clips = [['F11A',56.4,60], ['F14',75,80], ['F41',231,238], ['F43',246,252], ['F44-F47',252,288]]
  .map(([id,start,end]) => [id,toShow(start),Number((toShow(end)-toShow(start)).toFixed(3))]);
const cinematic = new Set(['F11A','F12','F13','F14','F15','F41','F43','F44','F45','F46','F47']);
const sceneAt = time => shots.find(shot => time < shot.end) || shots.at(-1);
const expect3D = (id, t) => cinematic.has(id) && (id !== 'F12' || t < 60.11) &&
  (id !== 'F13' || t >= 74.1) && (id !== 'F15' || t < 80.45);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function report(name, data) {
  fs.mkdirSync(evidence, { recursive: true });
  fs.writeFileSync(path.join(evidence, name + '.json'), JSON.stringify({ date: new Date().toISOString(), build, ...data }, null, 2));
}

function pixels(data) { return Buffer.from(data.split(',')[1], 'base64'); }

function checkFrame(time, frame) {
  const id = sceneAt(time).id;
  assert.equal(frame.scene, id, `Timeline at ${time}`);
  assert.equal(frame.error, '', `${id} at ${time}`);
  assert.equal(frame.info?.backend === '3d', expect3D(id, time), `${id} at ${time}`);
  if (frame.info?.backend === '3d') {
    assert(Math.abs(frame.info.time-time)<1e-7);
    assert(frame.info.drawCalls > 0 && frame.info.textureCount > 0);
    assert.deepEqual(frame.info.collected, GEM_TIMES.map(hit => time >= hit));
  }
}

async function mimeChecks() {
  const types = { glb:'model/gltf-binary', hdr:'image/vnd.radiance', ktx2:'image/ktx2', js:'text/javascript',
    json:'application/json', webp:'image/webp', png:'image/png', svg:'image/svg+xml', mp4:'video/mp4', wav:'audio/wav',
    mp3:'audio/mpeg', ttf:'font/ttf' };
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'yep-mime-'));
  let server;
  try {
    for (const ext of Object.keys(types)) fs.writeFileSync(path.join(directory, 'sample.' + ext), '12345678');
    server = await serve(directory, path.resolve('scripts/server.cjs'));
    for (const [ext, mime] of Object.entries(types)) {
      const url = `${server.base}/sample.${ext}`;
      const head = await fetch(url, { method: 'HEAD' });
      assert.equal(head.status, 200);
      assert.equal(head.headers.get('content-type').split(';')[0], mime);
      assert.equal(await head.text(), '');
      const partial = await fetch(url, { headers: { Range: 'bytes=2-4' } });
      assert.equal(partial.status, 206);
      assert.equal(partial.headers.get('content-range'), 'bytes 2-4/8');
      assert.equal(await partial.text(), '345');
      const suffix = await fetch(url, { headers: { Range: 'bytes=-2' } });
      assert.equal(suffix.status, 206);
      assert.equal(await suffix.text(), '78');
    }
    return types;
  } finally {
    await server?.close();
    fs.rmSync(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

async function gpu(page) {
  return page.evaluate(() => {
    const gl = YEPWebGL.renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return { version: gl.getParameter(gl.VERSION), renderer: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION), parallelCompile: !!gl.getExtension('KHR_parallel_shader_compile'),
      error: gl.getError() };
  });
}

async function seek(page, time, snapshot = false) {
  return page.evaluate(async ({ t, snapshot }) => {
    YEPApp.seek(t, { pause: true });
    const deadline = performance.now() + 30000;
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    do {
      await frame();
      if (performance.now() > deadline) throw Error('Buffering at ' + t);
    } while (YEPApp.buffering);
    await frame();
    return { scene:YEPApp.player.scene.id, info:YEPWebGL.info, error:YEPWebGL.error,
      time:YEPApp.player.time, gems:YEPApp.player.gems, backend: YEPWebGL.info?.backend,
      data:snapshot ? YEPApp.snapshot().toDataURL() : null, playing:YEPApp.player.playing };
  }, { t:toShow(time), snapshot });
}

async function rasterDifference(page, expected, actual) {
  return page.evaluate(async frames => {
    async function decode(src) {
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', { willReadFrequently:true });
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    }
    const [a, b] = await Promise.all(frames.map(decode));
    if (a.length !== b.length) throw Error('Seek changed frame dimensions');
    let sum = 0, max = 0, changed = 0;
    for (let offset = 0; offset < a.length; offset += 4) {
      const r = Math.abs(a[offset] - b[offset]);
      const g = Math.abs(a[offset + 1] - b[offset + 1]);
      const blue = Math.abs(a[offset + 2] - b[offset + 2]);
      const alpha = Math.abs(a[offset + 3] - b[offset + 3]);
      const peak = Math.max(r,g,blue,alpha);
      sum += r + g + blue + alpha;
      max = Math.max(max, peak);
      if (peak > 8) changed++;
    }
    return { meanDelta:sum / (a.length * .75), maxDelta:max, fractionAbove8:changed * 4 / a.length };
  }, [expected, actual]);
}

async function functional(browser, base, smoke) {
  const { page, network, received, loadMs } = await open(browser, base, '?t=0&pause=1&capture=1', smoke);
  const capture = time => page.evaluate(t => YEPApp.capture(t), toShow(time));
  const checkpoints = {};
  const actualTimes = smoke ? [0, 57.5, 86, 234, 255.9, 286.5, 299.99] : times;
  if (!smoke) fs.mkdirSync(path.join(previews, 'frames'), { recursive: true });
  for (const time of actualTimes) {
    const frame = await capture(time);
    checkFrame(time, frame);
    const png = pixels(frame.data);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1920,1080]);
    checkpoints[time] = { scene:frame.scene, info:frame.info, sha256:digest(png) };
    if (!smoke) {
      const name = `${frame.scene}-${time.toFixed(2)}.png`;
      fs.writeFileSync(path.join(previews, 'frames', name), png);
      if (stills[frame.scene] === time) fs.writeFileSync(path.join(previews, `${frame.scene}.png`), png);
    }
  }
  const renderer = await gpu(page);
  assert.match(renderer.version, /WebGL 2\.0/);
  assert.equal(renderer.error, 0);
  if (smoke) {
    await seek(page, 254);
    const audio = await page.evaluate(() => YEPApp.sound.enabled);
    assert.equal(audio, false);
    await page.click('#audio');
    await page.click('#play');
    await page.waitForFunction(() => {
      const { context, analyser, values } = qaAudio;
      analyser.getFloatTimeDomainData(values);
      const { music } = YEPApp.sound;
      return context.state === 'running' && values.some(value => Math.abs(value) > .002) &&
        !music.paused && !music.error && Math.abs(music.currentTime - YEPApp.player.time) < .3;
    });
    await page.click('#play');
    await page.waitForFunction(() => qaAudio.context.state === 'suspended');
    await page.click('#audio');
    assert.equal(await page.evaluate(() => YEPApp.sound.enabled), false);
    assertClean(network);
    report('extracted-smoke', { browser:browser.version(), renderer, loadMs, checkpoints, audioSignal:true,
      localVietnameseVoice:await page.evaluate(() => YEPApp.sound.voiceSupported), network });
    return;
  }

  const midpoints = [];
  for (const shot of shots) {
    const time = (shot.start + shot.end) / 2;
    const frame = await seek(page, time);
    checkFrame(time, frame);
    midpoints.push(frame.scene);
  }
  assert.equal(midpoints.length, 49);
  assert.equal(duration, 300);
  const pairs = [[0,300],[300,0],[280,254],[254,280],[287,56.4],[79,58],[255.9,286],[286,255.9]];
  const stable = new Map();
  for (const time of [0,300,280,254,287,56.4,79,58,255.9,286]) {
    const frame = await seek(page, time, true);
    assert.equal(frame.time, toShow(time));
    stable.set(time, frame);
  }
  const seekComparisons = [];
  for (let repeat = 0; repeat < 3; repeat++) {
    for (const [from, to] of pairs) {
      await seek(page, from);
      const { data, ...frame } = await seek(page, to, true);
      const { data:reference, ...expected } = stable.get(to);
      assert.deepEqual(frame, expected, `Seek ${from} -> ${to}`);
      const samePixels = data === reference;
      const comparison = { from, to, samePixels };
      if (!samePixels) {
        const delta = comparison.delta = await rasterDifference(page, reference, data);
        // Chromium may resample small 2D sprites differently under GPU pressure.
        // Allow that edge variance only on a Canvas 2D scene.
        const acceptable = !frame.backend && delta.meanDelta <= .35 && delta.maxDelta <= 64 && delta.fractionAbove8 <= .015;
        if (!acceptable) {
          fs.mkdirSync(evidence, { recursive:true });
          fs.writeFileSync(path.join(evidence, 'seek-expected.png'), pixels(reference));
          fs.writeFileSync(path.join(evidence, 'seek-actual.png'), pixels(data));
        }
        assert(acceptable, `Seek ${from} -> ${to}: pixels differ ${JSON.stringify(delta)}`);
      }
      seekComparisons.push(comparison);
    }
  }
  for (const [index, time] of GEM_TIMES.entries()) {
    assert.equal((await seek(page, time - .001)).info.gems, index);
    assert.equal((await seek(page, time)).info.gems, index + 1);
  }
  for (const t of [255.9, 286]) {
    await seek(page, t - .06);
    await page.evaluate(() => YEPApp.play(true));
    await page.waitForFunction(time => {
      if (YEPApp.player.time < time) return false;
      YEPApp.play(false);
      return true;
    }, t);
    const paused = await page.evaluate(() => YEPApp.player.time);
    assert(paused >= t && paused < t + .2);
    await page.waitForTimeout(350);
    const state = await page.evaluate(() => [YEPApp.player.time, YEPApp.player.playing]);
    assert.deepEqual(state, [paused, false]);
  }
  for (let replay = 0; replay < 3; replay++) {
    await seek(page, 300);
    await page.evaluate(() => YEPApp.play(true));
    await page.waitForFunction(() => YEPApp.player.scene.id === 'F01' && YEPApp.player.time > .03);
    assert(await page.evaluate(() => YEPApp.player.time < 1));
    await page.evaluate(() => YEPApp.play(false));
  }
  for (const time of [261,270,279]) {
    const before = (await seek(page, time - .001)).info;
    const after = (await seek(page, time)).info;
    assert.equal(before.world, after.world);
    assert(Math.hypot(after.camera.x-before.camera.x, after.camera.y-before.camera.y, after.camera.z-before.camera.z) < .03);
  }
  assert.equal(checkpoints[232.68].info.distance, checkpoints[234].info.distance);
  assert.equal(checkpoints[234].info.speed, 0);
  assert(checkpoints[237.9].info.speed > 0);
  const [left, right] = checkpoints[249].info.actors;
  assert(right.x - left.x > left.height, 'F43 projected vehicles are separate');
  assert.equal(checkpoints[285].info.door, 2);
  assert.equal(checkpoints[286.5].info.door, 6.3);
  assert(checkpoints[286.5].info.distance < 350 && checkpoints[287.9].info.distance > 350);

  const inventory = [...new Set([...assets, 'media/facade-original.png',
    ...manifest.files.filter(file => /^(decals|environments|models|textures)\//.test(file))
      .map(file => 'assets/driving-3d/' + file)])];
  const reference = manifest.files.filter(file => /^(art|config)\//.test(file));
  const used = inventory.filter(asset => received.has(asset));
  const models = used.filter(asset => asset.endsWith('.glb'));
  assert.equal(models.length, 12, 'All models must be loaded by the actual renderer');
  await page.evaluate(async paths => {
    for (let start = 0; start < paths.length; start += 8) {
      await Promise.all(paths.slice(start, start + 8).map(async file => {
        if (/\.(webp|png|jpg|svg)$/i.test(file)) {
          const image = new Image();
          image.src = file;
          await image.decode().catch(error => { throw Error(`${file}: ${error.message}`); });
          if (!image.naturalWidth) throw Error(file + ' decoded without dimensions');
        } else {
          const response = await fetch(file);
          if (!response.ok || !(await response.arrayBuffer()).byteLength) throw Error('Empty asset: ' + file);
        }
      }));
    }
  }, inventory);
  for (const file of reference) {
    const bytes = fs.readFileSync(path.join('assets/driving-3d', file));
    if (file.endsWith('.json')) JSON.parse(bytes.toString('utf8'));
    else await page.evaluate(async ({ file, data }) => {
      const image = new Image();
      image.src = `data:image/webp;base64,${data}`;
      await image.decode().catch(error => { throw Error(`${file}: ${error.message}`); });
    }, { file, data:bytes.toString('base64') });
  }
  assert.deepEqual(await page.evaluate(() => [...YEPApp.assets.failed]), []);
  assertClean(network);
  report('functional', { browser:browser.version(), renderer, loadMs, checkpoints, midpoints, pairs, repetitions:3, replays:3, seekComparisons,
    assets:{ validated:inventory.length, observedInScenes:used.length, models,
      inventoryOnly:inventory.filter(file => !used.includes(file)), sourceReferenceValidated:reference },
    mime:await mimeChecks(), network });
  console.log(`${actualTimes.length} composite frames, ${midpoints.length} scenes, ${inventory.length} assets, ${pairs.length * 3} reverse/forward checks`);
}

async function video(browser, base) {
  const ffmpeg = process.env.FFMPEG || 'ffmpeg';
  const ffprobe = process.env.FFPROBE || 'ffprobe';
  execFileSync(ffmpeg, ['-version'], { stdio:'ignore' });
  const { page, network, loadMs } = await open(browser, base, '?t=0&pause=1&capture=1');
  fs.mkdirSync(previews, { recursive:true });
  const rendererFrames = [];
  const fps = 30;
  for (const [name, start, length] of clips) {
    const output = path.join(previews, `${name}.mp4`);
    const temporary = path.join(previews, `${name}.rendering.mp4`);
    const encoder = spawn(ffmpeg, ['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),
      '-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17',
      '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709',
      '-color_trc','bt709','-movflags','+faststart',temporary], { stdio:['pipe','ignore','inherit'], windowsHide:true });
    const finished = once(encoder, 'close');
    const streamFailed = once(encoder.stdin, 'error').then(([error]) => { throw error; });
    streamFailed.catch(() => {});
    const total = Math.round(fps * length);
    const samples = [];
    let lastSuccessfulTime;
    try {
      for (let index = 0; index < total; index++) {
        const time = start + index / fps;
        const frame = await page.evaluate(t => YEPApp.capture(t, 'image/jpeg'), time);
        checkFrame(toSource(time), frame);
        const jpeg = pixels(frame.data);
        if (index === 0 || index === total - 1 || index === Math.floor(total / 2)) samples.push({ index, time, sha256:digest(jpeg) });
        await Promise.race([streamFailed,
          new Promise((resolve, reject) => encoder.stdin.write(jpeg, error => error ? reject(error) : resolve()))]);
        lastSuccessfulTime = time;
        if ((index + 1) % 150 === 0) console.log(`${name}: ${index + 1}/${total}`);
      }
      encoder.stdin.end();
      const [code] = await finished;
      assert.equal(code, 0, name);
      for (const sample of samples) {
        const replay = await page.evaluate(t => YEPApp.capture(t, 'image/jpeg'), sample.time);
        assert.equal(digest(pixels(replay.data)), sample.sha256, `${name}: deterministic frame ${sample.index}`);
      }
      const probe = JSON.parse(execFileSync(ffprobe, ['-v','error','-show_streams','-show_format','-of','json',temporary], { encoding:'utf8' }));
      assert.equal(probe.streams.length, 1);
      const { codec_name, width, height, r_frame_rate, nb_frames, duration } = probe.streams[0];
      assert.deepEqual([codec_name,width,height,r_frame_rate,Number(nb_frames),Number(duration)], ['h264',1920,1080,'30/1',total,length]);
      fs.renameSync(temporary, output);
      rendererFrames.push({ name, start, length, fps, total, samples, sha256:digest(fs.readFileSync(output)), bytes:fs.statSync(output).size });
      console.log(`${name}: ${total} frames, ${length}s, H.264 1080p30`);
    } catch (error) {
      encoder.kill();
      await finished.catch(() => {});
      throw new Error(`${name}: last frame ${lastSuccessfulTime ?? 'none'}`, { cause:error });
    } finally {
      fs.rmSync(temporary, { force:true });
    }
  }
  assertClean(network);
  report('video', { browser:browser.version(), renderer:await gpu(page), loadMs, clips:rendererFrames, network });
}

const mode = process.argv[2];
withBrowser(root, (browser, base) => {
  if (mode === 'video') return video(browser, base);
  if (mode === 'full') return require('./release-performance.cjs').full(browser, base, report, gpu);
  return functional(browser, base, mode === 'smoke');
}).catch(error => { console.error(error); process.exitCode = 1; });
