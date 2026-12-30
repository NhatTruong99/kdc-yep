(function(root){
'use strict';
const {clamp,smooth,lerp,CameraManager,MotionPath}=YEPCore;
const meta=root.YEPCharacters||{};
class AnimationStateMachine{
 sample(scene,t,src){const p=clamp((t-scene.start)/(scene.end-scene.start)),n=Number(scene.id.slice(1));if(n===6)return p<.16?'anticipation':p<.72?'highFive':'land';if(n===8)return 'fall';if(n===9&&src.includes('stem'))return p<.6?'run':'idle';if(n===32)return p<.2?'receiveAward':p<.78?'raiseCertificate':'walk';if(src.includes('wave'))return 'wave';if(src.includes('walk'))return 'walk';return 'idle';}
}
class CharacterController{
 constructor(c,images){this.c=c;this.images=images;this.count=0;this.debug=false;}
 shadow(x,y,h){const c=this.c;c.save();c.fillStyle='#10253832';c.beginPath();c.ellipse(x,y+1,h*.19,h*.026,0,0,Math.PI*2);c.fill();c.restore();}
 draw(key,x,feet,h,t=0,state='idle',flip=false){const im=this.images[key];if(!im)return;const c=this.c,b=meta[key]?.bounds||[0,0,im.width,im.height],bh=b[3]-b[1],bw=b[2]-b[0];const breath=state==='idle'||state==='talk'?Math.sin(t*2.6+x*.01)*h*.003:0;const scale=h/bh,w=bw*scale;c.save();this.shadow(x,feet,h);c.translate(x,feet);if(flip)c.scale(-1,1);c.drawImage(im,b[0],b[1],bw,bh,-w/2,-h+breath,w,h-breath);if(this.debug){c.strokeStyle='#6affd2';c.lineWidth=1;c.strokeRect(-w/2,-h,w,h);c.fillStyle='#ff668a';c.fillRect(-3,-3,6,6);}c.restore();this.count++;}
 walk(row,x,feet,h,distance,left=false,stop=false,t=0){const im=this.images['art/walk.png'];if(!im)return;const phase=stop?1:Math.floor(Math.abs(distance)/Math.max(7,h*.24))%4,b=meta.walkFrames?.[row]?.[phase]||[0,0,313,313],bh=b[3]-b[1],bw=b[2]-b[0],scale=h/(meta.walkFrames?.[row]?.[1]?.[3]-meta.walkFrames?.[row]?.[1]?.[1]||bh),w=bw*scale,hh=bh*scale,c=this.c;c.save();this.shadow(x,feet,h);c.translate(x,feet);if(left)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(phase*313.5)+b[0],Math.round(row*313.5)+b[1],bw,bh,-w/2,-hh,w,hh);if(this.debug){c.strokeStyle='#6affd2';c.strokeRect(-w/2,-hh,w,hh);c.fillStyle='#f68';c.fillRect(-3,-3,6,6);}c.restore();this.count++;}
}
class LightingManager{
 constructor(c){this.c=c;this.quality=100;}
 radial(x,y,r,color,alpha=.15){const c=this.c;c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();}
 render(t,scene){const c=this.c,n=Number(scene.id.slice(1));c.save();
  if(n>=30&&n<=34){for(let i=0;i<3;i++){c.globalCompositeOperation='screen';const x=300+i*660,tx=x+Math.sin(t*.4+i)*250;const g=c.createLinearGradient(x,90,tx,830);g.addColorStop(0,'#a5ddff26');g.addColorStop(1,'#a5ddff00');c.fillStyle=g;c.beginPath();c.moveTo(x-12,80);c.lineTo(tx-150,840);c.lineTo(tx+150,840);c.lineTo(x+12,80);c.fill();}this.radial(960,300,720,'#8ac8ed',.07);}
  if(n>=16&&n<=17&&t>=89){c.globalCompositeOperation='screen';c.globalAlpha=clamp((t-89)/.6)*.11;c.fillStyle='#fff7ce';for(let row=0;row<4;row++)for(const x of [325,1188])c.fillRect(x,160+row*164,330,120);}
  if(n===6||n===7){const pulse=Math.exp(-Math.pow((t-(n===6?32.7:36.3))*4,2));this.radial(960,470,340,'#fff5a3',pulse*.5);}
  if(n===48)this.radial(960,160,1000,'#fff1bd',.16);
  c.globalCompositeOperation='source-over';if(n!==18&&!(n>=19&&n<=27)){const v=c.createRadialGradient(960,500,450,960,500,1150);v.addColorStop(0,'#03172500');v.addColorStop(1,'#03172521');c.fillStyle=v;c.fillRect(0,0,1920,1080);}
  if(n>=41&&n<=43){c.save();if(n===43)c.globalAlpha=1-smooth((t-250.48)/.81);this.rain(t);c.restore();}
  if(n<=8||n>=47||n>=30&&n<=34){const count=Math.min(40,this.quality);for(let i=0;i<count;i++){const x=(i*137.51+t*(4+i%5))%1920,y=(i*79.7-t*(7+i%3)+2160)%1080;c.globalAlpha=.12+.15*Math.sin(i+t*.6)**2;c.fillStyle=n>=47?'#fff4bb':'#d8efff';c.fillRect(x,y,2+i%3,2+i%3);}}
  c.restore();
 }
 rain(t){const c=this.c;c.save();for(let layer=0;layer<3;layer++){c.strokeStyle=['#c8dce426','#d0e4f04d','#e4efff66'][layer];c.lineWidth=1+layer*.7;c.beginPath();for(let i=0;i<45+layer*15;i++){const x=((i*137.2-t*(90+layer*60))%2100+2100)%2100-90,y=(i*79.3+t*(390+layer*160))%1200-60;c.moveTo(x,y);c.lineTo(x-5-layer*3,y+14+layer*8);}c.stroke();}c.restore();}
}
class BuildingNavigation{
 constructor(rooms){this.rooms=rooms;const points=[{t:97,x:978,y:267}];let last=points[0];rooms.forEach((r,i)=>{const x=r.col?1126:856,y=r.y-3,arrival=r.shot.start+1.0,departure=r.shot.end-.8;if(i&&last.y!==y){points.push({t:r.shot.start-.7,x:1090,y:last.y},{t:r.shot.start+.05,x:938,y:last.y+96},{t:r.shot.start+.7,x:1090,y});}points.push({t:arrival,x,y},{t:departure,x,y});last={x,y};});points.push({t:150.7,x:978,y:843},{t:153,x:978,y:843});this.path=new MotionPath(points);this.camera=new CameraManager();}
 sample(t,follower=0){const p=this.path.sample(t-follower*.22);p.x+=follower*39*clamp((960-p.x)/100,-1,1);return p;}
 cameraAt(t){const keys=[{t:96,x:960,y:540,zoom:1},{t:98.6,x:960,y:540,zoom:1}];for(const r of this.rooms){const z=this.camera.fit({w:r.w,h:180},1920,1080,YEPConfig.camera.roomCoverage),x=r.col?r.x+r.w/2-85:r.x+r.w/2+85,y=clamp(r.y-45,540/z,1080-540/z);keys.push({t:r.shot.start+1.2,x,y,zoom:z},{t:r.shot.end-.8,x,y,zoom:z});}keys.push({t:150.8,x:960,y:540,zoom:1},{t:153,x:960,y:540,zoom:1});return this.camera.sample(keys,t);}
}
class TransitionManager{
 constructor(c){this.c=c;this.cache=document.createElement('canvas');this.cache.width=c.canvas.width;this.cache.height=c.canvas.height;this.lastScene='';this.cutTime=-10;this.previousTime=0;}
 before(scene,t,continuous=false){if(scene.id!==this.lastScene){if(!continuous&&Math.abs(t-this.previousTime)<.15){if(this.cache.width!==this.c.canvas.width){this.cache.width=this.c.canvas.width;this.cache.height=this.c.canvas.height;}globalThis.YEPWebGL.snapshot(this.c.canvas,this.cache);this.cutTime=t;}else this.cutTime=-10;this.lastScene=scene.id;}this.previousTime=t;}
 after(t){const elapsed=t-this.cutTime;if(elapsed>=0&&elapsed<.32){this.c.save();this.c.setTransform(1,0,0,1,0,0);this.c.globalAlpha=1-smooth(elapsed/.32);this.c.drawImage(this.cache,0,0);this.c.restore();}}
}
root.YEPVisual={AnimationStateMachine,CharacterController,LightingManager,BuildingNavigation,TransitionManager};
})(globalThis);
