'use strict';
const $=id=>document.getElementById(id),query=new URLSearchParams(location.search),duration=YEP.duration;
const sourceShots=YEP.shots.map(s=>({...s,action:s.id==='F31'?s.action.replace('12 đồng nghiệp','9 đồng nghiệp'):s.action,subtitle:YEPMedia.subtitles?.[s.id]??s.subtitle}));
const shots=YEPEdit.presentationShots(sourceShots);
const {TimelineManager,AssetManager,PerformanceManager,clamp}=YEPCore;
const player=new TimelineManager(shots,duration),images={},assets=new AssetManager(shots,images),metrics=new PerformanceManager(),stage=$('theater'),canvas=$('screen'),ctx=canvas.getContext('2d',{alpha:true});
player.setSpeed($('speed').value);
const drawFrame=createFilm(ctx,images,sourceShots),transition=new YEPVisual.TransitionManager(ctx),sound=makeSound(shots),chapters=YEPConfig.chapters;
const draw=(time,show,gems)=>drawFrame(YEPEdit.toSource(time),show,gems,time);
const debug=query.get('debug')==='true',stamp=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
let ready=false,started=false,dirty=true,last=0,lastScene='',chapterIndex=-1,holding=0,buffering=false,seekVersion=0,wasPlaying=false,idleTimer,toastTimer,lastHud=0,lastDebug=0,wakeLock,mode='explore',recapVideo=null;
const chapterButtons=chapters.map(ch=>{const b=document.createElement('button');b.textContent=ch.title;b.title=ch.caption;b.onclick=()=>go(shots.find(s=>s.id===ch.id).start);$('chapters').append(b);return b;});
shots.forEach(s=>$('scene').add(new Option(`${s.id} · ${stamp(s.start)} · ${s.action}`,s.id)));
assets.onProgress=n=>{$('loading').value=Math.min(99,n/Math.max(1,assets.paths(player.scene).length)*100);};
const setText=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text;};
function toast(message){setText('toast',message);$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3400);}
function wake(){stage.classList.remove('hide-chrome');clearTimeout(idleTimer);if(started&&player.playing&&mode==='auto'&&$('options').hidden&&!debug)idleTimer=setTimeout(()=>stage.classList.add('hide-chrome'),2600);}
async function lockScreen(){try{if('wakeLock' in navigator&&!wakeLock)wakeLock=await navigator.wakeLock.request('screen');wakeLock?.addEventListener('release',()=>wakeLock=null);}catch{}}
function setMode(next){mode=next;player.mode=next==='auto'?'presentation':'explore';setText('mode',mode==='auto'?'▷ Tự chạy':'↔ Khám phá');setText('hint',mode==='auto'?'Hành trình tự động':'↕ Cuộn hoặc giữ ← → để khám phá');if(mode==='explore')player.pause();stage.dataset.mode=mode;dirty=true;wake();}
function play(run){if(!started)return;if(run)player.play();else player.pause();syncSound(true);syncMedia(true);dirty=true;wake();if(run)lockScreen();}
function syncSound(seek=false){sound.sync(player.time,player.playing&&!buffering&&!document.hidden,{speed:player.speed,seek});}
const sceneReady=scene=>assets.ready(scene)&&YEPWebGL.ready(scene.id);
const loadScene=scene=>Promise.all([assets.ensure(scene),YEPWebGL.prepare(scene.id)]);
const nextScenes=scene=>shots.slice(shots.indexOf(scene)+1,shots.indexOf(scene)+3);
const trimAssets=()=>assets.trim([player.scene,...nextScenes(player.scene)]);
const sameSet=[['F01','F02','F03','F04','F05','F06','F07'],shots.filter(s=>s.renderer==='building').map(s=>s.id),['F37','F38'],['F30','F31','F32','F33'],['F11A','F12','F13','F14','F15']];
const cutDuration=(from,to)=>to==='F48'?.34:to==='F42'||to==='F09'?.32:from==='F40'?.46:.42;
const continuousCut=(before,after)=>sameSet.some(ids=>ids.includes(before)&&ids.includes(after))||YEPWebGL.continuous(before,after)||
 ((before==='F07'&&after==='F08')||(before==='F08'&&after==='F09'))&&
 ['kdi','kdc'].every(name=>YEPFilmStats.characters.has('F08_land_'+name)&&
  YEPFilmStats.characters.has('F06-F07_highfive_'+name));
