import { CanvasTexture, Color, Fog, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, SRGBColorSpace } from 'three';
import config from '../../assets/driving-3d/config/scene-config.json';

const coastFog = new Color(0xb9deeb);
const tunnelFog = new Color(0x203044);

export class EnvironmentManager {
  constructor(resources) {
    this.resources = resources;
    this.fog = new Fog(coastFog, 55, 162);
  }

  async load(kind) {
    const tunnel = kind === 'tunnel';
    const rain = kind === 'rain' || kind === 'entrance';
    const name = rain || tunnel ? 'rain' : 'day';
    const [hdr, sky] = await Promise.all([
      this.resources.environment(name),
      tunnel ? tunnelFog : this.resources.texture('environments/' + name + '.jpg', { panoramic: true }),
    ]);
    return { hdr, sky, rain, tunnel };
  }

  apply(scene, { hdr, sky, rain, tunnel }) {
    scene.environment = hdr;
    scene.environmentIntensity = tunnel ? .29 : rain ? .95 : .66;
    scene.background = sky;
    scene.fog = this.fog;
    this.fog.color.set(tunnel ? tunnelFog : rain ? 0x91aabe : coastFog);
    this.fog.near = tunnel ? 28 : rain ? 25 : 53;
    this.fog.far = tunnel ? 101 : rain ? 105 : 154;
  }

  async gate(group, spline, model, distance, kind) {
    const gate = spline.place(model.clone(), distance);
    group.add(gate);
    if (kind !== 'coast') {
      const key = kind === 'entrance' ? kind : 'diamond';
      const [x, y, z, width, height] = config.boards[key];
      const map = await this.resources.texture('decals/' + key + '.png');
      map.anisotropy = 4;
      const label = new Mesh(this.resources.own(new PlaneGeometry(width, height)),
        this.resources.own(new MeshBasicMaterial({ map, toneMapped: false })));
      label.position.set(x, y, z + .018);
      gate.add(label);
      return;
    }
    const board = document.createElement('canvas');
    board.width = 2048;
    board.height = 320;
    const ctx = board.getContext('2d');
    ctx.fillStyle = '#103f43';
    ctx.fillRect(0, 0, board.width, board.height);
    ctx.strokeStyle = '#dfc693';
    ctx.lineWidth = 6;
    ctx.strokeRect(17, 14, 2014, 292);
    ctx.fillStyle = '#fff4d5';
    ctx.font = 'bold 126px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Chill together', 1024, 90);
    ctx.fillText('Shine together', 1024, 233);
    const title = this.resources.own(new CanvasTexture(board));
    title.colorSpace = SRGBColorSpace;
    const sign = await this.resources.texture('decals/sign.png');
    for (const [key, map] of [['resort', title], ['sign', sign]]) {
      const [x, y, z, width, height] = config.boards[key];
      const material = this.resources.own(new MeshBasicMaterial({ map, toneMapped: false, transparent: key === 'sign' }));
      const mesh = new Mesh(this.resources.own(new PlaneGeometry(width, height)), material);
      mesh.position.set(x, y, z);
      gate.add(mesh);
    }
  }

  horizon(group, spline, entrance) {
    const geometry = this.resources.own(new IcosahedronGeometry(1, 2));
    const material = this.resources.own(new MeshLambertMaterial({ color: 0x578579 }));
    const hills = this.resources.own(new InstancedMesh(geometry, material, 13));
    const hill = new Object3D();
    for (let i = 0; i < hills.count; i++) {
      spline.point(entrance ? 51 + 5 * Math.cos(i) : 182 + 2 * i,
        entrance ? (i < 6 ? -1 : 1) * (31 + 12 * Math.abs(i - 6)) : (i < 6 ? -1 : 1) * (39 + 13 * Math.abs(i - 6)), -5, hill.position);
      hill.scale.set(entrance ? 23 : 17 + i, (entrance ? 22 : 7) + 7 * Math.sin(i * .9) ** 2, entrance ? 17 : 11 + i);
      hill.updateMatrix();
      hills.setMatrixAt(i, hill.matrix);
    }
    hills.computeBoundingSphere();
    group.add(hills);
  }
}
