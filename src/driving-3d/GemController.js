import { MathUtils, MeshBasicMaterial, Float32BufferAttribute } from 'three';

// Match the project SVG fills (fx/gem0.svg through fx/gem5.svg).
const colors = [0x329aff, 0xff8427, 0x00ecbf, 0xff3159, 0xb970ff, 0xffd436];

export class GemController {
  constructor(model, resources, effects, group, vehicle, timestamps) {
    this.vehicle = vehicle;
    this.timestamps = timestamps;
    this.stones = colors.map((color, i) => {
      const gem = model.getObjectByName(`Gem${i}`).clone();
      gem.traverse(mesh => {
        if (!mesh.isMesh) return;
        const crystal = mesh.material.name.startsWith('Aura');
        if (crystal) {
          const normal = mesh.geometry.getAttribute('normal');
          const tint = new Float32Array(normal.count * 3);
          for (let j = 0; j < normal.count; j++) {
            const value = .36 + .62 * Math.abs(.57 * normal.getX(j) + .81 * normal.getY(j));
            tint.fill(value, j * 3, j * 3 + 3);
          }
          mesh.geometry.setAttribute('color', new Float32BufferAttribute(tint, 3));
        }
        mesh.material = resources.own(new MeshBasicMaterial({
          color: crystal ? color : 0xe3f4ff, toneMapped: false, fog: false,
          vertexColors: crystal, transparent: !crystal, opacity: crystal ? 1 : .78,
        }));
      });
      const halo = effects.halo(color, .56);
      halo.scale.set(2.32, 2.32, 1);
      gem.add(halo);
      group.add(gem);
      return { gem, halo, color };
    });
  }

  sample(time, distance, path, spline, collected, portal) {
    this.stones.forEach(({ gem, halo }, i) => {
      const hit = this.timestamps[i];
      const encounter = this.vehicle.distanceAt(hit) + 3.35;
      const age = time - hit;
      gem.rotation.set(.18 * Math.sin(time * .43), time * 1.9 + i, 0);
      if (time >= 279) {
        const angle = i * Math.PI / 3;
        const depart = path.flight[0] + i * path.flight[1];
        const flight = MathUtils.smoothstep(time, depart, depart + path.flight[2]);
        gem.visible = collected[i] && distance < path.portal;

        spline.point(distance + 5.8, Math.cos(angle) * 1.45, 1.75 + Math.sin(angle), gem.position);
        gem.position.lerp(portal.sockets[i], flight);
        const arc = 4 * flight * (1 - flight);
        gem.position.y += arc * (1.45 + .36 * Math.cos(angle));
        gem.position.x += arc * Math.sin(angle + .65) * 1.38;
        gem.rotation.set(.13 * arc, (1 - flight) * (time * 1.9 + i - 530), 0);
        gem.scale.setScalar(.82 - .14 * flight);
        halo.material.opacity = .38 + .23 * (1 - flight);
        return;
      }
      const flash = collected[i] ? 1 - MathUtils.smoothstep(age, 0, .29) : 0;
      const ahead = encounter - distance;
      gem.visible = ahead > .3 && ahead < 32 && (!collected[i] || flash > 0);
      gem.scale.setScalar(collected[i] ? .79 * Math.max(.01, flash) : .72 + .07 * Math.sin(time * 4));
      halo.material.opacity = .39 + .2 * flash;
      spline.point(encounter, this.vehicle.laneAt(hit) + .12, 1.42 + .055 * Math.sin(time * 5 + i), gem.position);
    });
  }
}
