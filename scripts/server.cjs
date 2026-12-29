const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const args=process.argv.slice(2),root = path.resolve(args.find(v=>!v.startsWith('--')) || '.');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4','.wav':'audio/wav','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
  let target;
  try {target=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));} catch {res.writeHead(400).end();return;}
  if(target!==root&&!target.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
  fs.stat(target,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404).end('Not found');return;}
    const range=req.headers.range;
    const headers={'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'};
    if(range){const m=/bytes=(\d+)-(\d*)/.exec(range);if(!m){res.writeHead(416).end();return;}const start=+m[1],end=m[2]?Math.min(+m[2],stat.size-1):stat.size-1;if(start>end){res.writeHead(416).end();return;}res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${stat.size}`,'Content-Length':end-start+1});fs.createReadStream(target,{start,end}).pipe(res);}
    else{res.writeHead(200,{...headers,'Content-Length':stat.size});fs.createReadStream(target).pipe(res);}
  });
});
let port=Number(process.env.PORT)||4173;
server.on('error',error=>{if(error.code==='EADDRINUSE'&&port<4190){port++;server.listen(port,'127.0.0.1');}else throw error;});
server.on('listening',()=>{const address=`http://localhost:${port}/?mode=presentation`;console.log(`YEP: ${address} (${root})`);if(args.includes('--open')){const {execFile}=require('node:child_process');if(process.platform==='win32')execFile('powershell.exe',['-NoProfile','-WindowStyle','Hidden','-Command',`Start-Process -FilePath '${address}'`],{windowsHide:true},()=>{});else execFile(process.platform==='darwin'?'open':'xdg-open',[address],()=>{});}});
server.listen(port,'127.0.0.1');
