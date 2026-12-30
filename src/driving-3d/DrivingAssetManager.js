import { EquirectangularReflectionMapping, RepeatWrapping, SRGBColorSpace, TextureLoader, Texture, DoubleSide, NoColorSpace, LinearMipmapLinearFilter, PMREMGenerator } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import materials from '../../assets/driving-3d/config/materials.json';

export class DrivingAssetManager {
  constructor(quality, renderer) {
    this.quality = quality;
    this.renderer = renderer;
    this.sources = new Map();
    this.wind = { value: 0 };
    this.pmrem = this.ownGenerator(renderer);
    this.base = new URL('assets/driving-3d/', document.baseURI);
    this.gltf = new GLTFLoader();
    this.images = new TextureLoader();
    this.hdr = new HDRLoader();
    this.cache = new Map();
    this.resources = new Set();
    this.disposed = false;
  }

  ownGenerator(renderer) {
    const generator = new PMREMGenerator(renderer);
    generator.compileEquirectangularShader();
    return generator;
  }

  own(resource) {
    if (this.disposed) resource.dispose();
    else this.resources.add(resource);
    return resource;
  }

  load(path, decode) {
    if (!this.cache.has(path)) this.cache.set(path, decode(new URL(path, this.base).href));
    return this.cache.get(path);
  }

  async model(name) {
    return this.load(`models/${name}.glb`, async url => {
      const { scene } = await this.gltf.loadAsync(url);
      const modelMaterials = new Set();
      scene.traverse(mesh => {
        if (!mesh.isMesh) return;
        this.own(mesh.geometry);
        this.own(mesh.material);
        modelMaterials.add(mesh.material);
      });
      await Promise.all([...modelMaterials].map(material => this.applyMaterial(material)));
      return scene;
    });
  }

  async applyMaterial(material) {
    const family = materials[material.name];
    if (!family) return;
    const [map, normal, orm] = await Promise.all(['base', 'normal', 'orm'].map(kind =>
      this.texture(`textures/${family}-${kind}.jpg`, { color: kind === 'base', tiled: true })));
    material.map = map;
    material.normalMap = normal;
    material.normalScale.set(.44, .44);
    if (material.name === 'Canopy' || material.name === 'Frond') {
      material.alphaMap = await this.texture('textures/leaf-mask.png', { color: false });
      material.alphaTest = .39;
      material.side = DoubleSide;
      material.onBeforeCompile = shader => {
        shader.uniforms.windTime = this.wind;
        shader.vertexShader = 'uniform float windTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
          #include <begin_vertex>
          #ifdef USE_INSTANCING
            float phase = dot(instanceMatrix[3].xz, vec2(.79, .31));
            transformed.xz += vec2(.094,.049) * uv.y * sin(windTime*1.73 + phase + position.y);
          #endif
        `);
      };
    }
    material.aoMap = material.roughnessMap = material.metalnessMap = orm;
    material.roughness = material.metalness = 1;
    if (['RainRoad', 'Pool', 'Window', 'Sea'].includes(material.name)) material.envMapIntensity = 1.35;
  }

  texture(path, { color = true, tiled = false, panoramic = false } = {}) {
    return this.load(path, async url => {
      const texture = this.own(tiled ? new Texture() : await this.images.loadAsync(url));
      texture.colorSpace = color ? SRGBColorSpace : NoColorSpace;
      if (path.endsWith('leaf-mask.png')) texture.flipY = false;
      if (panoramic) texture.mapping = EquirectangularReflectionMapping;
      if (tiled) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(path + ' HTTP ' + response.status);
        // Keep compressed source bytes, not 33 decoded 2048² canvases.
        const source = { blob: await response.blob(), detail: /asphalt|wet|wall|concrete|bark/.test(path) };
        this.sources.set(texture, source);
        texture.wrapS = texture.wrapT = RepeatWrapping;
        texture.minFilter = LinearMipmapLinearFilter;
        texture.generateMipmaps = true;
        await this.resize(texture, source);
      }
      texture.needsUpdate = true;
      return texture;
    });
  }

  async resize(texture, source) {
    const quality = this.quality;
    const size = source.detail ? quality.textureSize : Math.min(1024, quality.textureSize);
    const anisotropy = Math.min(quality.anisotropy, this.renderer.capabilities.getMaxAnisotropy());
    if (texture.image?.width === size && texture.anisotropy === anisotropy) return;
    const bitmap = await createImageBitmap(source.blob, {
      resizeWidth: size, resizeHeight: size, resizeQuality: 'medium',
      imageOrientation: 'flipY', colorSpaceConversion: 'none',
    });
    if (this.disposed) { bitmap.close(); return; }
    if (this.quality !== quality) {
      bitmap.close();
      return this.resize(texture, source);
    }
    const initial = !texture.image;
    if (!initial) {
      texture.dispose();
      texture.image.close();
    }
    texture.image = bitmap;
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
    if (initial) this.renderer.initTexture(texture);
  }

  qualityChanged(quality) {
    if (quality === this.quality) return;
    if (!!quality.shadow !== !!this.quality.shadow) {
      for (const resource of this.resources) if (resource.isMaterial) resource.needsUpdate = true;
    }
    this.quality = quality;
    // Limit concurrent decoders and retain the old GPU texture until replacement.
    const queue = [...this.sources].filter(([texture]) => texture.image);
    const worker = async () => {
      while (queue.length && quality === this.quality && !this.disposed) {
        const [texture, source] = queue.pop();
        await this.resize(texture, source);
      }
    };
    return Promise.all([worker(), worker(), worker()]);
  }

  environment(name) {
    return this.load(`environments/${name}.hdr`, async url => {
      const texture = await this.hdr.loadAsync(url);
      if (this.disposed) { texture.dispose(); return null; }
      const target = this.own(this.pmrem.fromEquirectangular(texture));
      texture.dispose();
      return target.texture;
    });
  }

  dispose() {
    this.disposed = true;
    for (const resource of this.resources) resource.dispose();
    this.resources.clear();
    for (const texture of this.sources.keys()) texture.image?.close();
    this.sources.clear();
    this.pmrem.dispose();
    this.cache.clear();
  }
}
