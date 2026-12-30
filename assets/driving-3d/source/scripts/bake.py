from PIL import Image,ImageFont,ImageDraw
import numpy as np,os,json
from scipy.ndimage import gaussian_filter
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[2])
r=np.random.default_rng(85)
def save(path,x):
 Image.fromarray(np.clip(x,0,255).astype('uint8')).save(path,quality=91,subsampling=0)
def noise(h,w,d):
 a=r.standard_normal((h,w),dtype='f')
 if d:a=gaussian_filter(a,d,mode='wrap')
 return a/a.std()
for name in ['day','rain']:
 h,w=512,1024
 y,x=np.mgrid[0:h,0:w]
 v=np.cos(np.pi*y/h); t=np.maximum(0,v)[...,None]**.52
 sky=(np.array([.82,1.15,1.4])*(1-t)+[.04,.32,.93]*t) if name=='day' else (.52-.34*t)*[.73,.91,1.15]
 c=np.clip((noise(h,w,12)+noise(h,w,4)*.38+noise(h,w,1)*.14-(1 if name=='day' else -.2))*1.8,0,1)[...,None]
 a=(x/w-.5)*6.283
 dot=(np.cos(a)*.25+np.sin(a)*.6)*np.sqrt(1-v*v)+v*.76
 sky=sky*(1-c*.85)+c*(1.55 if name=='day' else .31)+np.maximum(0,dot[...,None])**450*(17 if name=='day' else .45)
 sky[v<0]=[.14,.17,.16]
 save('environments/'+name+'.jpg',255*(sky/(sky+.46))**.4545)
 m,e=np.frexp(sky.max(2));data=np.dstack([sky*2.**(8-e[...,None]),e+128]).astype('uint8')
 with open('environments/'+name+'.hdr','wb') as f:
  f.write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 512 +X 1024\n')
  for line in data:
   f.write(bytes([2,2,4,0]))
   for ch in line.T:
    for p in ch.reshape(-1,128):f.write(bytes([128])+p.tobytes())
font='source/scripts/bold.ttf'
labels={}
for k,string,bg,fg in [('resort','Chill together  •  Shine together','#fbf6e8','#11387a'),('sign','Resort Emerald Hồ Tràm','#43332e','#fffcef'),('diamond','ĐẢO KIM CƯƠNG','#fbf6e8','#123475'),('entrance','HẦM 85 – 86','#304256','white')]:
 w=4096;h={'resort':352,'sign':502,'diamond':446,'entrance':568}[k]
 im=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(im);f=ImageFont.truetype(font,int(h*.68));f=ImageFont.truetype(font,int(min(h*.68,f.size*w*.92/f.getlength(string))))
 d.text((w/2,h*.54),string,font=f,fill=fg,anchor='mm')
 im.save('decals/'+k+'.png');labels[k]=[string,w,h,f.size]
json.dump(labels,open('config/labels.json','w',encoding='utf8'),ensure_ascii=False,indent=2)
for k in ['crack','patch','damp','dirt','pool','tyre']:
 im=Image.new('RGBA',(512,512));d=ImageDraw.Draw(im)
 if k=='crack':
  for a in range(8):
   x=y=256
   for i in range(24):
    u=x+9*np.sin(a)+r.normal()*6;v=y+9*np.cos(a)+r.normal()*6
    d.line((x,y,u,v),(13,21,28,220),max(1,6-i//4));x,y=u,v
 elif k=='tyre':
  for i in range(16):
   for j in [0,1]:d.line((165+j*180,i*32,245+j*20,i*32+19),(16,21,32,120),14)
 else:
  a=np.linspace(0,6.283,60);rr=r.uniform(175,245,60);d.polygon(list(zip(256+rr*np.sin(a),256+rr*np.cos(a))),{'patch':(52,60,73,185),'damp':(17,33,46,105),'dirt':(95,66,38,118),'pool':(79,161,202,129)}[k])
 im.save('decals/'+k+'.png')
# A twig silhouette in green (Three alphaMap), shared by foliage cards.
mask=Image.new('L',(512,512))
d=ImageDraw.Draw(mask)
d.line((256,510,256,8),255,7)
for i in range(12):
 for side in [-1,1]:
  t=i/12
  x=256+side*(44+195*np.sin(np.pi*(.12+.88*t)))
  y=492-i*37
  d.polygon([(256,y),(x,y-75),(256+side*90*(1-t),y-52),(256,y-18)],255)
mask.save('textures/leaf-mask.png')
N=2048
y,x=np.mgrid[:N,:N].astype('f')
a=noise(N,N,0);b=noise(N,N,2);c=noise(N,N,10)
for k,rough,metal,amp in [('asphalt',205,0,22),('wet',60,0,15),('concrete',179,0,10),('wall',134,45,7),('paint',92,125,4),('steel',116,220,12),('plastic',157,0,5),('glass',28,0,1),('bark',186,0,22),('leaf',129,0,11),('line',155,0,8)]:
 H=(.6*a+.6*b+.55*c)
 if k in ['wall','concrete']:H-=np.maximum(0,1-np.minimum(abs(x%512-256),abs(y%512-256))/7)*5
 if k=='bark':H+=np.sin(x*np.pi/16+c)*1.6
 if k=='leaf':H=np.sin((x+abs(y-1024))*np.pi/64)*.6+c*.3
 if k in ['asphalt','wet']:
  H+=.38*noise(N,N,5)+.22*np.sin(x*np.pi/128+c)
  if k=='wet':
   # Low roughness in basins, rough grit on exposed aggregate.
   rough=39+73*np.clip(.45+.38*noise(N,N,26),0,1)
 if k=='wall':H-=1.9*np.maximum(0,gaussian_filter(b,(40,2),mode='wrap')*4)
 if k=='steel':H+=gaussian_filter(a,(.4,12),mode='wrap')*2
 if k=='bark':H+=.8*np.sin(y*np.pi/32+.28*c)
 shade=224+H*amp
 save('textures/'+k+'-base.jpg',np.stack([shade]*3,2))
 save('textures/'+k+'-orm.jpg',np.stack([248+np.minimum(H,0)*amp,rough-H*amp*.48,0*H+metal],2))
 def diff(j):return (np.roll(H,1,j)-np.roll(H,-1,j))*amp*.009
 n=np.stack([diff(1),-diff(0),np.ones_like(H)],2)
 save('textures/'+k+'-normal.jpg',127.5+127.5*n/np.linalg.norm(n,axis=2,keepdims=True))
