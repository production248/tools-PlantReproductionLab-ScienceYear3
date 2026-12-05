import assert from 'node:assert/strict';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {homedir} from 'node:os';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {authFingerprints} from './auth-fingerprints.mjs';
const require=createRequire(import.meta.url);
const root=resolve(import.meta.dirname,'..');
const liveServer=require(process.env.LIVE_SERVER_MODULE||resolve(homedir(),'.vscode/extensions/ritwickdey.liveserver-5.7.10/node_modules/live-server'));
const {chromium}=await import('./browser-driver.mjs');
const checks=[];
function check(value,message){assert.ok(value,message);checks.push(message);}
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
liveServer.start({root,host:'127.0.0.1',port:8766,open:false,logLevel:0,ignore:['.tools','test-results','dist']});
try {
 for(const host of ['localhost','127.0.0.1']){
  const page=await browser.newPage();const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(new URL(r.url()).pathname));
  await page.goto(`http://${host}:8766/index.html`);await page.locator('[data-method="seeds"]').waitFor();
  check(await page.locator('.page-shell').isVisible(),`Live Server index.html opens on ${host}`);
  check(await page.locator('#authGate').count()===0,`local auth gate removed on ${host}`);
  check(requests.includes('/dev/preview-config.js'),`independent config loaded on ${host}`);
  check(!requests.includes('/edcloud-tool-auth.js')&&!requests.includes('/api/auth/me'),`no Edcloud session needed on ${host}`);
  await page.locator('[data-action="part"][aria-disabled="false"]').click();
  await page.waitForFunction(()=>PlantLab.engine.state.position===1,{},{timeout:15000});
  check(await page.evaluate(()=>PlantLab.engine.state.position===1)&&errors.length===0,`classic teaching scripts animate through Live Server on ${host}`);
  await page.close();
 }
 const releaseHtml=await readFile(resolve(root,'dist/index.html'),'utf8');
 check(releaseHtml.includes('src="auth-bootstrap.js"')&&!releaseHtml.includes('entry-bootstrap'),'release directly loads original auth bootstrap');
 const releaseFiles=await readdir(resolve(root,'dist'),{recursive:true});
 check(!releaseFiles.some(p=>/^(dev[\\/]|dev$)|entry-bootstrap|preview|\.vscode/.test(p)),'release contains no local preview/configuration files');
 for(const name of ['auth-bootstrap.js','edcloud-tool-auth.js','shared-components-loader.js']){
  check(createHash('sha256').update(await readFile(resolve(root,name))).digest('hex')===authFingerprints[name],`${name} unchanged from reference`);
  check((await readFile(resolve(root,name))).equals(await readFile(resolve(root,'dist',name))),`${name} copied unchanged to release`);
 }
 const toolOrigin='https://production248.github.io',toolPath='/tools-PlantReproductionLab-ScienceYear3';
 const launchId='12345678-1234-4123-8123-123456789abc';
 const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png'};
 async function fixture({source=false,hostname=toolOrigin,apiStatus=200,apiBody={id:'test-profile'},parentOrigin='https://app.edcloud.dev',launch=true,wrongId=false}={}){
  const context=await browser.newContext(),requests=[],api=[];let sharedRequested=false;
  await context.route('**/*',async route=>{
   const url=new URL(route.request().url());requests.push(url.pathname);
   if(url.origin===parentOrigin&&url.pathname==='/test-launcher'){
    const frameUrl=`${hostname}${toolPath}/index.html?edcloud_launch_id=${launchId}&edcloud_protocol=1`;
    return route.fulfill({contentType:'text/html',body:`<script>addEventListener('message',e=>{if(e.data?.type==='EDCLOUD_TOOL_READY')e.source.postMessage({type:'EDCLOUD_TOOL_AUTH',version:'1',launchId:'${wrongId?'00000000-0000-4000-8000-000000000000':launchId}',tokenType:'Bearer',accessToken:'test-fixture-only'},'${hostname}');});</script><iframe src="${frameUrl}"></iframe>`});
   }
   if(url.pathname==='/api/auth/me'){
    api.push(route.request().headers().authorization);
    return route.fulfill({status:apiStatus,contentType:'application/json',body:JSON.stringify(apiBody)});
   }
   if(url.pathname.includes('edcloud-shared-components')){
    sharedRequested=true;
    // Shared package is not installed. This fixture only checks that the
    // unchanged production loader runs after successful authorisation.
    return route.fulfill({contentType:'text/javascript',body:`window.EdCloudSharedComponents={load:async n=>n==='operation-guide'?{mount(){}}:{show(){}}};`});
   }
   if(url.origin!==hostname)return route.abort();
   const relative=url.pathname.replace(toolPath+'/','');
   try{const file=resolve(root,source?'':'dist',relative);return route.fulfill({contentType:mime[extname(file)]||'application/octet-stream',body:await readFile(file)});}catch{return route.fulfill({status:404,body:'Not found'});}
  });
  const page=await context.newPage();
  if(launch){await page.goto(parentOrigin+'/test-launcher');await page.waitForSelector('iframe');}
  else await page.goto(hostname+toolPath+'/index.html?preview=true&dev=true');
  const frame=launch?page.frames().find(f=>f.url().startsWith(hostname+toolPath)):page.mainFrame();
  return {page,frame,context,requests,api,get sharedRequested(){return sharedRequested;}};
 }
 for(const hostname of [toolOrigin,'http://localhost:8766','http://127.0.0.1:8766']){
  const f=await fixture({hostname,launch:false});
  await f.frame.waitForSelector('#authGate.is-error');
  check(await f.frame.locator('.page-shell').isHidden(),`production direct access denied even on ${hostname}`);
  check(!f.requests.some(p=>p.includes('/dev/')||p.includes('entry-bootstrap')),`production never requests dev modules on ${hostname}`);
  await f.context.close();
 }
 for(const hostname of [toolOrigin,'https://localhost.evil.test']){
  const f=await fixture({source:true,hostname,launch:false});await f.frame.waitForSelector('#authGate.is-error');
  check(await f.frame.locator('.page-shell').isHidden(),`source index also requires auth on public host ${hostname}`);
  check(!f.requests.some(p=>p.includes('/dev/')),`public source does not fetch development config ${hostname}`);
  await f.context.close();
 }
 const good=await fixture();await good.frame.waitForSelector('.page-shell:not([hidden])');
 check(good.api.length===1&&good.api[0]==='Bearer test-fixture-only','production validates received token with same-origin API');
 check(await good.frame.locator('[data-method="seeds"]').count()===1,'valid mocked handshake starts full application');
 check(good.sharedRequested,'production still invokes unchanged shared-components loader');
 check(await good.frame.evaluate(()=>localStorage.length===0&&sessionStorage.length===0),'handshake does not persist token in browser storage');await good.context.close();
 for(const options of [{apiStatus:401},{apiStatus:503},{apiBody:[]}]){
  const f=await fixture(options);await f.frame.waitForSelector('#authGate.is-error');
  check(await f.frame.locator('.page-shell').isHidden(),'failed API/token validation keeps production locked '+JSON.stringify(options));
  check(!f.requests.includes(toolPath+'/app.js')&&!f.sharedRequested,'application and shared loader wait for valid authorisation');await f.context.close();
 }
 for(const options of [{parentOrigin:'https://untrusted.example'},{wrongId:true}]){
  const f=await fixture(options);await f.page.waitForTimeout(1100);
  check(await f.frame.locator('.page-shell').isHidden()&&f.api.length===0,'untrusted origin or wrong launch ID is rejected before API validation');await f.context.close();
 }
 await mkdir(resolve(root,'test-results'),{recursive:true});
 await writeFile(resolve(root,'test-results/preview-auth-results.json'),JSON.stringify({checks,liveServer:'installed VS Code Live Server 5.7.10 / live-server 2.2.0',authorization:'isolated launcher/API fixtures; not a live Edcloud service'},null,2));
 console.log(`${checks.length} Live Server and production authorisation checks passed.`);
} finally {await browser.close();liveServer.shutdown();}