function prefetch(scene){
 trimAssets();
 nextScenes(scene).forEach(shot=>YEPWebGL.prepare(shot.id));
 return assets.prefetch(scene).then(trimAssets);
}
YEPWebGL.onInvalidate=()=>{dirty=true;};
async function ensureScene(scene){if(sceneReady(scene))return;const version=++seekVersion;buffering=true;syncSound();syncMedia();$('buffer').hidden=false;await loadScene(scene);if(version!==seekVersion)return;buffering=false;$('buffer').hidden=true;last=performance.now();dirty=true;}
function go(time,{pause=false}={}){player.seek(time);if(pause)player.pause();transition.cutTime=-10;transition.lastScene='';transition.previousTime=-1e6;dirty=true;if(sceneReady(player.scene)){seekVersion++;buffering=false;$('buffer').hidden=true;}else ensureScene(player.scene);syncSound(true);syncMedia(true);wake();}
function travel(delta){if(!started)return;if(mode!=='explore')setMode('explore');player.travel(delta);sound.sync(player.time,false,{seek:true});dirty=true;wake();}
function hud(now){if(now-lastHud<90&&!dirty)return;lastHud=now;$('seek').value=player.time;const pct=player.time/duration*100;setText('percent',Math.round(pct)+'%');const clock=stamp(player.time)+' <small>/ 05:00</small>';if($('clock').innerHTML!==clock)$('clock').innerHTML=clock;setText('play',player.playing?'Ⅱ':player.time>=duration?'↺':'▶');$('play').setAttribute('aria-label',player.playing?'Tạm dừng':'Phát hành trình');$('back').disabled=player.time<=.001;$('forward').disabled=player.time>=duration;const index=chapters.findLastIndex(ch=>player.time>=shots.find(s=>s.id===ch.id).start);if(index!==chapterIndex){chapterIndex=index;chapterButtons.forEach((b,i)=>{b.classList.toggle('passed',i<index);if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});setText('chapter-number',String(index+1).padStart(2,'0')+' / 09');setText('chapter-name',chapters[index]?.title||'');}if(debug&&now-lastDebug>400){lastDebug=now;const a=YEPFilmStats,gl=YEPWebGL.active?YEPWebGL.info:null;setText('debug-scene',player.scene.id);setText('stats',`Time ${player.time.toFixed(3)} / 300 · ${player.speed}×\nFPS ${metrics.fps.toFixed(1)} · ${metrics.frameTime.toFixed(2)} ms\nRenderer ${gl?.backend || 'Canvas 2D'} ? Query ${YEPWebGL.requested}\nSprites ${a.characters.count} · Draw calls ${gl?.drawCalls||'Canvas: N/A'}\nAssets ${assets.loaded} · Pending ${assets.pending.size}\nImage cache ${(assets.bytes/1048576).toFixed(1)} MiB\nFailed: ${[...assets.failed].join(', ')||'0'}\nCamera ${JSON.stringify(gl?.camera||a.camera)}\nGems ${player.gems.filter(Boolean).length}/6\n${YEPWebGL.error||''}`);}}
function syncMedia(force=false){
 if(!recapVideo||recapVideo.readyState<1)return;
 const active=player.time<10&&player.time<recapVideo.duration;
 const position=Math.max(0,Math.min(player.time,9.96,recapVideo.duration-.04));
 if(force||Math.abs(recapVideo.currentTime-position)>(active?.22:.06))recapVideo.currentTime=position;
 recapVideo.playbackRate=player.speed;
 if(started&&active&&player.playing&&!buffering&&!document.hidden){if(recapVideo.paused)recapVideo.play().catch(()=>{});}
 else recapVideo.pause();
}
function tick(now){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;const startTime=performance.now();if(ready&&started){let changed=dirty;if(!buffering&&!document.hidden){adaptQuality(dt);const previous=player.time;if(holding){travel(holding*dt*14);player.time=player.target;}else player.update(dt);changed||=Math.abs(previous-player.time)>.00001;const scene=player.scene;if(!sceneReady(scene)){ensureScene(scene);changed=false;}if(changed&&sceneReady(scene)){
 if(scene.id!==lastScene)transition.duration=cutDuration(lastScene,scene.id);
 transition.before(scene,player.time,continuousCut(lastScene,scene.id));draw(player.time,$('cc').getAttribute('aria-pressed')==='true',player.gems);transition.after(player.time);
 if(scene.id!==lastScene){lastScene=scene.id;$('scene').value=scene.id;setText('aria-scene',scene.action);setText('layer-list',(scene.layers.length?scene.layers.map(l=>`${l.z} · ${l.group} · ${l.id}`).join('\n'):'Renderer: '+scene.renderer));$('layer-list').style.whiteSpace='pre-line';prefetch(scene);}
 dirty=false;syncMedia();}
 syncSound();hud(now);
 }metrics.frame(now,performance.now()-startTime);}
 requestAnimationFrame(tick);}
