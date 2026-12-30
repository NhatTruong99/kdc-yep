import { ACESFilmicToneMapping, PCFShadowMap, SRGBColorSpace, WebGLRenderer } from 'three';
import { RoadWorld } from '../road-webgl.js';
import { drivingQuality } from './DrivingQuality.js';
import { sceneKinds } from './DrivingSceneManager.js';
import { DrivingWorld } from './DrivingWorld.js';

class DrivingRenderer {
  constructor() {
    this.active = false;
    this.requested = new URLSearchParams(location.search).get('renderer') === 'legacy' ? 'legacy' : '3d';
    this.useCinematic = this.requested === '3d' && location.protocol !== 'file:';
    this.fileFallback = this.requested === '3d' && !this.useCinematic ? 'Cinematic 3D: cần mở qua máy chủ cục bộ.' : '';
    this.error = this.fileFallback;
    this.level = 'high';
  }

  quality(level) {
    this.level = level;
    const update = this.world?.assets.qualityChanged(drivingQuality[level]);
    if (update) {
      this.resizing = update.catch(error => {
        this.rendererFailure = 'PBR: ' + error;
      }).finally(() => this.onInvalidate?.());
    }
  }

  ready(id) { return !sceneKinds[id] || !this.useCinematic || this.unavailable || !!this.world?.scenes.ready(id); }

  prepare(id) {
    if (!this.useCinematic || this.unavailable || this.disposed) return;
    if (!sceneKinds[id]) return;
    try {
      this.world ??= new DrivingWorld(this.level, this.getRenderer());
    } catch (error) {
      this.unavailable = true;
      this.rendererFailure = String(error);
      return;
    }
    return this.world.scenes.prepare(id);
  }

  continuous(from, to) {
    const manager = this.world?.scenes;
    const kind = manager?.kind(to);
    return kind && kind === manager.kind(from) && manager.groups.has(kind) && !manager.errors.has(kind) && !this.lost;
  }

  getRenderer() {
    if (!this.renderer) {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('WebGL2 context unavailable');
      this.renderer = new WebGLRenderer({ canvas, context: gl });
      canvas.id = 'driving-background';
      canvas.hidden = true;
      canvas.setAttribute('aria-hidden', 'true');
      document.getElementById('screen').before(canvas);
      this.renderer.outputColorSpace = SRGBColorSpace;
      this.renderer.toneMapping = ACESFilmicToneMapping;
      this.renderer.shadowMap.type = PCFShadowMap;
      canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        this.lost = true;
        this.onInvalidate?.();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        this.lost = false;
        this.onInvalidate?.();
      });
    }
    return this.renderer;
  }

  begin() {
    this.active = false;
    this.info = null;
    this.error = this.rendererFailure || (this.lost ? 'WebGL: context bị mất.' : this.fileFallback);
  }

  cinematic(context, time, id, collected) {
    const manager = this.world?.scenes;
    const kind = manager?.kind(id);
    if (!kind || this.lost || this.unavailable || this.disposed) return false;
    if (manager.errors.has(kind)) {
      this.error = `Cinematic 3D (${id}): ${manager.errors.get(kind)}`;
      return false;
    }
    if (!manager.groups.has(kind)) return false;
    try {
      this.info = this.world.draw(this.getRenderer(), time, id, collected, this.level);
      if (this.info) context.clearRect(0, 0, 1920, 1080);
      return this.active = Boolean(this.info);
    } catch (error) {
      manager.errors.set(kind, error);
      this.error = `Cinematic 3D (${id}): ${error}`;
      console.warn(this.error);
      return false;
    }
  }

  render(context, time, mode) {
    if (this.lost || this.unavailable || this.disposed) return false;
    try {
      this.legacy ??= new RoadWorld(this.getRenderer());
      this.active = this.legacy.render(context, time, mode);
      this.info = { ...this.legacy.info, backend: 'legacy', time };
      return this.active;
    } catch (error) {
      this.unavailable = true;
      this.error = this.rendererFailure = `WebGL: ${error}`;
      console.warn(this.error);
      return false;
    }
  }

  present() {
    if (this.canvas) this.canvas.hidden = this.info?.backend !== '3d';
  }

  snapshot(source, target = document.createElement('canvas'), freshlyRendered = false) {
    // Only a cut or explicit export needs a flattened frame.
    if (target.width !== source.width) target.width = source.width;
    if (target.height !== source.height) target.height = source.height;
    const ctx = target.getContext('2d');
    ctx.clearRect(0, 0, target.width, target.height);
    const opaqueDawn = this.info?.scene === 'F47' && this.info.time >= 287.79;
    if (this.info?.backend === '3d' && !opaqueDawn && !this.lost) {
      if (!freshlyRendered) this.world.render(this.renderer);
      ctx.drawImage(this.canvas, 0, 0, target.width, target.height);
    }
    ctx.drawImage(source, 0, 0);
    return target;
  }

  dispose() {
    this.disposed = true;
    this.world?.dispose();
    this.legacy?.dispose();
    this.renderer?.dispose();
    this.canvas?.remove();
  }

  get canvas() { return this.renderer?.domElement; }
}

globalThis.YEPWebGL = new DrivingRenderer();
