import * as THREE from 'three';

// One reusable WebGL world. No animation loop: the master timeline renders it.
const W=1280,H=720, colors=[0x59dac1,0xf7bb5f,0x65b5ff,0xc0a0ff,0xff819b,0xf6e381];
const clamp=THREE.MathUtils.clamp;
const laneAt=sec=>sec<18?1.7*Math.sin(sec/9*Math.PI):.65*Math.sin((sec-18)/9*Math.PI*2);
class RoadWorld{
 constructor(){
  this.renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  this.renderer.setSize(W,H,false);this.renderer.setPixelRatio(1);this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.2;
  this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  this.canvas=this.renderer.domElement;this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(62,16/9,.12,210);this.info={};this.materials=new Map();this.geometries=[];this.textures=[];
  this.day=new THREE.Group();this.night=new THREE.Group();this.scene.add(this.day,this.night);
  this.sun=new THREE.DirectionalLight(0xffefd0,2.1);this.sun.position.set(-24,36,5);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);Object.assign(this.sun.shadow.camera,{left:-28,right:28,top:35,bottom:-35,near:1,far:110});this.sun.shadow.bias=-.001;this.scene.add(this.sun,this.sun.target);this.ambient=new THREE.HemisphereLight(0xd2edff,0x53614b,2);this.scene.add(this.ambient);
  this.headlight=new THREE.SpotLight(0xb8eeff,80,65,.65,.8,1.3);this.headlight.target.position.set(0,0,-30);this.scene.add(this.headlight,this.headlight.target);
  this.boxGeo=new THREE.BoxGeometry(1,1,1);this.geometries.push(this.boxGeo);
  this.buildRoad();this.buildDay();this.buildTunnel();this.buildGates();this.buildItems();this.buildDoor();
  this.curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(.6,0,-90),new THREE.Vector3(-.6,0,-180),new THREE.Vector3(.4,0,-320),new THREE.Vector3(0,0,-450)]);
  this.point=new THREE.Vector3();this.target=new THREE.Vector3();
  this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;});this.canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;});
 }
 mat(color,glow=0){const key=color+':'+glow;if(!this.materials.has(key))this.materials.set(key,new THREE.MeshPhongMaterial({color,flatShading:true,shininess:glow?25:12,emissive:glow?color:0,emissiveIntensity:glow}));return this.materials.get(key);}
 box(group,x,y,z,w,h,d,color,glow=0){const mesh=new THREE.Mesh(this.boxGeo,this.mat(color,glow));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh;}
 instances(group,geo,material,transforms){const mesh=new THREE.InstancedMesh(geo,material,transforms.length),o=new THREE.Object3D();transforms.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.scale.set(p[3]||1,p[4]||1,p[5]||1);o.rotation.set(0,p[6]||0,0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});group.add(mesh);return mesh;}
 buildRoad(){
  this.road=this.box(this.scene,0,-.16,-220,10,.3,650,0x4c5866);this.road.material=new THREE.MeshPhongMaterial({color:0x455360,shininess:90,specular:0x7799aa});this.road.receiveShadow=true;this.materials.set('road',this.road.material);
  const marks=[];for(let z=15;z>-540;z-=8)for(const x of [-1.7,1.7])marks.push([x,.012,z,.08,.015,3.5]);this.instances(this.scene,this.boxGeo,this.mat(0xeaf3ed,.1),marks);
  for(const s of [-1,1]){this.box(this.scene,s*4.65,.015,-220,.07,.02,650,0xf6df9d,.12);this.box(this.scene,s*5.5,.05,-220,1,.4,650,0x8fa5ad);this.box(this.day,s*22,-.21,-220,32,.2,650,0x65985d);this.box(this.day,s*5.1,.14,-220,.12,.5,650,0xe5c4b3);}
 }
 buildDay(){
  const trunks=[],leaves=[],poles=[],bulbs=[],rails=[],buildings=[],windows=[];
  for(let i=0;i<45;i++)for(const s of [-1,1]){
   const z=15-i*12,x=s*(8+(i%3)*1.4);trunks.push([x,2.4,z,1,1,1]);
   for(let j=0;j<7;j++)leaves.push([x,4.8,z,1,1,1,j*6.283/7+i*.7]);
   if(i%2===0){poles.push([s*5.8,3.8,z,.1,7.6,.1],[s*5.2,7.6,z,1.3,.12,.18]);bulbs.push([s*4.7,7.52,z,.4,.06,.3]);}
   rails.push([s*5.8,.9,z,.1,.13,11.8],[s*5.8,.45,z,.1,.1,11.8]);
   if(i%3===0){const bx=s*(22+i%5*3),h=6+i%6*2;buildings.push([bx,h/2,z,5+i%3,h,7]);for(let y=1.5;y<h;y+=2)for(let dx=-1.5;dx<2;dx+=1.5)windows.push([bx+dx,y,z+3.53,.8,1.1,.04]);}
  }
  const trunkGeo=new THREE.CylinderGeometry(.12,.23,4.8,7);this.geometries.push(trunkGeo);const frondGeo=new THREE.BufferGeometry();frondGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1.2,.6,-.6,1.2,.6,.6,1.2,.6,-.6,2.6,.25,-.45,1.2,.6,.6,1.2,.6,.6,2.6,.25,-.45,2.6,.25,.45,2.6,.25,-.45,3.8,-.8,0,2.6,.25,.45],3));frondGeo.computeVertexNormals();this.geometries.push(frondGeo);const leafMat=this.mat(0x3e805b);leafMat.side=THREE.DoubleSide;
  this.instances(this.day,trunkGeo,this.mat(0x907452),trunks).castShadow=true;this.instances(this.day,frondGeo,leafMat,leaves).castShadow=true;this.instances(this.day,this.boxGeo,this.mat(0x546b78),poles);this.instances(this.day,this.boxGeo,this.mat(0xfaf0cd,.6),bulbs);this.instances(this.day,this.boxGeo,this.mat(0xc1cbd0),rails);this.instances(this.day,this.boxGeo,this.mat(0x9cb4bc),buildings);this.instances(this.day,this.boxGeo,this.mat(0xbfdde1,.15),windows);
  this.water=this.box(this.day,-70,-.09,-220,75,.1,650,0x589ead);this.water.material.shininess=100;
  const flags=[];for(let i=0;i<28;i++)for(const s of [-1,1])flags.push([s*6.7,3.1,-i*18,.7,1.1,.06]);this.instances(this.day,this.boxGeo,this.mat(0xe9b779),flags);
 }
 buildTunnel(){
  const walls=[],ribs=[],lights=[],pipes=[];
  for(let i=0;i<70;i++){
   const z=12-i*8;
   for(const s of [-1,1]){walls.push([s*5.65,3.2,z,.4,6.4,8]);ribs.push([s*5.38,3.2,z,.2,6.4,.25]);pipes.push([s*5.35,1,z,.12,.12,8],[s*5.35,4.6,z,.13,.13,8]);lights.push([s*3.6,6.18,z,1.2,.09,.65]);}
   walls.push([0,6.45,z,11.7,.4,8]);ribs.push([0,6.2,z,11,.18,.25]);
  }
  this.instances(this.night,this.boxGeo,this.mat(0x324e60),walls);this.instances(this.night,this.boxGeo,this.mat(0x547888),ribs);this.instances(this.night,this.boxGeo,this.mat(0x74e6f3,2.4),lights);this.instances(this.night,this.boxGeo,this.mat(0xe8a35b,.5),pipes);
  this.exitLight=this.box(this.night,0,3,-425,11,6,.2,0xd7ffff,3);
 }
 label(lines,width=1536,height=512){const c=document.createElement('canvas');c.width=width;c.height=height;const x=c.getContext('2d');x.fillStyle='#10494a';x.fillRect(0,0,width,height);x.strokeStyle='#ddc48d';x.lineWidth=18;x.strokeRect(15,15,width-30,height-30);x.textAlign='center';x.textBaseline='middle';lines.forEach((s,i)=>{x.fillStyle=i===lines.length-1?'#ffe2a2':'#fffbed';x.font=`600 ${lines.length===1?120:i===2?75:100}px Arial`;x.fillText(s,width/2,(i+.55)*height/lines.length,width-110);});const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;this.textures.push(texture);const plane=new THREE.Mesh(new THREE.PlaneGeometry(12,lines.length===1?1.5:3.5),new THREE.MeshBasicMaterial({map:texture}));this.geometries.push(plane.geometry);this.materials.set('label'+this.textures.length,plane.material);return plane;}
 gate(lines,z){const g=new THREE.Group();for(const s of [-1,1]){this.box(g,s*6.1,3.5,0,.65,7,1.1,0xdbd0b0);this.box(g,s*6.1,.2,.1,1.25,.4,1.8,0xc4b292);}const h=lines.length===1?1.5:3.5;this.box(g,0,7.1,0,13,h+.25,1,0xc6aa71);const label=this.label(lines);label.position.set(0,7.1,.515);g.add(label);g.position.z=z;this.day.add(g);return g;}
 buildGates(){this.tripGate=this.gate(['Chill together','Shine together','Resort Emerald Hồ Tràm'],-28);this.homeGate=this.gate(['ĐẢO KIM CƯƠNG'],-30);this.tunnelGate=this.gate(['HẦM 85 – 86'],-25);}
 buildItems(){
  const gemGeo=new THREE.OctahedronGeometry(.36);this.geometries.push(gemGeo);
  this.gems=colors.map((color,i)=>{const g=new THREE.Group(),mesh=new THREE.Mesh(gemGeo,this.mat(color,1.4));g.add(mesh);const glow=new THREE.Mesh(new THREE.OctahedronGeometry(.5),new THREE.MeshBasicMaterial({color,wireframe:true,transparent:true,opacity:.3}));g.add(glow);this.geometries.push(glow.geometry);this.materials.set('glow'+i,glow.material);this.night.add(g);return g;});
  this.obstacles=[];
  for(let i=0;i<9;i++){
   const g=new THREE.Group(),side=i<3?-1:i<6?1:i%2?-1:1;
   if(i===1){const geo=new THREE.ConeGeometry(.38,1,6),cone=new THREE.Mesh(geo,this.mat(0xe8a067));cone.position.y=.5;g.add(cone);this.geometries.push(geo);this.box(g,0,.08,0,.9,.14,.9,0x344553);}
   else if(i===4){const geo=new THREE.CylinderGeometry(.24,.24,2.2,8),pipe=new THREE.Mesh(geo,this.mat(0x8aabb7));pipe.rotation.z=Math.PI/2;pipe.position.y=.8;g.add(pipe);this.geometries.push(geo);this.box(g,-.7,.45,.1,.12,.9,.12,0x71c8dd,.3);this.box(g,-.5,.03,.3,1.5,.03,1.7,0x477b8c);}
   else if(i===6){const geo=new THREE.TorusGeometry(.8,.09,6,16),fan=new THREE.Mesh(geo,this.mat(0x9eb2b9));fan.position.y=.9;fan.rotation.z=.5;g.add(fan);this.geometries.push(geo);for(let blade=0;blade<4;blade++){const m=this.box(g,Math.cos(blade*Math.PI/2)*.35,.9+Math.sin(blade*Math.PI/2)*.35,0,.8,.22,.12,0x65808e);m.rotation.z=blade*Math.PI/2;}this.box(g,0,.1,0,1.8,.2,.5,0x526b78);}
   else if(i===7){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.8,0,0),new THREE.Vector3(-.4,1.1,.2),new THREE.Vector3(.4,.6,0),new THREE.Vector3(.8,.02,.4)]),geo=new THREE.TubeGeometry(curve,12,.05,5,false),wire=new THREE.Mesh(geo,this.mat(0x1c2b33));g.add(wire);this.geometries.push(geo);this.box(g,.8,.15,.4,.12,.2,.12,0xffd68a,3);}
   else if(i%3===0){for(let j=0;j<3;j++){this.box(g,j*.6-.6,.55,0,.16,1.1,.2,0xee9461);this.box(g,j*.6-.6,.9,0,.3,.13,.3,0xf0e3b7);}this.box(g,0,.85,0,2.1,.35,.15,0xd4a668);}
   else if(i%3===1){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7,0),this.mat(0x70858e));rock.position.y=.3;rock.scale.set(1.5,.6,1);g.add(rock);this.geometries.push(rock.geometry);}
   else{this.box(g,0,.1,0,2,.16,2.4,0x1b3643);this.box(g,0,.16,.4,1.6,.025,1.1,0x749caa);}
   g.position.set(side*2.7,0,-28-i*35);this.night.add(g);this.obstacles.push(g);
  }
 }
 buildDoor(){this.door=new THREE.Group();this.door.position.z=-350;this.night.add(this.door);for(const s of [-1,1]){this.box(this.door,s*5,3,0,.4,6,.8,0x93b2bd);this.box(this.door,s*4.6,3,.4,.05,6,.05,0x91dce7,1);}this.box(this.door,0,6,0,10.5,.4,.8,0x8aaeba);this.panels=[-1,1].map(s=>this.box(this.door,s*2.4,3,0,4.8,6,.3,0x314e60));this.box(this.door,0,3,-.5,9.6,6,.1,0xd9ffff,2);}
 render(c,t,mode){
  if(this.lost)return false;
  const portal=mode==='portal',tunnel=mode==='tunnel'||portal,city=mode==='city',entrance=mode==='entrance',home=mode==='home',start=tunnel?252:city?231:entrance?246:home?74.45:56.4,sec=Math.max(0,t-start);
  let distance=sec*(tunnel?12:entrance?6:home?10:10.8);
  if(portal){const p=clamp((sec-27)/9,0,1);distance=324+36*p*p*(3-2*p);}
  if(city){const p=clamp(sec/7,0,1);distance=p<.24?p*32:p<.7?7.68:7.68+(p-.7)*60;}
  this.curve.getPointAt(clamp(distance/450,0,1),this.point);
  const sway=portal?0:tunnel?laneAt(sec):.15*Math.sin(sec*.7);
  this.camera.position.set(this.point.x+sway,(tunnel||city?1.45:2.15)+.018*Math.sin(distance*2),-distance);
  this.target.set(this.point.x+sway*.25,2,-distance-24);this.camera.lookAt(this.target);this.camera.rotation.z=(tunnel?.007:.003)*Math.sin(sec*.7);
  this.day.visible=!tunnel;this.night.visible=tunnel;this.tripGate.visible=mode==='bus';this.homeGate.visible=home;this.tunnelGate.visible=entrance;
  this.water.visible=mode==='bus';this.renderer.shadowMap.enabled=!tunnel&&globalThis.YEPParticleCount!==35;this.sun.position.set(-24,36,-distance+5);this.sun.target.position.set(0,0,-distance-22);
  this.door.visible=portal;const opening=clamp((t-285)/1.5,0,1);this.panels.forEach((panel,i)=>panel.position.x=(i?1:-1)*(2.4+5.2*opening*opening));
  this.scene.background=new THREE.Color(tunnel?0x172c3a:city?0x8b9caa:0xb1d5e2);this.scene.fog=new THREE.Fog(tunnel?0x182e3d:city?0x8b9caa:0xb1d5e2,tunnel?30:55,tunnel?120:180);
  this.ambient.intensity=tunnel?.85:city?1.2:2;this.sun.intensity=tunnel?.25:city?.6:2.1;
  const collected=[255.9,260.4,264.9,269.4,273.9,278.4].filter(hit=>t>=hit).length;
  this.headlight.visible=tunnel||city;this.headlight.intensity=70+collected*15;this.headlight.angle=.55+collected*.035;this.headlight.position.copy(this.camera.position);this.headlight.position.y=.8;this.headlight.target.position.set(this.camera.position.x,0,-distance-25);
  this.gems.forEach((gem,i)=>{const hit=255.9+i*4.5,d=hit-252,age=t-hit;gem.visible=tunnel&&age<.42;gem.position.set(laneAt(d),1.3+.15*Math.sin(t*3+i),-d*12-1);gem.rotation.set(t*.4,t*1.5,0);gem.scale.setScalar(age>0?Math.max(.01,1-age/.42):1);if(age>0)gem.position.lerp(this.camera.position,clamp(age/.42,0,1));});
  if(portal)this.gems.forEach((gem,i)=>{const f=clamp((t-279.5-i*.55)/1.1,0,1),a=i*Math.PI/3;gem.visible=true;gem.scale.setScalar(.8);gem.position.set(THREE.MathUtils.lerp(this.camera.position.x+Math.cos(a)*.7,Math.cos(a)*2.9,f),THREE.MathUtils.lerp(1.2,3+Math.sin(a)*2.2,f),THREE.MathUtils.lerp(this.camera.position.z-3,-349.5,f));});
  this.renderer.render(this.scene,this.camera);c.drawImage(this.canvas,0,0,1920,1080);
  this.info={renderer:'WebGL2 / Three.js',drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,camera:{x:this.camera.position.x,y:this.camera.position.y,z:this.camera.position.z,fov:this.camera.fov},gems:collected,textureCount:this.renderer.info.memory.textures};
  return true;
 }
 dispose(){this.geometries.forEach(g=>g.dispose());this.materials.forEach(m=>m.dispose());this.textures.forEach(t=>t.dispose());this.renderer.dispose();}
}
let world=null,unavailable=false;
globalThis.YEPWebGL={active:false,render(c,t,mode){if(unavailable)return false;try{world??=new RoadWorld();this.active=world.render(c,t,mode);this.info=world.info;return this.active;}catch(error){unavailable=true;this.active=false;this.error=String(error);console.warn('WebGL unavailable; using Canvas fallback.',error);return false;}},dispose(){world?.dispose();world=null;},get canvas(){return world?.canvas;}};
