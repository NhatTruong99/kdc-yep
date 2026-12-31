(function(root){
'use strict';
const {clamp,smooth,lerp,CameraManager,MotionPath}=YEPCore;
const meta=root.YEPCharacters||{};
const sprites=root.YEPSpritesV7?.clips||{};
const clocks=new WeakMap();
class AnimationStateMachine{
 sample(scene,t,src){const p=clamp((t-scene.start)/(scene.end-scene.start)),n=Number(scene.id.slice(1));if(n===6)return p<.16?'anticipation':p<.72?'highFive':'land';if(n===8)return 'fall';if(n===9&&src.includes('stem'))return p<.6?'run':'idle';if(n===32)return p<.2?'receiveAward':p<.78?'raiseCertificate':'walk';if(src.includes('wave'))return 'wave';if(src.includes('walk'))return 'walk';return 'idle';}
 frame(clip,ms){
  let ends=clocks.get(clip);
  if(!ends){
   let total=0;
   ends=clip.durationsMs.map(duration=>total+=duration);
   clocks.set(clip,ends);
  }
  const duration=ends.at(-1);
  const elapsed=ms+(clip.startOffsetMs||0);
  const time=clip.loop?((elapsed%duration)+duration)%duration:Math.max(0,elapsed);
  const sample=ends.findIndex(end=>time<end);
  const index=sample<0?ends.length-1:sample;
  return clip.playbackOrder?clip.playbackOrder[index]-1:index;
 }
 stride(clip,distance,length){return Math.floor(Math.abs(distance)/Math.max(1,length)*clip.count)%clip.count;}
}
class CharacterController{
 constructor(c,images){this.c=c;this.images=images;this.count=0;this.debug=false;this.states=new AnimationStateMachine();}
 shadow(x,y,h){const c=this.c;c.save();c.fillStyle='#10253832';c.beginPath();c.ellipse(x,y+1,h*.19,h*.026,0,0,Math.PI*2);c.fill();c.restore();}
 draw(key,x,feet,h,t=0,state='idle',flip=false){const im=this.images[key];if(!im)return;const c=this.c,b=meta[key]?.bounds||[0,0,im.width,im.height],bh=b[3]-b[1],bw=b[2]-b[0];const breath=state==='idle'||state==='talk'?Math.sin(t*2.6+x*.01)*h*.003:0;const scale=h/bh,w=bw*scale;c.save();this.shadow(x,feet,h);c.translate(x,feet);if(flip)c.scale(-1,1);c.drawImage(im,b[0],b[1],bw,bh,-w/2,-h+breath,w,h-breath);if(this.debug){c.strokeStyle='#6affd2';c.lineWidth=1;c.strokeRect(-w/2,-h,w,h);c.fillStyle='#ff668a';c.fillRect(-3,-3,6,6);}c.restore();this.count++;}
 walk(row,x,feet,h,distance,left=false,stop=false,t=0){const im=this.images['art/walk.png'];if(!im)return;const phase=stop?1:Math.floor(Math.abs(distance)/Math.max(7,h*.24))%4,b=meta.walkFrames?.[row]?.[phase]||[0,0,313,313],bh=b[3]-b[1],bw=b[2]-b[0],scale=h/(meta.walkFrames?.[row]?.[1]?.[3]-meta.walkFrames?.[row]?.[1]?.[1]||bh),w=bw*scale,hh=bh*scale,c=this.c;c.save();this.shadow(x,feet,h);c.translate(x,feet);if(left)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(phase*313.5)+b[0],Math.round(row*313.5)+b[1],bw,bh,-w/2,-hh,w,hh);if(this.debug){c.strokeStyle='#6affd2';c.strokeRect(-w/2,-hh,w,hh);c.fillStyle='#f68';c.fillRect(-3,-3,6,6);}c.restore();this.count++;}
 has(name){
  const clip=sprites[name];
  return !!clip&&(clip.src?!!this.images[clip.src]:clip.sources.every(src=>this.images[src]));
 }
 index(name,ms){return this.states.frame(sprites[name],ms);}
 sequence(name,ms){
  if(!this.has(name))return null;
  return sprites[name].sources[this.index(name,ms)];
 }
 cell(name,frame,x,y,scale){
  const clip=sprites[name],im=this.images[clip.src],[w,h]=clip.cell,cols=clip.grid[0];
  this.c.drawImage(im,(frame%cols)*w,Math.floor(frame/cols)*h,w,h,x,y,w*scale,h*scale);
  this.count++;
 }
 sprite(name,x,feet,height,ms,{flip=false,distance=null,shadow=true}={}){
  if(!this.has(name))return false;
  const clip=sprites[name],c=this.c;
  const [ax,ay]=clip.anchor,reference=clip.bounds[0];
  const scale=height/(reference[3]-reference[1]);
  const stride=clip.cycleDistancePx?clip.cycleDistancePx*scale:height*(name.endsWith('_run')?1.25:.96);
  const index=distance===null?this.index(name,ms):this.states.stride(clip,distance,stride);
  const baseline=distance===null?reference[3]:ay;
  const y=-baseline*scale;
  if(shadow)this.shadow(x,feet,height);
  c.save();c.translate(x,feet);if(flip)c.scale(-1,1);
  this.cell(name,index,-ax*scale,y,scale);
  if(this.debug){
   const [l,top,r,bottom]=clip.bounds[index];
   c.strokeStyle='#6affd2';c.lineWidth=1;
   c.strokeRect((l-ax)*scale,y+top*scale,(r-l)*scale,(bottom-top)*scale);
   c.fillStyle='#f68';c.fillRect(-3,y+ay*scale-3,6,6);
  }
  c.restore();
  return true;
 }
 pair(name,ms,center,feet,scale){
  const pair=root.YEPSpritesV7?.pair;
  if(!pair||!pair.drawingOrder.every(actor=>this.has(name+'_'+actor)))return null;
  const first=name+'_'+pair.drawingOrder[0];
  const frame=this.index(first,ms),left=center-pair.size[0]*scale/2;
  const top=feet-sprites[first].anchor[1]*scale;
  for(const actor of pair.drawingOrder){
   const [x,y]=pair.offsets[actor];
   this.cell(name+'_'+actor,frame,left+x*scale,top+y*scale,scale);
  }
  return {frame,left,top};
 }
}
class LightingManager{
 constructor(c){this.c=c;this.quality=100;}
 radial(x,y,r,color,alpha=.15){const c=this.c;c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();}
 render(t,scene){const c=this.c,n=Number(scene.id.slice(1));c.save();
  if(n>=30&&n<=34){for(let i=0;i<3;i++){c.globalCompositeOperation='screen';const x=300+i*660,tx=x+Math.sin(t*.4+i)*250;const g=c.createLinearGradient(x,90,tx,830);g.addColorStop(0,'#a5ddff26');g.addColorStop(1,'#a5ddff00');c.fillStyle=g;c.beginPath();c.moveTo(x-12,80);c.lineTo(tx-150,840);c.lineTo(tx+150,840);c.lineTo(x+12,80);c.fill();}this.radial(960,300,720,'#8ac8ed',.07);}
  if(n>=16&&n<=17&&t>=89){c.globalCompositeOperation='screen';c.globalAlpha=clamp((t-89)/.6)*.11;c.fillStyle='#fff7ce';for(let row=0;row<4;row++)for(const x of [325,1188])c.fillRect(x,160+row*164,330,120);}
  if(n===48)this.radial(960,160,1000,'#fff1bd',.16);
  c.globalCompositeOperation='source-over';if(n!==18&&!(n>=19&&n<=27)){const v=c.createRadialGradient(960,500,450,960,500,1150);v.addColorStop(0,'#03172500');v.addColorStop(1,'#03172521');c.fillStyle=v;c.fillRect(0,0,1920,1080);}
  if(n>=41&&n<=43){c.save();if(n===43)c.globalAlpha=1-smooth((t-250.48)/.81);this.rain(t);c.restore();}
  if(n<=8||n>=47||n>=30&&n<=34){const count=Math.min(40,this.quality);for(let i=0;i<count;i++){const x=(i*137.51+t*(4+i%5))%1920,y=(i*79.7-t*(7+i%3)+2160)%1080;c.globalAlpha=.12+.15*Math.sin(i+t*.6)**2;c.fillStyle=n>=47?'#fff4bb':'#d8efff';c.fillRect(x,y,2+i%3,2+i%3);}}
  c.restore();
 }
 rain(t){const c=this.c;c.save();for(let layer=0;layer<3;layer++){c.strokeStyle=['#c8dce426','#d0e4f04d','#e4efff66'][layer];c.lineWidth=1+layer*.7;c.beginPath();for(let i=0;i<45+layer*15;i++){const x=((i*137.2-t*(90+layer*60))%2100+2100)%2100-90,y=(i*79.3+t*(390+layer*160))%1200-60;c.moveTo(x,y);c.lineTo(x-5-layer*3,y+14+layer*8);}c.stroke();}c.restore();}
}
class BuildingNavigation{
 constructor(rooms){
  this.rooms=rooms;
  this.camera=new CameraManager();
  this.floors=[274,466,658,846];
  this.stair={top:1090,bottom:890,count:12};
  this.routes=[0,1,2].map(j=>{
   const points=[{t:97,x:948+42*j,y:this.floors[0]}];
   rooms.forEach((r,i)=>{
    const y=this.floors[r.row],x=(r.col?1050:842)+42*(r.row===1||r.row===2?2-j:j);
    const last=points.at(-1),start=r.shot.start;
    if(last.y!==y){
     const delay=j*.38;
     points.push({t:start-1.08+delay,x:this.stair.top,y:last.y},
      {t:start+.95+delay,x:this.stair.bottom,y,stairs:true});
    }
    points.push({t:start+(last.y===y?1.1:2.49)+j*.12,x,y},
      {t:r.shot.end-(rooms[i+1]?.row>r.row?2.48:1.15)+j*.1,x,y});
   });
   points.push({t:150.7+j*.18,x:938+42*j,y:846},{t:153,x:938+42*j,y:846});
   return new MotionPath(points);
  });
  this.path=this.routes[0];
 }
 sample(t,follower=0){
  const route=this.routes[follower],points=route.points;
  const i=points.findIndex(p=>p.t>=t);
  if(i<=0)return route.sample(t);
  const a=points[i-1],b=points[i],len=route.distances[i]-route.distances[i-1];
  if(!len)return {...route.sample(t),left:a.x<990};
  const u=(t-a.t)/(b.t-a.t),r=.14;
  const f=(u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2)/(1-r);
  const steps=f*this.stair.count,step=Math.floor(steps);
  const drop=b.stairs?(step+smooth((steps-step-.24)/.76))/this.stair.count:f;
  return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,drop),distance:route.distances[i-1]+len*f,
   left:b.x<a.x,moving:true,stairs:b.stairs};
 }
 cameraAt(t){
  const keys=[{t:96,x:960,y:540,zoom:1},{t:98,x:960,y:540,zoom:1}];
  this.rooms.forEach((r,i)=>{
   const z=2.03,x=r.col?1308:674,y=clamp(r.y-38,540/z,1080-540/z);
   const down=this.rooms[i-1]?.row<r.row;
   if(down)keys.push({t:r.shot.start-.73,x:990,y:r.y-164,zoom:1.65},
    {t:r.shot.start+.82,x:990,y:r.y-98,zoom:1.65});
   keys.push({t:r.shot.start+(down?1.94:.96),x,y,zoom:z},
    {t:r.shot.end-(this.rooms[i+1]?.row>r.row?1.65:.60),x,y,zoom:z});
  });
  keys.push({t:150.8,x:960,y:540,zoom:1},{t:153,x:960,y:540,zoom:1});
  return this.camera.sample(keys,t);
 }
}
class TransitionManager{
 constructor(c){this.c=c;this.cache=document.createElement('canvas');this.cache.width=c.canvas.width;this.cache.height=c.canvas.height;this.duration=.72;this.lastScene='';this.cutTime=-10;this.previousTime=0;}
 before(scene,t,continuous=false){if(scene.id!==this.lastScene){if(!continuous&&Math.abs(t-this.previousTime)<.15){if(this.cache.width!==this.c.canvas.width){this.cache.width=this.c.canvas.width;this.cache.height=this.c.canvas.height;}globalThis.YEPWebGL.snapshot(this.c.canvas,this.cache);this.cutTime=t;}else this.cutTime=-10;this.lastScene=scene.id;}this.previousTime=t;}
 after(t){const elapsed=t-this.cutTime;if(elapsed>=0&&elapsed<this.duration){this.c.save();this.c.setTransform(1,0,0,1,0,0);this.c.globalAlpha=1-smooth(elapsed/this.duration);this.c.drawImage(this.cache,0,0);this.c.restore();}}
}
root.YEPVisual={AnimationStateMachine,CharacterController,LightingManager,BuildingNavigation,TransitionManager};
})(globalThis);
