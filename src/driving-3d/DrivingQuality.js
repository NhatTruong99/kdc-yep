import { FramebufferTexture, LinearFilter, ShaderMaterial, UniformsUtils } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

export const drivingQuality = globalThis.YEPConfig.quality;

// Filter the already tone-mapped framebuffer. Labels retain their sRGB values and
// the separate film canvas (characters, subtitles and controls) bypasses FXAA.
export class DrivingQuality {
  constructor(resources) {
    this.frame = resources.own(new FramebufferTexture(1, 1));
    this.frame.magFilter = this.frame.minFilter = LinearFilter;
    const uniforms = UniformsUtils.clone(FXAAShader.uniforms);
    uniforms.tDiffuse.value = this.frame;
    this.quad = resources.own(new FullScreenQuad(resources.own(new ShaderMaterial({
      ...FXAAShader, uniforms, depthWrite: false, depthTest: false,
    }))));
  }

  apply(renderer, preset, lighting) {
    const { width, shadow } = preset;
    const height = width * 9 / 16;
    if (renderer.domElement.width !== width) renderer.setSize(width, height, false);
    lighting.sun.castShadow = lighting.daylight && shadow > 0;
    renderer.shadowMap.enabled = lighting.sun.castShadow;
    const map = lighting.sun.shadow;
    if (lighting.daylight && map.mapSize.x !== shadow) {
      map.map?.dispose();
      map.map = null;
      map.mapSize.set(shadow, shadow);
    }
    if (this.frame.image.width !== width || !preset.fxaa && this.enabled) {
      this.frame.dispose();
      this.frame.image.width = width;
      this.frame.image.height = height;
      this.quad.material.uniforms.resolution.value.set(1 / width, 1 / height);
    }
    this.enabled = preset.fxaa;
  }

  finish(renderer) {
    if (!this.enabled) return;
    renderer.copyFramebufferToTexture(this.frame);
    this.quad.render(renderer);
  }
}
