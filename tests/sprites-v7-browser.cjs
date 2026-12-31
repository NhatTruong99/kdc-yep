const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const {failedRequest} = require('./release-browser.cjs');
require('../config/edit.js');
const shots = YEPEdit.presentationShots(require('../timeline.json').shots);
const hit = YEPEdit.toShow(YEPEdit.openingFlight.hit);
const handDown = YEPEdit.toShow(218.48);

const evidence = path.resolve(process.env.YEP_V7_EVIDENCE || 'test-results/v7-art');
const capturesOnly = process.argv.includes('--captures-only');
const captures = [
  ['F04',24.9], ['F05',25.12], ['F05',29.2], ['F05',29.97], ['F06',30.1], ['F06',32.7], ['F07',38.5],
  ['F07',hit-.02], ['F07',hit], ['F07',39.95], ['F08',40.08], ['F08',40.45],
  ['F08',40.65], ['F08',41.2], ['F08',44.99], ['F09',45], ['F09',45.7], ['F09',48], ['F10',52.5],
  ['F12',63], ['F15',82], ['F17',92], ['F18',97.5], ['F21',114], ['F27',150],
  ['F32',171.5], ['F33',180], ['F34',189], ['F37',208], ['F38',212.9], ['F38',215], ['F38',handDown],
  ['F35',193], ['F40',228.5], ['F40',230], ['F42',242.65], ['F47',282], ['F47',286.5], ['F48',294],
];
const seekPairs = [[32.7,41.2],[52.5,86.1],[97.5,150],[171.5,189],[228.5,294]];
const dist = path.resolve('dist');

function server() {
  const child = spawn(process.execPath, ['scripts/server.cjs',dist], {
    env: {...process.env, PORT:'0'}, stdio:['ignore','pipe','inherit'], windowsHide:true,
  });
  const address = new Promise((resolve,reject) => {
    child.once('error',reject);
    child.once('exit',code=>reject(Error('dist server exited: '+code)));
    child.stdout.on('data',data=>{
      const match=String(data).match(/http:\/\/127\.0\.0\.1:\d+/);
      if(match)resolve(match[0]+'/');
    });
  });
  return {child,address};
}

async function seek(page,time,id) {
  await page.evaluate(async t => {
    YEPApp.seek(t,{pause:true});
    await YEPApp.assets.ensure(YEPApp.player.scene);
  },time);
  await page.waitForFunction(({time,id})=>!YEPApp.buffering &&
    YEPApp.player.time===time && YEPApp.player.scene.id===id &&
    document.querySelector('#scene').value===id,{time,id});
}

async function settleCache(page) {
  return page.evaluate(async () => {
    const {assets,player}=YEPApp;
    const index=player.shots.indexOf(player.scene);
    await assets.prefetch(player.scene);
    while(assets.pending.size)await Promise.all(assets.pending.values());
    assets.trim(player.shots.slice(index,index+3));
    return {bytes:assets.bytes,budget:assets.budget,failed:[...assets.failed]};
  });
}

async function fingerprint(page) {
  // Chromium file URLs intentionally taint an in-page canvas readback.
  // Read the compositor screenshot on both protocols for the same comparison.
  const screenshot=await page.locator('#screen').screenshot({animations:'disabled'});
  return page.evaluate(async src => {
    const image=new Image();
    image.src=src;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=480; canvas.height=270;
    const c=canvas.getContext('2d',{willReadFrequently:true});
    c.drawImage(image,0,0,480,270);
    return Array.from(c.getImageData(0,0,480,270).data);
  },'data:image/png;base64,'+screenshot.toString('base64'));
}

function compareFrames(actual,expected,time) {
  let sum=0,large=0;
  for(let i=0;i<actual.length;i+=4){
    for(let channel=0;channel<3;channel++){
      const diff=Math.abs(actual[i+channel]-expected[i+channel]);
      sum+=diff;
      if(diff>8)large++;
    }
  }
  const channels=actual.length*.75;
  const mean=sum/channels,fraction=large/channels;
  assert(mean<=.35&&fraction<=.015,`Frame changed after re-seek at ${time}: ${mean}, ${fraction}`);
  return {time,mean,fraction};
}

