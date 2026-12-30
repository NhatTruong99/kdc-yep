(function(root){
'use strict';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const cubic=x=>(x=clamp(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2);
const lerp=(a,b,p)=>a+(b-a)*p;
const GEM_TIMES=Object.freeze([255.9,260.4,264.9,269.4,273.9,278.4]);
const gemsAt=time=>GEM_TIMES.map(hit=>time>=hit);
class TimelineManager{
 constructor(shots,duration=300){this.shots=shots;this.duration=duration;this.time=0;this.playing=false;this.speed=1;this.mode='explore';this.target=0;}
 get scene(){return this.shots.find(s=>this.time<s.end)||this.shots.at(-1);}
 seek(t){this.time=this.target=clamp(Number(t)||0,0,this.duration);return this.scene;}
 play(){if(this.time>=this.duration)this.seek(0);this.playing=true;}
 pause(){this.playing=false;}
 setSpeed(v){if([.25,.5,1,1.5,2].includes(+v))this.speed=+v;}
 update(dt){if(this.playing){this.time=clamp(this.time+clamp(dt,0,.1)*this.speed,0,this.duration);this.target=this.time;if(this.time===this.duration)this.pause();}else if(this.mode==='explore'){this.time=lerp(this.time,this.target,1-Math.exp(-15*clamp(dt,0,.1)));if(Math.abs(this.target-this.time)<.001)this.time=this.target;}return this.time;}
 travel(seconds){this.pause();this.target=clamp(this.target+seconds,0,this.duration);}
 jump(id){const s=this.shots.find(s=>s.id===id);if(s)this.seek(s.start);}
 get gems(){return gemsAt(this.time);}
}
class CameraManager{
 constructor(){this.state={x:960,y:540,zoom:1};}
 fit(bounds,width=1920,height=1080,coverage=.68){return Math.min(width*coverage/bounds.w,height*.7/bounds.h,2.8);}
 sample(keys,t){let a=keys[0],b=keys.at(-1);for(let i=1;i<keys.length;i++)if(t<keys[i].t){a=keys[i-1];b=keys[i];break;}const p=cubic((t-a.t)/Math.max(.001,b.t-a.t));return this.state={x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p),zoom:lerp(a.zoom,b.zoom,p)};}
}
class MotionPath{
 constructor(points){this.points=points;this.distances=[0];for(let i=1;i<points.length;i++)this.distances[i]=this.distances[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);}
 sample(t){const p=this.points;if(t<=p[0].t)return {...p[0],distance:0,moving:false,left:false};if(t>=p.at(-1).t)return {...p.at(-1),distance:this.distances.at(-1),moving:false,left:false};let i=1;while(p[i].t<t)i++;const a=p[i-1],b=p[i],u=clamp((t-a.t)/(b.t-a.t)),f=smooth(u),len=this.distances[i]-this.distances[i-1];return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),distance:this.distances[i-1]+len*f,moving:len>.1&&u>.015&&u<.985,left:b.x<a.x};}
}
class AssetManager{
 constructor(shots,images,options={}){this.shots=shots;this.images=images;this.pending=new Map();this.failed=new Set();this.last=new Map();this.budget=options.budget||240*1024*1024;this.bytes=0;this.loaded=0;this.onProgress=()=>{};}
 paths(scene){const m=globalThis.YEPMedia,extra=[];if(['F14','F15'].includes(scene?.id))extra.push('media/facade-original.png');if(m){if(scene?.renderer==='coach')extra.push(...m.companyTrip.images.map(p=>p.src));if(scene?.id==='F33')extra.push(...m.kickoff.slides.map(p=>p.src));if(['F37','F38'].includes(scene?.id))extra.push(...m.classroom.images.map(p=>p.src));if(['F06','F48'].includes(scene?.id))extra.push(...Object.values(m.logos).filter(Boolean));}return [...new Set([...(scene?.layers||[]).filter(l=>!l.hidden).map(l=>l.src),...(scene?.assets||[]),'art/walk.png',...extra])];}
 async load(path){if(this.images[path]){this.last.set(path,performance.now());return;}if(this.pending.has(path))return this.pending.get(path);const task=(async()=>{let im;for(let attempt=0;attempt<2;attempt++){try{im=new Image();im.decoding='async';await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=globalThis.YEPMedia?.replacements?.[path]||path;});await im.decode().catch(()=>{});break;}catch{im=null;}}
  if(!im){this.failed.add(path);im=document.createElement('canvas');im.width=32;im.height=18;const c=im.getContext('2d');c.fillStyle='#1a3040';c.fillRect(0,0,32,18);}
 this.images[path]=im;this.bytes+=im.width*im.height*4;this.last.set(path,performance.now());this.loaded++;this.onProgress(this.loaded,path);})().finally(()=>this.pending.delete(path));this.pending.set(path,task);return task;}
 ready(scene){return this.paths(scene).every(p=>!!this.images[p]);}
 async ensure(scene){const queue=this.paths(scene);let n=0;const worker=async()=>{while(n<queue.length)await this.load(queue[n++]);};await Promise.all([worker(),worker(),worker(),worker()]);}
 prefetch(scene){const i=this.shots.indexOf(scene);const future=this.shots.slice(i+1,i+3);return Promise.all(future.map(s=>this.ensure(s)));}
 trim(scenes){const keep=new Set(scenes.flatMap(s=>this.paths(s)));for(const [path] of [...this.last].sort((a,b)=>a[1]-b[1])){if(this.bytes<=this.budget)break;if(keep.has(path)||this.pending.has(path))continue;const im=this.images[path];if(im){this.bytes-=im.width*im.height*4;delete this.images[path];}this.last.delete(path);}}
 dispose(){this.images={};this.pending.clear();this.last.clear();this.bytes=0;}
}
class PerformanceManager{
 constructor(){this.samples=[];this.renders=[];this.last=0;this.fps=0;this.frameTime=0;this.longTasks=0;this.started=performance.now();if(typeof PerformanceObserver!=='undefined'){try{this.observer=new PerformanceObserver(list=>this.longTasks+=list.getEntries().length);this.observer.observe({type:'longtask',buffered:true});}catch{}}}
 frame(now,ms){if(this.last&&now-this.last<500){this.samples.push(now-this.last);if(this.samples.length>18000)this.samples.shift();}this.last=now;this.renders.push(ms);if(this.renders.length>18000)this.renders.shift();const recent=this.samples.slice(-60);this.frameTime=recent.reduce((a,b)=>a+b,0)/Math.max(1,recent.length);this.fps=this.frameTime?1000/this.frameTime:0;}
 report(){const sorted=[...this.samples].sort((a,b)=>a-b),pct=p=>sorted[Math.min(sorted.length-1,Math.floor(sorted.length*p))]||0,avg=this.samples.reduce((a,b)=>a+b,0)/Math.max(1,this.samples.length),tail=sorted.slice(-Math.max(1,Math.ceil(sorted.length*.01))),low=tail.reduce((a,b)=>a+b,0)/Math.max(1,tail.length);return {frames:this.samples.length,averageFPS:avg?1000/avg:0,onePercentLowFPS:low?1000/low:0,meanFrameMs:avg,p95FrameMs:pct(.95),p99FrameMs:pct(.99),meanRenderMs:this.renders.reduce((a,b)=>a+b,0)/Math.max(1,this.renders.length),longTasks:this.longTasks,heapBytes:performance.memory?.usedJSHeapSize||null};}
 dispose(){this.observer?.disconnect();}
}
const api={clamp,smooth,cubic,lerp,GEM_TIMES,gemsAt,TimelineManager,CameraManager,MotionPath,AssetManager,PerformanceManager};root.YEPCore=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
