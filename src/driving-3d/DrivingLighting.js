import { DirectionalLight, Group, HemisphereLight, MathUtils, PointLight, SpotLight, Vector3 } from 'three';

export class DrivingLighting {
  constructor(resources, kind) {
    this.group = new Group();
    this.offset = new Vector3(-18, 39, 27);
    const tunnel = kind === 'tunnel';
    const rain = kind === 'rain' || kind === 'entrance';
    this.sun = new DirectionalLight(tunnel ? 0x99dfff : rain ? 0xcadfff : kind === 'diamond' ? 0xfffcf4 : 0xffe2b9,
      tunnel ? .21 : rain ? 1.04 : 2.24);
    this.hemi = new HemisphereLight(tunnel ? 0xa9deff : 0xeaf6ff, tunnel ? 0x344b65 : 0x899196,
      tunnel ? .88 : rain ? 1.18 : 1.55);
    this.group.add(this.sun, this.sun.target, this.hemi);
    this.daylight = !tunnel;
    this.sun.castShadow = this.daylight && !!resources.quality.shadow;
    resources.own(this.sun.shadow);
    Object.assign(this.sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, far: 110 });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.normalBias = .045;
    if (tunnel || rain) {
      this.beam = new SpotLight(0xc3ecff, 140, 58, .48, .68, 1.45);
      this.partner = this.beam.clone();
      this.group.add(this.beam, this.beam.target, this.partner, this.partner.target);
    }
    if (tunnel || kind === 'entrance') {
      this.fill = Array.from({ length: 5 }, () => new PointLight(0x84dfff, 36, 20, 1.65));
      this.dawn = new PointLight(0xffbb61, 0, 32, 1.38);
      this.group.add(...this.fill, this.dawn);
    }
  }

  sample(spline, vehicle, collected, time, path) {
    const { distance, lane } = vehicle;
    spline.point(distance + 16, 0, 0, this.sun.target.position);
    this.sun.position.copy(this.sun.target.position).add(this.offset);
    if (!this.beam) return;
    const gems = collected.filter(Boolean).length;
    const approach = MathUtils.smoothstep(time, 277.5, 280.6);
    const merge = MathUtils.smoothstep(time, 273.9, 278.65);
    const release = MathUtils.smoothstep(time, 282.8, 286.8);
    const separation = (1 - merge) * (this.fill ? 1.55 : .41);
    for (let i = 0; i < 2; i++) {
      const lamp = i ? this.partner : this.beam;
      const x = i ? separation : -separation;
      lamp.angle = .46 + .045 * gems;
      lamp.intensity = (this.fill ? 85 + 22 * gems : 48) * (1 - .96 * approach);
      spline.point(distance + 1.23, lane + x * .54, .95, lamp.position);
      spline.point(distance + 14, lane * .73 + x, 0, lamp.target.position);
    }
    if (!this.fill) return;
    this.hemi.intensity = .86 + merge * .53 + release * .88;
    spline.point((path.portal ?? 350) - 2.8, 0, 3.9, this.dawn.position);
    this.dawn.intensity = 17 * MathUtils.smoothstep(time, 278, 282) + 116 * release;
    this.fill.forEach((light, i) => {
      const fixture = Math.floor(distance / 8) * 8 + (i - 1) * 8 + .6;
      spline.point(fixture, 0, 4.7, light.position);
      light.intensity = (43 + 19 * merge) * (1 - .58 * approach)
        * (path.portal || fixture >= path.gate ? 1 : 0) * MathUtils.smoothstep(fixture - distance, -8, -1)
        * (1 - MathUtils.smoothstep(fixture - distance, 15, 24));
    });
  }
}
