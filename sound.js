// Procedural environmental effects only; no music or remote audio services.
function makeSound(shots){
 let ctx,master,noise,wind,filter,engine,rumble,enabled=false,previous=null,running=false,sceneId='',voiceKey='',fileVoice=null,speed=1;
 const nodes=new Set(),speech=globalThis.speechSynthesis,channels={},settings=globalThis.YEPConfig?.audio||{};
 const lines=shots.flatMap(s=>(s.conversation||(!s.subtitle?[]:[{start:s.voiceStart,end:s.voiceEnd,text:s.subtitle}])).map((line,i)=>({...line,id:s.id+'-'+i})));
 const cues=[[32.7,'hit'],[36.3,'hit'],[45,'land'],[49,'door'],[53,'rush'],[58.6,'rush'],[63,'click'],[68.6,'click'],[80,'rush'],[89,'bell'],[154,'door'],[162,'crowd'],[169,'crowd'],[187,'crowd'],[198,'rush'],[204,'bell'],[226,'bell'],[238,'hit'],[252,'rush'],[287,'rush'],[289,'crowd']];
 for(let i=0;i<8;i++)cues.push([99+i*6.15,'step']);for(let i=0;i<6;i++)cues.push([255.9+i*4.5,'gem'],[280+i*.55,'gem']);
 function init(){
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return false;ctx=new Audio();master=ctx.createGain();master.gain.value=settings.master??.5;master.connect(ctx.destination);
  for(const key of ['voice','ambience','vehicle','footsteps','ui','effects']){const node=ctx.createGain();node.gain.value=settings[key]??.5;node.connect(master);channels[key]=node;}
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const data=noise.getChannelData(0);let seed=91;for(let i=0;i<data.length;i++){seed=(1664525*seed+1013904223)>>>0;data[i]=seed/2147483648-1;}
  const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;filter=ctx.createBiquadFilter();filter.type='lowpass';wind=ctx.createGain();wind.gain.value=0;src.connect(filter).connect(wind).connect(channels.ambience);src.start();
  engine=ctx.createOscillator();engine.type='triangle';rumble=ctx.createGain();rumble.gain.value=0;engine.connect(rumble).connect(channels.vehicle);engine.start();return true;
 }
 function cancel(){for(const node of nodes){try{node.stop();}catch{}node.disconnect();}nodes.clear();speech?.cancel();if(fileVoice){fileVoice.pause();fileVoice.src='';fileVoice=null;}voiceKey='';}
 function effect(type,t){
  const crowd=type==='crowd',step=type==='step',count=crowd?65:step?4:1;
  for(let i=0;i<count;i++){
   const start=ctx.currentTime+(crowd?i*.034:step?i*.29/speed:0),tone=type==='gem'||type==='bell',len=tone?.5:type==='rush'?.6:step?.09:crowd?.07:.2;
   const src=tone?ctx.createOscillator():ctx.createBufferSource(),gain=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner();
   if(tone){src.frequency.setValueAtTime(type==='gem'?980:690,start);src.frequency.exponentialRampToValueAtTime(type==='gem'?1450:675,start+len);}else src.buffer=noise;
   f.type='bandpass';f.frequency.value=step?230:crowd?720+(i%9)*130:type==='door'?160:type==='rush'?400:1450;
   gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(tone?.3:crowd?.38:.7,start+.01);gain.gain.exponentialRampToValueAtTime(.001,start+len);pan.pan.value=crowd?Math.sin(i*2)*.8:type==='gem'?Math.sin(t)*.5:0;
   src.connect(f).connect(gain).connect(pan).connect(channels[step?'footsteps':type==='click'?'ui':'effects']);nodes.add(src);src.onended=()=>{src.disconnect();f.disconnect();gain.disconnect();pan.disconnect();nodes.delete(src);};src.start(start,tone?0:(i*.073)%2);src.stop(start+len);
  }
 }
 function voice(line,t){
  if(!line||voiceKey===line.id)return;voiceKey=line.id;const slot=globalThis.YEPMedia?.voice.find(v=>v.id===line.id);
  if(slot?.src){fileVoice=new Audio(slot.src);fileVoice.currentTime=Math.max(0,t-line.start);fileVoice.playbackRate=speed;fileVoice.volume=clampVolume((settings.master??.5)*(settings.voice??1));fileVoice.play().catch(()=>{});return;}
  const voices=speech?.getVoices().filter(v=>/^vi/i.test(v.lang)&&v.localService);if(!voices?.length)return;
  const utterance=new SpeechSynthesisUtterance(line.text);utterance.lang='vi-VN';utterance.voice=voices[0];utterance.rate=Math.min(2,Math.max(1,line.text.split(' ').length/(3.7*(line.end-line.start)))*speed);speech.cancel();speech.speak(utterance);
 }
 function sync(t,run,options={}){
  if(!ctx||!enabled)return;const newSpeed=options.speed||1,scene=shots.find(s=>t<s.end)||shots.at(-1),seek=options.seek||previous!==null&&Math.abs(t-previous)>.4,newScene=scene.id!==sceneId;
  if(seek||newScene||speed!==newSpeed)cancel();speed=newSpeed;sceneId=scene.id;
  if(!run){if(running||seek){cancel();ctx.suspend().catch(()=>{});}running=false;previous=t;return;}
  const resumed=!running;running=true;if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const road=t>=50&&t<89||t>=192&&t<204||t>=231&&t<279,rain=t>=231&&t<252,tunnel=t>=252&&t<279,office=t>=96&&t<153,sea=t>=60&&t<75,now=ctx.currentTime;
  const speaking=lines.some(l=>t>=l.start&&t<l.end);channels.ambience.gain.setTargetAtTime((settings.ambience??.22)*(speaking?.5:1),now,.12);
  filter.frequency.setTargetAtTime(rain?4900:tunnel?440:road?590:sea?900:office?1300:1100,now,.2);wind.gain.setTargetAtTime(rain?.6:road?.55:sea?.35:.035,now,.2);rumble.gain.setTargetAtTime(road?.35:0,now,.22);engine.frequency.setTargetAtTime((tunnel?71:48)+8*Math.sin(t*.7),now,.15);
  if(!seek&&!resumed&&previous!==null)for(const [a,type] of cues)if(previous<a&&t>=a)effect(type,t);
  const line=lines.find(l=>t>=l.start&&t<l.end);if(line&&(resumed||!seek&&previous!==null&&previous<line.start))voice(line,t);
  if(!line&&voiceKey){speech?.cancel();fileVoice?.pause();voiceKey='';}if(fileVoice&&line&&Math.abs(fileVoice.currentTime-(t-line.start))>.35)fileVoice.currentTime=Math.max(0,t-line.start);
  previous=t;
 }
 function clampVolume(v){return Math.min(1,Math.max(0,v));}
 return {sync,get enabled(){return enabled;},get activeNodes(){return nodes.size;},get voiceSupported(){return !!speech?.getVoices().some(v=>/^vi/i.test(v.lang)&&v.localService);},toggle(){if(!ctx&&!init())return false;enabled=!enabled;if(enabled){previous=null;ctx.resume().catch(()=>{});}else{cancel();ctx.suspend().catch(()=>{});running=false;}return enabled;},dispose(){cancel();engine?.stop();ctx?.close().catch(()=>{});enabled=false;}};
}