async function exercise(browser,url,protocol) {
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  const failures=[],requested=new Set();
  page.on('pageerror',error=>failures.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text());});
  page.on('response',response=>{if(response.status()>=400)failures.push(response.status()+' '+response.url());});
  page.on('requestfailed',request=>{
    const failure=failedRequest(request);
    if(failure)failures.push(failure);
  });
  page.on('request',request=>requested.add(request.url()));
  try{
    await page.goto(url+'?t=0&pause=1',{waitUntil:'load'});
    await page.waitForFunction(()=>globalThis.YEPApp?.ready);
    const report={protocol,boundaries:0,maxCacheBytes:0,repeatedFrames:[],captures:[]};
    assert(![...requested].some(url=>url.includes('/assets/v7/')),'2D upgrade should load by scene');
    await page.evaluate(() => {
      const {characters}=YEPFilmStats;
      const draw=characters.c.drawImage.bind(characters.c);
      const cell=characters.cell.bind(characters);
      const radial=YEPFilmStats.lighting.radial.bind(YEPFilmStats.lighting);
      const frames=globalThis.reviewFrames=new Map();
      const current=()=>{
        const time=YEPApp.player.time;
        if(!frames.has(time))frames.set(time,{images:new Set(),poses:new Map(),portraits:new Map()});
        return frames.get(time);
      };
      characters.c.drawImage=(image,...args)=>{
        if(image.src){
          const source=new URL(image.src).pathname;
          current().images.add(source);
          const match=YEPEdit.opening.portraitMatch;
          if(source.endsWith('/'+match.sheet)){
            const [sx,sy,sw,sh,x,y,w]=args;
            const id=sx===match.kdi.crop[0]?'kdi':'kdc';
            const [artX,artY]=match[id].artEye, scale=w/sw;
            current().portraits.set(id,{x:x+(artX-sx)*scale,y:y+(artY-sy)*scale,
              height:sh,photoEye:match[id].photoEye});
          }
        }
        return draw(image,...args);
      };
      characters.cell=(name,index,x,y,scale)=>{
        const matrix=characters.c.getTransform();
        const mark=matrix.transformPoint({x,y});
        current().poses.set(name,[index,mark.x,mark.y,scale]);
        return cell(name,index,x,y,scale);
      };
      YEPFilmStats.lighting.radial=(x,y,r,color,opacity)=>{
        if(color==='#fff5a3')current().hit=[x,y];
        return radial(x,y,r,color,opacity);
      };
    });

    if(protocol==='HTTP'){
      for(const [id,time] of captures){
        await seek(page,time,id);
        const filename=`${id}-${Number(time.toFixed(3))}s.png`;
        const file=await page.locator('#screen').screenshot({path:path.join(evidence,filename)});
        assert.equal(file.readUInt32BE(16),1920);
        assert.equal(file.readUInt32BE(20),1080);
        report.captures.push({id,time,filename,sha256:createHash('sha256').update(file).digest('hex')});
      }
      const positions=await page.evaluate(at=>[reviewFrames.get(at-.02)?.hit,reviewFrames.get(at)?.hit],hit);
      assert.equal(positions[0],undefined);
      assert(Math.abs(positions[1]?.[0]-960)<.01 && Math.abs(positions[1]?.[1]-346.88)<.01,
        'The effect should start at the airborne palm contact');
      const opening=await page.evaluate(({at,handDown})=>{
        const frame=t=>reviewFrames.get(t);
        return {
          portrait:[...frame(25.12).portraits.values()],
          hover:[29.97,30.1,32.7,38.5].map(t=>[...frame(t).portraits.values()]),
          contact:frame(at).poses.get('F06-F07_highfive_kdi')[0],
          descent:frame(40.08).poses.get('F08_land_kdi')[0],
          bracing:frame(40.45).poses.get('F08_land_kdi')[0],
          ground:[40.65,44.99,45].map(t=>['kdi_idle','kdc_idle'].map(name=>frame(t).poses.get(name).slice(1))),
          raise:[208,212.9,215,handDown].map(t=>frame(t).poses.get('pupil-raise')[0]),
        };
      },{at:hit,handDown});
      assert.equal(opening.portrait.length,2);
      for(const {x,y,height,photoEye} of opening.portrait){
        assert(height>=950 && Math.hypot(x-photoEye[0],y-photoEye[1])<.01);
      }
      assert(opening.portrait[1].x-opening.portrait[0].x<450);
      for(const pair of opening.hover)assert.equal(pair.length,2);
      opening.hover[1].forEach(({x,y},i)=>{
        const before=opening.hover[0][i];
        assert(Math.hypot(x-before.x,y-before.y)<2,'The layout should carry through the cut into F06');
      });
      assert.deepEqual([opening.contact,opening.descent,opening.bracing],[2,0,1]);
      assert.deepEqual(opening.ground[1],opening.ground[0]);
      assert.deepEqual(opening.ground[2],opening.ground[0]);
      assert.deepEqual(opening.raise,[0,1,2,0]);
      await seek(page,39.35,'F07');
      await page.evaluate(()=>{
        reviewFrames.clear();
        YEPApp.play(true);
      });
      await page.waitForFunction(()=>YEPApp.player.time>45.12);
      report.openingPlayback=await page.evaluate(()=>{
        YEPApp.play(false);
        const boxes=(frames,clip,index)=>
          frames.filter(([,frame])=>frame.poses.get(clip)?.[0]===index).map(([t])=>t);
        const all=[...reviewFrames];
        const hits=boxes(all,'F06-F07_highfive_kdi',2);
        const drops=boxes(all,'F08_land_kdi',0);
        const stand=all.filter(([,frame])=>frame.poses.has('kdi_idle')).map(([t])=>t);
        return {hit:hits[0],drop:drops[0],stand:stand[0],lastStandingFrame:stand.at(-1)};
      });
      if(!capturesOnly){
        const {hit,drop,stand,lastStandingFrame}=report.openingPlayback;
        assert(hit<drop&&drop-hit<.45&&drop<stand&&lastStandingFrame>45);
      }
      console.log(`Captured ${captures.length} reference frames.`);
    }
    await seek(page,286.5,'F47');
    const portal=await page.evaluate(()=>{
      const paths=[...reviewFrames.get(286.5).images];
      return {bikes:paths.filter(src=>/\/vehicles\/bike[12]\.png$/.test(src)),
        cast:paths.filter(src=>/\/characters\/(kdi|kdc|stem)-back\.png$/.test(src)).length};
    });
    assert.deepEqual(portal,{bikes:[],cast:3});

    if(!capturesOnly){
      const frames=await page.evaluate(() => {
        const {characters}=YEPFilmStats;
        const indices=(clip,times)=>times.map(ms=>characters.index(clip,ms));
        return {
          idle:indices('kdi_idle',[0,820,1510,1600]),
          highFive:indices('F06-F07_highfive_kdi',[0,239,240,399,400,430,499,500,5000]),
          landing:indices('F08_land_kdi',[0,179,180,379,380,700]),
          grip:indices('F42_assist_kdc',[0,419,420,719,720,1049,1050,1550]),
          wave:indices('wave_stem',[0,169,170,269,270,439,440,539,540]),
        };
      });
      assert.deepEqual(frames,{
        idle:[0,1,2,0],
        highFive:[0,0,1,1,2,2,2,3,3],
        landing:[0,0,1,1,2,2],
        grip:[0,0,1,1,2,2,3,3],
        wave:[0,0,1,1,2,2,1,1,0],
      });
      const cache=async()=>{
        const {bytes,budget,failed}=await settleCache(page);
        const id=await page.evaluate(()=>YEPApp.player.scene.id);
        assert.deepEqual(failed,[]);
        assert(bytes<=budget,`Image cache remained above budget after trimming at ${id}: ${bytes}`);
        report.maxCacheBytes=Math.max(report.maxCacheBytes,bytes);
      };
      for(const [order,offset] of [[shots,0],[[...shots].reverse(),.005]]){
        for(const shot of order){
          await seek(page,offset?shot.end-offset:shot.start,shot.id);
          await cache();
          report.boundaries++;
        }
      }
      for(const [a,b] of seekPairs){
        const id=t=>shots.find(s=>t<s.end).id;
        await seek(page,a,id(a));
        const a0=await fingerprint(page);
        await seek(page,b,id(b));
        const b0=await fingerprint(page);
        await seek(page,a,id(a));
        report.repeatedFrames.push(compareFrames(await fingerprint(page),a0,a));
        await seek(page,b,id(b));
        report.repeatedFrames.push(compareFrames(await fingerprint(page),b0,b));
      }
      await seek(page,57,'F11A');
      report.webgl=await page.evaluate(()=>({active:YEPWebGL.active,backend:YEPWebGL.info.backend}));
      assert(report.webgl.active,'The existing WebGL route should still render');
      if(protocol==='HTTP'){
        report.cinematic={};
        for(const [id,time] of [['F14',77],['F41',233],['F43',250],['F44',256.5],
                                 ['F45',265.5],['F46',273],['F47',283]]){
          await seek(page,time,id);
          report.cinematic[id]=await page.evaluate(()=>YEPWebGL.info?.backend);
          assert.equal(report.cinematic[id],'3d',`Expected cinematic WebGL at ${id}`);
        }
      }
      await seek(page,300,'F48');
      assert.equal(await page.evaluate(()=>YEPApp.player.gems.filter(Boolean).length),6);
      await cache();
    }
    report.v7Requests=[...requested].filter(url=>url.includes('/assets/v7/')).length;
    assert.deepEqual(failures,[]);
    console.log(`${protocol}: ${report.boundaries} boundary seeks, ${report.v7Requests} V7 paths, 0 browser errors.`);
    return report;
  }finally{await page.close();}
}

