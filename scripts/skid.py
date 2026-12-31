"""Render the short rain skid as transparent 3D frames. Run from project root with Blender -b -P scripts/skid.py."""
import bpy, math, os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='BLENDER_WORKBENCH'
s.display.shading.light='STUDIO'
s.display.shading.color_type='OBJECT'
s.display.shading.show_cavity=True
s.display.shading.cavity_type='WORLD'
s.render.film_transparent=True
s.render.resolution_x=640
s.render.resolution_y=400
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Standard'
def root(name):
 o=bpy.data.objects.new(name,None);s.collection.objects.link(o);return o
bike=root('Scooter')
man=root('Rider')
dark=(.018,.026,.042);blue=(.025,.145,.39);metal=(.4,.52,.6);skin=(.95,.56,.32);white=(.91,.94,1)
def shape(parent,pos,dims,color,rot=0,ring=False):
 if ring:bpy.ops.mesh.primitive_torus_add(major_radius=.228,minor_radius=.068,rotation=(math.pi/2,0,0))
 else:bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16)
 o=bpy.context.object;o.parent=parent;o.location=pos;o.scale=dims;o.color=(*color,1)
 if not ring:o.rotation_euler.y=rot
 for p in o.data.polygons:p.use_smooth=True
 return o
def bar(parent,a,b,r,col):
 v=Vector(b)-Vector(a);o=shape(parent,(Vector(a)+Vector(b))/2,(r,r,v.length/2+r*.65),col)
 o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
for x in [-.74,.74]:
 shape(bike,(x,0,.3),(1,1,1),dark,ring=True)
 shape(bike,(x,0,.3),(.18,.085,.18),metal)
 for j in [-1,1]:
  shape(bike,(x,j*.09,.3),(.105,.035,.105),dark)
  bar(bike,(x,j*.115,.3),(x-.13,j*.115,.73),.045,metal)
shape(bike,(-.58,0,.64),(.57,.26,.255),blue)
shape(bike,(-.49,0,.877),(.54,.24,.088),dark)
shape(bike,(-1.068,0,.73),(.107,.19,.069),(1,.032,.01))
shape(bike,(0,0,.355),(.65,.22,.089),blue)
shape(bike,(.738,0,.57),(.32,.15,.082),blue,.1)
shape(bike,(.565,0,.814),(.15,.215,.49),blue,-.19)
shape(bike,(.475,0,1.24),(.21,.25,.145),blue)
shape(bike,(.624,0,1.26),(.072,.148,.109),white)
bar(bike,(.44,-.4,1.24),(.44,.4,1.24),.047,dark)
for j in [-1,1]:
 bar(bike,(.44,.23*j,1.3),(.38,.35*j,1.52),.018,metal)
 shape(bike,(.38,.35*j,1.52),(.086,.048,.068),dark)
 bar(man,(-.34,.123*j,1),(.153,.17*j,.87),.115,dark)
 bar(man,(.153,.17*j,.87),(.025,.17*j,.47),.091,dark)
 shape(man,(.113,.17*j,.477),(.167,.09,.077),white)
 bar(man,(-.252,.19*j,1.43),(-.062,.31*j,1.21),.091,(.021,.048,.16))
 bar(man,(-.062,.31*j,1.21),(.4,.34*j,1.26),.062,skin)
 shape(man,(.4,.34*j,1.26),(.081,.074,.078),skin)
shape(man,(-.331,0,1.262),(.225,.25,.373),(.018,.044,.15),.2)
shape(man,(-.203,0,1.807),(.247,.243,.275),skin)
shape(man,(-.304,0,1.89),(.227,.255,.257),dark)
shape(man,(-.244,0,1.99),(.32,.302,.252),white)
shape(man,(.003,0,1.95),(.181,.27,.038),dark)
for j in [-1,1]:
 shape(man,(-.034,.161*j,1.824),(.041,.031,.066),dark)
 shape(man,(-.019,.175*j,1.85),(.014,.014,.015),white)
 shape(man,(-.23,.237*j,1.804),(.05,.032,.057),skin)
bpy.ops.object.camera_add(location=(3,-10,4.4))
cam=s.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=5.25
cam.rotation_euler=(Vector((0,0,1))-cam.location).to_track_quat('-Z','Y').to_euler()
def ease(v):
 v=max(0,min(1,v));return v*v*(3-2*v)
for f in range(1,37):
 t=(f-1)/35
 a=ease((t-.12)/.69);b=ease((t-.29)/.65)
 bike.rotation_euler=(1.42*a,0,-.56*a)
 bike.location=(.86*a,.98*a,.21*a)
 man.rotation_euler=(1.38*b,-.14*b,-.35*b)
 man.location=(-.45*b,1.12*b,.17*b)
 for ob in (bike,man):
  for key in ['rotation_euler','location']:ob.keyframe_insert(data_path=key,frame=f)
s.frame_end=36;s.render.fps=24
s.render.filepath=os.path.abspath('assets/v7/skid/frame-')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('assets/driving-3d/source/blender/skid.blend'))
bpy.ops.render.render(animation=True)

# Hold the fallen scooter in the assistance shot after the rider changes pose.
s.frame_set(36)
for obj in man.children:obj.hide_render=True
s.render.filepath=os.path.abspath('assets/v7/skid/rest.png')
bpy.ops.render.render(write_still=True)
