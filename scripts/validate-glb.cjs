const assert = require('node:assert/strict');
const fs = require('node:fs');
const { validateBytes } = require('gltf-validator');
const { models } = require('../assets/driving-3d/config/asset-manifest.json');
const root = 'assets/driving-3d/';

async function validate() {
  assert.equal(models.length, 12);
  const result = {};
  for (const model of models) {
    const bytes = fs.readFileSync(root + model.path);
    const gltf = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString());
    const { issues } = await validateBytes(bytes, { uri: model.path });
    assert.equal(issues.numErrors + issues.numWarnings, 0,
      JSON.stringify(issues.messages.filter(m => m.severity < 2)));
    let triangles = 0;
    for (const mesh of gltf.meshes) for (const p of mesh.primitives) {
      const { POSITION, NORMAL, TEXCOORD_0 } = p.attributes;
      const count = gltf.accessors[POSITION].count;
      assert.equal(gltf.accessors[NORMAL].count, count);
      assert.equal(gltf.accessors[TEXCOORD_0].count, count);
      triangles += gltf.accessors[p.indices].count / 3;
    }
    assert.equal(model.triangles, triangles);
    for (const name of Object.keys(model.nodes)) assert(gltf.nodes.some(n => n.name === name));
    for (const texture of model.textures) assert(fs.existsSync(root + texture), texture);
    result[model.path] = { errors: issues.numErrors, warnings: issues.numWarnings, triangles,
      nodes: gltf.nodes.length, info: [...new Set(issues.messages.map(m => m.code))] };
  }
  fs.writeFileSync(root + 'docs/validation.json', JSON.stringify(result, null, 2));
  console.log('Validated all 12 GLBs, attributes, node names and texture references');
}

validate().catch(error => { console.error(error); process.exitCode = 1; });