async function start(next,{audio=true,fullscreen=false}={}){if(!ready)return;started=true;stage.classList.remove('gate-open');$('gate').hidden=true;setMode(next);if(next==='auto')player.play();if(audio&&!sound.enabled)toggleSound();if(fullscreen)await full();lockScreen();dirty=true;wake();}
function toggleSound(){const on=sound.toggle();$('audio').setAttribute('aria-pressed',on);$('audio').setAttribute('aria-label',on?'Tắt tiếng':'Bật tiếng');$('audio').title=on?'Tắt tiếng (M)':'Bật tiếng (M)';setText('audio',on?'◖':'◌');syncSound(true);}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen();}catch{toast('Trình duyệt chưa cho phép toàn màn hình. Có thể dùng F11.');}wake();}
let slowFrames=0,fastFrames=0,cooldown=0;
const levels=Object.keys(YEPConfig.quality);
function adaptQuality(dt){
 if($('quality').value!=='auto'||!player.playing||!YEPWebGL.active||!dt)return;
 if(cooldown>0){cooldown-=dt;return;}
 slowFrames=dt>.032?slowFrames+1:Math.max(0,slowFrames-1);
 fastFrames=dt<.019?fastFrames+1:Math.max(0,fastFrames-3);
 const i=levels.indexOf(stage.dataset.quality);
 if(slowFrames>=16&&i>0)quality(levels[i-1]);
 else if(fastFrames>=180&&i<levels.length-1){
  // Leave enough playback time for a higher resolution to pay for re-uploading maps.
  const end=YEPWebGL.info?.world==='tunnel'?288:player.scene.end;
  if(end-player.time>4)quality(levels[i+1]);
 }
}
function quality(value){
 slowFrames=fastFrames=0;cooldown=1.25;
 const preset=value==='auto'?(innerWidth<1000?'medium':'high'):value,q=YEPConfig.quality[preset];canvas.width=q.width;canvas.height=Math.round(q.width*9/16);globalThis.YEPParticleCount=q.particles;YEPWebGL.quality(preset);dirty=true;stage.dataset.quality=preset;}
