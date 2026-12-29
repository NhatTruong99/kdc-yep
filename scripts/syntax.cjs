const fs=require('node:fs'),cp=require('node:child_process');
const paths=['engine.js','preview.js','sound.js','road.js','src/core.js','src/visual.js','config/experience.js','config/media.js','config/characters.js',...fs.readdirSync('scripts').filter(p=>p.endsWith('.cjs')).map(p=>'scripts/'+p)];
for(const p of paths)cp.execFileSync(process.execPath,['--check',p],{stdio:'inherit'});
console.log(`Syntax OK: ${paths.length} JavaScript files.`);
