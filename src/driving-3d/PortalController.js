import { MathUtils, MeshBasicMaterial, Vector3 } from 'three';

export class PortalController {
  constructor(model, spline, path, resources, effects) {
    this.object = spline.place(model.clone(), path.portal);
    this.left = this.object.getObjectByName('LeftDoor');
    this.right = this.object.getObjectByName('RightDoor');
    this.dawn = this.object.getObjectByName('Dawn');
    this.dawn.visible = false;
    this.radiance = effects.halo(0xffe5a3, 0);
    this.radiance.position.set(0, 3.4, 1.14);
    this.radiance.scale.set(15, 14, 1);
    this.object.add(this.radiance);
    this.object.updateMatrixWorld(true);
    this.sockets = Array.from({ length: 6 }, (_, i) => {
      const socket = this.object.getObjectByName(`Socket${i}`);
      socket.traverse(mesh => {
        if (mesh.isMesh) mesh.material = resources.own(new MeshBasicMaterial({ color: 0xffcf82, toneMapped: false }));
      });
      return socket.getWorldPosition(new Vector3());
    });
    this.interval = path.door;
  }

  sample(time, distance) {
    const opening = MathUtils.smoothstep(time, ...this.interval);
    this.object.visible = distance > 257 && distance < 352;
    this.radiance.material.opacity = .12 * MathUtils.smoothstep(time, 281, 284) + opening * .65;
    this.left.position.x = -2 - 4.3 * opening;
    this.right.position.x = 2 + 4.3 * opening;
  }
}
