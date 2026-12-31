const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');
const path = require('node:path');

function failedRequest(request) {
  const error = request.failure().errorText;
  const url = request.url();
  // Chromium cancels an in-flight range when the score seeks or the page navigates.
  const scorePath = '/assets/audio/music/we-are-one.mp3';
  const { protocol, pathname } = new URL(url);
  if (error === 'net::ERR_ABORTED' && request.resourceType() === 'media' &&
      (pathname === scorePath || (protocol === 'file:' && pathname.endsWith(scorePath)))) return null;
  return `${error} ${url}`;
}

async function serve(root, launcher = path.resolve(root, 'scripts/server.cjs')) {
  const directory = path.resolve(root);
  const server = spawn(process.execPath, [launcher, directory], {
    cwd: directory, env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true,
  });
  const closed = new Promise(resolve => server.once('close', resolve));
  const base = await new Promise((resolve, reject) => {
    server.on('error', reject);
    server.on('exit', code => reject(new Error(`Local server exited (${code})`)));
    server.stdout.on('data', chunk => {
      const address = chunk.toString().match(/YEP: (http:\/\/127\.0\.0\.1:\d+)/);
      if (address) resolve(address[1]);
    });
  });
  return { base, close: async () => { server.kill(); await closed; } };
}

async function open(browser, base, query = '', instrumentAudio = false) {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  const network = { errors: [], failures: [], external: [] };
  const received = new Set();
  await context.route('**/*', route => {
    const url = route.request().url();
    if (new URL(url).origin === base) return route.continue();
    network.external.push(url);
    return route.abort('blockedbyclient');
  });
  page.on('pageerror', error => network.errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' || /GL_INVALID|GL_OUT_OF_MEMORY|context lost|Cinematic 3D \(/i.test(message.text())) {
      network.errors.push(message.text());
    }
  });
  page.on('response', response => {
    const status = response.status();
    if (status >= 400) network.failures.push(`${status} ${response.url()}`);
    else if (status < 300) received.add(new URL(response.url()).pathname.slice(1));
  });
  page.on('requestfailed', request => {
    const failure = failedRequest(request);
    if (failure) network.failures.push(failure);
  });
  if (instrumentAudio) await page.addInitScript(() => {
    const createGain = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function () {
      const gain = createGain.call(this);
      if (!window.qaAudio) {
        const analyser = this.createAnalyser();
        gain.connect(analyser);
        window.qaAudio = { context: this, analyser, values: new Float32Array(analyser.fftSize) };
      }
      return gain;
    };
  });
  const start = Date.now();
  await page.goto(base + '/' + query);
  await page.waitForFunction(() => globalThis.YEPApp?.ready, null, { timeout: 60000 });
  return { context, page, network, received, loadMs: Date.now() - start };
}

function assertClean(network) {
  assert.deepEqual(network, { errors: [], failures: [], external: [] });
}

async function withBrowser(root, run) {
  const server = await serve(root);
  let browser;
  try {
    browser = await chromium.launch({ channel: process.env.YEP_BROWSER || 'msedge', headless: true,
      args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding'] });
    return await run(browser, server.base);
  } finally {
    await browser?.close();
    await server.close();
  }
}

module.exports = { serve, open, assertClean, withBrowser, failedRequest };
