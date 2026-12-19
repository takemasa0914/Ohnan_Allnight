import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import feed from './api/feed.js';
const root=fileURLToPath(new URL('./public/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
const port=Number(process.env.PORT||3917);
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname==='/api/feed'){
    if(process.env.SNAPSHOT_ONLY==='1'){
      const raw=await fs.readFile(path.join(root,'snapshot.js'),'utf8');
      res.writeHead(200,{'Content-Type':'application/json'});return res.end(raw.trim().slice(19,-1));
    }
    res.status=code=>{res.statusCode=code;return res};
    res.json=body=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body))};
    return await feed(req,res);
  }
  const pathname=decodeURIComponent(url.pathname);
  const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(root))throw Error();
  const body=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  res.end(body);
 }catch{res.writeHead(404);res.end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
