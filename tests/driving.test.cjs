const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Vector3 } = require('three');
const paths = require('../assets/driving-3d/config/camera-paths.json');
const { obstacles } = require('../assets/driving-3d/config/scene-config.json');
const { models } = require('../assets/driving-3d/config/asset-manifest.json');
const { GEM_TIMES } = require('../src/core.js');

async function vehicle(id, kind) {
  const { RoadSpline } = await import('../src/driving-3d/RoadSpline.js');
  const { VehicleController } = await import('../src/driving-3d/VehicleController.js');
  const path = paths[id];
  return new VehicleController(new RoadSpline(path.control, paths.common.step), path, kind);
}

test('arc length, lane width and heading stay continuous along all five routes', async () => {
  for (const id of ['F11A','F14','F41','F43','F44']) {
    const { spline } = await vehicle(id);
    const p = new Vector3(), q = new Vector3();
    for (let d = -10; d <= spline.length + 5; d += .5) {
      spline.point(d, 0, 0, p);
      spline.point(d + .5, 0, 0, q);
      assert(Math.abs(p.distanceTo(q) - .5) < .001);
      spline.point(d, 3, 0, q);
      assert(Math.abs(p.distanceTo(q) - 3) < 1e-6);
      assert(Math.abs(spline.yaw(d + .5) - spline.yaw(d)) < .025);
    }
  }
});

test('coach passes both arches on cue and police stop is stationary', async () => {
  for (const [id, kind, t] of [['F11A','coast',58.84], ['F14','diamond',78]]) {
    const v = await vehicle(id, kind);
    assert(Math.abs(v.distanceAt(t) - paths[id].gate) < 1e-6);
  }
  const rain = await vehicle('F41','rain');
  assert(rain.sample(231).speed > 0);
  for (let i = 0; i <= 322; i++) assert(Math.abs(rain.sample(232.68 + i / 100).speed) < .001);
  assert(rain.sample(237).speed > 0);
});

test('bike fits the gap between obstacles and reaches the portal only after opening', async () => {
  const v = await vehicle('F44','tunnel');
  const kit = models.find(m => m.path.endsWith('obstacle-kit.glb'));
  for (const [name, x, d, scale] of obstacles) {
    const [w,,depth] = kit.nodes[name].sizeXYZ;
    // Cable is modelled from its left endpoint towards the right wall.
    const edge = name === 'Cable' ? x : Math.abs(x) - w * scale / 2;
    for (let dz = -depth * scale; dz <= depth * scale; dz += .1) {
      const lane = v.laneAt(252 + (d + dz) / 12);
      assert(edge - lane * Math.sign(x) > .5, name + ' at ' + d);
    }
  }
  assert.deepEqual(paths.F44.arrivals, GEM_TIMES);
  assert(v.distanceAt(286.5) < paths.F44.portal);
  assert(v.distanceAt(288) > paths.F44.portal);
  const [start, interval, duration] = paths.F44.flight;
  assert(start + 5 * interval + duration < paths.F44.door[0]);
});

test('road tiles and terrain overlap, and the camera clears the arches, tunnel and open door', async () => {
  const { DrivingCamera } = await import('../src/driving-3d/DrivingCamera.js');
  const road = models.find(model => model.path.endsWith('/road-kit.glb')).nodes;
  const halfRoad = road.Dry.sizeXYZ[0] / 2;
  assert(halfRoad > 23.8 - road.Verge.sizeXYZ[0] / 2);
  assert(halfRoad > 8.15 - road.NarrowVerge.sizeXYZ[0] / 2);
  for (const node of [road.Dry, road.Wet, road.WetCut, road.Verge, road.NarrowVerge]) {
    assert.equal(node.sizeXYZ[2], 8);
  }
  const point = new Vector3();
  const camera = new DrivingCamera();
  for (const [id, kind, start, end] of [
    ['F11A','coast',56.4,60.22], ['F14','diamond',74.1,80.45], ['F43','entrance',246,252], ['F44','tunnel',252,288],
  ]) {
    const v = await vehicle(id, kind);
    const path = paths[id];
    for (let time = start; time <= end; time += .01) {
      const pose = v.sample(time);
      const eye = camera.sample(v.spline, path, kind, time, pose).camera.position;
      v.spline.point(pose.distance, 0, 0, point);
      const lateral = Math.hypot(point.x - eye.x, point.z - eye.z);
      // Arch supports inset to 5.23 m; the lowest sign starts at 5.365 m.
      if (Math.abs(pose.distance - path.gate) < 5) {
        const envelope = v.coach ? { halfWidth:1.81, height:2.7 } : { halfWidth:.5, height:2.65 };
        assert(lateral + envelope.halfWidth < 5.23 && envelope.height < 5.365, `${id} arch`);
      }
      // Excludes the wall fixtures inward of the vault's panel faces.
      if (kind === 'tunnel' || kind === 'entrance' && pose.distance >= path.gate) {
        assert(lateral + .5 < 4.9 && eye.y > .048 && eye.y + .048 < 4.15, `${id} vault`);
      }
      if (kind === 'tunnel' && Math.abs(pose.distance - path.portal) < 1.5) {
        const door = models.find(model => model.path.endsWith('/portal-door.glb')).nodes.RightDoor;
        assert(time >= path.door[1]);
        assert(lateral + .5 < 6.3 - door.sizeXYZ[0] / 2, 'open door clearance');
      }
    }
  }
});

test('coach looks right on the coast and left after Diamond Island',async()=>{
  const { DrivingCamera } = await import('../src/driving-3d/DrivingCamera.js');
  for(const [id,kind,time,sign] of [['F11A','coast',59.65,1],['F14','diamond',79.62,-1]]){
    const v=await vehicle(id,kind);
    const camera=new DrivingCamera();
    const pose=camera.sample(v.spline,paths[id],kind,time,v.sample(time));
    assert.equal(Math.sign(pose.pan),sign);
  }
});
