import { InstancedMesh, Matrix4, Object3D } from 'three';

export class VegetationManager {
  constructor(spline, resources) {
    this.spline = spline;
    this.resources = resources;
    this.instances = [];
    this.batches = new Map();
    this.transform = new Object3D();
  }

  repeat(model, name, distance, lateral, scale = 1, angle = 0, level = 0) {
    const source = model.getObjectByName(name);
    const key = `${source.uuid}:${Math.floor(distance / 32)}`;
    if (!this.batches.has(key)) this.batches.set(key, { source, matrices: [], level, center: Math.floor(distance / 32) * 32 + 16 });
    this.spline.place(this.transform, distance, lateral, 0, scale);
    this.transform.rotation.y += angle;
    this.transform.updateMatrix();
    this.batches.get(key).matrices.push(this.transform.matrix.clone());
  }

  plant(group, road, nature, urban, kind, gate) {
    const rain = kind === 'rain';
    const entrance = kind === 'entrance';
    const end = entrance ? gate - 5 : 176;
    for (let d = -8; d < end; d += 8) {
      const row = (d + 8) / 8;
      for (const side of [-1, 1]) {
        const tree = rain || entrance || row % 5 === 2 ? 'Tree' + (3 + row % 2) : 'Palm' + row % 3;
        if (!gate || Math.abs(d - gate) > 4) {
          for (const lod of [1, 2]) this.repeat(nature, tree + (lod === 2 ? '_LOD1' : ''),
            d + Math.sin(row * 7 + side), side * (8.45 + .61 * Math.cos(row * 3 + side)),
            .97 + .16 * Math.sin(row * 11 + side), row * 2, lod);
        }
        if (!rain) for (let j = 0; j < 3; j++)
          this.repeat(nature, 'Garden', d + j * 2.6, side * 7.1, .86 + .13 * Math.sin(row + j), row, 3);
        if (row % 2 === 0 && Math.abs(d + 2 - (gate ?? 999)) > 3)
          this.repeat(road, 'Lamp', d + 2, side * 6.12, 1, side < 0 ? Math.PI : 0);
        if (urban && (side < 0 || rain) && row % 2 === 0)
          this.repeat(urban, 'Tower', d, side * (22 + row % 4), .83 + .33 * Math.sin(row * 2 + side), -side * 1.57);
      }
    }
    if (rain) {
      for (let d = -6; d < end; d += 6.5)
        this.repeat(urban, 'Shop', d, 12.4, 1, -Math.PI / 2);
      for (let d = 0; d < end; d += 12) this.repeat(urban, 'Metro', d, -6.8);
    }
    this.finish(group);
  }

  sample(distance, quality) {
    for (const { instances, level, center } of this.instances) {
      const delta = center - distance;
      const near = delta < quality.lod;
      instances.visible = delta > -32 && delta < quality.range + 16
        && (level === 1 ? near : level === 2 ? !near : level !== 3 || delta < quality.lod + 26);
    }
  }

  finish(group) {
    const matrix = new Matrix4();
    for (const { source, matrices, level, center } of this.batches.values()) {
      source.updateWorldMatrix(true, true);
      source.traverse(mesh => {
        if (!mesh.isMesh) return;
        const instances = this.resources.own(new InstancedMesh(mesh.geometry, mesh.material, matrices.length));
        matrices.forEach((transform, i) => instances.setMatrixAt(i, matrix.multiplyMatrices(transform, mesh.matrixWorld)));
        instances.instanceMatrix.needsUpdate = true;
        instances.computeBoundingSphere();
        instances.castShadow = level !== 2 && level !== 3;
        instances.receiveShadow = true;
        this.instances.push({ instances, level, center });
        group.add(instances);
      });
    }
    this.batches.clear();
  }
}
