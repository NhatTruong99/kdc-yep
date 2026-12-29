const fs=require('node:fs'),crypto=require('node:crypto');
const paths=['timeline.json','data.js','YEP_V6.srt',...fs.readdirSync('layouts').filter(p=>p.endsWith('.json')).map(p=>'layouts/'+p)];
const files=Object.fromEntries(paths.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')]));
fs.writeFileSync('config/story-lock.json',JSON.stringify({sourceCommit:'ffabdf4',duration:300,scenes:49,files},null,2)+'\n');
