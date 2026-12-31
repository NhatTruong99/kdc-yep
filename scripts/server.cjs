const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const args=process.argv.slice(2),root = path.resolve(args.find(v=>!v.startsWith('--')) || '.');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf','.glb':'model/gltf-binary','.hdr':'image/vnd.radiance','.ktx2':'image/ktx2'};
const server=http.createServer((req,res)=>{
  let target;
  try {target=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));} catch {res.writeHead(400).end();return;}
  if(target!==root&&!target.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
  fs.stat(target,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404).end('Not found');return;}
    const range=req.headers.range;
    const headers={'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'};
    const match=range&&/^bytes=(\d*)-(\d*)$/.exec(range);
    const start=match?.[1]?Number(match[1]):match?.[2]?Math.max(0,stat.size-Number(match[2])):0;
    const end=match?.[1]&&match[2]?Math.min(Number(match[2]),stat.size-1):stat.size-1;
    if(range&&(!match||!match[1]&&!match[2]||start>end)){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end();return;}
    if(range)headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;
    res.writeHead(range?206:200,{...headers,'Content-Length':end-start+1});
    if(req.method==='HEAD'||!stat.size){res.end();return;}
    const stream=fs.createReadStream(target,{start,end});
    stream.on('error',error=>res.destroy(error));
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  });
});
let port=Number(process.env.PORT ?? 4173);
server.on('error',error=>{if(error.code==='EADDRINUSE'&&port<4190){port++;server.listen(port,'127.0.0.1');}else throw error;});
server.on('listening',()=>{const address=`http://127.0.0.1:${server.address().port}/?mode=presentation`;console.log(`YEP: ${address} (${root})`);if(args.includes('--open')){const {execFile}=require('node:child_process');if(process.platform==='win32')execFile('powershell.exe',['-NoProfile','-WindowStyle','Hidden','-Command',`Start-Process -FilePath '${address}'`],{windowsHide:true},()=>{});else execFile(process.platform==='darwin'?'open':'xdg-open',[address],()=>{});}});
server.listen(port,'127.0.0.1');
