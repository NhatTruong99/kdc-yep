import { AdditiveBlending, CanvasTexture, Group, MathUtils, BufferGeometry, BufferAttribute, Points, PointsMaterial, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Sprite, SpriteMaterial } from 'three';

export class WeatherEffects {
  constructor(resources) {
    this.group = new Group();
    this.glows = [];
    this.resources = resources;
  }

  halo(color, opacity) {
    if (!this.texture) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      const ctx = canvas.getContext('2d');
      const gradient = ctx.createRadialGradient(64, 64, 1, 64, 64, 63);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(.23, '#ffffffb3');
      gradient.addColorStop(.6, '#ffffff2d');
      gradient.addColorStop(1, '#ffffff00');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
      this.texture = this.resources.own(new CanvasTexture(canvas));
    }
    const material = this.resources.own(new SpriteMaterial({
      map: this.texture, color, opacity, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false,
    }));
    return new Sprite(material);
  }

  patch(map, w, h, opacity = .7, color = 0xffffff) {
    const mat = this.resources.own(new MeshBasicMaterial({ map, color, transparent: true,
      depthWrite: false, opacity, toneMapped: false }));
    const mesh = new Mesh(this.resources.own(new PlaneGeometry(w, h)), mat);
    this.group.add(mesh);
    return mesh;
  }

  buildRain(spline, entrance) {
    this.reflect = [];
    const signNames = ['CÀ PHÊ', 'NHÀ SÁCH', 'PHỞ HÀ NỘI', 'BÁNH MÌ'];
    const signs = entrance ? [] : signNames.map((name, i) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 80;
      const ctx = c.getContext('2d');
      ctx.fillStyle = ['#006665','#ba4037','#264981','#97571f'][i];
      ctx.fillRect(0, 0, 512, 80);
      ctx.font = 'bold 55px Arial';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff3c7';
      ctx.fillText(name, 256, 61);
      const map = this.resources.own(new CanvasTexture(c));
      map.colorSpace = SRGBColorSpace;
      return map;
    });
    for (let i = 0; i < (entrance ? 7 : 16); i++) {
      const d = i * (entrance ? 5 : 6.5);
      if (!entrance) {
        const board = this.patch(signs[i % 4], 5.8, .92, 1);
        spline.place(board, d - 6, 8.27, 3.64);
        board.rotateY(-Math.PI / 2);
      }
      for (const side of [-1, 1]) {
        const light = this.halo(side > 0 ? 0xffdf94 : 0x90faff, .68);
        spline.place(light, d, side * 4.87, .52);
        light.scale.set(.59, .45, 1);
        const shine = this.patch(this.texture, .66, 5.4, .42, light.material.color);
        spline.place(shine, d - 2, side * 4.33, .027);
        shine.rotateX(-Math.PI / 2);
        this.group.add(light);
        this.reflect.push(shine);
      }
    }
  }

  async decals(spline) {
    const [damp, crack, pool] = await Promise.all(['damp', 'crack', 'pool'].map(
      key => this.resources.texture('decals/' + key + '.png')));
    for (let i = 0; i < 15; i++) {
      const side = i % 2 ? 1 : -1;
      const stain = this.patch(damp, 3.4 + Math.sin(i), 2.8);
      spline.place(stain, 10 + i * 21.3, 5.65 * side, 1.45);
      stain.rotateY(-side * Math.PI / 2);
    }
    for (const d of [35, 132, 241, 245, 289, 292]) {
      const split = this.patch(crack, 4.5, 4, .86);
      spline.place(split, d, d === 35 ? -1.9 : 1.91, .019);
      split.rotateX(-Math.PI / 2);
    }
    this.pool = this.patch(pool, 5, 6, .42);
    spline.place(this.pool, 158.5, 1.87, .038);
    this.pool.rotateX(-Math.PI / 2);
  }

  particles(spline, d, x, color, size) {
    const geo = this.resources.own(new BufferGeometry());
    geo.setAttribute('position', new BufferAttribute(new Float32Array(3 * 96), 3));
    const mat = this.resources.own(new PointsMaterial({ size, color, transparent: true,
      map: this.texture, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
    const points = spline.place(new Points(geo, mat), d, x);
    points.frustumCulled = false;
    this.group.add(points);
    return points;
  }

  buildTunnel(spline) {
    for (let i = 0; i < 9; i++) {
      const mist = this.halo(0x69b4e7, .15);
      mist.scale.set(3.7, .48, 1);
      this.group.add(mist);
      this.glows.push(mist);
    }
    this.splash = this.halo(0x87cfff, .15);
    this.splash.scale.set(3.7, .45, 1);
    spline.place(this.splash, 36, -2, .12);
    this.splash.scale.set(2.6, .24, 1);
    this.foam = this.particles(spline, 162, 2, 0xc7faff, .21);
    this.sparks = this.particles(spline, 258, 1.63, 0xffc544, .11);
    this.arc = this.halo(0xade3ff, .72);
    spline.place(this.arc, 258, 1.63, .18);
    this.arc.scale.set(1.6, 1.6, 1);
    this.group.add(this.arc);
    this.group.add(this.splash);
  }

  sample(spline, distance, time) {
    if (this.reflect) {
      this.reflect.forEach((shine, i) => { shine.material.opacity = .4 + .08 * Math.sin(time * 6.7 + i); });
      return;
    }
    if (!this.foam) return;
    this.foam.visible = distance > 112 && distance < 165;
    this.sparks.visible = this.arc.visible = distance > 223 && distance < 259;
    this.arc.material.opacity = .32 + .56 * Math.sin(time * 35) ** 4;
    this.pool.scale.setScalar(1 + .066 * Math.sin(time * 4));
    for (const batch of [this.foam, this.sparks]) {
      if (!batch.visible) continue;
      const position = batch.geometry.attributes.position;
      for (let i = 0; i < position.count; i++) {
        const u = (time * (batch === this.foam ? 1.8 : 3.1) + i * .618034) % 1;
        const a = i * 2.4;
        if (batch === this.foam) {
          position.setXYZ(i, (u + .57) * Math.sin(a), i % 3 ? 1.31 - 1.24 * u * u : .12 + .52 * Math.sin(u * Math.PI),
            i % 3 ? u * (2.5 + .6 * Math.cos(a)) : 2.52 + u * Math.cos(a));
        } else position.setXYZ(i, 1.32 * u * Math.sin(a), .09 + u * (5 + 2 * Math.sin(i) - 5 * u), u * Math.cos(a));
      }
      position.needsUpdate = true;
    }
    this.glows.forEach((mist, index) => {
      const fixture = Math.floor(distance / 8) * 8 + (index + 1) * 8;
      spline.point(fixture + .4, Math.sin(fixture * .65) * 2.2, .31, mist.position);
      mist.material.opacity = fixture < 345 ? .14 * MathUtils.smoothstep(fixture - distance, 1, 8)
        * (1 - MathUtils.smoothstep(fixture - distance, 48, 70)) : 0;
    });
    this.splash.material.opacity = .07 + .035 * (1 + Math.sin(time * 4));
  }
}
