import config from '../../assets/driving-3d/config/scene-config.json';

export class ObstacleManager {
  constructor(model, spline, group, resources) {
    for (const [name, lateral, distance, scale, height = 0] of config.obstacles) {
      const obstacle = spline.place(model.getObjectByName(name).clone(), distance, lateral, height, scale);
      if (name === 'Puddle') obstacle.traverse(mesh => {
        if (!mesh.isMesh) return;
        mesh.material = resources.own(mesh.material.clone());
        mesh.material.color.multiplyScalar(.76);
        mesh.material.roughnessMap = null;
        mesh.material.roughness = .2;
        mesh.material.envMapIntensity = .63;
      });
      if (name === 'Pipe') obstacle.traverse(mesh => {
        if (!mesh.isMesh || mesh.material.name !== 'Pool') return;
        mesh.material = resources.own(mesh.material.clone());
        mesh.material.onBeforeCompile = shader => {
          shader.uniforms.flow = resources.wind;
          shader.vertexShader = 'uniform float flow;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
            #include <begin_vertex>
            float wave = position.z * 9.0 - flow * 14.0 + position.x * 4.0;
            transformed.y += .073 * sin(wave);
            transformed.x += .055 * cos(wave * .75);
          `);
        };
      });
      group.add(obstacle);
    }
  }
}
