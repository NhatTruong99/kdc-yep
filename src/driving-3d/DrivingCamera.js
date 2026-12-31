import { MathUtils, PerspectiveCamera, Vector3 } from 'three';

// Exact critically damped unit step, independent of frame history and seek direction.
function settle(elapsed, frequency) {
  const u = frequency * Math.max(0, elapsed);
  return 1 - (1 + u) * Math.exp(-u);
}

export class DrivingCamera {
  constructor() {
    this.camera = new PerspectiveCamera(62, 16 / 9, .048, 230);
    this.target = new Vector3();
  }

  sample(spline, path, kind, time, vehicle) {
    const { camera, target } = this;
    const { distance, lane, bob, speed, turn } = vehicle;
    const coach = !!path.pan;
    const crossing = kind === 'coast' ? 58.84 : 78;
    const approach = coach ? MathUtils.smoothstep(time - crossing, -1.12, -.39)
      * (1 - MathUtils.smoothstep(time - crossing, -.32, .15)) : 0;
    const incoming = kind === 'diamond'
      ? (1 - settle(time - 74.1, 3.25)) * (1 - MathUtils.smoothstep(time, 75.27, 76.1)) : 0;
    const yaw = coach ? MathUtils.smoothstep(time, ...path.pan) : 0;
    this.pan = incoming + (kind === 'diamond' ? -yaw : yaw);
    const portal = kind === 'tunnel' ? settle(time - 279, 4) : 0;
    const chase = kind === 'entrance' ? 1 - MathUtils.smoothstep(time, 250.7, 252) : 0;
    const eye = path.eye + bob + chase * 1.18 + portal * .54;
    const ahead = coach ? 12 + .22 * speed : 8 + .38 * speed;
    spline.point(distance, lane - 2.4 * chase, eye, camera.position);
    const pitch = coach ? .01 + .23 * approach : -.057 + .129 * portal + .066 * chase;
    spline.point(distance + ahead, lane * .94, eye + pitch * ahead, target);
    camera.lookAt(target);
    camera.rotateY(-this.pan * Math.PI / 2);
    camera.rotateZ(coach ? MathUtils.clamp(turn * .08, -.013, .013) : MathUtils.clamp(turn * .21, -.035, .035));
    camera.fov = 62 + (coach ? 2 + 6 * approach : 0) - 16 * portal * (1 - MathUtils.smoothstep(time, 285, 287));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return this;
  }
}
