import { Group, Scene, PerspectiveCamera, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three';
import paths from '../../assets/driving-3d/config/camera-paths.json';
import { RoadSpline } from './RoadSpline.js';
import { RoadBuilder } from './RoadBuilder.js';
import { VegetationManager } from './VegetationManager.js';
import { VehicleController } from './VehicleController.js';
import { CabinController } from './CabinController.js';
import { ObstacleManager } from './ObstacleManager.js';
import { GemController } from './GemController.js';
import { PortalController } from './PortalController.js';
import { DrivingLighting } from './DrivingLighting.js';
import { WeatherEffects } from './WeatherEffects.js';

export const sceneKinds = { F11A: 'coast', F12: 'coast', F13: 'diamond', F14: 'diamond', F15: 'diamond',
  F41: 'rain', F43: 'entrance', F44: 'tunnel', F45: 'tunnel', F46: 'tunnel', F47: 'tunnel' };
const routes = { coast: 'F11A', diamond: 'F14', rain: 'F41', entrance: 'F43', tunnel: 'F44' };
const kits = {
  coast: ['coach-cabin', 'nature-kit', 'resort-gate'],
  diamond: ['coach-cabin', 'nature-kit', 'diamond-gate', 'urban-kit'],
  rain: ['motorbike-cockpit', 'nature-kit', 'urban-kit'],
  entrance: ['nature-kit', 'tunnel-entrance', 'tunnel-kit'],
  tunnel: ['motorbike-cockpit', 'tunnel-kit', 'obstacle-kit', 'gems', 'portal-door'],
};

export class DrivingSceneManager {
  constructor(scene, assets, environment) {
    this.scene = scene;
    this.assets = assets;
    this.environment = environment;
    this.pending = new Map();
    this.groups = new Map();
    this.errors = new Map();
    this.compileMs = new Map();
  }

  kind(id) { return sceneKinds[id]; }

  ready(id) {
    const kind = this.kind(id);
    return !kind || this.groups.has(kind) || this.errors.has(kind);
  }

  prepare(id) {
    const kind = this.kind(id);
    if (!kind || this.assets.disposed) return;
    if (!this.pending.has(kind)) {
      this.pending.set(kind, this.build(kind).catch(error => {
        if (!this.assets.disposed) {
          this.errors.set(kind, error);
          console.warn(`Cinematic 3D (${id}): ${error}`);
        }
      }));
    }
    return this.pending.get(kind);
  }

  async build(kind) {
    const path = paths[routes[kind]];
    const assets = this.assets;
    const models = ['road-kit', ...kits[kind]];
    const [environment, loaded] = await Promise.all([
      this.environment.load(kind), Promise.all(models.map(name => assets.model(name))),
    ]);
    if (assets.disposed) return;
    const kit = Object.fromEntries(models.map((name, i) => [name, loaded[i]]));
    const roadKit = kit['road-kit'];
    const tunnel = kind === 'tunnel';
    const entrance = kind === 'entrance';
    const world = new Group();
    world.name = kind;
    const spline = new RoadSpline(path.control, paths.common.step);
    const road = new RoadBuilder(spline, assets);
    const vehicle = new VehicleController(spline, path, kind);
    const cabin = entrance ? null : new CabinController(loaded[1], vehicle.coach, assets);
    const lighting = new DrivingLighting(assets, kind);
    world.add(lighting.group);
    if (cabin) world.add(cabin.object);
    const state = { kind, world, path, spline, vehicle, cabin, lighting, environment, models, road };
    for (let d = -16; d <= (tunnel ? 376 : entrance ? 128 : 184); d += 8) {
      road.bend(roadKit, vehicle.coach ? 'Dry' : tunnel && d === 32 ? 'WetCut' : 'Wet', d);
      if (tunnel || entrance && d >= path.gate) {
        if (d >= 352) continue;
        road.bend(kit['tunnel-kit'], 'Vault', d);
        if (d < 332 && (d % 32 === 0 || d % 56 === 8)) road.bend(kit['tunnel-kit'], 'Service', d);
        if (d % 24 === 0 || d % 40 === 8) road.bend(kit['tunnel-kit'], 'Tray', d);
      } else {
        road.bend(roadKit, 'Verge', d, -23.8);
        if (vehicle.coach) {
          road.bend(roadKit, 'NarrowVerge', d, 8.15);
          road.bend(roadKit, 'Beach', d, 10);
          road.bend(roadKit, 'Rail', d, -5.85);
        } else road.bend(roadKit, 'Verge', d, 23.8);
      }
    }
    if (kind === 'rain') road.bend(roadKit, 'Crossing', 16);
    if (entrance) {
      // Terminate beyond the fog plane so the daylight sky cannot leak through.
      const cap = new Mesh(assets.own(new PlaneGeometry(13, 9)),
        assets.own(new MeshBasicMaterial({ color: 0x203044, toneMapped: false })));
      world.add(spline.place(cap, 111, 0, 3.6));
    }
    road.finish(world);
    state.effects = new WeatherEffects(assets);
    world.add(state.effects.group);
    if (!tunnel) {
      state.plants = new VegetationManager(spline, assets);
      state.plants.plant(world, roadKit, kit['nature-kit'], kit['urban-kit'], kind, path.gate);
      this.environment.horizon(world, spline, entrance);
      if (path.gate) await this.environment.gate(world, spline,
        kit['resort-gate'] || kit['diamond-gate'] || kit['tunnel-entrance'], path.gate, kind);
      if (environment.rain) state.effects.buildRain(spline, entrance);
    } else {
      state.effects.buildTunnel(spline);
      state.portal = new PortalController(kit['portal-door'], spline, path, assets, state.effects);
      state.gems = new GemController(kit.gems, assets, state.effects, world, vehicle, globalThis.YEPCore.GEM_TIMES);
      new ObstacleManager(kit['obstacle-kit'], spline, world, assets);
      world.add(state.portal.object);
      await state.effects.decals(spline);
    }
    if (assets.disposed) return;

    // Warm each world in isolation, without switching the currently playing shot.
    const staging = new Scene();
    staging.add(world);
    this.environment.apply(staging, environment);
    const renderer = assets.renderer;
    const shadows = renderer.shadowMap.enabled;
    lighting.sun.castShadow = !tunnel && !!assets.quality.shadow;
    renderer.shadowMap.enabled = lighting.sun.castShadow;
    let compiled;
    const compileStart = performance.now();
    try { compiled = renderer.compileAsync(staging, new PerspectiveCamera()); }
    finally { renderer.shadowMap.enabled = shadows; }
    await compiled;
    this.compileMs.set(kind, performance.now() - compileStart);
    if (assets.disposed) return;
    world.visible = false;
    this.groups.set(kind, state);
    this.scene.add(world);
  }

  select(id) {
    const state = this.groups.get(this.kind(id));
    if (!state) return null;
    if (this.current !== state) {
      if (this.current) this.current.world.visible = false;
      this.current = state;
      state.world.visible = true;
      this.environment.apply(this.scene, state.environment);
    }
    return state;
  }
}
