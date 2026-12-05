import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
createServer(async(req,res)=>{try{
 let path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 if(path==='/'||path==='/index-preview.html')path='/index.html';
 const target=resolve(root,'.'+path);
 if(!target.startsWith(root+sep)||path.split('/').some(p=>p.startsWith('.'))||!['/index.html','/entry-bootstrap.js','/app.js','/auth-bootstrap.js','/edcloud-tool-auth.js','/shared-components-loader.js','/edcloud-app-icon.png'].includes(path)&&!/^\/(dev|js|css|assets)\//.test(path)){res.writeHead(403).end();return;}
 if(!(await stat(target)).isFile())throw Error();
 res.writeHead(200,{'Content-Type':mime[extname(target)]||'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(target));
 }catch{res.writeHead(404).end('Not found');}}).listen(8765,'127.0.0.1',()=>console.log('Plant lab: http://127.0.0.1:8765/'));
