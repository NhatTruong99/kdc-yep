import { CatmullRomCurve3, Vector3 } from 'three';

// Distances are metres along the centre line. Horizontal right = tangent × world up.
export class RoadSpline {
  constructor(control, step) {
    this.curve = new CatmullRomCurve3(control.map((x, i) => new Vector3(x, 0, -i * step)));
    this.curve.arcLengthDivisions = control.length * 192;
    this.length = this.curve.getLength();
    this.a = new Vector3();
    this.b = new Vector3();
    this.first = this.curve.getTangentAt(0);
    this.last = this.curve.getTangentAt(1);
  }

  center(d, out) {
    if (d < 0) return out.copy(this.curve.points[0]).addScaledVector(this.first, d);
    if (d > this.length) return out.copy(this.curve.points.at(-1)).addScaledVector(this.last, d - this.length);
    return this.curve.getPointAt(d / this.length, out);
  }

  yaw(d) {
    const a = this.center(d - .075, this.a);
    const b = this.center(d + .075, this.b);
    return Math.atan2(a.x - b.x, a.z - b.z);
  }

  point(distance, lateral, height, target) {
    const yaw = this.yaw(distance);
    this.center(distance, target);
    target.x += lateral * Math.cos(yaw);
    target.y += height;
    target.z -= lateral * Math.sin(yaw);
    return target;
  }

  place(object, distance, lateral = 0, height = 0, scale = 1) {
    this.point(distance, lateral, height, object.position);
    object.rotation.y = this.yaw(distance);
    object.scale.setScalar(scale);
    return object;
  }
}
