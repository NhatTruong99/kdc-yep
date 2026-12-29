const fs=require('node:fs'),assert=require('node:assert/strict'),p=require('./timeline.json')
let t=0
for(const s of p.shots){
 assert(Math.abs(t-s.start)<.00001&&s.end>s.start,s.id);t=s.end
 for(const k of [...s.layers.map(l=>l.src),...s.assets||[]])assert(p.assets.includes(k),k)
}
assert.equal(t,300)
for(const k of p.assets)assert(fs.existsSync(k),k)
if(process.argv.includes('--sync')){
 fs.writeFileSync('data.js','globalThis.YEP='+JSON.stringify(p))
 for(const s of p.shots)fs.writeFileSync('layouts/'+s.id+'.json',JSON.stringify(s,null,2))
}
require('./data.js');assert.deepEqual(YEP,p)
console.log(p.shots.length,'scenes,',p.assets.length,'assets,',t,'seconds')
