import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, MathUtils } from 'three';

export class CabinController {
  constructor(model, coast, resources) {
    this.object = model.clone();
    this.coast = coast;
    this.steering = this.object.getObjectByName(coast ? 'SteeringWheel' : 'Handlebar');
    this.object.traverse(mesh => { if (mesh.isMesh) mesh.castShadow = false; });

    if (coast) {
      const dashboard = this.object.getObjectByName('Dashboard');
      dashboard.traverse(mesh => {
        if (!mesh.isMesh) return;
        mesh.geometry = resources.own(mesh.geometry.clone());
        const position = mesh.geometry.attributes.position;
        for (let i = 0; i < position.count; i++) {
          // Raise the roof edge above the sightline and keep the console below the road.
          const y = position.getY(i);
          if (y > 2.48) position.setY(i, y + 1.22);
          else if (y < 1.7) position.setY(i, y - .075);
        }
        mesh.geometry.computeBoundingSphere();
      });
      for (const name of ['Windshield', 'SideWindow']) {
        const glass = this.object.getObjectByName(name);
        glass.traverse(mesh => {
          if (!mesh.isMesh) return;
          mesh.material = resources.own(mesh.material.clone());
          mesh.material.transparent = true;
          mesh.material.opacity = .028;
          mesh.material.depthWrite = false;
        });
      }
      const mirrors = this.object.getObjectByName('Mirrors');
      mirrors.position.set(-.03, .12, -.17);
      mirrors.scale.x = 1.34;
      this.object.getObjectByName('Rearview').position.set(.66, .58, 0);
      this.object.getObjectByName('Instruments').position.set(0, .055, .021);
      this.steering.position.y = 1.69;
      for (let i = 0; i < 2; i++) this.object.getObjectByName('Wiper' + i).rotation.z = .037;
      this.steering.position.z = -.91;
    } else {
      this.object.getObjectByName('Mirrors').position.set(0, -.075, -.1);
      const canvas = document.createElement('canvas');
      canvas.width = 384;
      canvas.height = 156;
      this.ctx = canvas.getContext('2d');
      this.display = resources.own(new CanvasTexture(canvas));
      this.display.colorSpace = SRGBColorSpace;
      const lcd = new Mesh(resources.own(new PlaneGeometry(.206, .084)),
        resources.own(new MeshBasicMaterial({ map: this.display, toneMapped: false })));
      lcd.position.set(0, .02, .14);
      this.steering.add(lcd);
    }
  }

  sample(time, vehicle, spline) {
    const { object, steering, coast } = this;
    const lower = MathUtils.smoothstep(time, 278.95, 279.75);
    object.visible = coast || lower < 1;
    object.position.copy(vehicle.position);
    object.rotation.set(0, vehicle.yaw, vehicle.turn * .16, "YXZ");
    if (coast) {
      steering.rotation.set(-.19, 0, vehicle.turn * 3.6);
    } else {
      object.position.y += .105 - .68 * lower;
      object.translateZ(-.19);
      steering.rotation.set(0, vehicle.turn * .87, vehicle.turn * .5);
      const speed = Math.round(vehicle.speed * 3.6);
      if (speed === this.speed) return;
      this.speed = speed;
      const c = this.ctx;
      c.fillStyle = '#061e3b';
      c.fillRect(0, 0, 384, 156);
      c.fillStyle = '#7cffde';
      c.fillRect(12, 136, 359 * Math.min(1, speed / 80), 8);
      c.fillStyle = '#e3fcff';
      c.font = 'bold 132px monospace';
      c.textAlign = 'center';
      c.fillText(speed, 175, 115);
      c.font = 'bold 31px Arial';
      c.fillText('km/h', 315, 108);
      this.display.needsUpdate = true;
    }
  }
}
