/* Canvas renderer. All measurements in the 1920 x 1080 stage space. */
function createFilm(c,images,shots){
const characters=new YEPVisual.CharacterController(c,images),lighting=new YEPVisual.LightingManager(c),states=new YEPVisual.AnimationStateMachine()
const v7=globalThis.YEPSpritesV7
const layerPath=name=>v7?.layers[name]
const hasLayers=(...names)=>names.every(name=>images[layerPath(name)])
const flight=YEPEdit.openingFlight
const hoverPose={center:960,feet:901.47,scale:1.47}
const plazaShot=shots.find(shot=>shot.id==='F09')
const plazaMarks=['kdi','kdc'].map(id=>{
 const mark=plazaShot.layers.find(layer=>layer.src==='characters/'+id+'.png')
 return {id,x:mark.x+mark.width/2,feet:mark.y+mark.height}
})
const plazaCenter=(plazaMarks[0].x+plazaMarks[1].x)/2
const plazaScale=(plazaMarks[1].x-plazaMarks[0].x)/210
globalThis.YEPFilmStats={characters,lighting,camera:{x:960,y:540,zoom:1},layers:[]}
const W=1920,H=1080,cl=x=>Math.min(1,Math.max(0,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),ease=(a,b,t)=>sm((t-a)/(b-a)),mix=(a,b,p)=>a+(b-a)*p
const out=x=>1-(1-cl(x))**3
const palette={ink:'#FFFFFF',soft:'#F1F5F9',gold:'#FFD166',mint:'#2DD4BF',navy:'#0F172A'}
const part=fn=>{c.save();fn();c.restore()},alpha=(a,f)=>part(()=>{c.globalAlpha*=cl(a);if(a>0)f()}),zoom=(z,x,y,fn)=>part(()=>{c.translate(x,y);c.scale(z,z);c.translate(-x,-y);fn()})
function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
function font(size,weight=600){c.font=`${weight} ${size}px "Be Vietnam Pro", Arial, sans-serif`}
function text(s,x,y,size,col=palette.ink,align='center',max=1720,weight=600){font(size,weight);c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
function clip(x,y,w,h,fn){part(()=>{c.beginPath();c.rect(x,y,w,h);c.clip();fn()})}
function img(k,x=0,y=0,w=W,h=H,flip=false){
 const a=images[k];if(!a)return
 YEPFilmStats.imageDraws=(YEPFilmStats.imageDraws||0)+1
 if(flip)part(()=>{c.translate(x+w,y);c.scale(-1,1);c.drawImage(a,0,0,w,h)})
 else c.drawImage(a,x,y,w,h)
}
const bg=(n,...args)=>img('background/'+n+'.webp',...args),art=(n,...args)=>img('art/'+n+'.webp',...args)
const layer=(name,...args)=>img(layerPath(name),...args)
function actor(n,x,y,h,flip=false){characters.draw('characters/'+n+'.png',x,y,h,renderTime,'talk',flip)}
let renderTime=0
function card(k,x,y,w,h){part(()=>{c.shadowColor='#06132988';c.shadowBlur=17;c.shadowOffsetY=9;rect(x-w/2-10,y-h/2-10,w+20,h+20,'#fff',5)});const a=images[k];if(a){const f=Math.min(w/a.width,h/a.height);rect(x-w/2,y-h/2,w,h,'#142a38');img(k,x-a.width*f/2,y-a.height*f/2,a.width*f,a.height*f)}}
function bubble(msg,x,y,size=32,side=0){
 font(size)
 const w=Math.min(1470,Math.max(180,c.measureText(msg).width+54)),h=size*1.65
 x=Math.max(w/2+96,Math.min(W-96-w/2,x));rect(x-w/2,y-h/2,w,h,'#0f172af5',18)
 c.beginPath();c.moveTo(x-13+side,y+h*.45);c.lineTo(x+13+side,y+h*.45);c.lineTo(x+side,y+h*.5+13);c.fill()
 text(msg,x,y+1,size,palette.soft,'center',w-46)
}
const captionLayouts=new Map()
function caption(message,y,time,start,end){
 const a=ease(start,start+.28,time)*(1-ease(end-.24,end,time))
 if(a<=0)return
 let layout=captionLayouts.get(message)
 if(!layout){
  font(44)
  let lines=[message],width=c.measureText(message).width
  if(width>1430){
   const words=message.split(/\s+/),candidates=words.slice(1).map((_,i)=>{
    const split=i+1,lines=[words.slice(0,split).join(' '),words.slice(split).join(' ')]
    const widths=lines.map(line=>c.measureText(line).width)
    const penalty=/[!?.,;:]$/.test(lines[0])?0:130
    return {lines,width:Math.max(...widths),cost:Math.max(...widths)+penalty}
   }).sort((a,b)=>a.cost-b.cost)
   if(candidates.length)({lines,width}=candidates[0])
  }
  layout={lines,width:Math.min(width,1536)+72};captionLayouts.set(message,layout)
 }
 alpha(a,()=>{
  const cy=y+14*(1-a),h=layout.lines.length*54+24
  zoom(.98+.02*a,960,cy,()=>{
   rect(960-layout.width/2,cy-h/2,layout.width,h,'#0f172af3',18)
   layout.lines.forEach((line,i)=>text(line,960,cy+(i-(layout.lines.length-1)/2)*54,44,palette.soft,'center',layout.width-64))
  })
 })
}
function openingTitle(t){
 const a=ease(30.05,30.47,t)*(1-ease(35.6,35.9,t))
 alpha(a,()=>{
  rect(212,60,1496,202,'#0f172ae8',24)
  clip(212,60,1496,202*a,()=>{
   text('TỔNG KẾT NĂM HỌC 2025–2026',960,141+14*(1-a),76,palette.ink,'center',1410,800)
   text('KDI  •  KDC  •  STEM TOWN',960,224,39,palette.gold)
  })
 })
}
function closingTitle(t){
 const lead=ease(288.12,288.5,t),reveal=out((t-288.76)/.46)
 const shade=c.createLinearGradient(0,0,0,395)
 shade.addColorStop(0,'#0f172af0');shade.addColorStop(.68,'#0f172ac9');shade.addColorStop(1,'#0f172a00')
 alpha(lead,()=>{
  rect(0,0,W,395,shade)
  text('NEW YEAR – NEW WE',960,115+15*(1-lead),61,palette.soft,'center',1660,800)
  clip(960-640*reveal,151,1280*reveal,151,()=>{
   const gold=c.createLinearGradient(0,162,0,288);gold.addColorStop(0,'#fff3cc');gold.addColorStop(1,palette.gold)
   text('WE ARE ONE',960,226,118,gold,'center',1250,800)
  })
 })
}
function bus(center,bottom,w,roll=0,waveMs=null,fallback='art/bus.webp'){
 const ratio=w/2137,h=626*ratio,x=center-w/2
 const top=bottom-h+(roll?1.4*Math.sin(renderTime*12):0)
 img('fx/shadow.png',center-w*.48,bottom-w*.038,w*.96,w*.08)
 if(!hasLayers('bus-interior','bus-passengers','bus-body','bus-wheel')||
    waveMs!==null&&!characters.has('wave_stem')){
  const im=images[fallback]
  if(im)img(fallback,x,bottom-w*im.height/im.width,w,w*im.height/im.width)
  return false
 }
 layer('bus-interior',x,top,w,h)
 const waving=waveMs!==null
 if(waving){
  clip(x+1210*ratio,top+82*ratio,340*ratio,280*ratio,()=>{
   characters.sprite('wave_stem',x+1384*ratio,top+428*ratio,336*ratio,waveMs,{shadow:false})
  })
 }else layer('bus-passengers',x,top,w,h)
 layer('bus-body',x,top,w,h)
 for(const sourceX of [512,1633])part(()=>{
  c.translate(x+sourceX*ratio,top+529*ratio)
  c.rotate(roll)
  layer('bus-wheel',-100*ratio,-100*ratio,200*ratio,200*ratio)
 })
 return waving
}
function front(t,back){
 road3D(c,t,back?'home':'bus',bg,rect,text)
 art('cockpit',-3+.9*Math.sin(t*2.2),-2+.65*Math.sin(t*3.5),1926,1085)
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
 const shift=photos.length<=3?ease(60.22,61.28,t)+ease(65.65,66.55,t):cl((t-59.8)/12.85)*(photos.length-1)
 for(let i=0;i<photos.length;i++){
 let x=1186+(i-shift)*1290,y=487
 rect(x-272,590,25,421,'#536879');rect(x+250,590,25,421,'#536879')
 card(photos[i],x,y,910,505)
 }
 }
 if(hasLayers('side-bg-seat','side-body','head-01','head-02','head-03','side-frame-glass')){
  const sway=.94*Math.sin(t*1.8),rise=.84*Math.cos(t*2.3)
  const cabin=(name,factor=1)=>layer(name,-4+sway*factor,-3+rise*factor,W+8,H+6)
  c.save()
  if(!home){c.translate(W,0);c.scale(-1,1)}
  cabin('side-bg-seat',.7)
  cabin('side-body')
  const blink=(t*1000+190)%3460
  cabin(blink<145?'head-02':Math.sin(t*3.4)>.6?'head-03':'head-01')
  cabin('side-frame-glass',1.3)
  c.restore()
 }else img('art/side.png',0,0,W,H,!home)
}
function coach(t,scene,collected){
 if(t<54){const distance=-1910*ease(51.85,54,t);bg('hq');bus(964+distance,981,1640,distance/(83*1640/2137));return}
 if(t<56.4){const distance=-(t-54)*1250;bg('bridge');bus(2440+distance,1022,825,-1910/(83*1640/2137)+distance/(83*825/2137));return}
 if(t>=74.1&&t<80.45&&globalThis.YEPWebGL?.cinematic(c,t,scene.id,collected)){
  const returning=t<75,reveal=returning?1-ease(74.1,74.96,t):ease(79.18,80.12,t)
  if(reveal>0)part(()=>{c.translate((returning?W:-W)*(1-reveal),0);clip(0,0,W,H,()=>side(t,!returning));rect(returning?-7:W-2,0,9,H,'#172530')})
  return
 }
 if(t<60.11&&globalThis.YEPWebGL?.cinematic(c,t,scene.id,collected)){
  const reveal=ease(59.36,60.11,t)
  if(reveal>0)part(()=>{
   c.translate(W*(1-reveal),0);clip(0,0,W,H,()=>side(t,false))
   const edge=Math.min(reveal,1-reveal)*30
   if(edge>0)rect(-edge,0,edge+2,H,'#172530')
  })
  return
 }
 let home=t>=74.45,pan=home?ease(79.18,80.12,t):ease(59.36,60.11,t)*(1-ease(73.6,74.45,t))
 if(scene.id==='F13'&&t<74.1&&globalThis.YEPWebGL?.useCinematic)pan=1
 if(scene.id==='F15'&&t>=80.45&&globalThis.YEPWebGL?.useCinematic)pan=1
 if(pan<1)part(()=>{c.translate((home?W:-W)*pan,0);front(t,home)})
 if(pan>0)part(()=>{c.translate((home?-W:W)*(1-pan),0);side(t,home)})
 if(!home){
 let phases=[[63.15,65.65],[68.6,72.65]]
 phases.forEach(([start,end],i)=>{let z=ease(start,start+.52,t)*(1-ease(end-.44,end,t));if(z<=0)return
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
].map(([row,col,b,a,d],i)=>({row,col,b,a,d,x:col?1182:280,y:[274,466,658,846][row],w:col?481:526,shot:shots.find(l=>l.id==='F'+(19+i))}))
const navigation=new YEPVisual.BuildingNavigation(rooms)
function room(r,i,t,focus,layered){
 const {x,y,w,b,d,shot}=r,a=i===7&&t>=97?'sales':r.a,mid=x+w/2,top=y-158
 clip(x,top,w,158,()=>{
  if(!layered){bg(b,x,top-59,w,233);rect(x,top,w,158,'#d2ecff19')}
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
  const activity=who=>{
   if(who==='stem'&&i===7)return 'stem-lab'
   if(who==='staff'&&i!==2)return [0,3,5,6].includes(i)?'staff-type':'staff-talk'
   if(who==='trainer')return 'staff-talk'
   return null
  }
  const ms=(t-shot.start)*1000
  if(!characters.sprite(activity(a),ax,y,109,ms,{flip:a==='sales'}))
   actor(a,ax,y,109+2*Math.cos(t*6+i),a==='sales')
  if(!characters.sprite(activity(d),dx,y,109,ms+350,{flip:true}))
   actor(d,dx,y,109+2*Math.sin(t*5+i),d==='trainer')
  if(!layered){rect(mid-95,y-37,183,8,'#9e6743');for(let k of [-84,70])rect(mid+k,y-30,7,34,'#334653')}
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
 if(!layered)rect(x-1,top-18,w+2,17,'#223848')
 if(focus&&!layered){c.strokeStyle='#8fffe2';c.lineWidth=4;c.strokeRect(x-2,top-20,w+4,182)}
 const label=shot.action,ww=label.length*12+48,labelY=top+(layered?22:0)
 rect(x+3,labelY-16,ww,28,focus?'#a5f9de':'#12344a',4)
 text(label,x+3+ww/2,labelY,19,focus?'#072534':'#fcffff')
}
function locomotion(name,x,y,h,t,distance,left,stop,run=false){
 const clip=name+'_'+(stop?'idle':run?'run':'walk')
 if(characters.sprite(clip,x,y,h,t*1000,{distance:stop?null:distance,flip:left}))return
 characters.walk(name==='kdi'?0:name==='kdc'?1:name==='stem'?2:3,x,y,h,distance,left,stop,t)
}
function tour(t){
 for(let j=2;j>=0;j--){
  const p=navigation.sample(t,j)
  if(j===0&&!p.moving&&t>=rooms[7].shot.start&&t<rooms[7].shot.end&&
     characters.sprite('stem-lab',p.x,p.y,95,t*1000))continue
  locomotion(['stem','kid1','kid2'][j],p.x,p.y,j?69:95,t,p.distance,p.left,!p.moving)
 }
 if(characters.debug){c.strokeStyle='#ff8ec7';c.lineWidth=2;c.beginPath();navigation.path.points.forEach((p,i)=>c[i?'lineTo':'moveTo'](p.x,p.y));c.stroke()}
}
function stairwell(){
 const {top,bottom,count}=navigation.stair
 const wall=c.createLinearGradient(826,0,1160,0)
 wall.addColorStop(0,'#817e79');wall.addColorStop(.2,'#cabeb0');wall.addColorStop(.68,'#e8d7c2');wall.addColorStop(1,'#9e948a')
 rect(831,92,330,754,wall)
 navigation.floors.forEach((y,i)=>{
  rect(840,y-164,310,6,'#827970')
  rect(949,y-153,92,5,'#fff5d3',2)
  rect(831,y,330,15,'#838d9d')
  rect(831,y,330,9,'#e1e6ee')
  if(!i)return
  const start=navigation.floors[i-1],dx=(top-bottom)/count,dy=(y-start)/count
  for(let j=0;j<count;j++){
   const x=top-j*dx,yy=start+j*dy
   rect(x-dx,yy,dx+1,dy+19,'#788494')
   rect(x-dx,yy,dx+1,dy+12,'#c1cbd7')
   rect(x-dx,yy,dx+2,4,'#fff')
   rect(x-1,yy-37,3,37,'#374654')
  }
  c.beginPath();c.moveTo(top,start-37);c.lineTo(bottom,y-37)
  c.strokeStyle='#24394a';c.lineWidth=5;c.stroke()
 })
}
function drawRailings(t,layered){
 if(layered)for(const [x,w] of [[0,831],[1161,759]])clip(x,0,w,H,()=>layer('rooms-fg-mask'))
 if(t>148)alpha(ease(148,149,t),()=>{rect(870,866,180,40,'#163849',7);text('SẢNH',960,886,25,'#abffe5')})
}
function building(t,show){
 let n=rooms.findIndex(r=>t>=r.shot.start&&t<r.shot.end)
 const layered=hasLayers('rooms-bg','rooms-fg-mask')
 const camera=navigation.cameraAt(t),{x:zx,y:zy,zoom:z}=camera;YEPFilmStats.camera=camera
 part(()=>{c.translate(960,540);c.scale(z,z);c.translate(-zx,-zy)
 if(layered)layer('rooms-bg');else bg('rooms')
 rooms.forEach((r,i)=>room(r,i,t,n===i,layered))
 stairwell();drawRailings(t,layered)
 if(t>=97)tour(t)
 })
 if(show&&n>=0){let {shot}=rooms[n],p=shot.conversation.findIndex(m=>t>=m.start&&t<m.end)
 if(p>=0){
 let a=shot.conversation[p]
 alpha(ease(a.start,a.start+.26,t)*(1-ease(a.end-.21,a.end,t)),()=>{
 bubble(a.text,960,897,44,p?107:-107)
 rect(760,806,400,42,'#103346',14);text(shot.action+'  ·  '+(p?'B':'A'),960,827,25,'#93f9dd')
 })}}
}
function parallax(name,t){
 if(!hasLayers(name+'-sky',name+'-mid',name+'-fg'))return null
 const pan=name==='school'?0:Math.sin(t*.72),rise=name==='school'?0:Math.sin(t*.39)
 // Keep every edge inside the source. Final's tiled floor has a mirrored
 // extension near the bottom, so crop that band at all camera positions.
 const scale=name==='final'?1.13:1.034
 const w=W*scale,h=H*scale,margin=(w-W)/2
 const draw=(depth,type)=>{
  const x=-margin+pan*margin*depth,y=name==='final'?-7+3*rise*depth:-(h-H)/2+5*rise*depth
  layer(name+'-'+type,x,y,w,h)
 }
 draw(.55,'sky');draw(.23,'mid')
 if(name==='press'){
  // The planters sit on the far sidewalk. Keep the bus and bikes in front
  // of them while the overhanging branches retain their foreground depth.
  clip(0,540,W,H-540,()=>draw(.4,'fg'))
  return ()=>clip(0,0,W,540,()=>draw(.4,'fg'))
 }
 return ()=>draw(.4,'fg')
}
function farewell(t,show){
 const foreground=parallax('school',t)
 if(!foreground)bg('school')
 const spec=v7?.finale.F40,elapsed=t*1000
 const students=spec&&characters.sequence(spec.clip,elapsed-spec.startMs)
 for(let i=0;i<2;i++){
  const key='vehicles/bike'+(i+1)+'.png',im=images[key]
  if(im){
   const x=i?1380:540,h=148,w=h*im.width/im.height
   characters.shadow(x,842,w*1.9)
   img(key,x-w/2,842-h,w,h)
  }
 }
 const size=.448,x=960-384*size,y=777-508*size
 if(students&&hasLayers('bye-kdi','bye-kdc')){
  img(students,x,y,768*size,512*size)
  for(const adult of spec.staticLayers){
   const [mark,height]=adult.side==='left'?[66,504]:[681,479]
   const waveMs=elapsed-adult.showUntilExclusive
   const wave='wave_'+adult.replaceWith.split('-')[0]
   if(waveMs>=0&&characters.sprite(wave,x+mark*size,777,height*size,waveMs,{shadow:false}))continue
   layer(adult.name,x,y,768*size,512*size)
  }
 }else art('bye',788,548,344,229)
 foreground?.()
 if(!show)return
 alpha(ease(226.35,226.67,t)*(1-ease(229.65,229.91,t)),()=>{
  bubble('Tạm biệt thầy cô ạ!',840,504,40,92)
 })
 alpha(ease(227.64,227.96,t)*(1-ease(230.23,230.51,t)),()=>{
  bubble('Hẹn gặp lại các em!',1246,409,40,-112)
 })
}
// Keep small photos at display resolution while the camera moves.
const thumbnails=new WeakMap()
function smallPhoto(src,x,y){
 const photo=images[src]
 if(!photo)return
 let tile=thumbnails.get(photo)
 if(!tile){
  tile=document.createElement('canvas');tile.width=356;tile.height=236
  const ctx=tile.getContext('2d')
  ctx.shadowBlur=17;ctx.shadowColor='#06132988';ctx.shadowOffsetY=9
  ctx.fillStyle='white';ctx.beginPath();ctx.roundRect(24,18,308,182,5);ctx.fill()
  ctx.shadowColor='transparent'
  ctx.fillStyle='#142a38';ctx.fillRect(34,28,288,162)
  const fit=Math.min(288/photo.width,162/photo.height),w=photo.width*fit,h=photo.height*fit
  ctx.drawImage(photo,178-w/2,109-h/2,w,h)
  thumbnails.set(photo,tile)
 }
 c.drawImage(tile,x-178,y-109)
 YEPFilmStats.imageDraws++
}
function recap(x=0,y=0,w=W,h=H){
 const video=globalThis.YEPVideo
 if(video?.readyState>=2&&video.videoWidth){
  const fit=Math.min(w/video.videoWidth,h/video.videoHeight)
  const width=video.videoWidth*fit,height=video.videoHeight*fit
  rect(x,y,w,h,'#0d1723')
  c.drawImage(video,x+(w-width)/2,y+(h-height)/2,width,height)
 }else img('media/moment.webp',x,y,w,h)
}
function gallery(t,s){
 bg('gallery')
 const edit=YEPEdit.opening
 const pull=out((t-edit.pull[0])/(edit.pull[1]-edit.pull[0])),push=ease(...edit.push,t)
 const width=mix(W,1024,pull)+(W-1024)*push
 const cards=s.layers.filter(l=>l.parent&&l.src!=='props/card.png'&&l.z<33)
 cards.forEach((l,i)=>{
  const row=Math.floor(i/4),col=i%4
  if((row===1||row===2)&&(col===1||col===2))return
  const group=Math.abs(1.5-col)+Math.abs(1.5-row)-1
  const a=out((t-10.26-group*.065)/.48)
  const edge=Math.max(744,width/2+185),outer=Math.max(423,width*9/32+119)
  const dx=[-edge,-250,250,edge][col],dy=[-outer,-139,139,outer][row]
  const x=960+dx*(1.15-.15*a+.28*push),y=540+dy*(1.18-.18*a+.28*push)
  alpha(a*(1-push),()=>zoom(.85+.15*a,x,y,()=>smallPhoto(l.src,x,y)))
 })
 const h=width*9/16,x=(W-width)/2,y=(H-h)/2
 alpha(pull*(1-push),()=>rect(x-10,y-10,width+20,h+20,palette.soft,5))
 const pair=ease(...edit.pair,t)
 if(pair<1)recap(x,y,width,h)
 alpha(pair,()=>img('media/pair.webp',x,y,width,h))
 YEPFilmStats.camera={x:960,y:540,zoom:width/W}
}
function standingPair(center,feet,scale,nudge,pull=1){
 const pair=v7?.pair,match=YEPEdit.opening.portraitMatch
 if(!pair)return false
 const sheet=images[match.sheet]
 if(!sheet&&!pair.drawingOrder.every(id=>characters.has('F08_land_'+id)))return false
 const left=center-pair.size[0]*scale/2
 const top=feet-v7.clips.F08_land_kdi.anchor[1]*scale
 for(const id of pair.drawingOrder){
  const {photoEye,spriteEye,artEye,crop,artScale}=match[id]
  const [ox,oy]=pair.offsets[id]
  const x=mix(photoEye[0],left+(ox+spriteEye[0])*scale+(id==='kdi'?nudge:-nudge),pull)
  const y=mix(photoEye[1],top+(oy+spriteEye[1])*scale,pull)
  if(sheet){
   const k=mix(match.closeScale,scale/artScale,pull)
   const [sx,sy,w,h]=crop
   c.drawImage(sheet,sx,sy,w,h,x-(artEye[0]-sx)*k,y-(artEye[1]-sy)*k,w*k,h*k)
   characters.count++
   YEPFilmStats.imageDraws++
  }else{
   const k=mix(match.closeScale*artScale,scale,pull)
   const name='F08_land_'+id
   characters.cell(name,characters.index(name,Infinity),x-spriteEye[0]*k,y-spriteEye[1]*k,k)
  }
 }
 return true
}
// Reveal from the space between the faces while the eye positions are aligned.
let revealCanvas
function portrait(t){
 const edit=YEPEdit.opening
 const cartoon=ease(...edit.morph,t),pull=ease(...edit.pullBack,t)
 bg('sky')
 if(!standingPair(hoverPose.center,hoverPose.feet,hoverPose.scale,edit.portraitMatch.hoverNudge,pull)){
  img('characters/kdi-palm.png',225,253,734,951)
  img('characters/kdc-palm.png',985,253,875,951)
 }
 if(cartoon<1&&images['media/pair.webp']){
  if(!revealCanvas){
   revealCanvas=document.createElement('canvas')
   revealCanvas.width=W;revealCanvas.height=H
  }
  const ctx=revealCanvas.getContext('2d'),r=cartoon*1400
  ctx.save();ctx.drawImage(images['media/pair.webp'],0,0,W,H)
  if(r>0){
   ctx.globalCompositeOperation='destination-out'
   const g=ctx.createRadialGradient(972,293,0,972,293,r)
   g.addColorStop(0,'#fff');g.addColorStop(Math.max(0,1-140/r),'#fff');g.addColorStop(1,'#fff0')
   ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  }
  ctx.restore()
  c.drawImage(revealCanvas,0,0)
 }else revealCanvas=null
}
function drivingActors(n,t){
 const {actors}=YEPWebGL.info
 if(n===41||n===43){
  const paths=n===41?['characters/police.png']:['vehicles/kdi-away.png','vehicles/kdc-away.png']
  const fade=n===43?1-ease(250.93,251.9,t):1-ease(235.98,236.49,t)
  alpha(fade,()=>actors.forEach(({x,y,height:h},i)=>{
   const src=paths[i],im=images[src]
   if(!im)return
   const w=h*im.width/im.height
   c.fillStyle='#03122675';c.beginPath();c.ellipse(x,y,w*.51,h*.047,0,0,Math.PI*2);c.fill()
   if(n===43)part(()=>{
    c.translate(x,y)
    c.transform(1,0,.074*(1-ease(249,252,t)),1,0,0)
    img(src,-w/2,-h,w,h)
   })
   else img(src,x-w/2,y-h,w,h)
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
  const enter=ease(279,279.78,t),leave=ease(286.68,287.79,t)
  const emerge=ease(279.45,280.87,t)
  if(t<281.6){
   const from=actors[0],x=mix(from.x,1110,emerge),y=mix(from.y,928,emerge)
   lighting.radial(x,y,305,'#b970ff',.84*enter*(1-ease(280.78,281.6,t)))
  }
  alpha(enter*(1-leave),()=>part(()=>{
   c.translate(0,224*(1-enter))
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
function plazaCast(t){
 for(const {id,x,feet} of plazaMarks){
  if(!characters.sprite(id+'_idle',x,feet,240,(t-flight.standing)*1000))
   characters.draw('characters/'+id+'.png',x,feet,240,t)
 }
}
function plaza(t){
 const k=1.04,drift=.018*Math.sin(t*.67)
 bg('hq',-W*(k-1)/2-W*drift*.45,-H*(k-1)/2,W*k,H*k)
}
function openingPair(t){
 const highFive='F06-F07_highfive'
 const lift=ease(30,34.5,t),still=1-ease(38.85,flight.windup,t)
 const sway=Math.sin((t-30)*2.7)*lift*still
 const fall=cl((t-flight.descent)/(flight.landing-flight.descent))**1.55
 const scale=mix(hoverPose.scale,plazaScale,fall)
 const center=mix(hoverPose.center+20*sway,plazaCenter,fall)
 const feet=mix(hoverPose.feet-118*lift+11*sway,plazaMarks[0].feet,fall)
 if(t<flight.windup){
  standingPair(center,feet,scale,YEPEdit.opening.portraitMatch.hoverNudge*still)
 }else if(t<40.04){
  const interaction=v7.interactions[highFive]
  const ms=interaction.effectCueMs+Math.round((t-flight.hit)*1e6)/1e3
  const pair=characters.pair(highFive,ms,center,feet,scale)
  const contact=interaction.handContacts.find(entry=>entry.frame===pair.frame)
  if(contact&&ms>=interaction.effectCueMs){
   const x=pair.left+contact.world[0]*scale,y=pair.top+contact.world[1]*scale
   lighting.radial(x,y,240,'#fff5a3',.82)
   img('fx/hit.png',x-137,y-137,274,274)
  }
 }else if(t<flight.standing){
  if(t>=flight.landing)for(const mark of plazaMarks)characters.shadow(mark.x,mark.feet,240)
  // Cut from the bracing frame straight into the front-facing plaza pose.
  characters.pair('F08_land',t<flight.landing?0:180,center,feet,scale)
 }else plazaCast(t)
}
function assistPair(t){
 for(const direction of [-1,1])characters.shadow(960+direction*105*1.24,964,300*1.24)
 characters.pair('F42_assist',Math.round((t-241.2)*1e6)/1e3,960,964,1.24)
}
function classroomPupils(src,x,y,w,h,t){
 if(!characters.has('pupil-raise')){img(src,x,y,w,h);return}
 const raise=ease(212.51,213.35,t)*(1-ease(217.45,218.46,t))
 const frame=raise<.22?0:raise<.74?1:2
 // Replace the entire middle student and chair using the desktop as the alignment point.
 const scale=180/197,left=411-93*scale,top=126-190*scale
 part(()=>{
  c.translate(x,y);c.scale(w/1002,h/209)
  clip(0,0,403,209,()=>img(src,0,0,1002,209))
  clip(600,0,402,209,()=>img(src,0,0,1002,209))
  clip(403,-100,197,309,()=>characters.cell('pupil-raise',frame,left,top,scale))
 })
}
// The same marks are used for the walk-on, photograph and school welcome.
function stageCast(n,t){
 for(let i=0;i<9;i++){
  const id=['kdi','kdc','stem'][Math.floor(i/3)],mark=252+158*i
  if(n===34){
   if(!characters.sprite('wave_'+id,mark,795,183,(t-187)*1000+i*97))actor(id+'-wave',mark,795,183)
   continue
  }
  const leave=171.85+i*.085
  if(t>=169&&t<leave){
   if(!characters.sprite(id+'-receive-award',mark,795,184,Math.min(t-169,(leave-t)*1.55)*1000))
    actor(id+'-award',mark,795,220)
   continue
  }
  const out=t>=leave,dt=out?t-leave:169-t
  // Short acceleration at each mark, then a constant walking pace.
  const distance=(out?248:304)*(dt<.36?dt*dt/.72:dt-.18)
  const x=mark-distance
  if(x< -82)continue
  const steps=cl((190-x)/177)*5
  const feet=795+17*(Math.floor(steps)+sm(steps%1))
  locomotion(id,x,feet,184,t,distance,out,dt<.07)
 }
}
function audience(x,y,w,h,t,fallback){
 // Read separate sections from the authored frames on staggered clocks.
 const src=characters.sequence('audience',t)
 if(!src){img(fallback,x,y,w,h);return}
 const bands=[0,.33,.68,1]
 for(let i=0;i<3;i++){
  const from=x+bands[i]*w,width=(bands[i+1]-bands[i])*w
  const frame=characters.sequence('audience',t+i*174)
  clip(from,y,width,h,()=>img(frame,x,y,w,h))
 }
}
function frame(t,show=true,collected=YEPCore.gemsAt(t),showTime=YEPEdit.toShow(t)){
 renderTime=t;characters.count=0;characters.debug=!!globalThis.YEPDebugBounds
 YEPFilmStats.imageDraws=0;globalThis.YEPWebGL?.begin()
 let s=shots.find(s=>t<s.end)||shots.at(-1)
 YEPFilmStats.layers=s.layers;YEPFilmStats.camera={x:960,y:540,zoom:1}
 c.save();c.scale(c.canvas.width/W,c.canvas.height/H);c.imageSmoothingEnabled=true;c.imageSmoothingQuality=c.canvas.width<1600?'low':'high';rect(0,0,W,H,'#0d1723')
 if(s.id==='F01')recap()
 else if(t>=10&&t<24.6)gallery(t,t>=20?shots.find(v=>v.id==='F03'):s)
 else if(t>=24.6&&t<30)portrait(t)
 else if(s.renderer=='building')building(t,show)
 else if(s.renderer=='coach')coach(t,s,collected)
 else if(s.renderer=='farewell')farewell(t,show)
 else {
 let p=(t-s.start)/(s.end-s.start)
 const n=Number(s.id.slice(1)),q=sm(p)
 const cinematic=(n===41||n>=43&&n<=47)&&globalThis.YEPWebGL?.cinematic(c,t,s.id,collected)
 if(cinematic)drivingActors(n,t)
 const stage=n>=30&&n<=34&&hasLayers('stage-bg','stage-fg-podium')
 const classroom=(n===37||n===38)&&hasLayers('class-bg','class-fg-mask')
 const parallaxName=n===29||n===35?'press':n===36?'school':n===48?'final':null
 const hasPair=clip=>['kdi','kdc'].every(id=>characters.has(clip+'_'+id))
 const flightScene=n>=6&&n<=8
 const usePair=flightScene?hasPair('F06-F07_highfive')&&hasPair('F08_land'):
  n===42&&hasPair('F42_assist')
 const ms=(t-s.start)*1000
 const busScene=[16,28,29,35].includes(n)
 const lesson=n===37||n===38?s.layers.find(l=>l.src==='ui/lesson.png'):null
 let foreground=null,pairDrawn=false,busWave=false,teamDrawn=false
 const sceneLayers=lesson?s.layers.flatMap(l=>l.src==='characters/kdc.png'?[lesson,l]:l===lesson?[]:[l]):s.layers
 for(let l of sceneLayers){if(l.hidden)continue
 let {x,y,width:w,height:h,src}=l
 if(cinematic)continue
 if(n===47&&l.group==='vehicles')continue
 if(n===7&&l.parent){
  if(src!=='props/card.png'){
   const start=36+Math.floor((l.z-1)/4)*.065,enter=out((t-start)/.47)
   alpha(enter,()=>card(src,x+w/2,y+h/2-252*(1-enter),w,h))
  }
  continue
 }
 if((n===6||n===7)&&l.z===0){bg('sky');continue}
 if(n===6&&src==='ui/title.png'){openingTitle(t);continue}
 
 if(s.id==='F16'&&t<86.1&&src=='ui/t29.png')src='ui/t28.png'
 if(s.id==='F16'&&(l.group==='vehicles'||l.id==='shadow-7'))x-=575*ease(84.4,85.53,t)
 if(s.id==='F17'&&src.includes('schoolbus'))x+=602*(1-ease(89,89.92,t))
 if(s.id==='F35'&&l.z>=1&&l.z<=4)x-=1150*ease(194.9,196.03,t)
 if(s.id==='F35'&&l.z>4)x-=1200*ease(196.81,197.92,t)
 if(s.id==='F09'&&src.includes('stem-run'))x-=570*(1-ease(45,48,t))
 if(n===42&&src==='vehicles/bike2.png'){
  const u=cl((t-238.3)/1.07),key='assets/v7/skid/frame-'+String(1+Math.round(u*35)).padStart(4,'0')+'.png'
  const cx=1218-1028*(1-u)**2,fade=ease(240.06,241.15,t)
  alpha(1-fade,()=>{
   characters.shadow(cx,960,595)
   img(key,cx-462,513,924,578)
  })
  alpha(fade,()=>{
   characters.shadow(1378,952,415)
   img('assets/v7/skid/rest.png',756,513,924,578)
  })
  continue
 }
 if(n===42&&t<241.15&&l.group==='characters'){
  if(!pairDrawn)alpha(ease(240.06,241.15,t),()=>assistPair(t))
  pairDrawn=true;continue
 }
 if(n===42&&src==='fx/rain.png')continue
 if(usePair&&l.group==='characters'){
  if(!pairDrawn){if(flightScene)openingPair(t);else assistPair(t);pairDrawn=true}
  continue
 }
 if(usePair&&src==='fx/hit.png')continue
 if(n===9&&(src==='characters/kdi.png'||src==='characters/kdc.png')){
  if(!pairDrawn){plazaCast(t);pairDrawn=true}
  continue
 }
 if(n===9&&(l.id==='shadow-3'||l.id==='shadow-5'))continue
 if(s.id==='F08'&&l.group==='characters'){y=180+(850-h-180)*p*p;alpha(ease(.7,1,p),()=>characters.shadow(x+w/2,850,h))}
 if(s.id==='F06'&&l.group==='characters')y+=p<.16?25*Math.sin(p/.16*Math.PI):-110*Math.sin(Math.PI*cl((p-.16)/.7))
 if(l.group==='background'){
 if(n===39){
  // Extend the two outside walls so the desk occupies less of the frame.
  const k=.84,dx=W*(1-k)/2,dy=H*(1-k)
  img(src,dx,dy,W*k,H*k)
  for(const left of [true,false]){
   const x=left?0:W-dx
   const pillar=c.createLinearGradient(x,0,x+dx,0)
   pillar.addColorStop(0,'#50352a');pillar.addColorStop(.36,'#855738');pillar.addColorStop(1,'#442c22')
   rect(x,dy,dx,H-dy,pillar)
   for(let i=0;i<8;i++)rect(x+i*19,dy,3,H-dy,'#35211b9c')
  }
  rect(0,0,W,dy,'#ece4d6');rect(0,dy-30,W,30,'#a18771');rect(0,dy-24,W,16,'#d6c2ae')
  continue
 }
 if(n===42){bg('river');rect(0,0,W,H,'#18395836');continue}
 if(l.z===0&&parallaxName){
  foreground=parallax(parallaxName,t)
  if(foreground)continue
 }
 if(l.z===0&&stage){layer('stage-bg');continue}
 if(l.z===0&&classroom){layer('class-bg');continue}
 if(n===9&&l.z===0){plaza(t);continue}
 if(n===8&&l.z===0){
  if(!usePair){bg('tower');alpha(ease(.68,1,p),()=>bg('hq'));continue}
  if(t<flight.landing){
   bg('sky')
   alpha(ease(40,40.17,t),()=>bg('tower',0,-72*ease(40,flight.landing,t),W,H+72))
   alpha(ease(40.23,flight.landing,t),()=>plaza(t))
  }else plaza(t)
  continue
 }
 if(n===47&&globalThis.YEPWebGL?.render(c,t,'portal'))continue
 if(n===41||n>=44&&n<=46){road3D(c,t,n===41?'city':'tunnel',bg,rect,text);continue}
 let drift=.018*Math.sin(t*.67),scale=1.04+(n===29||n===36?.11*ease(0,1.05,t-s.start):0)
 x-=W*(scale-1)/2+W*drift*.45;y-=H*(scale-1)/2;w*=scale;h*=scale
 }
 if(usePair&&n===8&&src==='fx/speed.png'){
  alpha(ease(40,40.14,t)*(1-ease(40.23,flight.landing,t)),()=>img(src,x,y,w,h));continue
 }
 if(n===48&&src==='ui/end.png'){
  if(foreground){foreground();foreground=null}
  closingTitle(t);continue
 }
 if(busScene&&src==='vehicles/bus.png'){
  const distance=n===35?-1150*ease(194.9,196.03,t):n===16?-575*ease(84.4,85.53,t):0
  busWave=bus(x+w/2,y+h,w,distance/(83*w/2137),n===35?ms:null,src)
  continue
 }
 if(busScene&&src==='fx/shadow.png'&&(l.id==='shadow-7'||n===35))continue
 if(n===35&&busWave&&(src==='characters/stem-wave.png'||src==='vehicles/glass-seat.png'))continue
 if(n===36&&l.group==='vehicles'){
  const lead=src.includes('kdi'),key='vehicles/'+(lead?'kdi':'kdc')+'-scooter.png'
  const progress=cl((t-s.start)/(lead?1.15:1.38)),stop=lead?1098:826
  const px=stop+1320*(1-progress)**1.65,feet=lead?906:891,hh=lead?211:203
  const im=images[key]
  if(im){
   const ww=hh*im.width/im.height
   characters.shadow(px,feet,hh*1.9)
   img(key,px-ww/2,feet-hh,ww,hh,true)
  }
  continue
 }
 if(n===43&&l.group==='vehicles'){
  const key=src.replace('scooter','away'),hh=242-141*q
  const px=mix(src.includes('kdi')?765:1190,960,q*.8),feet=mix(967,579,q)
  img(key,px-hh*.24,feet-hh,hh*.48,hh)
  continue
 }
 if(n===39){
  if(src==='fx/shadow.png')continue
  if(src==='characters/kdc.png'){actor('kdc',698,934,537);continue}
  if(src==='characters/principal.png'){actor('principal',1230,929,548,true);continue}
 }
 if((n===37||n===38)&&l.group==='characters'){
  const k=src.includes('pupils')?.84:.73
  x+=w*(1-k)/2;y+=h*(1-k);w*=k;h*=k
 }
 if((n===2||n===3)&&l.z>0){let f=ease(0,.6,p-l.z*.006);y-=(1-f)*(l.z%4<2?800:-800)}
 if(n>=44&&n<=46&&globalThis.YEPWebGL?.active&&(/props\//.test(src)||/gem|shadow|headlight/.test(src)))continue
 if(n===47&&globalThis.YEPWebGL?.active&&(/gem|light/.test(src)))continue
 if(n>=30&&n<=34&&/characters\/(kdi|kdc|stem)-back/.test(src)){
 characters.draw(src,x+w/2,1200,350,t,'idle',false);rect(x+w/2-70,1019,140,85,'#254658',22);continue
 }
 if(n>=30&&n<=34){
  if(src==='fx/shadow.png'||/-(walk|award|wave)\.png$/.test(src))continue
  if(src==='ui/welcome.png'){img(src,666,388,684,126);continue}
  if(src==='characters/presenter.png'){
   if(!characters.sprite('presenter-talk',1720,799,252,(t-165)*1000,{flip:true,shadow:false}))actor('presenter',1720,799,252,true)
   continue
  }
  if(src==='characters/audience.png'){
   if(stage)layer('stage-fg-podium',178,0)
   for(let i=0;i<5;i++){
    const x=13+i*35.4,y=795+(5-i)*17
    rect(x,y,36,17,'#47566b');rect(x,y,36,4,'#dfd6c9')
   }
   if(t>=163.35)stageCast(n,t)
   audience(x,y,w,h,(t-162)*1000,src)
   continue
  }
 }
 if(n===28||n===29||n===9&&src.includes('stem-run')||n===17&&src.includes('kid')){
 if(/walk|stem-run|kid/.test(src)){
 const name=src.split('/')[1].split(/[.-]/)[0]

 const phase=ease(n===17?.18:.12,n===17?1.52:1.28,t-s.start)
 x+=n===28?340-700*phase:n===29?-400+700*phase:n===17?500*(1-phase):0
 if(n===9)locomotion('stem',x+w/2,y+h,240,t,570*ease(45,48,t),false,t>=48,true)
 else locomotion(name,x+w/2,y+h,h,t,(n===17?500:700)*phase,n===28||n===17,phase>.985)
 continue
 }
 if(src.includes('shadow')&&n!==9)continue
 }
 if(n===6&&src==='fx/hit.png'){alpha(ease(.32,.42,p)*(1-ease(.52,.72,p)),()=>img(src,x,y,w,h));continue}
 if(n===7&&src==='fx/hit.png'){alpha(1-ease(0,.35,p),()=>img(src,x,y,w,h));continue}
 if(n===33&&src.includes('chart')){
  const slides=globalThis.YEPMedia?.kickoff.slides||[]
  if(stage){x=643;y=261;w=730;h=439}
  if(slides.length)alpha(ease(175,175.46,t),()=>card(slides[Math.min(slides.length-1,Math.floor(p*slides.length))].src,x+w/2,y+h/2,w,h))
  else clip(x,y,w*ease(175.14,175.78,t),h,()=>img(src,x,y,w,h))
  continue
 }
 if((n===37||n===38)&&src==='ui/lesson.png'&&globalThis.YEPMedia?.classroom.images.length){img(src,x,y,w,h);const list=YEPMedia.classroom.images,i=Math.min(list.length-1,Math.floor((t-204)/15*list.length));card(list[i].src,x+w/2,y+h*.65,w*.75,h*.48);continue}
 if(lesson&&src==='characters/kdc.png'&&characters.sprite('kdc-teach',x+w/2+(classroom?105:0),y+h,h,(t-204)*1000,{shadow:classroom}))continue
 if(classroom&&src==='fx/shadow.png'&&characters.has('kdc-teach'))continue
 if(n===37||n===38){
  if(src==='characters/pupils.png'){classroomPupils(src,x,y,w,h,t);continue}
  if(src==='characters/answer.png')continue
 }
 if(n===48&&src==='characters/team.png'){
  const spec=v7?.finale.F48
  const team=spec&&characters.sequence(spec.clip,ms)
  if(team){
   if(!teamDrawn){
    const k=1.29,[ax,ay]=spec.anchor,[w,h]=spec.canvas
    img(team,960-ax*k,935-ay*k,w*k,h*k);teamDrawn=true
   }
   continue
  }
 }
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
 if(l.group==='characters'&&/^characters\/(kdi|kdc|stem)(-wave)?\.png$/.test(src)){
 const name=src.split('/')[1].split(/[.-]/)[0]
 const hh=n===9?240:n===16?244:n===48?310:h
 const wave=src.includes('-wave')&&[17,34,35,48].includes(n)
 const animation=wave?'wave_'+name:n===9||n===16?name+'_idle':null
 if(animation&&characters.sprite(animation,x+w/2,y+h,hh,ms+(wave?l.z*31:0),{shadow:false}))continue
 characters.draw(src,x+w/2,y+h,hh,t,states.sample(s,t,src),false);continue
 }
 if(l.group==='characters'&&!src.includes('walk')){let d=1.2*Math.sin(t*2.6+l.z);y+=d;h-=d}
 if(src==='fx/confetti.png'||src==='fx/rain.png'){let yy=(t*(src.includes('rain')?540:92))%H;img(src,0,yy-H);img(src,0,yy);continue}
 if(l.cropBottom)clip(x,y,w,h-l.cropBottom,()=>img(src,x,y,w,h,l.flip))
 else img(src,x,y,w,h,l.flip)
 }
 foreground?.()
 if(classroom)layer('class-fg-mask')
 }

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
 if(show&&!s.conversation&&s.subtitle){
  const [start,end]=YEPEdit.captionWindow(s)
  const lineY=['F37','F38','F39','F42'].includes(s.id)?140:911
  caption(s.subtitle,lineY,showTime,start,end)
 }
 globalThis.YEPWebGL?.present()
 c.restore();return s
}
return frame
}
if(typeof module!=='undefined')module.exports=createFilm
