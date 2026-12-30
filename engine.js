/* Canvas renderer. All measurements in the 1920 x 1080 stage space. */
function createFilm(c,images,shots){
const characters=new YEPVisual.CharacterController(c,images),lighting=new YEPVisual.LightingManager(c),states=new YEPVisual.AnimationStateMachine()
const parkedBikes=new Map()
globalThis.YEPFilmStats={characters,lighting,camera:{x:960,y:540,zoom:1},layers:[]}
const W=1920,H=1080,cl=x=>Math.min(1,Math.max(0,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),ease=(a,b,t)=>sm((t-a)/(b-a)),mix=(a,b,p)=>a+(b-a)*p
const part=fn=>{c.save();fn();c.restore()},alpha=(a,f)=>part(()=>{c.globalAlpha*=cl(a);if(a>0)f()}),zoom=(z,x,y,fn)=>part(()=>{c.translate(x,y);c.scale(z,z);c.translate(-x,-y);fn()})
function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
function text(s,x,y,size,col='#fff',align='center',max=1840){c.font='bold '+size+'px "Arial","DejaVu Sans",sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
function clip(x,y,w,h,fn){part(()=>{c.beginPath();c.rect(x,y,w,h);c.clip();fn()})}
function img(k,x=0,y=0,w=W,h=H,flip=false){
 const a=images[k];if(!a)return
 YEPFilmStats.imageDraws=(YEPFilmStats.imageDraws||0)+1
 if(flip)part(()=>{c.translate(x+w,y);c.scale(-1,1);c.drawImage(a,0,0,w,h)})
 else c.drawImage(a,x,y,w,h)
}
const bg=(n,...args)=>img('background/'+n+'.webp',...args),art=(n,...args)=>img('art/'+n+'.webp',...args)
function actor(n,x,y,h,flip=false){characters.draw('characters/'+n+'.png',x,y,h,renderTime,'talk',flip)}
let renderTime=0
function card(k,x,y,w,h){part(()=>{c.shadowColor='#06132988';c.shadowBlur=17;c.shadowOffsetY=9;rect(x-w/2-10,y-h/2-10,w+20,h+20,'#fff',5)});const a=images[k];if(a){const f=Math.min(w/a.width,h/a.height);rect(x-w/2,y-h/2,w,h,'#142a38');img(k,x-a.width*f/2,y-a.height*f/2,a.width*f,a.height*f)}}
function bubble(msg,x,y,size=32,side=0){
 let w=Math.min(1160,Math.max(180,msg.length*size*.6+48)),h=size*1.9
 x=Math.max(w/2+15,Math.min(1905-w/2,x));rect(x-w/2,y-h/2,w,h,'#fffdf4',h*.47);c.beginPath();c.moveTo(x-16+side,y+h*.44);c.lineTo(x+13+side,y+h*.44);c.lineTo(x+side,y+h*.5+17);c.fill();text(msg,x,y+1,size,'#11253a','center',w-40)
}
function bus(center,bottom,w){
 let a=images['art/bus.webp'],h=w*a.height/a.width
 img('fx/shadow.png',center-w*.48,bottom-w*.038,w*.96,w*.08)
 const moving=renderTime>=51.85,bob=moving?1.4*Math.sin(renderTime*12):0
 art('bus',center-w/2,bottom-h+bob,w,h)
 if(moving)for(const sourceX of [512,1633])part(()=>{const ratio=w/a.width,r=83*ratio;c.translate(center-w/2+sourceX*ratio,bottom-h+529*ratio);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();c.rotate(center/(83*ratio));c.drawImage(a,sourceX-83,529-83,166,166,-r,-r,2*r,2*r)})
}
function front(t,back){
 road3D(c,t,back?'home':'bus',bg,rect,text)
 art('cockpit',-3+3*Math.sin(t*3),-2+2*Math.sin(t*8),1926,1085)
}
function side(t,home){
 let a=home?cl((t-79)/5):cl((t-59)/15)
 if(home)zoom(1.05+.14*a,960,535,()=>{
  const key='media/facade-original.png',im=images[key]
  if(im){const width=H*im.width/im.height;img(key,(W-width)*(.36+.19*a),0,width,H)}
  else bg('hq',85-a*160,0)
 })
 else {
 bg('coast',-390*a,0,2310,1080)
 const photos=globalThis.YEPMedia?.companyTrip.images.map(p=>p.src)||['background/resort.webp','background/beach.webp','background/trip.webp']
 const shift=photos.length<=3?sm((t-59.8)/3.35)+sm((t-65.65)/2.95):cl((t-59.8)/12.85)*(photos.length-1)
 for(let i=0;i<photos.length;i++){
 let x=1186+(i-shift)*1290,y=487
 rect(x-272,590,25,421,'#536879');rect(x+250,590,25,421,'#536879')
 card(photos[i],x,y,910,505)
 }
 }
 img('art/side.png')
}
function coach(t,scene,collected){
 if(t<54){bg('hq');bus(964-1910*ease(51.85,54,t),981,1640);return}
 if(t<56.4){bg('bridge');bus(2440-(t-54)*1250,1022,825);return}
 if(t>=74.1&&t<80.45&&globalThis.YEPWebGL?.cinematic(c,t,scene.id,collected)){
  const returning=t<75.73,reveal=returning?1-ease(74.1,75.73,t):ease(78.58,80.45,t)
  if(reveal>0)part(()=>{c.translate(W*(1-reveal),0);clip(0,0,W,H,()=>side(t,!returning));rect(-7,0,9,H,'#172530')})
  return
 }
 if(t<60.22&&globalThis.YEPWebGL?.cinematic(c,t,scene.id,collected)){
  const reveal=ease(59.04,60.22,t)
  if(reveal>0)part(()=>{
   c.translate(W*(1-reveal),0);clip(0,0,W,H,()=>side(t,false))
   const edge=Math.min(reveal,1-reveal)*30
   if(edge>0)rect(-edge,0,edge+2,H,'#172530')
  })
  return
 }
 let home=t>=74.45,pan=home?ease(79.12,80.64,t):ease(58.98,60.22,t)*(1-ease(72.7,74.45,t))
 if(scene.id==='F13'&&t<74.1&&globalThis.YEPWebGL?.useCinematic)pan=1
 if(scene.id==='F15'&&t>=80.45&&globalThis.YEPWebGL?.useCinematic)pan=1
 if(pan<1)part(()=>{c.translate(-W*pan,0);front(t,home)})
 if(pan>0)part(()=>{c.translate(W*(1-pan),0);side(t,home)})
 if(!home){
 let phases=[[63.15,65.65],[68.6,72.65]]
 phases.forEach(([start,end],i)=>{let z=ease(start,start+.85,t)*(1-ease(end-.84,end,t));if(z<=0)return
 rect(0,0,W,H,'rgba(2,12,27,'+(.69*z)+')')
 const photos=globalThis.YEPMedia?.companyTrip.images||[]
 card(photos[i+1]?.src||(i?'background/trip.webp':'background/beach.webp'),1186-226*z,487+53*z,910+732*z,505+413*z)})
 }
 if(home&&t>82.6)alpha(ease(82.6,84,t),()=>{const key='media/facade-original.png',im=images[key];if(im){const w=H*im.width/im.height;img(key,(W-w)/2,0,w,H)}else bg('hq')})
}
const rooms=[
 [0,0,'salesRoom','sales','staff'],[0,1,'marketing','kdc','trainer'],
 [1,1,'training','trainer','staff'],[1,0,'it','kdi','sales'],
 [2,1,'training','trainer','kdc'],[2,0,'hr','staff','sales'],
 [3,0,'finance','staff','principal'],[3,1,'lab','stem','trainer']
].map(([row,col,b,a,d],i)=>({row,col,b,a,d,x:col?1182:280,y:[270,462,654,846][row],w:col?481:526,shot:shots.find(l=>l.id==='F'+(19+i))}))
const navigation=new YEPVisual.BuildingNavigation(rooms)
function room(r,i,t,focus){
 const {x,y,w,b,d,shot}=r,a=i===7&&t>=98?"sales":r.a,mid=x+w/2,top=y-158
 clip(x,top,w,158,()=>{
  bg(b,x,top-59,w,233)
  rect(x,top,w,158,'#d2ecff19')
  let xx=mid-41,yy=y-94
  rect(xx-5,yy-6,101,63,'#1b3649',4);rect(xx,yy,91,50,'#e1f6ff')
  if(i===1||i===2)bg(i===1?'beach':'school',xx+3,yy+2,85,46)
  else if(i===3||i===4){
   img('ui/lesson.png',xx,yy,91,50)
   if(i===3){let tx=xx+22+Math.sin(t*2)*12,ty=yy+36;rect(tx,ty,26,6,'#38d09c');text('↖',tx+17,ty+2,15,'#0a2136')}
  }else if(i===5){
   for(let j=0;j<3;j++){rect(xx+21,yy+8+14*j,61,5,'#76a2be');if((t*1.25)%4>j)text('✓',xx+10,yy+10+14*j,15,'#1e897b')}
  }
  else for(let j=0;j<5;j++){let v=10+4*j+8*Math.sin(t*3+j);rect(xx+6+j*16,yy+46-v,11,v,['#37958c','#2980bd','#cf8245'][j%3])}
  let turn=t-shot.start,step=ease(0,.85,turn)*(1-ease(1.95,2.6,turn)),answer=ease(2.1,2.9,turn)*(1-ease(4,4.75,turn))
  let ax=mid-123+31*step+5*Math.sin(t*1.7+i),dx=mid+119-30*answer+5*Math.cos(t*1.3+i)
  actor(a,ax,y-3,109+2*Math.cos(t*6+i),a=='sales')
  actor(d,dx,y-3,109+2*Math.sin(t*5+i),d=='trainer')
  rect(mid-95,y-37,183,8,'#9e6743');for(let k of [-84,70])rect(mid+k,y-30,7,34,'#334653')
  if(i===7){let u=mid+Math.sin(t*2)*55;rect(u-16,y-56,33,18,'#f7b748',4);for(let k of [-13,7])rect(u+k,y-48,8,11,'#112940',4)}
  else{rect(mid-65,y-62,41,24,'#213e54',3);rect(mid-21,y-40,29,3,'#0a1d2b');rect(mid+12+Math.sin(t*2)*11,y-42,43,5,'#fff')}
  if(i===0||i===2||i===6){
   const doc=mid-52+94*ease(.9,3.3,turn)
   rect(doc,y-62,26,22,'#f9f7e7',2);rect(doc+4,y-57,17,3,'#7398ac');rect(doc+4,y-52,11,3,'#7398ac')
   if(i===6&&turn>2.9)text('✓',doc+18,y-47,14,'#168458')
  }
  if(t<149){let q=shot.conversation.findIndex(m=>t>=m.start&&t<m.end)
  if(q>=0){let u=q?dx:ax;rect(u-22,y-145,44,21,'#ffffff',10);for(let k=-1;k<2;k++)rect(u+k*10-2,y-136+Math.sin(t*9+k)*2,5,5,'#207975',2)}}
 })
 rect(x-1,top-18,w+2,17,'#223848')
 if(focus){c.strokeStyle='#8fffe2';c.lineWidth=4;c.strokeRect(x-2,top-20,w+4,182)}
 let label=shot.action,ww=label.length*12+48
 rect(x+3,top-16,ww,28,focus?'#a5f9de':'#12344a',4)
 text(label,x+3+ww/2,top,19,focus?'#072534':'#fcffff')
}
function tour(t){
 for(let j=2;j>=0;j--){const p=navigation.sample(t,j);if(t<97)continue;characters.walk(j?3:2,p.x,p.y,j?69:95,p.distance,p.left,!p.moving,t)}
 if(characters.debug){c.strokeStyle='#ff8ec7';c.lineWidth=2;c.beginPath();navigation.path.points.forEach((p,i)=>c[i?'lineTo':'moveTo'](p.x,p.y));c.stroke()}
 drawRailings(t)
}
function drawRailings(t){
 for(let y of [267,460,652]){
  for(let x=940;x<=1090;x+=12){let yy=y+(1090-x)*.73;rect(x,yy-39,3,43,'#314451')}
  c.beginPath();c.moveTo(938,y+72);c.lineTo(1092,y-40);c.strokeStyle='#243448';c.lineWidth=6;c.stroke()
 }
 for(let y of [270,462,654,846]){
  for(let [left,right] of [[278,808],[1180,1666]]){
    rect(left,y-31,right-left,30,'#85c5e437');rect(left,y-33,right-left,4,'#38546b')
    for(let xx=left+15;xx<right;xx+=72)rect(xx,y-31,3,31,'#4e667c')
  }
  for(let x of [273,806,1165,1665])rect(x,y-169,12,171,'#bbcad4')
  rect(268,y,1405,8,'#d5dfea')
 }
 if(t>148)alpha(ease(148,149,t),()=>{rect(870,859,180,40,'#163849',7);text('SẢNH',960,880,25,'#abffe5')})
}
function building(t){
 let n=rooms.findIndex(r=>t>=r.shot.start&&t<r.shot.end)
 const camera=navigation.cameraAt(t),{x:zx,y:zy,zoom:z}=camera;YEPFilmStats.camera=camera
 part(()=>{c.translate(960,540);c.scale(z,z);c.translate(-zx,-zy)
 bg('rooms');rooms.forEach((r,i)=>room(r,i,t,n===i));if(t>=98)tour(t)})
 if(n>=0){let {shot}=rooms[n],p=shot.conversation.findIndex(m=>t>=m.start&&t<m.end)
 if(p>=0){
 let a=shot.conversation[p]
 alpha(ease(a.start,a.start+.12,t)*(1-ease(a.end-.13,a.end,t)),()=>{
 bubble(a.text,960,887,38,p?107:-107)
 rect(760,806,400,42,'#103346',14);text(shot.action+'  ·  '+(p?'B':'A'),960,827,25,'#93f9dd')
 })}}
}
function farewell(t){
 bg('school')
 let k=ease(229.4,230.96,t)
 for(let i=0;i<2;i++)img('vehicles/bike'+(i+1)+'.png',i?1470:102,765,338,245)
 alpha(1-k,()=>{art('bye',665,416,590,387);bubble('Tạm biệt thầy cô ạ!',861,320+4*Math.sin(t*4),43);if(t>227.7)bubble('Hẹn gặp lại các em!',1320,210,34)})
 alpha(k,()=>{actor('kdi-wave',447,882,238);actor('kdc-wave',1451,882,238)})
}
function gallery(t,s){
 const p=cl((t-s.start)/(s.end-s.start));bg('gallery')
 for(const l of s.layers.filter(l=>l.parent&&l.src!=='props/card.png'&&l.z<33)){
 const i=Math.floor((l.z-1)/2),enter=s.id==='F02'?ease(.08+i*.015,.6+i*.015,p):1,depth=.6+.4*enter
 const xx=960+(l.x+l.width/2-960)*depth,yy=540+(l.y+l.height/2-540)*depth+(1-enter)*(i%2?180:-180)
 alpha(enter,()=>card(l.src,xx,yy,l.width*depth,l.height*depth))
 }
 const focus=s.layers.at(-1),f=s.id==='F02'?1-ease(0,1,p):0,z=s.id==='F03'?1+.08*ease(.4,1,p):1
 card(focus.src,960,540,(1124+(1920-1124)*f)*z,(632+(1080-632)*f)*z)
}
function drivingActors(n,t){
 const {actors}=YEPWebGL.info
 if(n===41||n===43){
  const paths=n===41?['characters/police.png']:['vehicles/kdi-scooter.png','vehicles/kdc-scooter.png']
  const fade=n===43?1-ease(250.93,251.9,t):1-ease(235.98,236.49,t)
  alpha(fade,()=>actors.forEach(({x,y,height:h},i)=>{
   const src=paths[i],im=images[src]
   if(!im)return
   const w=h*im.width/im.height
   c.fillStyle='#03122675';c.beginPath();c.ellipse(x,y,w*.51,h*.047,0,0,Math.PI*2);c.fill()
   img(src,x-w/2,y-h,w,h)
  }))
 }
 if(n===45||n===46)alpha(ease(264.9,265.55,t)*(1-ease(274.3,276,t)),()=>{
  const g=c.createRadialGradient(960,580,462,960,580,1050)
  g.addColorStop(0,'#00ecbf00');g.addColorStop(.83,'#00ecbf16');g.addColorStop(1,'#00ecbf65')
  rect(0,0,W,H,g)
  c.strokeStyle='#7affed73';c.lineWidth=3;c.beginPath()
  c.ellipse(960,578,951,598,0,0,Math.PI*2);c.stroke()
 })
 if(n===47){
  const enter=ease(279,279.78,t),leave=ease(285.68,286.93,t)
  const emerge=ease(279.45,280.87,t)
  if(t<281.6){
   const from=actors[0],x=mix(from.x,1110,emerge),y=mix(from.y,928,emerge)
   lighting.radial(x,y,305,'#b970ff',.84*enter*(1-ease(280.78,281.6,t)))
  }
  alpha(enter*(1-leave),()=>part(()=>{
   c.translate(0,224*(1-enter)+360*leave)
   for(let i=0;i<2;i++){
    const src='vehicles/bike'+(i+1)+'.png'
    if(!parkedBikes.has(src)&&images[src]){
     // Scale once in a software canvas so reloads and GPU filtering give the same sprite.
     const tile=document.createElement('canvas');tile.width=165;tile.height=156
     const raster=tile.getContext('2d',{willReadFrequently:true});raster.imageSmoothingQuality='high'
     raster.drawImage(images[src],0,0,tile.width,tile.height)
     parkedBikes.set(src,tile)
    }
    if(parkedBikes.has(src)){
     c.drawImage(parkedBikes.get(src),245+i*177,881);YEPFilmStats.imageDraws++
    }
   }
   for(let i=0;i<3;i++)alpha(i===2?ease(280.13,280.96,t):1,()=>{
    const x=810+i*150,src='characters/'+['kdi','kdc','stem'][i]+'-back.png'
    const im=images[src],h=251,w=h*im.width/im.height
    characters.shadow(x,1056,h)
    img(src,x-w/2,1056-h,w,h)
   })
  }))
  alpha(ease(286.13,287.79,t),()=>{
   const g=c.createRadialGradient(960,478,0,960,478,1240)
   g.addColorStop(0,'#fff9df');g.addColorStop(.5,'#ffeac0');g.addColorStop(1,'#efb966')
   rect(0,0,W,H,g)
  })
 }
}
function frame(t,show=true,collected=YEPCore.gemsAt(t)){
 renderTime=t;characters.count=0;characters.debug=!!globalThis.YEPDebugBounds
 YEPFilmStats.imageDraws=0;globalThis.YEPWebGL?.begin()
 let s=shots.find(s=>t<s.end)||shots.at(-1)
 YEPFilmStats.layers=s.layers;YEPFilmStats.camera={x:960,y:540,zoom:1}
 c.save();c.scale(c.canvas.width/W,c.canvas.height/H);c.imageSmoothingEnabled=true;c.imageSmoothingQuality=c.canvas.width<1600?'low':'high';rect(0,0,W,H,'#0d1723')
 if(s.id==='F01'&&globalThis.YEPVideo?.readyState>=2){const v=YEPVideo,k=Math.min(W/v.videoWidth,H/v.videoHeight);c.drawImage(v,(W-v.videoWidth*k)/2,(H-v.videoHeight*k)/2,v.videoWidth*k,v.videoHeight*k)}
 else if(s.id==='F02'||s.id==='F03')gallery(t,s)
 else if(s.renderer=='building')building(t)
 else if(s.renderer=='coach')coach(t,s,collected)
 else if(s.renderer=='farewell')farewell(t)
 else {
 let p=(t-s.start)/(s.end-s.start)
 const n=Number(s.id.slice(1)),q=sm(p)
 const cinematic=(n===41||n>=43&&n<=47)&&globalThis.YEPWebGL?.cinematic(c,t,s.id,collected)
 if(cinematic)drivingActors(n,t)
 for(let l of s.layers){if(l.hidden)continue
 let {x,y,width:w,height:h,src}=l
 if(cinematic)continue
 
 if(s.id==='F16'&&t<86.1&&src=='ui/t29.png')src='ui/t28.png'
 if(s.id==='F16'&&(l.group==='vehicles'||l.id==='shadow-7'))x-=575*ease(84.4,87.3,t)
 if(s.id==='F17'&&src.includes('schoolbus'))x+=602*(1-ease(89,90.5,t))
 if(s.id==='F35'&&l.z>=1&&l.z<=4)x-=1150*ease(194.65,197.7,t)
 if(s.id==='F35'&&l.z>4)x-=1200*ease(196.6,198.8,t)
 if(s.id==='F09'&&src.includes('stem-run'))x-=570*(1-ease(45,48,t))
 if(s.id==='F08'&&l.group==='characters'){y=180+(850-h-180)*p*p;alpha(ease(.7,1,p),()=>characters.shadow(x+w/2,850,h))}
 if(s.id==='F06'&&l.group==='characters')y+=p<.16?25*Math.sin(p/.16*Math.PI):-110*Math.sin(Math.PI*cl((p-.16)/.7))
 if(l.group==='background'){
 if(n===8&&l.z===0){bg('tower');alpha(ease(.68,1,p),()=>bg('hq'));continue}
 if(n===47&&globalThis.YEPWebGL?.render(c,t,'portal'))continue
 if(n===41||n>=44&&n<=46){road3D(c,t,n===41?'city':'tunnel',bg,rect,text);continue}
 let drift=.032*Math.sin(t*.67),scale=1.04+(n===29||n===36?.11*q:0)
 x-=W*(scale-1)/2+W*drift*.45;y-=H*(scale-1)/2;w*=scale;h*=scale
 }
 if(n>=36&&n<=43&&/characters|vehicles/.test(l.group)){
 const k=src.includes('pupils')?.84:.73
 x+=w*(1-k)/2;y+=h*(1-k);w*=k;h*=k
 if(n===36||n===43){x+=(935-x)*q*.53;y-=140*q;w*=1-.36*q;h*=1-.36*q}
 }
 if((n===2||n===3)&&l.z>0){let f=ease(0,.6,p-l.z*.006);y-=(1-f)*(l.z%4<2?800:-800)}
 if(n>=44&&n<=46&&globalThis.YEPWebGL?.active&&(/props\//.test(src)||/gem|shadow|headlight/.test(src)))continue
 if(n===47&&globalThis.YEPWebGL?.active&&(/gem|light/.test(src)))continue
 if(n>=30&&n<=34&&/characters\/(kdi|kdc|stem)-back/.test(src)){
 characters.draw(src,x+w/2,1200,350,t,'idle',false);rect(x+w/2-70,1019,140,85,'#254658',22);continue
 }
 if(n===32&&src.includes('-award')){
 const exit=ease(.78,1,p),lift=ease(0,.2,p);characters.draw(src,x+w/2+1850*exit,810-12*lift,190,t,'celebrate',false);continue
 }
 if(n===28||n===29||n===31||n===9&&src.includes('stem-run')||n===17&&src.includes('kid')){
 if(/walk|stem-run|kid/.test(src)){
 let row=src.includes('kid')?3:src.includes('stem')?2:src.includes('kdc')?1:0
 const phase=n===31?ease(Math.max(0,(l.z-3)/2)*.035,.56+Math.max(0,(l.z-3)/2)*.035,p):q
 x+=n===28?340-700*q:n===29?-400+700*q:n===31?-1400*(1-phase):n===17?500*(1-ease(0,.75,p)):0
 if(n===9){const moving=t<48;characters.walk(2,x+w/2,y+h,YEPConfig.characterBaseHeight+20,570*ease(45,48,t),false,!moving,t)}
 else characters.walk(row,x+w/2,y+h,h,(n===28?700:n===29?700:n===31?1400:500)*phase,n===28||n===17,phase>.985,t)
 continue
 }
 if(src.includes('shadow')&&n!==9)continue
 }
 if(n===6&&src==='fx/hit.png'){alpha(ease(.32,.42,p)*(1-ease(.52,.72,p)),()=>img(src,x,y,w,h));continue}
 if(n===7&&src==='fx/hit.png'){alpha(1-ease(0,.35,p),()=>img(src,x,y,w,h));continue}
 if(n===33&&src.includes('chart')){const slides=globalThis.YEPMedia?.kickoff.slides||[];if(slides.length){card(slides[Math.min(slides.length-1,Math.floor(p*slides.length))].src,x+w/2,y+h/2,w,h)}else clip(x,y,w*ease(0,.55,p),h,()=>img(src,x,y,w,h));continue}
 if((n===37||n===38)&&src==='ui/lesson.png'&&globalThis.YEPMedia?.classroom.images.length){img(src,x,y,w,h);const list=YEPMedia.classroom.images,i=Math.min(list.length-1,Math.floor((t-204)/15*list.length));card(list[i].src,x+w/2,y+h*.65,w*.75,h*.48);continue}
 if(n===41&&src.includes('police')){let k=.4+.6*ease(0,.65,p);x=955-w*k/2;y=536-165*k;w*=k;h*=k}
 if(n>=44&&n<=46){
 if(src.includes('shadow'))continue
 if(src.includes('gem')){
 const j=Number(src.match(/gem(\d)/)[1]),phase=ease(j%2?.43:0,j%2?.93:.45,p)
 const size=42+180*Math.sin(Math.PI*phase)
 x=mix(j%2?1200:710,755+j*83,phase)-size/2;y=480-226*Math.sin(Math.PI*phase)+phase*250-size/2;w=h=size
 }else if(src.includes('props/')){
 const d=1.5+20*(1-p),k=6/d
 x=960+(x+w/2-960)*k-150*Math.sin(p*3.14)*(n===45?-1:1)-w*k/2;y=454+1540/d-h*k;w*=k;h*=k
 }
 }
 if(src.includes('handle')){x+=48*Math.sin(t*1.3);y+=4*Math.sin(t*14)}
 if(n===47&&src.includes('gem')){let f=ease(.35+l.z*.51,2+l.z*.51,t-s.start);x=mix(870,x,f);y=mix(915,y,f)}
 if(n===47&&src.includes('light')){let k=1+ease(.41,1,p)*2;x-=w*(k-1)/2;y-=h*(k-1)/2;w*=k;h*=k}
 if(n===48&&src.includes('end'))y-=360*(1-ease(0,.23,p))
 if(l.group==='characters'&&/^characters\/(kdi|kdc|stem)(-wave)?\.png$/.test(src)){
 let hh=n===9?240:n===16?244:h;characters.draw(src,x+w/2,y+h,hh,t,states.sample(s,t,src),false);continue
 }
 if(l.group==='characters'&&!src.includes('walk')){let d=1.2*Math.sin(t*2.6+l.z);y+=d;h-=d}
 if(src==='fx/confetti.png'||src==='fx/rain.png'){let yy=(t*(src.includes('rain')?540:92))%H;img(src,0,yy-H);img(src,0,yy);continue}
 if(l.cropBottom)clip(x,y,w,h-l.cropBottom,()=>img(src,x,y,w,h,l.flip))
 else img(src,x,y,w,h,l.flip)
 }}

 lighting.quality=globalThis.YEPParticleCount||100;lighting.render(t,s)
 if(s.id==='F06'||s.id==='F48'){const logos=Object.values(globalThis.YEPMedia?.logos||{});logos.forEach((src,i)=>{const im=images[src];if(!im)return;const f=Math.min(180/im.width,70/im.height);img(src,730+i*230-im.width*f/2,300,im.width*f,im.height*f)})}
 if(false){
 const g=c.createRadialGradient(330+1240*(.5+.5*Math.sin(t*.51)),100,0,900,220,1310)
 g.addColorStop(0,'rgba(255,222,131,'+(.11+.045*Math.sin(t*2))+')');g.addColorStop(1,'#ffe19400');c.fillStyle=g;c.fillRect(0,0,W,H)
 }
 if(t>=287&&t<289)alpha(.22*ease(287,288,t)*(1-ease(288,289,t)),()=>rect(0,0,W,H,'white'))
 if(false){
 const d=Math.abs(t-Math.round(t));alpha(.66*(1-sm(Math.min(d,Math.abs(t-56.4))/.2)),()=>rect(0,0,W,H,'#0c1e35'))
 }
 if(show&&!s.conversation&&s.id!='F40'&&s.subtitle&&t>=s.voiceStart&&t<s.voiceEnd){
 let str=s.subtitle,ww=Math.min(1850,str.length*20+92);rect(960-ww/2,887,ww,72,'#04131ee8',20);text(str,960,923,37,'#fff','center',ww-42)
 }
 globalThis.YEPWebGL?.present()
 c.restore();return s
}
return frame
}
if(typeof module!=='undefined')module.exports=createFilm
