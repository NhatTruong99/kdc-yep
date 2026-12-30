import { Color, Scene, Vector3, MathUtils } from 'three';
import { DrivingAssetManager } from './DrivingAssetManager.js';
import { DrivingCamera } from './DrivingCamera.js';
import { DrivingSceneManager } from './DrivingSceneManager.js';
import { EnvironmentManager } from './EnvironmentManager.js';
import { DrivingQuality, drivingQuality } from './DrivingQuality.js';

export class DrivingWorld {
  constructor(level, renderer) {
    this.scene = new Scene();
    this.assets = new DrivingAssetManager(drivingQuality[level], renderer);
    this.quality = new DrivingQuality(this.assets);
    this.camera = new DrivingCamera();
    this.scenes = new DrivingSceneManager(this.scene, this.assets, new EnvironmentManager(this.assets));
    this.projection = new Vector3();
    this.dawn = new Color();
    this.night = new Color(0x203044);
    this.gold = new Color(0xffdf9b);
  }

  project(spline, d, lane, h, position) {
    const point = this.projection;
    if (position) point.copy(position);
    else spline.point(d, lane, 0, point);
    point.project(this.camera.camera);
    const x = (point.x + 1) * 960;
    const y = (1 - point.y) * 540;
    spline.point(d, lane, h, point).project(this.camera.camera);
    return { x, y, height: y - (1 - point.y) * 540 };
  }

  render(renderer) {
    renderer.render(this.scene, this.camera.camera);
    const { calls, triangles } = renderer.info.render;
    this.quality.finish(renderer);
    return { drawCalls: calls + Number(this.quality.enabled), triangles };
  }

  draw(renderer, time, id, collected, level) {
    const state = this.scenes.select(id);
    if (!state) return null;
    const { kind, spline, path, road, lighting, environment } = state;
    const preset = drivingQuality[level];
    const vehicle = state.vehicle.sample(time);
    const { camera, pan } = this.camera.sample(spline, path, kind, time, vehicle);
    const { distance, lane } = vehicle;
    this.assets.wind.value = time;
    state.cabin?.sample(time, vehicle, spline);
    lighting.sample(spline, vehicle, collected, time, path);
    state.portal?.sample(time, distance);
    state.gems?.sample(time, distance, path, spline, collected, state.portal);
    state.effects.sample(spline, distance, time);
    state.plants?.sample(distance, preset);
    road.sample(distance, preset);
    this.quality.apply(renderer, preset, lighting);
    renderer.toneMappingExposure = environment.tunnel ? 1.27 : environment.rain ? 1.05 : 1.12;
    if (environment.tunnel) {
      const open = MathUtils.smoothstep(time, 284.98, 286.72);
      this.scene.background = this.dawn.copy(environment.sky).lerp(this.gold, open);
      this.scene.fog.color.copy(this.dawn);
      this.scene.fog.near = 28 - open * 26;
      this.scene.fog.far = 101 - open * 83;
    } else if (kind === 'entrance') {
      const inside = MathUtils.smoothstep(distance, 27, 40);
      this.scene.fog.color.set(0x91aabe).lerp(this.night, inside);
      this.scene.environmentIntensity = .95 - inside * .66;
      this.scene.fog.far = 84 - 18 * inside;
      lighting.sun.intensity = 1.04 - .83 * inside;
      lighting.hemi.intensity = 1.18 - .32 * inside;
      renderer.toneMappingExposure = 1.05 + inside * .22;
    }
    const stats = this.render(renderer);
    let actors;
    if (id === 'F41') {
      const stop = state.vehicle.distanceAt(path.stop[0]);
      actors = [this.project(spline, Math.max(distance + 2, stop + 6.58),
        .12 + MathUtils.smoothstep(time, 235.47, 236.55) * 2.08, 1.96)];
    } else if (id === 'F43') {
      const lead = 5.2 + 3.7 * MathUtils.smoothstep(time, 246, 251.4);
      actors = [this.project(spline, distance + lead, -1.48, 1.92),
        this.project(spline, distance + lead + 1.44, 1.38, 1.92)];
    } else if (id === 'F47') {
      actors = [this.project(spline, 0, 0, 0, state.gems.stones[4].gem.position)];
    }
    return {
      renderer: 'WebGL2 / Three.js · Cinematic 3D', backend: '3d', scene: id, world: kind, time,
      ...stats, actors, quality: level, fxaa: this.quality.enabled, textureSize: preset.textureSize,
      textureCount: renderer.info.memory.textures, models: state.models,
      camera: { x: camera.position.x, y: camera.position.y, z: camera.position.z, fov: camera.fov, pan },
      distance, lane, speed: Math.round(vehicle.speed * 3.6),
      gems: collected.filter(Boolean).length, collected: [...collected],
      gemColors: state.gems?.stones.map(({ color }) => `#${color.toString(16).padStart(6, '0').toUpperCase()}`),
      headlightAngle: lighting.beam?.angle,
      door: state.portal?.right.position.x,
    };
  }

  dispose() {
    this.assets.dispose();
    this.scene.clear();
  }
}
