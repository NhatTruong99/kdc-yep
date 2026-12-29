const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const lock=require('../config/story-lock.json'),p=require('../timeline.json');
for(const [file,hash] of Object.entries(lock.files))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,`LOCKED STORY MODIFIED: ${file}`);
assert.equal(p.shots.length,49);assert.equal(new Set(p.shots.map(s=>s.id)).size,49);assert(p.shots.some(s=>s.id==='F11A'));
for(const s of p.shots){const ids=s.layers.map(l=>l.id);assert.equal(new Set(ids).size,ids.length,`Duplicate layer in ${s.id}`);for(const line of s.conversation||[]){assert(line.start>=s.start&&line.end<=s.end&&line.end>line.start,`Voice ${s.id}`);}}
const html=fs.readFileSync('index.html','utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Duplicate HTML id');
console.log(`Story lock intact: ${Object.keys(lock.files).length} files, 49 scenes / 300 seconds.`);