(async()=>{
  fs.mkdirSync(evidence,{recursive:true});
  const {child,address}=server();
  let browser;
  try{
    const url=await address;
    browser=await chromium.launch({channel:'msedge',args:['--enable-webgl','--ignore-gpu-blocklist']});
    const reports=[await exercise(browser,url,'HTTP')];
    if(!capturesOnly){
      reports.push(await exercise(browser,pathToFileURL(path.join(dist,'index.html')).href,'file'));
      const page=await browser.newPage();
      await page.goto(url+'?t=41.2&pause=1');
      await page.waitForFunction(()=>YEPApp.ready&&!YEPApp.buffering);
      assert(await page.evaluate(()=>YEPApp.assets.paths(YEPApp.player.scene).includes('background/hq.webp')));
      assert.equal(await page.evaluate(()=>YEPApp.assets.images['background/hq.webp']?.tagName),'IMG');
      const highFive=await page.evaluate(()=>YEPSpritesV7.clips['F06-F07_highfive_kdi'].src);
      await page.route('**/'+highFive,route=>route.abort());
      await page.goto(url+'?t=32.7&pause=1');
      await page.waitForFunction(()=>YEPApp.ready&&!YEPApp.buffering);
      assert.equal(await page.evaluate(src=>YEPApp.assets.failed.has(src),highFive),true);
      assert.equal(await page.evaluate(()=>YEPFilmStats.characters.has('F06-F07_highfive_kdi')),false);
      assert.equal(await page.evaluate(()=>YEPApp.assets.images['characters/kdi-leap.png']?.tagName),'IMG');
      await seek(page,41.2,'F08');
      await page.route('**/assets/v7/background/rooms-fg-mask.webp',route=>route.abort());
      await seek(page,114,'F21');
      assert.equal(await page.evaluate(()=>YEPApp.assets.failed.has('assets/v7/background/rooms-fg-mask.webp')),true);
      assert.equal(await page.evaluate(()=>YEPApp.assets.images['background/rooms.webp']?.tagName),'IMG');
      await page.close();
    }
    const report={browser:browser.version(),build:JSON.parse(fs.readFileSync(path.join(dist,'BUILD.json'))),
      fallbackVerified:!capturesOnly,reports};
    fs.writeFileSync(path.join(evidence,'results.json'),JSON.stringify(report,null,2)+'\n');
  }finally{
    await browser?.close();
    child.kill();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
