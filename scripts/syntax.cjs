const fs=require('node:fs'),cp=require('node:child_process');
const paths=['engine.js','preview.js','sound.js','road.js','src/core.js','src/visual.js','config/experience.js','config/edit.js','config/media.js','config/characters.js','config/sprites-v7.js',...fs.readdirSync('scripts').filter(p=>p.endsWith('.cjs')).map(p=>'scripts/'+p)];
paths.push('src/road-webgl.js',...fs.readdirSync('src/driving-3d').filter(p=>p.endsWith('.js')).map(p=>'src/driving-3d/'+p));
paths.push(...fs.readdirSync('tests').filter(p=>p.endsWith('.cjs')).map(p=>'tests/'+p));
for(const p of paths)cp.execFileSync(process.execPath,['--check',p],{stdio:'inherit'});
console.log(`Syntax OK: ${paths.length} JavaScript files.`);
