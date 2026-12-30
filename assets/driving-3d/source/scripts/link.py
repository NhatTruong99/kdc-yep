import bpy as B,os,json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
spec=json.loads((root/'config/materials.json').read_text())
result={}
for f in sorted((root/'source/blender').glob('*.blend')):
 B.ops.wm.open_mainfile(filepath=str(f));B.context.preferences.filepaths.save_version=0
 for m in B.data.materials:
  k=spec.get(m.name)
  if not k:continue
  tree=m.node_tree;add=tree.nodes.new;link=tree.links.new;bs=tree.nodes.get('Principled BSDF')
  if bs.inputs['Base Color'].is_linked:continue
  def node(tp,x,y):
   a=add(tp);a.location=(x,y);return a
  def load(t,y):
   a=node('ShaderNodeTexImage',-1120,y);a.image=B.data.images.load(str(root/'textures'/(k+'-'+t+'.jpg')),check_existing=True)
   a.image.filepath='//../../textures/'+k+'-'+t+'.jpg'
   if t!='base':a.image.colorspace_settings.name='Non-Color'
   return a.outputs[0]
  if m.name in ['Frond','Canopy']:
   mask=node('ShaderNodeTexImage',-1100,-900)
   mask.image=B.data.images.load(str(root/'textures/leaf-mask.png'),check_existing=True)
   mask.image.filepath='//../../textures/leaf-mask.png'
   link(mask.outputs[0],bs.inputs['Alpha'])
  mult=node('ShaderNodeMixRGB',-648,360);mult.blend_type='MULTIPLY';mult.inputs[0].default_value=1;mult.inputs[1].default_value=bs.inputs['Base Color'].default_value
  link(load('base',400),mult.inputs[2]);link(mult.outputs[0],bs.inputs['Base Color'])
  orm=node('ShaderNodeSeparateColor',-640,-90);link(load('orm',0),orm.inputs[0]);link(orm.outputs[1],bs.inputs['Roughness']);link(orm.outputs[2],bs.inputs['Metallic'])
  n=node('ShaderNodeNormalMap',-630,-380);n.inputs[0].default_value=.55;link(load('normal',-400),n.inputs['Color']);link(n.outputs[0],bs.inputs['Normal'])
 B.ops.wm.save_as_mainfile(filepath=str(f),compress=True)
 B.ops.wm.open_mainfile(filepath=str(f))
 assert all(a.data.uv_layers for a in B.context.scene.objects if a.type=='MESH')
 assert all(i.packed_file or os.path.exists(B.path.abspath(i.filepath)) for i in B.data.images if i.type=='IMAGE')
 result[f.name]=len(B.context.scene.objects)
(root/'docs/blender-check.json').write_text(json.dumps(result,indent=2))
