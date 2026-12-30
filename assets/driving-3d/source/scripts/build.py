import bpy as B,os,random,json,math,bmesh
from pathlib import Path
from math import *
from mathutils import Vector as V
os.chdir(Path(__file__).resolve().parents[2]); random.seed(86);R=random.uniform
B.ops.wm.read_factory_settings(use_empty=True)
S=B.context.scene; S.render.engine='CYCLES';S.cycles.samples=8;B.context.preferences.filepaths.save_version=0
D=B.data
mats={};spec={}
def mat(k,color,tex='',emit=0):
 m=D.materials.new(k);bs=m.node_tree.nodes.get('Principled BSDF')
 rgb=[(int(color[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 bs.inputs['Base Color'].default_value=rgb;bs.inputs['Roughness'].default_value=.38
 if emit:bs.inputs['Emission Color'].default_value=rgb;bs.inputs['Emission Strength'].default_value=emit
 if tex=='steel':bs.inputs['Metallic'].default_value=.68
 mats[k]=m;spec[k]=tex
for s in 'Road:697681:asphalt RainRoad:405367:wet Kerb:c7d0d4:concrete Paint:fffdf0:line Ivory:fff4da:concrete Blue:1352ab:paint Amber:ffb72b:paint Orange:ff5613:paint Red:db2736:paint Black:142031:plastic Trim:354762:plastic Iron:62798c:steel Chrome:c0d9e3:steel Copper:cf8253:steel Panel:5b7992:wall Soil:87b947:concrete Sand:f5d89c:concrete Wood:926447:bark Leaves:529b34:leaf Jade:247549:leaf Lime:a6d73b:leaf Flower:ff7873:leaf Window:679bbd:glass Sea:229fc3:glass Pool:598fb9:glass Stone:526071:concrete'.split():mat(*s.split(':'))
for k,c in [('LED','63eaff'),('White','fff5d7'),('Gold','ffb11a'),('Arc','93eaff')]:mat(k,c,'',3)
for i,col in enumerate(['329aff','ff8427','00ecbf','ff3159','b970ff','ffd436']):mat('Aura'+str(i),col,'',.78)
mat('Canopy','60a14d','leaf')
mat('Frond','358253','leaf')
mat('Skin','ecaa78','')
mat('Sleeve','183770','plastic')
def node(name,pos=(0,0,0)):
 global P,F,M,N,O
 P=[];F=[];M=[];N=name;O=V(pos)
def part(v,f,m):
 n=len(P);P.extend([V(p)-O for p in v])
 for face in f:F.append(tuple(n+i for i in face));M.append(m)
def box(m,x,y,z,w,h,d,a=0):
 v=[(x+i*w/2*cos(a)-j*h/2*sin(a),y+j*h/2*cos(a)+i*w/2*sin(a),z+k*d/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 part(v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m)
def tube(m,p,q,r,b=None,n=10):
 p,q=V(p),V(q);u=(q-p).normalized();a=u.orthogonal().normalized();c=u.cross(a)
 part([o+rad*(a*cos(i*tau/n)+c*sin(i*tau/n)) for o,rad in [(p,r),(q,b or r)] for i in range(n)],[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
def ball(m,x,y,z,w,h,d,n=7,l=4):
 v=[(x,y-h,z)]+[(x+w*cos(a*tau/n)*sin(t*pi/l),y-h*cos(t*pi/l),z+d*sin(a*tau/n)*sin(t*pi/l)) for t in range(1,l) for a in range(n)]+[(x,y+h,z)]
 f=[]
 for i in range(n):
  j=(i+1)%n;f.extend([(0,i+1,j+1),(len(v)-1,j+1+n*(l-2),i+1+n*(l-2))])
  for b in range(1,n*(l-2),n):f.append((b+i,b+i+n,b+j+n,b+j))
 part(v,f,m)
def arc(m,x,y,z,r,a,b,th,count=32):
 def p(t):return (x+r*cos(t),y+r*sin(t),z)
 for i in range(count):tube(m,p(a+(b-a)*i/count),p(a+(b-a)*(i+1)/count),th,n=8)
def end():
 me=D.meshes.new(N);me.from_pydata([(p.x,-p.z,p.y) for p in P],[],F);me.update()
 keys=list(dict.fromkeys(M))
 for k in keys:me.materials.append(mats[k])
 for f,k in zip(me.polygons,M):f.material_index=keys.index(k)
 ob=D.objects.new(N,me);ob.location=(O.x,-O.z,O.y);S.collection.objects.link(ob)
 B.context.view_layer.objects.active=ob
 if N in ('Dashboard','Handlebar','SteeringWheel','Rearview','Barrier','LeftDoor','RightDoor','BlankBoard','Fan','StoneRing','Arch','Metro','Pipe','Service','Lamp'):
  bevel=ob.modifiers.new('Rounded edges','BEVEL')
  bevel.width=.006 if N in ('Dashboard','Handlebar','SteeringWheel','Rearview') else .018
  bevel.segments=3;bevel.limit_method='ANGLE';bevel.angle_limit=.62
  B.ops.object.modifier_apply(modifier=bevel.name)
  me=ob.data
 bm=bmesh.new();bm.from_mesh(me)
 bmesh.ops.dissolve_degenerate(bm,dist=.00001,edges=list(bm.edges))
 bm.normal_update()
 for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(0)<.81
 for f in bm.faces:f.smooth=not N.startswith('Gem')
 bm.to_mesh(me);bm.free();me.update()
 uv=me.uv_layers.new()
 for f in me.polygons:
  n=f.normal;a=max(range(3),key=lambda i:abs(n[i]));u,v=[(1,2),(0,2),(0,1)][a]
  card=me.materials[f.material_index].name in ['Canopy','Frond']
  for j,i in enumerate(f.loop_indices):
   p=me.vertices[me.loops[i].vertex_index].co
   uv.data[i].uv=[(0,0),(1,0),(1,1),(0,1)][j] if card else (p[u]*.5,p[v]*.5)
 if N in ('Dashboard','Handlebar','SteeringWheel','Rearview','LeftDoor','RightDoor','Arch','BlankBoard'):
  weighted=ob.modifiers.new('Face weighted normals','WEIGHTED_NORMAL')
  weighted.keep_sharp=True
  B.ops.object.modifier_apply(modifier=weighted.name)
def world(n):
 w=D.worlds.new(n);w.use_fake_user=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=D.images.load(os.path.abspath('environments/'+n+'.hdr'));t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);e.image.pack();return w
day=world('day');rain=world('rain')
def export(n):
 S.world=rain if n.startswith(('tunnel','portal')) else day
 B.ops.export_scene.gltf(filepath=os.path.abspath('models/'+n+'.glb'),export_format='GLB',export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT')
 B.ops.wm.save_as_mainfile(filepath=os.path.abspath('source/blender/'+n+'.blend'),compress=True,relative_remap=False)
 for o in list(S.objects):D.objects.remove(o,do_unlink=True)
# The recess and collar share their edge with the cut road section.
rim=[(cos(i*pi/12)*(1.22+.11*sin(i*7)),sin(i*pi/12)*(.96+.09*cos(i*3))) for i in range(24)]
def strip(a,b,m):
 n=len(a);part(a+b,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
for surface in ['Dry','Wet','WetCut']:
 node(surface)
 if surface=='WetCut':
  box('RainRoad',2.5,-.106,-4,5,.212,8)
  outer=[]
  for x,z in [(0,0),(0,4),(-5,4),(-5,-4),(0,-4),(0,0)]:
   outer.append((x,0,z-4))
  edge=[V(a).lerp(V(b),j/count) for a,b,count in zip(outer,outer[1:],[3,6,6,6,3]) for j in range(count)]
  strip(edge[::-1],[(x-2,0,z-4) for x,z in rim[::-1]],'RainRoad')
 else:
  for i in range(8):box('RainRoad' if surface=='Wet' else 'Road',0,-.106,-.5-i,10,.212,1)
 for s in [-1,1]:
  box('Paint',4.77*s,.009,-4,.115,.012,8)
  for i in range(8):box('Kerb',s*5.66,.068,-.5-i,1.32,.143,.997)
  for i in range(8):box('Iron',4.94*s,.005,-i*.09-2,.105,.01,.038)
 box('Paint',0,.012,-2,.133,.014,3.1);end()
node('Verge')
for i in range(14):
 x=-17.5+i*2.5
 def bank(u,z):return (u,-.026+max(0,14-abs(u))*(.09+.048*sin(u+z*pi/4)),z)
 for j in range(4):part([bank(x,-j*2),bank(x+2.5,-j*2),bank(x+2.5,-j*2-2),bank(x,-j*2-2)],[(0,1,2,3)],'Soil')
end()
node('NarrowVerge');box('Soil',0,-.27,-4,3.7,.5,8);end()
node('Beach');box('Sand',0,-.3,-4,6,.49,8);box('Sea',30,-.25,-4,54,.2,8);end()
node('Rail')
for i in [0,2,4,6]:box('Wood',0,.51,-i,.16,1,.17)
for y in [.5,.9]:tube('Chrome',(0,y,0),(0,y,-8),.056)
end()
node('Lamp');tube('Iron',(0,0,0),(0,6,0),.105,.055);tube('Chrome',(0,5.96,0),(-1.2,6.35,0),.062);box('Iron',-1.4,6.33,0,.79,.11,.36);box('White',-1.4,6.263,0,.68,.034,.3);box('Blue',-.46,3.7,0,.8,1.76,.048);box('Paint',-.46,3.7,.036,.4,.4,.03,pi/4);end()
node('Crossing')
for j in range(-7,8):box('Paint',j*.606,.023,-.5,.32,.005,2.3)
end()
node('Marker');tube('Iron',(0,0,0),(0,2.6,0),.05);box('Ivory',0,2.4,0,1,.6,.1);end()
export('road-kit')
def leaf(p,u,v,m):
 part([p-u,p+u,p+u*.46+v,p-u*.46+v],[(0,1,2,3)],m)
for i in range(5):
 for low in [0,1]:
  random.seed(850+i)
  node(('Palm' if i<3 else 'Tree')+str(i)+('_LOD1' if low else ''))
  h=[6,7.8,5.2,4.8,4.25][i];tx=R(-.95,.95)
  def trunk(t):return V((tx*t*t+.22*sin(t*pi),h*t,.25*sin(4*t)))
  count=7 if low else 28
  for j in range(count):
   t=j/count;r=.126+.125*(1-t)**2
   tube('Wood',trunk(t),trunk(t+1/count),r*1.09,r,6 if low else 11)
  if i<3:
   for j in range(9 if low else 19):
    a=j*2.4;u=V((cos(a),0,sin(a)));v=V((-sin(a),0,cos(a)));L=R(2.7,4.2);b=R(-1.65,1.55)
    def stem(t):return trunk(1)+V((0,5.1*t*(1-t)+b*t,0))+u*t*L
    n=4 if low else 10
    for k in range(n):
     t=k/n;p=stem(t);q=stem(t+1/n)
     if not low:tube('Leaves',p,q,.039*(1-t),n=5)
     for sign in [-1,1]:
      e=(v*sign*.91+V((0,-.49,0))+u*.55)*(.23+sin(pi*t)**.65)
      leaf((p+q)*.5,(q-p)*.72,e,'Frond')
  else:
   for j in range(7 if low else 16):
    a=j*2.4;u=V((cos(a),0,sin(a)))
    p=trunk(.55+.025*j);q=p+u*R(.52,1.35)+V((0,.94,0))
    tip=q+u*R(.3,1.25)+V((0,R(.4,1.33),0))
    tube('Wood',p,q,.102,.055,6);tube('Wood',q,tip,.056,.018,5)
    for b in range(9 if low else 44):
     theta=b*2.4;v=V((sin(theta),R(-.7,.8),cos(theta)))
     leaf(tip+v*R(.08,.98),V((cos(theta),0,-sin(theta)))*(.73 if low else .42),
          v*.53+V((0,1.3 if low else .83,0)),'Canopy' if b%4 else 'Frond')
  end()
node('Garden')
for i in range(42):
 p=V((R(-.51,.51),0,R(-1,1)));a=i*2.4
 q=p+V((.26*cos(a),R(.49,.91),.26*sin(a)))
 leaf(p,V((sin(a),0,-cos(a)))*.43,q-p,'Canopy' if i%2 else 'Frond')
 if i%3==0:
  for j in range(5):
   t=tau*j/5;ball('Flower' if i%2 else 'Amber',q.x+.059*cos(t),q.y,q.z+.059*sin(t),.064,.048,.069,5,3)
end();export('nature-kit')
node('Tower');box('Window',0,14,0,11,28,10)
for j in range(11):box('Ivory',0,2.72*j+.62,0,11.23,.22,10.23)
for j in range(6):box('Chrome',j*2-5,14,0,.18,28,10.15)
box('Trim',0,28,0,7,2,8)
for x in [-4.9,-2.5,0,2.5,4.9]:box('Panel',x,14,5.11,.13,28,.17)
end()
node('Shop');box('Ivory',0,5,0,6.4,10,6.1)
for j in range(3):
 box('Window',0,1.5+j*3,3.08,5.6,2.41,.12)
 box('Iron',0,2.92+j*3,3.39,6.52,.19,1.15)
 for x in [-2,0,2]:box('Trim',x,1.45+j*3,3.19,.135,2.46,.14)
for i in range(14):box('Red' if i%2 else 'Ivory',-3+i*.46,2.69,3.87,.46,.36,.43)
box('Gold',0,3.19,3.9,5,.079,.08);end()
node('Metro');box('Kerb',0,4,0,1.9,8,1.7);box('Kerb',0,8,0,5,1.2,12);box('Iron',0,8.8,0,5.12,.4,12);end()
node('Fence');box('Ivory',0,.8,0,.3,1.6,5);box('Iron',0,1.64,0,.42,.12,5);end();export('urban-kit')
for k,name in enumerate(['resort-gate','diamond-gate','tunnel-entrance']):
 node('Arch');m='Stone' if k==2 else 'Ivory'
 for s in [-1,1]:
  box(m,s*6.1,3.45,0,1.5,6.9,1.55)
  for y in [.3,5.65,6.9]:box('Kerb',s*6.1,y,0,1.74,.36,1.8)
  if k:box('Panel',s*7.58,2.6,0,1.46,5.2,1.4)
  if k==2:
   for i in range(5):box('Amber' if i%2==0 else 'Black',s*6.1,1+i*.28,.81,1.45,.28,.09)
   for j in range(10):ball('Stone',s*R(9,17),R(1,4),R(-3,1),3,4,3)
 for j in range(36):
  x=(j-17.5)/3; y=7.38-.027*x*x
  box(m,x,y,0,.344,1.52,1.28,-.054*x)
  for b in [-1,1]:box('Kerb',x,y+b*.78,0,.35,.11,1.42,-.054*x)
 if not k:
  box('Amber',0,5.89,0,7.7,1.05,.31)
  for s in [-1,1]:box('Iron',s*2.8,6.52,0,.066,.43,.07)
 if k==1:
  box('Blue',0,8.71,0,1.29,1.29,.27,pi/4);box('White',0,8.71,.155,.72,.72,.04,pi/4)
 end();node('BlankBoard');box(m,0,7.04,.71,9.68,1.22,.11);end();export(name)
node('Vault')
for s in [-1,1]:
 for j in range(4):
  box('Panel',s*5.89,2.31,-j*2-1,.32,4.66,1.998)
  box('Iron',s*5.69,2.3,-j*2-.06,.12,4.6,.09)
  for y in [1.9,3.28,4.44]:box('Chrome',s*5.7,y,-1-j*2,.09,.05,2)
 for i in range(10):
  a=(i+.5)*pi/20;box('Panel',s*(3.71+2.17*cos(a)),4.6+2.17*sin(a),-4,.27,.345,8,s*a)
 for y in [2.92,3.37]:
  tube('Copper',(s*5.36,y,0),(s*5.36,y,-8),.099)
  for z in [-1,-4,-7]:tube('Iron',(s*5.36,y,z),(s*5.36,y,z-.14),.138)
 box('Iron',s*5.45,2.17,-.3,.43,4.44,.44)
 for j in range(7):box('Amber' if j%2==0 else 'Black',s*5.45,.75+j*.17,-.043,.46,.17,.073)
 box('Trim',5.25*s,4.28,-.84,.36,.76,1.57,s*.65);box('LED',5.1*s,4.15,-.84,.35,.55,1.43,s*.65)
 box('LED',4.965*s,.19,-4,.04,.033,8)
 box('Iron',2*s,6.49,-4,.16,.4,8)
 for j in range(3):tube('Copper',(s*(2.35+j*.18),6.46,0),(s*(2.35+j*.18),6.46,-8),.052,n=6)
box('Panel',0,6.79,-4,7.5,.3,8)
for i in range(8):box('Iron',0,6.32,-i-.24,7.24,.13,.15)
box('Trim',0,6.16,-.6,2.65,.28,.84);box('LED',0,5.99,-.6,2.39,.1,.59)
end()
node('Tray')
for side in [-1,1]:
 for j in range(4):
  x=side*(3.42+j*.14)
  for z in range(8):tube('Black',(x,5.8-.21*sin(pi*z/8),-z),(x,5.8-.21*sin(pi*(z+1)/8),-z-1),.053,n=6)
 for z in [0,4,7.9]:box('Iron',side*3.6,5.52,-z,1,.11,.12)
box('Amber',-5.28,2.39,-.025,.63,.63,.062,pi/4)
box('Black',-5.28,2.47,.02,.088,.32,.025)
box('Black',-5.28,2.21,.02,.088,.088,.025)
end()
node('Service');box('Trim',5.6,1.38,-5,.32,2.75,1.62);box('Chrome',5.39,1.22,-5.48,.14,.1,.34);box('Gold',5.41,2.62,-5,.12,.1,.66)
tube('Iron',(0,5.28,-2),(0,5.28,-3.6),.61,n=20);tube('Black',(0,5.28,-1.99),(0,5.28,-1.96),.54,n=20)
for i in range(4):box('Chrome',0,5.28,-1.92,1,.11,.05,i*pi/4)
end();export('tunnel-kit')
node('Barrier')
for s in [-1,1]:
 box('Trim',s*.88,.48,0,.115,1,.19,s*.22);box('Black',s*.97,.044,0,.28,.09,.82)
 tube('Gold',(s*.69,.99,0),(s*.69,1.26,0),.117)
box('Amber',0,.79,0,2.1,.45,.18)
for j in range(-3,4):box('Black',j*.28,.79,.095,.142,.46,.015,-.42)
end()
node('Cone');box('Orange',0,.035,0,.48,.07,.48)
for i in range(5):tube('Orange' if i%2==0 else 'White',(0,.07+i*.15,0),(0,.22+i*.15,0),.21-.036*i,.174-.036*i,16)
end()
node('Rubble')
for i in range(34):
 x=R(-1.2,1.2);w=R(.16,.65);ball('Stone' if i%2 else 'Iron',x,.14,R(-.6,.6),w,w*1.5/(1+x*x),w,6,4)
end()
node('Fan');tube('Iron',(0,1.18,-1.4),(0,1.18,0),1.18,n=28);tube('Black',(0,1.18,0),(0,1.18,.034),1.04,n=28)
arc('Chrome',0,1.18,.06,1.12,0,tau,.08)
for j in range(8):
 a=tau*j/8;box('Iron',.59*cos(a),1.18+.59*sin(a),.11,.79,.285,.11,a+.25)
tube('Chrome',(0,1.18,.1),(0,1.18,.3),.29,n=18);end()
node('Pipe');tube('Iron',(0,.86,-1.8),(0,.86,0),.84,n=24);arc('Chrome',0,.86,0,.78,0,tau,.09);tube('Black',(0,.86,0),(0,.86,.021),.68,n=24)
for i in range(15):
 x=R(-.49,.49);tube('Pool',(x,.72,.04),(x*1.46,.044,R(1.3,2.1)),.141,.1,7)
end()
node('Cable')
for i in range(18):tube('Black',(i*.13,.08+.045*sin(i),.2*cos(i)),((i+1)*.13,.08+.045*sin(i+1),.2*cos(i+1)),.028,n=6)
end()
node('Fracture')
for i in range(4):
 for j in range(4):box('Stone',i*.54-.8,.11,j*.56,.51,R(.21,.61),.53,R(-.22,.22))
end()
node('Hole')
last=[(x,0,z) for x,z in rim]
for r,y in [(.92,-.022),(.81,-.21),(.58,-.38)]:
 ring=[(x*r,y,z*r) for x,z in rim]
 strip(last[::-1],ring[::-1],'Stone');last=ring
part(last,[tuple(reversed(range(24)))],'Stone')
part([(x*.84,-.154,z*.84) for x,z in rim],[tuple(reversed(range(24)))],'Pool')
for i in range(0,24,2):ball('Stone',rim[i][0],.013,rim[i][1],.15,.06,.12,6,3)
end()
node('Puddle');ball('Pool',0,.02,0,1.55,.025,1.12,24,4);end();export('obstacle-kit')
for i in range(6):
 node('Gem'+str(i))
 def facets(r,y,d):return [(sin((j+d)*pi/4)*r,y,cos((j+d)*pi/4)*r) for j in range(8)]
 a=facets(.36,-.035,0);b=facets(.29,.17,.5)
 for j in range(8):
  k=(j+1)%8
  part([(0,-.48,0),a[j],a[k],b[j],b[k],(0,.46,0)],[(0,2,1),(1,2,3),(3,2,4),(3,4,5)],'Aura'+str(i))
  for p,q in [(a[j],a[k]),(a[j],b[j]),(a[j],(0,-.48,0)),(b[j],(0,.46,0))]:tube('White',p,q,.004,n=4)
 end()
export('gems')
node('StoneRing')
for j in range(3):
 for i in range(48):
  a=tau*i/48;r=3.58+j*.39;box('Stone' if j!=1 else 'Iron',r*cos(a),3.25+r*sin(a),-.2,.38,r*.13,.95-j*.13,a)
arc('Gold',0,3.25,.32,3.48,0,tau,.038,64)
for s in [-1,1]:box('Panel',s*5.6,3.5,-.78,3.3,8,.78)
box('Panel',0,8,-.84,9,.81,.85);end()
for i in range(6):
 a=i*pi/3;x=3.74*cos(a);y=3.25+2.94*sin(a);node('Socket'+str(i),(x,y,.55));arc('Aura'+str(i),x,y,.55,.43,0,tau,.06,18);end()
for s in [-1,1]:
 node('LeftDoor' if s<0 else 'RightDoor',(s*2,3.5,-.98))
 box('Trim',s*2,3.5,-.98,4,7.8,.3)
 for i in range(8):box('Panel',s*2, .44+i*.88,-.79,3.98,.836,.06)
 box('LED',s*.11,3.4,-.74,.06,6.8,.09)
 for i in range(3):box('Gold',s*1.6,2+i*1.13,-.73,3.2,.034,.08,s*.22)
 end()
node('Dawn');tube('White',(0,3.5,-21),(0,3.5,-22),80,n=48);end();export('portal-door')
def hand(sign,x,y,z,bike):
 # Local grip and curled fingers, parented to the moving steering assembly.
 p=V((sign*x,y,z));q=p+V((sign*.17,-.23,.34))
 tube('Sleeve',q,p+V((sign*.034,-.042,.068)),.098,.063,16)
 ball('Skin',*p,.073,.07,.069,16,9)
 for j in range(4):
  offset=V((sign*(j-1.5)*.026,.037,0)) if bike else V((0,(j-1.5)*.026,.038))
  ball('Skin',*(p+offset),.016 if bike else .055,.034 if bike else .017,.056 if bike else .035,10,6)
 ball('Skin',*(p+V((-sign*.045,.014,.04))),.029,.048,.034,12,7)
def wheel():
 rings=80;n=14
 pts=[]
 for i in range(rings):
  for j in range(n):
   r=.269+.029*cos(tau*j/n)
   pts.append((r*cos(tau*i/rings),1.54+r*sin(tau*i/rings),-.67+.029*sin(tau*j/n)))
 part(pts,[(i*n+j,k*n+j,k*n+t,i*n+t) for i in range(rings) for k in [(i+1)%rings] for j in range(n) for t in [(j+1)%n]],'Black')
 for sign in [-1,1]:
  hand(sign,.266,1.575,-.664,False)
  for j in range(3):box('Chrome',sign*(.116+j*.021),1.54,-.636,.015,.026,.012)
 box('Trim',0,1.403,-.67,.05,.231,.044)
for bike in [False,True]:
 y=1.45 if bike else 2.15
 if not bike:
  node('Dashboard');box('Black',.49,1.35,-1.14,3.6,.61,.64);box('Trim',.5,1.62,-1.16,3.6,.13,.62)
  for s in [-1,1]:
   tube('Chrome',(.117*s,1.585,-.824),(.117*s,1.585,-.799),.105,n=32)
   tube('Black',(.117*s,1.585,-.796),(.117*s,1.585,-.793),.095,n=32)
   for j in range(12):
    a=j*.4-.55;box('LED',.117*s+.078*cos(a),1.585+.078*sin(a),-.789,.013,.004,.004,a)
   box('Red',.117*s,1.585,-.782,.122,.007,.006,.56)
  box('Blue',.52,1.5,-.81,.38,.208,.04);box('LED',.52,1.5,-.786,.163,.009,.008,.5)
  for j in range(6):box('Orange' if j==2 else 'Black',.365+.062*j,1.352,-.793,.05,.051,.041)
  for j in range(7):
   box('White',.41+.027*j,1.445+.006*j,-.78,.011,.011,.004)
  ball('Trim',0,1.633,-1.069,.42,.124,.255,32,14)
  for j in range(5):box('Chrome',.8,1.42+j*.035,-.79,.089,.013,.034)
  for x in [-1.14,1.69]:box('Black',x,1.9,-1.38,.09,2.32,.11)
  box('Trim',.5,2.81,0,3.6,.14,3.4);box('White',.5,2.72,-1.21,1.66,.021,.045)
  box('Black',1.68,1.01,0,.16,1.27,3.12)
  for z in [.46,1.23]:
   box('Trim',1.14,1.32,z,.66,.18,.59);box('Black',1.14,1.68,z+.27,.64,.84,.14)
  end()
  node('Instruments')
  # A raised display pod keeps the dials above the top of the dashboard.
  box('Black',0,1.647,-1.103,.53,.202,.144)
  for s in [-1,1]:
   cx=.122*s
   tube('Chrome',(cx,1.66,-1.04),(cx,1.66,-1.01),.088,n=40)
   tube('Black',(cx,1.66,-1.008),(cx,1.66,-.997),.08,n=40)
   for j in range(15):
    a=j*.303-.56;box('LED',cx+.064*cos(a),1.66+.064*sin(a),-.993,.011,.003,.003,a)
   box('Orange',cx,1.66,-.989,.113,.005,.005,s*.88)
  box('Black',.57,1.69,-1.122,.39,.225,.038)
  box('Blue',.57,1.69,-1.099,.36,.196,.009)
  for j in range(4):box('Trim',.57,1.62+.042*j,-1.09,.342,.006,.005,-.16)
  box('LED',.49,1.644,-1.08,.012,.09,.005)
  box('LED',.548,1.688,-1.08,.126,.012,.005)
  box('LED',.631,1.722,-1.08,.088,.012,.005,.95)
  box('Gold',.66,1.762,-1.069,.026,.026,.008,pi/4)
  end()
  node('Windshield');box('Window',.5,2.2,-1.416,2.26,1.06,.009);end()
  node('SideWindow');box('Window',1.68,2.18,0,.008,1.12,2.8);end()
  for i in [0,1]:
   x=i*.89-.49;node('Wiper'+str(i),(x,1.685,-1.44));box('Black',x+.37,1.685,-1.44,.74,.016,.014);box('Trim',x+.55,1.71,-1.44,.54,.021,.019);end()
  node('SteeringWheel',(0,1.54,-.67));wheel();box('Trim',0,1.54,-.67,.512,.055,.05);box('Black',0,1.54,-.64,.19,.146,.05);end()
 else:
  node('Handlebar',(0,.98,-.69));tube('Iron',(-.49,.98,-.69),(.49,.98,-.69),.036)
  for s in [-1,1]:
   tube('Black',(.29*s,.98,-.69),(.49*s,.98,-.69),.049)
   box('Trim',.25*s,.98,-.69,.104,.14,.12);box('Red',.25*s,1,-.626,.041,.024,.012)
   hand(s,.389,1.005,-.681,True)
   tube('Chrome',(.21*s,1.012,-.74),(.49*s,1.01,-.797),.014,n=12)
  ball('Blue',0,.94,-.72,.255,.16,.147,32,14);box('Black',0,.994,-.596,.28,.125,.045);box('LED',0,1,-.568,.16,.059,.012)
  tube('Trim',(0,.90,-.73),(0,.56,-.59),.10,.164)
  box('Black',0,1,-.558,.222,.095,.012)
  end()
 node('Mirrors')
 for s in [-1,1]:
  x=.56*s if bike else .05+1.16*s;z=-.86 if bike else -1.31;yy=1.22 if bike else 2.21
  tube('Iron',(.26*s if bike else x,1 if bike else 2.7,z),(x,yy,z),.014)
  for m,o in [('Black',0),('Window',.018)]:ball(m,x,yy,z+o,.137-o,.079-o if bike else .19-o,.033,32,14)
 end()
 if not bike:
  boxname='Rearview';node(boxname);box('Black',.39,2.53,-1.11,.3,.11,.06);box('Window',.39,2.53,-1.075,.273,.086,.01);end()
 export('motorbike-cockpit' if bike else 'coach-cabin')
json.dump(spec,open('config/materials.json','w'),indent=2)
