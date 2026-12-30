import { Mesh, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const UP = new Vector3(0, 1, 0);

export class RoadBuilder {
  constructor(spline, resources) {
    this.spline = spline;
    this.resources = resources;
    this.segments = [];
    this.chunks = new Map();
  }

  bend(model, name, distance, offset = 0) {
    model.updateMatrixWorld(true);
    model.getObjectByName(name).traverse(mesh => {
      if (!mesh.isMesh) return;
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      const { position, normal } = geometry.attributes;
      const vertex = new Vector3();
      for (let i = 0; i < position.count; i++) {
        const d = distance - position.getZ(i);
        this.spline.point(d, offset + position.getX(i), position.getY(i), vertex);
        position.setXYZ(i, vertex.x, vertex.y, vertex.z);
        vertex.fromBufferAttribute(normal, i).applyAxisAngle(UP, this.spline.yaw(d));
        normal.setXYZ(i, vertex.x, vertex.y, vertex.z);
      }
      const key = `${Math.floor(distance / 48)}:${mesh.material.uuid}`;
      if (!this.chunks.has(key)) this.chunks.set(key, { material: mesh.material, geometries: [], start: Math.floor(distance / 48) * 48 });
      this.chunks.get(key).geometries.push(geometry);
    });
  }

  sample(distance, quality) {
    for (const { mesh, start } of this.segments)
      mesh.visible = start + 48 > distance - 18 && start < distance + quality.range;
  }

  finish(group) {
    for (const { material, geometries, start } of this.chunks.values()) {
      const geometry = this.resources.own(mergeGeometries(geometries));
      for (const source of geometries) source.dispose();
      geometry.computeBoundingSphere();
      const mesh = new Mesh(geometry, material);
      mesh.receiveShadow = true;
      this.segments.push({ mesh, start });
      group.add(mesh);
    }
    this.chunks.clear();
  }
}
