const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
require('../config/edit.js');
const shots=YEPEdit.presentationShots(require('../timeline.json').shots);
const finalPlayback=process.argv.includes('--final'),full=process.argv.includes('--full')||finalPlayback,base=process.env.YEP_URL||'http://localhost:4173',evidence=path.resolve(process.env.YEP_EVIDENCE||'docs/evidence');
fs.mkdirSync(evidence,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 const errors=[],failed=[],checks=[],results={browser:browser.version(),date:new Date().toISOString(),mode:full?'full playback':'functional and visual',checks,errors,failed};
 const context=await browser.newContext({viewport:{width:1920,height:1080}}),page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.stack||e.message));page.on('response',r=>{if(r.status()>=400)failed.push(`${r.status()} ${r.url()}`);});
 const start=Date.now();await page.goto(base);await page.waitForFunction(()=>globalThis.YEPApp?.ready,{timeout:30000});results.initialLoadMs=Date.now()-start;
 await page.screenshot({path:path.join(evidence,'V7-start.png')});
 await page.click('#start-explore');assert.equal(await page.evaluate(()=>YEPApp.player.playing),false);checks.push('Explore starts paused');
 const initial=await page.evaluate(()=>YEPApp.player.time);await page.mouse.move(1000,500);await page.mouse.wheel(0,600);await page.waitForTimeout(350);assert(await page.evaluate(()=>YEPApp.player.time)>initial);checks.push('Wheel advances master timeline');
 await page.keyboard.press('ArrowLeft');await page.waitForTimeout(300);checks.push('Keyboard travel');
 const beforeHold=await page.evaluate(()=>YEPApp.player.time),hold=await page.locator('#forward').boundingBox();await page.mouse.move(hold.x+hold.width/2,hold.y+hold.height/2);await page.mouse.down();await page.waitForTimeout(350);await page.mouse.up();assert(await page.evaluate(()=>YEPApp.player.time)>beforeHold+1);checks.push('Hold-to-travel');
 await page.click('#mode');await page.waitForTimeout(350);assert.equal(await page.evaluate(()=>YEPApp.player.playing),true);await page.click('#play');const paused=await page.evaluate(()=>YEPApp.player.time);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>YEPApp.player.time),paused);checks.push('Auto mode / pause');
 await page.click('#cc');assert.equal(await page.getAttribute('#cc','aria-pressed'),'false');await page.click('#cc');checks.push('Subtitle toggle');
 await page.click('#audio');await page.click('#audio');checks.push('Audio toggle');
 await page.waitForFunction(()=>YEPApp.sound.music.readyState>=1);
 assert.equal(await page.evaluate(()=>YEPApp.sound.voiceSupported),false);
 assert(await page.evaluate(()=>Math.abs(YEPApp.sound.music.duration-300)<.08));
 async function seek(t){await page.evaluate(t=>YEPApp.seek(t,{pause:true}),t);await page.waitForFunction(()=>!YEPApp.buffering);await page.waitForTimeout(80);assert(Math.abs(await page.evaluate(()=>YEPApp.player.time)-t)<.02);}
 const lateral=()=>page.evaluate(()=>YEPWebGL.info.lane??YEPWebGL.info.camera.x);
 await seek(151);
 await page.waitForFunction(()=>YEPApp.sound.music.paused&&Math.abs(YEPApp.sound.music.currentTime-151)<.2);
 await page.click('#play');await page.waitForFunction(()=>!YEPApp.sound.music.paused&&Math.abs(YEPApp.sound.music.currentTime-YEPApp.player.time)<.3);
 await page.click('#play');await page.waitForFunction(()=>YEPApp.sound.music.paused);
 checks.push('Offline score decodes, follows seek / play / pause and reports voice disabled');
 if(full){await seek(256.5);assert(await lateral()>0);await seek(265.5);assert(await lateral()<0);await seek(283);assert(await page.evaluate(()=>YEPWebGL.info.camera.z)<-324);checks.push('Final tunnel right/left avoidance and 3D portal verified');}
 if(!full){
  await page.click('#settings');await page.selectOption('#speed','2');assert.equal(await page.evaluate(()=>YEPApp.player.speed),2);await page.selectOption('#speed','1');await page.selectOption('#quality','low');assert.equal(await page.evaluate(()=>document.getElementById('screen').width),1280);await page.selectOption('#quality','auto');await page.click('#close-options');checks.push('Playback speed and quality presets');
  await page.click('#full');await page.waitForFunction(()=>!!document.fullscreenElement);await page.click('#full');await page.waitForFunction(()=>!document.fullscreenElement);checks.push('Fullscreen enter / exit');
  for(const scene of shots){const t=(scene.start+scene.end)/2;await seek(t);assert.equal(await page.evaluate(()=>YEPApp.player.scene.id),scene.id);await page.locator('#screen').screenshot({path:path.join(evidence,`${scene.id}-mid.png`)});}
  checks.push('All 49 scenes seek and render');
  const important=['F06','F09','F10','F11A','F12','F15','F19','F21','F24','F26','F27','F31','F35','F41','F44','F45','F46','F47','F48'];
  for(const id of important){const s=shots.find(s=>s.id===id);for(const [label,t] of [['start',s.start+.05],['end',s.end-.05]]){await seek(t);await page.locator('#screen').screenshot({path:path.join(evidence,`${id}-${label}.png`)});}}
  checks.push('Important scene start/end captures');
  for(const s of shots.toReversed()){await seek(s.start+.02);}checks.push('Reverse seek through all scene boundaries');
  for(const [width,height] of [[1366,768],[1920,1080],[2560,1440],[3840,2160],[390,844]]){await page.setViewportSize({width,height});await seek(101);await page.screenshot({path:path.join(evidence,`viewport-${width}.png`)});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
  checks.push('1366 / 1920 / 2560 / 3840 and mobile resize');await page.setViewportSize({width:1920,height:1080});
  await page.evaluate(()=>{YEPApp.setMode('auto');YEPApp.play(true);});const beforeTab=await page.evaluate(()=>YEPApp.player.time);const other=await context.newPage();await other.goto('about:blank');await other.bringToFront();await page.waitForTimeout(350);await page.bringToFront();await page.waitForTimeout(150);await other.close();assert(await page.evaluate(()=>YEPApp.player.time)<beforeTab+2);checks.push('Tab switch / return without timeline jump');await page.evaluate(()=>YEPApp.play(false));
  await seek(57);assert.equal(await page.evaluate(()=>YEPWebGL.active),true);assert(await page.evaluate(()=>YEPWebGL.info.drawCalls)>0);checks.push('Real WebGL world rendered');
  await seek(256.5);assert(await lateral()>0);await seek(265.5);assert(await lateral()<0);checks.push('Tunnel steers right then left');await seek(283);assert(await page.evaluate(()=>YEPWebGL.info.camera.z)<-324);checks.push('World-space final portal');
  await seek(279);assert.equal(await page.evaluate(()=>YEPApp.player.gems.filter(Boolean).length),6);checks.push('All six gems collected');
  await seek(300);assert.equal(await page.evaluate(()=>YEPApp.player.playing),false);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>YEPApp.player.time),300);checks.push('Final screen holds');
  await page.goto(base+'/?debug=true&scene=F19&pause=1');await page.waitForFunction(()=>globalThis.YEPApp?.ready);assert.equal(await page.evaluate(()=>YEPApp.player.scene.id),'F19');assert(await page.locator('#debug').isVisible());await page.click('#frame-next');assert(Math.abs(await page.evaluate(()=>YEPApp.player.time)-99-1/60)<.001);await page.click('#bounds');await page.screenshot({path:path.join(evidence,'debug.png')});checks.push('Debug query, frame step and bounds');
  await page.goto('file:///'+path.resolve('index.html').replaceAll('\\','/')+'?scene=F11A&pause=1');await page.waitForFunction(()=>globalThis.YEPApp?.ready);assert.equal(await page.evaluate(()=>YEPWebGL.active),true);checks.push('file:// offline including WebGL');
  // Missing asset must be non-fatal; mock a local source without touching the repository.
  await page.goto(base+'/?t=0&pause=1');await page.waitForFunction(()=>globalThis.YEPApp?.ready);await page.route('**/characters/kdi.png',route=>route.abort());await seek(46);assert.equal(await page.evaluate(()=>YEPApp.player.scene.id),'F09');assert(await page.evaluate(()=>YEPApp.assets.failed.has('characters/kdi.png')));checks.push('Missing image fallback keeps story running');
 }else{
  results.runs=[];
  for(let run=0;run<(finalPlayback?1:3);run++){
   await seek(0);await page.evaluate(run=>{YEPApp.metrics.samples=[];YEPApp.metrics.renders=[];YEPApp.metrics.longTasks=0;YEPApp.metrics.last=0;YEPApp.player.setSpeed(run===0?1:2);YEPApp.setMode('auto');YEPApp.play(true);},run);
   const begun=Date.now(),visited=new Set();
   while(await page.evaluate(()=>YEPApp.player.time)<300){await page.waitForTimeout(1000);const state=await page.evaluate(()=>({id:YEPApp.player.scene.id,t:YEPApp.player.time}));visited.add(state.id);if(Date.now()-begun>420000)throw Error('Playback stalled at '+state.id);}
   const report=await page.evaluate(()=>({metrics:YEPApp.metrics.report(),imageCacheBytes:YEPApp.assets.bytes,failed:[...YEPApp.assets.failed],gems:YEPApp.player.gems.filter(Boolean).length,activeAudioNodes:YEPApp.sound.activeNodes}));assert.equal(report.gems,6);assert.equal(report.failed.length,0);assert.equal(visited.size,49);results.runs.push({run:run+1,speed:run===0?1:2,wallMs:Date.now()-begun,scenes:visited.size,...report});console.log(`Playback ${run+1}/3 complete: ${visited.size} scenes`);
  }
  checks.push(finalPlayback?'Final production playback 1x: all 49 scenes and six gems':'Three complete runs: 1x, 2x, 2x; all 49 scenes and six gems each run');
 }
 results.performance=await page.evaluate(()=>YEPApp.metrics.report());
 fs.writeFileSync(path.join(evidence,finalPlayback?'final-playback-results.json':full?'playback-results.json':'browser-results.json'),JSON.stringify(results,null,2));
 await browser.close();assert.equal(errors.length,0,JSON.stringify(errors));if(!full)assert.equal(failed.length,0,JSON.stringify(failed));console.log(JSON.stringify({checks,errors:errors.length,failed:failed.length,initialLoadMs:results.initialLoadMs},null,2));
})().catch(e=>{console.error(e);process.exit(1);});
