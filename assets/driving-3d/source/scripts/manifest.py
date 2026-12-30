import os,json,struct
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[2])
spec=json.load(open('config/materials.json'))
roles={'road-kit':['Đường, lề, đèn, lan can, biển và địa hình','F11A F14 F41 F43 F44 F45 F46 F47'],'urban-kit':['Cao ốc, cầu cạn, tường','F14 F41'],'nature-kit':['Ba cây cọ, hai cây tán rộng, bụi cây','F11A F14 F41 F43'],'resort-gate':['Cổng resort','F11A'],'diamond-gate':['Cổng Đảo Kim Cương','F14'],'tunnel-entrance':['Cửa hầm','F43'],'tunnel-kit':['Vòm, ống, đèn, cửa kỹ thuật và quạt','F43 F44 F45 F46 F47'],'coach-cabin':['Buồng lái xe khách','F11A F14'],'motorbike-cockpit':['Tay lái xe máy','F41 F44 F45 F46'],'obstacle-kit':['Vật cản','F44 F45 F46'],'gems':['Sáu viên đá','F44 F45 F46 F47'],'portal-door':['Vòng đá và hai cánh trượt','F47']}
data=[];rows=[]
for f in sorted(Path('models').glob('*.glb')):
 b=f.read_bytes();assert b[:4]==b'glTF' and len(b)==struct.unpack_from('<I',b,8)[0];g=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]]);nodes={};total=0
 for n in g['nodes']:
  if 'mesh' not in n:continue
  prim=g['meshes'][n['mesh']]['primitives'];A=g['accessors'];p=[A[a['attributes']['POSITION']] for a in prim]
  assert all('NORMAL' in a['attributes'] and 'TEXCOORD_0' in a['attributes'] for a in prim)
  dims=[round(max(v['max'][i] for v in p)-min(v['min'][i] for v in p),4) for i in range(3)]
  tris=sum(A[a['indices']]['count']//3 for a in prim);total+=tris
  nodes[n['name']]=dict(sizeXYZ=dims,origin=n.get('translation',[0,0,0]),triangles=tris)
 mats=[m['name'] for m in g['materials']];textures=sorted({'textures/'+spec[k]+'-'+s+'.jpg' for k in mats if spec[k] for s in ['base','normal','orm']})
 if f.stem=='nature-kit':textures.append('textures/leaf-mask.png')
 assert all(Path(t).is_file() for t in textures)
 role,shots=roles[f.stem];data.append(dict(path=f.as_posix(),role=role,unit='m',front='-Z' if f.stem in ['coach-cabin','motorbike-cockpit','road-kit','tunnel-kit'] else '+Z',nodes=nodes,triangles=total,materials=mats,textures=textures,lod=[k for k in nodes if 'LOD' in k],shots=shots.split(),status='GLTFLoader + validator + Blender reopen'))
 rows.append(f'| {f.name} | {role} | {shots} | {total:,} |')
Path('docs/ASSET_LIST.md').write_text('# Tài nguyên 3D\n\n| GLB | Nội dung | Cảnh | Tam giác toàn bộ kit |\n|---|---|---|---:|\n'+'\n'.join(rows)+'\n\nKích thước từng node, trục, vật liệu, LOD và đường dẫn trong config/asset-manifest.json. Tổng mỗi kit gồm cả biến thể thay thế.\n',encoding='utf8')
manifest=Path('config/asset-manifest.json');out=dict(models=data,files=sorted(set([manifest.as_posix()]+[p.as_posix() for p in Path('.').rglob('*') if p.is_file() and p.parts[0] not in ['source','docs']])))
manifest.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
