// A pre-edited offline score follows the show clock. Effects are synthesized on demand.
function makeSound(shots) {
 const settings=YEPConfig.audio, duration=shots.at(-1).end;
 const channels={}, nodes=new Set();
 const music=new Audio(settings.score);
 music.preload='auto';
 music.volume=settings.music;
 const opening=YEPEdit.opening;
 const cues=[
  [opening.pull[0],'rush'], [opening.settle,'soft'], [opening.pair[1],'shutter'],
  [opening.push[0],'rush'], [opening.morph[1],'soft'], [30.45,'impact'],
  [36.12,'pop'], [YEPEdit.toShow(YEPEdit.openingFlight.hit),'hit'],
  [YEPEdit.toShow(YEPEdit.openingFlight.landing),'land'], [46.3,'soft'], [52.85,'door'],
  [YEPEdit.toShow(58.84),'soft'], [YEPEdit.toShow(60.82),'shutter'],
  [YEPEdit.toShow(66.2),'shutter'], [YEPEdit.toShow(78),'soft'], [88.61,'bell'],
  [153.82,'door'], [162.15,'soft'], [169.52,'shutter'], [187.14,'crowd'],
  [198.38,'rush'], [204,'bell'], [226.25,'bell'], [238.31,'rush'],
  [239.45,'hit'], [251.42,'rush'], [284.92,'riser'], [288.11,'impact'],
  [288.78,'crowd'],
 ];
 for(const hit of YEPCore.GEM_TIMES)cues.push([YEPEdit.toShow(hit),'gem']);
 for(const start of [99,111.3,123.6,135.9,148.2])cues.push([YEPEdit.toShow(start),'step']);
 let ctx,noise,wind,filter,engine,rumble,enabled=false,running=false,previous=null,speed=1;
 let musicPlay=null;

 function init() {
  const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Context)return;
  ctx=new Context();
  const master=ctx.createGain();master.gain.value=settings.master;master.connect(ctx.destination);
  for(const key of ['ambience','vehicle','footsteps','ui','effects']){
   const gain=ctx.createGain();gain.gain.value=settings[key];gain.connect(master);channels[key]=gain;
  }
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const data=noise.getChannelData(0);
  let seed=91;
  for(let i=0;i<data.length;i++){seed=(1664525*seed+1013904223)>>>0;data[i]=seed/2147483648-1;}
  const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;
  filter=ctx.createBiquadFilter();filter.type='lowpass';
  wind=ctx.createGain();wind.gain.value=0;src.connect(filter).connect(wind).connect(channels.ambience);src.start();
  engine=ctx.createOscillator();engine.type='triangle';
  rumble=ctx.createGain();rumble.gain.value=0;engine.connect(rumble).connect(channels.vehicle);engine.start();
 }

 function clearEffects(){for(const node of nodes){node.stop();node.disconnect();}nodes.clear();}

 const effects={
  rush:{length:.63,start:280,end:1600,level:.48,attack:.24},
  riser:{length:2.1,start:260,end:3400,level:.50,attack:1.8},
  soft:{length:.29,start:230,end:118,level:.34},
  land:{length:.38,start:360,end:115,level:.45},
  hit:{length:.32,start:550,end:180,level:.49},
  impact:{length:.85,start:135,end:58,level:.46},
  shutter:{length:.069,start:2070,end:1320,level:.33},
  door:{length:.28,start:330,end:154,level:.34},
  pop:{length:.14,start:520,end:242,level:.28,tone:true},
  bell:{length:.43,start:685,end:675,level:.22,tone:true},
  gem:{length:.55,start:830,end:1244,level:.24,tone:true},
  step:{length:.095,start:255,end:155,level:.21},
  crowd:{length:.083,start:980,end:630,level:.21},
 };

 function effect(type,t) {
  const {length,start:from,end:to,level,attack=.012,tone}=effects[type];
  const crowd=type==='crowd',step=type==='step',shutter=type==='shutter';
  const count=crowd?48:step?3:shutter?2:1;
  for(let i=0;i<count;i++){
   const start=ctx.currentTime+i*(crowd?.035:step?.21:.046)/speed;
   const len=length/speed;
   const src=tone?ctx.createOscillator():ctx.createBufferSource();
   const gain=ctx.createGain(), band=ctx.createBiquadFilter(), pan=ctx.createStereoPanner();
   const factor=crowd?.65+(i%7)*.16:1;
   if(tone){
    src.type='sine';src.frequency.setValueAtTime(from,start);src.frequency.exponentialRampToValueAtTime(to,start+len);
    src.connect(gain);
   }else{
    src.buffer=noise;band.type='bandpass';band.Q.value=.7;
    band.frequency.setValueAtTime(from*factor,start);band.frequency.exponentialRampToValueAtTime(to*factor,start+len);
    src.connect(band).connect(gain);
   }
   gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(level,start+attack/speed);
   gain.gain.exponentialRampToValueAtTime(.001,start+len);
   pan.pan.value=crowd?Math.sin(i*2)*.74:type==='gem'?Math.sin(t)*.4:0;
   gain.connect(pan).connect(channels[step?'footsteps':shutter?'ui':'effects']);
   nodes.add(src);
   src.onended=()=>{src.disconnect();band.disconnect();gain.disconnect();pan.disconnect();nodes.delete(src);};
   if(tone)src.start(start);else src.start(start,(i*.073+t*.17)%1.25);
   src.stop(start+len);
  }
 }

 function syncMusic(time,run,seek) {
  music.playbackRate=speed;
  if(music.readyState>=1&&(seek||Math.abs(music.currentTime-time)>.24)){
   music.currentTime=Math.min(time,music.duration);
  }
  if(!run){if(!music.paused)music.pause();return;}
  if(music.paused&&!musicPlay&&!music.error){
   musicPlay=music.play().catch(()=>{}).finally(()=>{musicPlay=null;});
  }
 }

 function sync(time,run,options={}) {
  if(!enabled)return;
  const nextSpeed=options.speed||1;
  const seek=options.seek||nextSpeed!==speed||previous!==null&&Math.abs(time-previous)>.4;
  speed=nextSpeed;
  run=run&&time<duration;
  syncMusic(time,run,seek||run!==running);
  if(ctx){
   if(seek||running&&!run)clearEffects();
   if(run){
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const t=YEPEdit.toSource(time),now=ctx.currentTime;
    const road=(t>=51.85&&t<84)||(t>=194.65&&t<204)||(t>=231&&t<279);
    const rain=t>=231&&t<252, tunnel=t>=252&&t<279, coast=t>=56.4&&t<80;
    filter.frequency.setTargetAtTime(rain?4350:tunnel?420:coast?860:road?630:1150,now,.19);
    wind.gain.setTargetAtTime(rain?.55:coast?.30:road?.37:.018,now,.15);
    rumble.gain.setTargetAtTime(road?.28:0,now,.21);
    engine.frequency.setTargetAtTime((tunnel?62:48)+4*Math.sin(t*.7),now,.17);
    if(running&&!seek&&previous!==null)for(const [at,type] of cues)if(previous<at&&time>=at)effect(type,time);
   } else if(ctx.state==='running')ctx.suspend().catch(()=>{});
  }
  running=run;previous=time;
 }

 return {
  sync,
  get enabled(){return enabled;},
  get activeNodes(){return nodes.size;},
  get voiceSupported(){return false;},
  get music(){return music;},
  toggle(){
   enabled=!enabled;
   if(enabled){if(!ctx)init();previous=null;ctx?.resume().catch(()=>{});}
   else{clearEffects();music.pause();ctx?.suspend().catch(()=>{});running=false;}
   return enabled;
  },
  dispose(){enabled=false;clearEffects();music.pause();music.removeAttribute('src');music.load();engine?.stop();ctx?.close().catch(()=>{});},
 };
}
