const {test}=require('node:test'),assert=require('node:assert/strict');
const {TimelineManager,MotionPath,CameraManager}=require('../src/core.js'),{shots}=require('../timeline.json');
require('../config/edit.js');
test('editorial clocks preserve every cut and keep all dialogue inside its scene',()=>{
 const edited=YEPEdit.presentationShots(shots),player=new TimelineManager(edited);
 assert.equal(edited.length,49);assert.equal(edited.at(-1).end,300);assert.equal(edited[0].end,10);
 for(const [i,shot] of edited.entries()){
  assert.equal(shot.start,edited[i-1]?.end??0);
  assert.equal(player.seek(shot.start).id,shots[i].id);
  assert(Math.abs(YEPEdit.toSource(shot.start)-shots[i].start)<1e-8);
  if(shot.subtitle)assert(shot.captionStart>=shot.start&&shot.captionEnd<=shot.end&&shot.captionEnd>shot.captionStart);
  for(const line of shot.conversation||[])assert(line.start>=shot.start&&line.end<=shot.end&&line.end>line.start);
 }
 for(const id of ['F11A','F14']){
  const shot=shots.find(s=>s.id===id),rate=YEPEdit.sourceRate(shot.start+.01);
  assert(rate>=.65&&rate<=.8);
 }
 for(let t=0;t<=300;t+=.017)assert(Math.abs(YEPEdit.toSource(YEPEdit.toShow(t))-t)<1e-8);
});
test('all scene boundaries and reverse seeks restore the scene deterministically',()=>{const p=new TimelineManager(shots);for(const s of [...shots,...shots.toReversed()]){p.seek(s.start);assert.equal(p.scene.id,s.id);p.seek(s.end-.0001);assert.equal(p.scene.id,s.id);}p.seek(300);assert.equal(p.scene.id,'F48');});
test('300-second playback stops on the final screen without looping',()=>{const p=new TimelineManager(shots);p.play();for(let i=0;i<18002;i++)p.update(1/60);assert.equal(p.time,300);assert.equal(p.playing,false);p.update(1);assert.equal(p.time,300);});
test('same elapsed time at 30/60/144 FPS gives equivalent timeline',()=>{const values=[30,60,144].map(fps=>{const p=new TimelineManager(shots);p.play();for(let i=0;i<fps*290;i++)p.update(1/fps);return p.time;});values.forEach(v=>assert(Math.abs(v-290)<.00001));});
test('pause, speed, restart and six collectibles survive arbitrary seeks',()=>{const p=new TimelineManager(shots);p.play();p.setSpeed(2);p.update(.1);assert.equal(p.time,.2);p.pause();p.mode='presentation';p.update(.1);assert.equal(p.time,.2);p.seek(279);assert.equal(p.gems.filter(Boolean).length,6);p.seek(260);assert.equal(p.gems.filter(Boolean).length,1);p.seek(300);p.play();assert.equal(p.time,0);});
test('hidden-tab delay is bounded and interactive travel stays inside story',()=>{const p=new TimelineManager(shots);p.play();p.update(60);assert.equal(p.time,.1);p.travel(900);p.update(.1);assert(p.time<=300);p.seek(-9);assert.equal(p.time,0);p.seek(Infinity);assert.equal(p.time,300);});
test('navigation position, distance and facing derive only from absolute time',()=>{const path=new MotionPath([{t:0,x:0,y:0},{t:2,x:100,y:0},{t:3,x:100,y:0},{t:5,x:50,y:100}]);assert.deepEqual(path.sample(1),path.sample(1));assert.equal(path.sample(2.5).moving,false);assert.equal(path.sample(4).left,true);assert(path.sample(4).distance>100);assert.equal(path.sample(5).moving,false);});
test('camera fits actual room bounds and uses continuous keyframes',()=>{const c=new CameraManager();assert(c.fit({w:526,h:180})>2);const keys=[{t:0,x:960,y:540,zoom:1},{t:2,x:620,y:240,zoom:2.4}];const a=c.sample(keys,.999),b=c.sample(keys,1.001);assert(Math.abs(a.x-b.x)<2);assert.equal(c.sample(keys,2).zoom,2.4);});
test('three identities normalize visible standing bounds to the same foot anchor',()=>{global.YEPCore=require('../src/core.js');require('../config/experience.js');require('../config/characters.js');require('../src/visual.js');const drawn=[],ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},translate(x,y){this.anchor=[x,y];},scale(){},drawImage(...args){drawn.push({args,anchor:this.anchor});}};const images=Object.fromEntries(['kdi','kdc','stem'].map(name=>['characters/'+name+'.png',{width:512,height:512}]));const renderer=new YEPVisual.CharacterController(ctx,images);['kdi','kdc','stem'].forEach((name,i)=>renderer.draw('characters/'+name+'.png',300+i*200,850,240,0,'still'));for(const d of drawn){assert.equal(d.args.at(-1),240);assert.equal(d.args.at(-3),-240);assert.equal(d.anchor[1],850);}});
test('visitors remain inside the building corridor and separate at room stops',()=>{const rooms=[[0,0],[0,1],[1,1],[1,0],[2,1],[2,0],[3,0],[3,1]].map(([row,col],i)=>({row,col,x:col?1182:280,y:[270,462,654,846][row],w:col?481:526,shot:shots.find(s=>s.id==='F'+(19+i))}));const nav=new YEPVisual.BuildingNavigation(rooms);for(let t=98;t<153;t+=.05)for(let j=0;j<3;j++){const p=nav.sample(t,j);assert(p.x>=808&&p.x<=1182);assert(p.y>=267&&p.y<=846);}for(const r of rooms){const a=nav.sample(r.shot.start+3,0),b=nav.sample(r.shot.start+3,1),c=nav.sample(r.shot.start+3,2);assert(Math.abs(a.x-b.x)>30);assert(Math.abs(b.x-c.x)>30);}});

test('visitors descend three flights continuously and wait at all eight doors',()=>{
 global.YEPCore=require('../src/core.js');
 require('../src/visual.js');
 const rooms=[0,1,1,0,1,0,0,1].map((col,i)=>({
  row:Math.floor(i/2),col,shot:shots.find(s=>s.id==='F'+(19+i))
 }));
 const nav=new YEPVisual.BuildingNavigation(rooms);
 for(let j=0;j<3;j++){
  let previous=nav.sample(97,j),flights=0;
  for(let frame=1;frame<=56*60;frame++){
   const p=nav.sample(97+frame/60,j);
   assert(p.y>=previous.y-1e-6);
   assert(Math.hypot(p.x-previous.x,p.y-previous.y)<6,'unexpected jump at '+frame);
   if(p.stairs&&!previous.stairs)flights++;
   if(p.stairs)assert(p.x>=nav.stair.bottom&&p.x<=nav.stair.top);
   previous=p;
  }
  assert.equal(flights,3);
  for(const r of rooms){
   const p=nav.sample(r.shot.start+3,j);
   assert.equal(p.moving,false);
   assert.equal(p.y,nav.floors[r.row]);
   assert.equal(p.x>990,!!r.col);
  }
 }
});