$('start-auto').onclick=()=>start('auto',{fullscreen:query.get('mode')==='presentation'});$('start-explore').onclick=()=>start('explore');$('play').onclick=()=>{if(!player.playing&&mode!=='auto')setMode('auto');play(!player.playing);};
$('mode').onclick=()=>{if(mode==='explore'){setMode('auto');play(true);}else setMode('explore');};
$('audio').onclick=toggleSound;$('cc').onclick=()=>{$('cc').setAttribute('aria-pressed',$('cc').getAttribute('aria-pressed')!=='true');dirty=true;wake();};$('full').onclick=full;
$('scene').onchange=()=>go(shots.find(s=>s.id===$('scene').value).start);$('seek').oninput=()=>go(+$('seek').value,{pause:true});
$('speed').onchange=()=>{player.setSpeed($('speed').value);syncSound(true);syncMedia(true);};$('quality').onchange=()=>quality($('quality').value);
$('settings').onclick=()=>{$('options').hidden=!$('options').hidden;$('settings').setAttribute('aria-expanded',!$('options').hidden);wake();};$('close-options').onclick=()=>{$('options').hidden=true;$('settings').setAttribute('aria-expanded','false');wake();};
$('restart').onclick=()=>{go(0);setMode('auto');play(true);$('options').hidden=true;};$('present').onclick=()=>{setMode('auto');play(true);$('options').hidden=true;full();};
$('frame-back').onclick=()=>go(player.time-1/60,{pause:true});$('frame-next').onclick=()=>go(player.time+1/60,{pause:true});$('bounds').onclick=()=>{globalThis.YEPDebugBounds=!globalThis.YEPDebugBounds;$('bounds').setAttribute('aria-pressed',globalThis.YEPDebugBounds);dirty=true;};
$('export-stats').onclick=()=>{const blob=new Blob([JSON.stringify({...metrics.report(),imageCacheBytes:assets.bytes,webgl:YEPWebGL.info},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='yep-v7-performance.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
for(const [id,direction] of [['back',-1],['forward',1]]){const b=$(id);b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);holding=direction;travel(direction*.6);};b.onpointerup=()=>{holding=0;};b.onpointercancel=()=>holding=0;b.onlostpointercapture=()=>holding=0;b.onclick=e=>{if(e.detail===0)travel(direction*2);};}
stage.addEventListener('wheel',e=>{if(!started||!$('options').hidden||e.target.closest('#debug'))return;e.preventDefault();travel(clamp((e.deltaY||e.deltaX)*(e.deltaMode===1?.17:.009),-3.2,3.2));},{passive:false});
let touch=null;canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){touch={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}});canvas.addEventListener('pointermove',e=>{if(!touch)return;travel((touch.x-e.clientX+touch.y-e.clientY)*.025);touch={x:e.clientX,y:e.clientY};});canvas.addEventListener('pointerup',()=>touch=null);canvas.addEventListener('pointercancel',()=>touch=null);
document.addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea,button')||!ready)return;if(e.code==='Escape'){$('options').hidden=true;$('settings').setAttribute('aria-expanded','false');}if(!started){if(e.code==='Enter')start('auto');return;}if(e.code==='Space'){e.preventDefault();$('play').click();}if(['ArrowRight','ArrowDown','KeyD','ArrowLeft','ArrowUp','KeyA'].includes(e.code)){e.preventDefault();const dir=['ArrowRight','ArrowDown','KeyD'].includes(e.code)?1:-1;if(e.shiftKey){const index=shots.indexOf(player.scene);go(shots[clamp(index+dir,0,shots.length-1)].start);}else travel(dir*.8);}if(e.code==='Home')go(0);if(e.code==='End')go(300,{pause:true});if(e.code==='KeyF')full();if(e.code==='KeyM')toggleSound();if(e.code==='KeyC')$('cc').click();});
stage.addEventListener('pointermove',wake);stage.addEventListener('pointerdown',wake);document.addEventListener('fullscreenchange',()=>{$('full').setAttribute('aria-label',document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình');wake();});window.addEventListener('blur',()=>{holding=0;touch=null;});
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){wasPlaying=player.playing;player.pause();holding=0;touch=null;}else{if(wasPlaying){player.play();lockScreen();}dirty=true;}syncSound(true);syncMedia(true);});
window.addEventListener('resize',()=>{if($('quality').value==='auto')quality('auto');dirty=true;});
window.addEventListener('pagehide',event=>{if(!event.persisted){sound.dispose();YEPWebGL.dispose();metrics.dispose();}wakeLock?.release().catch(()=>{});});
async function boot(){
 quality('auto');$('debug').hidden=!debug;
 if(query.has('scene'))player.jump(query.get('scene'));if(query.has('t'))player.seek(query.get('t'));
 const media=YEPMedia;
 if(media.opening.video){
  recapVideo=document.createElement('video');recapVideo.defaultMuted=true;recapVideo.muted=true;recapVideo.playsInline=true;recapVideo.preload='auto';
  globalThis.YEPVideo=recapVideo;
  recapVideo.onloadedmetadata=()=>syncMedia(true);
  recapVideo.onseeked=recapVideo.onloadeddata=()=>{dirty=true;};
  recapVideo.onerror=()=>{recapVideo=null;globalThis.YEPVideo=null;dirty=true;};
  recapVideo.src=media.opening.video;
 }
 const fonts=[500,600,800].map(weight=>document.fonts.load(`${weight} 48px "Be Vietnam Pro"`,'Hành trình · Đoàn kết'));
 await Promise.all([loadScene(player.scene), ...fonts.map(font=>font.catch(()=>{}))]);
 ready=true;$('status').hidden=true;stage.classList.remove('loading');stage.classList.add('gate-open');draw(player.time,true,player.gems);dirty=true;
 if(debug||query.has('scene')||query.has('t')||query.get('autoplay')==='1'){await start(query.get('mode')==='explore'?'explore':'auto',{audio:false});if(query.get('pause')==='1')player.pause();}
 else{prefetch(player.scene);if(query.get('mode')==='presentation')setText('start-auto','Bắt đầu trình chiếu ↗');}
 requestAnimationFrame(tick);
}
globalThis.YEPApp={player,assets,metrics,snapshot:()=>YEPWebGL.snapshot(canvas),seek:go,start,play,setMode,get ready(){return ready;},get buffering(){return buffering;},get started(){return started;},sound};
if(query.get('capture')==='1'){
 const frame=document.createElement('canvas'),cut=new YEPVisual.TransitionManager(ctx);
 let preparedCut='';
 YEPApp.capture=async(time,mime='image/png')=>{
  player.pause();player.seek(time);
  const scene=player.scene,previous=shots[shots.indexOf(scene)-1];
  cut.duration=cutDuration(previous?.id,scene.id);
  const crossing=previous&&time-scene.start<cut.duration;
  await Promise.all([loadScene(scene),crossing&&loadScene(previous),YEPWebGL.resizing]);
  if(crossing&&!continuousCut(previous.id,scene.id)){
   if(preparedCut!==scene.id){
    const before=scene.start-.001;
    draw(before,true,YEPCore.gemsAt(before));
    YEPWebGL.snapshot(canvas,cut.cache,true);
    preparedCut=scene.id;
   }
   cut.cutTime=scene.start;
  }else cut.cutTime=-10;
  draw(player.time,true,player.gems);cut.after(player.time);
  return {data:YEPWebGL.snapshot(canvas,frame,true).toDataURL(mime,.95),scene:scene.id,info:YEPWebGL.info,error:YEPWebGL.error};
 };
}
boot().catch(error=>{console.error(error);setText('message','Không thể mở hành trình. Vui lòng kiểm tra các file cục bộ.');});
