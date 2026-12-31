const fs=require('node:fs'),path=require('node:path');
const target=path.resolve('dist');if(!target.startsWith(path.resolve('.')+path.sep))throw Error('Invalid build target');
fs.rmSync(target,{recursive:true,force:true});
fs.mkdirSync(target,{recursive:true});
const entries=['index.html','layers.html','layers.js','data.js','preview.js','engine.js','road.js','sound.js','timeline.json','YEP_V6.srt','README.md','start.bat','start.command','art','background','characters','vehicles','fx','props','media','ui','layouts','config','vendor'];
for(const entry of entries)fs.cpSync(entry,path.join(target,entry),{recursive:true});
fs.cpSync('assets/v7',path.join(target,'assets/v7'),{recursive:true});
for(const folder of ['audio','fonts'])fs.cpSync('assets/'+folder,path.join(target,'assets',folder),{recursive:true});
// The asset transfer and Blender sources stay outside the standalone show.
for(const folder of ['models','textures','environments','decals']){
 const entry=path.join('assets','driving-3d',folder);
 fs.cpSync(entry,path.join(target,entry),{recursive:true});
}
fs.mkdirSync(path.join(target,'src'),{recursive:true});for(const entry of ['core.js','visual.js'])fs.copyFileSync('src/'+entry,path.join(target,'src',entry));
fs.mkdirSync(path.join(target,'scripts'),{recursive:true});fs.copyFileSync('scripts/server.cjs',path.join(target,'scripts/server.cjs'));
fs.copyFileSync('node_modules/three/LICENSE',path.join(target,'vendor/THREE-LICENSE.txt'));
fs.writeFileSync(path.join(target,'BUILD.json'),JSON.stringify({version:require('../package.json').version,builtAt:new Date().toISOString(),storySource:'ffabdf4',duration:300,scenes:49},null,2));
console.log('Production build: '+target+' (standalone, no CDN)');
