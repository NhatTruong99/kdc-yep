// Live, non-musical sound design. No network requests.
function makeSound(shots){
 let ctx,master,wind,filter,engine,rumble,buffer,previous=-1,enabled=false
 const speech=window.speechSynthesis
 const lines=shots.flatMap(s=>s.conversation||(!s.subtitle?[]:[{start:s.voiceStart,end:s.voiceEnd,text:s.subtitle}]))
 const cues=[[30,'hit'],[36,'hit'],[49,'door'],[53,'rush'],[58.6,'rush'],[63,'click'],[68.6,'click'],[80,'rush'],[89,'bell'],[154,'door'],[162,'crowd'],[169,'crowd'],[187,'crowd'],[198,'rush'],[204,'bell'],[226,'bell'],[238,'hit'],[252,'rush'],[287,'rush'],[289,'crowd']]
 for(let i=0;i<8;i++)cues.push([99+i*6.15,'step'])
 for(let i=0;i<6;i++)cues.push([255.9+i*4.5,'gem'],[280+i*.55,'gem'])
 function init(){
 ctx=new AudioContext();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination)
 buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let d=buffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 let src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;filter=ctx.createBiquadFilter();filter.type='lowpass'
 wind=ctx.createGain();wind.gain.value=0;src.connect(filter).connect(wind).connect(master);src.start()
 engine=ctx.createOscillator();engine.type='triangle';rumble=ctx.createGain();rumble.gain.value=0;engine.connect(rumble).connect(master);engine.start()
 }
 function effect(type){
 let crowd=type==='crowd',step=type==='step',count=crowd?145:step?5:1
 for(let i=0;i<count;i++){
 let start=ctx.currentTime+(crowd?Math.random()*2.7:step?i*.29:0)
 let tone=type==='gem'||type==='bell',len=tone?.64:type==='rush'?.67:step?.1:crowd?.075:type==='click'?.038:.21
 let src=tone?ctx.createOscillator():ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter()
 if(tone){src.frequency.value=type==='gem'?950:690;src.frequency.exponentialRampToValueAtTime(type==='gem'?1570:675,start+len)}
 else src.buffer=buffer
 f.type='bandpass';f.frequency.value=step?230:crowd?720+Math.random()*1240:type==='door'?160:type==='rush'?400:1450
 g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(tone?.16:crowd?.18:.39,start+len*.1);g.gain.exponentialRampToValueAtTime(.001,start+len)
 src.connect(f).connect(g).connect(master);src.start(start,tone?0:Math.random());src.stop(start+len)
 }
 }
 function sync(t,run){
 if(!enabled||!ctx)return
 if(!run){speech?.cancel();ctx.suspend();previous=t-.02;return}
 if(ctx.state==='suspended')ctx.resume()
 let road=t>=50&&t<89||t>=192&&t<204||t>=231&&t<279,rain=t>=231&&t<252
 let now=ctx.currentTime
 filter.frequency.setTargetAtTime(rain?4900:road?590:1200,now,.17)
 wind.gain.setTargetAtTime(rain?.135:road?.17:.022,now,.17)
 rumble.gain.setTargetAtTime(road?.12:0,now,.24)
 engine.frequency.setTargetAtTime(47+9*Math.sin(t*2)+(t>231?33:0),now,.11)
 if(Math.abs(t-previous)>1){speech?.cancel();previous=t-.04}
 for(let [a,k] of cues)if(previous<a&&t>=a)effect(k)
 if(speech)for(let a of lines)if(previous<a.start&&t>=a.start){
 let voices=speech.getVoices().filter(v=>/^vi/i.test(v.lang))
 if(!voices.length)break
 const u=new SpeechSynthesisUtterance(a.text);u.lang='vi-VN';u.voice=voices[lines.indexOf(a)%voices.length]
 u.rate=Math.min(1.6,Math.max(1,a.text.split(' ').length/(3.7*(a.end-a.start))));speech.cancel();speech.speak(u)
 }
 previous=t
 }
 return {sync,toggle(){if(!ctx)init();enabled=!enabled;if(enabled){ctx.resume();previous=-1}else{ctx.suspend();speech?.cancel()}return enabled}}
}
