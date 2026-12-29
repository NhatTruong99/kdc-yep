const $=id=>document.getElementById(id), stage=$('stage'), shots=JSON.parse(JSON.stringify(YEP.shots));
const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
let index=-1,t=0,run=false,prev=performance.now(),selected,drag
const chapters=['Ký ức','Khởi hành','Hồ Tràm','Phòng ban','Tham quan','Kick-off','Trường học','Hầm 85 – 86']
shots.forEach(s=>$('frame').add(new Option(s.id+'   ·   '+stamp(s.start)+'   '+chapters[s.board],s.id)))
function place(img,l){
  Object.assign(img.style,{left:l.x/19.2+'%',top:l.y/10.8+'%',width:l.width/19.2+'%',height:l.height/10.8+'%',zIndex:l.z,transform:l.flip?'scaleX(-1)':'none',clipPath:l.cropBottom?'inset(0 0 '+l.cropBottom*100/l.height+'% 0)':'none',display:l.hidden?'none':'block'})
}
function select(l){selected=l;for(let r of $('rows').children)r.classList.toggle('active',r.dataset.key===l.id);$('pos').textContent=l.id+'  ·  x '+l.x+'   y '+l.y}
function show(i){
 index=i;let s=shots[i];$('frame').selectedIndex=i;stage.replaceChildren();$('rows').replaceChildren();$('act').textContent=s.id+'  /  '+s.action;
 for(let l of s.layers){
   const img=new Image();img.alt=l.id;img.src=l.src;img.id='layer-'+l.id;img.draggable=false;place(img,l);stage.append(img)
   let row=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=!l.hidden;row.dataset.key=l.id;row.append(check,document.createTextNode(l.id));$('rows').prepend(row)
   row.onclick=e=>{if(e.target!==check)e.preventDefault();select(l)};check.onchange=()=>{l.hidden=!check.checked;place(img,l)}
 }
 if(!s.layers.length){selected=null;$('pos').textContent='Lớp động do engine.js điều khiển.';let link=document.createElement('a');link.href='index.html?t='+s.start;link.textContent='Xem chuyển động '+s.id;stage.append(link);return}
 select(s.layers.find(l=>l.group==='characters'||l.group==='vehicles')||s.layers.at(-1))
}
function update(){
 let i=shots.findIndex(s=>s.end>t);if(i<0)i=shots.length-1;if(i!==index)show(i)
 let s=shots[i];$('seek').value=t;$('num').textContent=stamp(t)+' / 5:00';$('sub').textContent=s.subtitle&&(!run||t>=s.voiceStart&&t<s.voiceEnd)?s.speaker+' · '+s.subtitle:''
}
function play(b){run=b;$('play').textContent=run?'Dừng':t>=300?'Phát lại':'Phát'}
function go(i){play(false);t=shots[Math.min(shots.length-1,Math.max(0,i))].start;update()}
$('prev').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1);$('frame').onchange=e=>go(e.target.selectedIndex);$('seek').oninput=e=>{play(false);t=+e.target.value;update()}
$('play').onclick=()=>{if(t>=300)t=0;play(!run);update()};$('reset').onclick=()=>{shots[index]=JSON.parse(JSON.stringify(YEP.shots[index]));show(index)}
stage.onpointerdown=e=>{if(!selected)return;play(false);stage.setPointerCapture(e.pointerId);drag=[selected.x,selected.y,e.clientX,e.clientY]}
stage.onpointermove=e=>{if(!drag)return;let l=selected;l.x=Math.round(drag[0]+(e.clientX-drag[2])*1920/stage.clientWidth);l.y=Math.round(drag[1]+(e.clientY-drag[3])*1080/stage.clientHeight);place($('layer-'+l.id),l);select(l)}
stage.onlostpointercapture=()=>drag=null
$('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...YEP,shots},null,2)],{type:'application/json'}));a.download='YEP-layout.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
document.onkeydown=e=>{if(e.target.matches('input,select'))return;if(e.code==='Space'){e.preventDefault();$('play').click()}if(e.code==='ArrowRight')go(index+1);if(e.code==='ArrowLeft')go(index-1)}
function tick(now){if(run){t=Math.min(300,t+(now-prev)/1000);if(t===300)play(false);update()}prev=now;requestAnimationFrame(tick)}update();requestAnimationFrame(tick)
