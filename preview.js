'use strict'
const $=id=>document.getElementById(id)
const {shots,assets,duration}=YEP, images={}, stage=$('theater')
const stamp=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')
const scene=$('scene'), seek=$('seek'), query=new URLSearchParams(location.search)
const labels=['Ký ức','Khởi hành','Hồ Tràm','Văn phòng','Tham quan','Kick-off','Trường học','Hầm 85 – 86']
let time=Math.min(duration,Math.max(0,Number(query.get('t'))||0)), index=-1, playing=false, cc=true, previous=0, idle, ready=false
const mixSound=makeSound(shots)
$('audio').onclick=()=>{const on=mixSound.toggle();$('audio').textContent=on?'Tắt tiếng':'Bật tiếng';$('audio').setAttribute('aria-pressed',on);mixSound.sync(time,playing)}
const draw=createFilm($('screen').getContext('2d',{alpha:false}),images,shots)
shots.forEach(s=>scene.add(new Option(s.id+'  ·  '+stamp(s.start)+'  '+(s.conversation&&s.id!=='F40'?s.action:s.id==='F11A'?'Cổng Hồ Tràm':labels[s.board]),s.id)))
function show(){
 if(!ready)return
 const s=draw(time,cc)
 mixSound.sync(time,playing)
 if(shots[index]!==s){index=shots.indexOf(s);scene.selectedIndex=index}
 seek.value=time
 $('clock').textContent=stamp(time)+' / '+stamp(duration)
}
function wake(){
 stage.classList.remove('hide'); clearTimeout(idle)
 if(playing)idle=setTimeout(()=>stage.classList.add('hide'),2100)
}
function play(run){
 playing=run
 if(playing&&time>=duration)time=0
 previous=performance.now()
 $('play').textContent=playing?'Dừng':time>=duration?'Phát lại':'Phát'
 wake();show()
}
function jump(n,run=playing){time=shots[Math.min(shots.length-1,Math.max(0,n))].start;play(run)}
function tick(now){
 if(playing&&now>previous){time=Math.min(duration,time+(now-previous)/1000);if(time===duration)play(false);else show()}
 previous=now;requestAnimationFrame(tick)
}
$('play').onclick=$('screen').onclick=()=>play(!playing)
$('prev').onclick=()=>jump(index-1)
$('next').onclick=()=>jump(index+1)
scene.onchange=()=>jump(scene.selectedIndex)
seek.oninput=()=>{time=Number(seek.value);play(false)}
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>jump(shots.findIndex(s=>s.id===b.dataset.id),true))
$('cc').onclick=()=>{cc=!cc;$('cc').setAttribute('aria-pressed',cc);$('cc').textContent=cc?'CC ✓':'CC';show()}
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else if(stage.requestFullscreen)await stage.requestFullscreen()}
document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'Thu nhỏ':'Toàn màn hình';wake()}
stage.onpointermove=stage.onpointerdown=wake
document.onkeydown=e=>{
 if(e.target.matches('select,input')||!ready)return
 if(e.code==='Space'){e.preventDefault();play(!playing)}
 if(e.code==='ArrowRight')jump(index+1)
 if(e.code==='ArrowLeft')jump(index-1)
 if(e.code==='KeyF')$('full').click()
}
document.onvisibilitychange=()=>{previous=performance.now()}
async function boot(){
 let i=0,done=0
 $('loading').max=assets.length
 async function worker(){
  while(i<assets.length){
   const path=assets[i++],im=new Image()
   await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(Error(path));im.src=path})
   images[path]=im;$('loading').value=++done
  }
 }
 await Promise.all(Array.from({length:5},worker))
 ready=true;play(query.get('pause')!=='1');$('status').hidden=true;requestAnimationFrame(tick)
}
boot().catch(e=>{$('message').textContent='Không tải được '+e.message+'. Hãy giải nén đầy đủ thư mục.';console.error(e)})
