import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
const {chromium}=await import('./browser-driver.mjs');
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const p=await c.newPage(),errors=[],checks=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const check=(v,msg)=>{assert.ok(v,msg);checks.push(msg);};
await p.clock.install();await p.goto(pathToFileURL(resolve('index.html')).href);await p.locator('[data-method="seeds"]').waitFor();
await p.locator('[data-action="part"][aria-disabled="false"]').tap();await p.clock.runFor(2350);await p.locator('#scene').scrollIntoViewIfNeeded();
const src=await p.locator('[data-action="material"][aria-disabled="false"]').boundingBox(),dst=await p.locator('[data-action="plant"][aria-disabled="false"]').boundingBox();
await p.evaluate(()=>{window.touchTrace=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel','click'])window.addEventListener(type,e=>touchTrace.push({type,x:e.clientX,y:e.clientY,button:e.button,action:e.target.closest('[data-action]')?.dataset.action,tag:e.target.tagName}));});
const cdp=await c.newCDPSession(p),x=src.x+src.width/2,y=src.y+src.height/2,tx=dst.x+dst.width/2,ty=dst.y+dst.height/2;
check(y>0&&ty<844,'source and stacked destination fit the touch viewport');
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
for(let i=1;i<=10;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(tx-x)*i/10,y:y+(ty-y)*i/10}]});
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(2350);
if(!await p.evaluate(()=>PlantLab.engine.state.position===2))console.log(JSON.stringify({src,dst,trace:await p.evaluate(()=>({events:touchTrace,state:PlantLab.engine.state}))}));
check(await p.evaluate(()=>PlantLab.engine.state.position===2),'actual touch drag plants seed on file:///');
await p.locator('[data-action="water"][aria-disabled="false"]').tap();await p.clock.runFor(1100);await p.screenshot({path:'test-results/file-touch-watering.png',fullPage:true});
if(!await p.evaluate(()=>PlantLab.engine.state.position>2&&PlantLab.engine.state.position<3))console.log(await p.evaluate(()=>({state:PlantLab.engine.state,events:touchTrace.slice(-8)})));
check(await p.evaluate(()=>PlantLab.engine.state.position>2&&PlantLab.engine.state.position<3),'watering remains a continuous visible action');
check(await p.locator('#phaseName').textContent()===await p.evaluate(()=>PlantLab.content.methods.seeds.phases[3].name.ms),'watering explanation matches the animated action');
await p.clock.runFor(17000);check(await p.locator('#dialog').evaluate(e=>e.open),'touch drag and watering finish with scientific feedback');
await p.locator('[data-command="again"]').tap();
for(const method of ['seeds','cuttings','leaves','underground','suckers','spores']){
 await p.locator(`[data-method="${method}"]`).tap();if(!await p.locator('[data-action="part"][aria-disabled="false"]').count())console.log('Unexpected touch state after selecting '+method,await p.evaluate(()=>PlantLab.engine.state));await p.locator('[data-action="part"][aria-disabled="false"]').tap();await p.clock.runFor(2350);
 if(method==='spores'){await p.locator('[data-action="magnify"][aria-disabled="false"]').tap();await p.clock.runFor(2350);await p.locator('[data-action="release"][aria-disabled="false"]').tap();}
 else {await p.locator('[data-action="material"][aria-disabled="false"]').tap();await p.locator('[data-action="plant"][aria-disabled="false"]').tap();await p.clock.runFor(2350);await p.locator('[data-action="water"][aria-disabled="false"]').tap();}
 await p.clock.runFor(19500);check(await p.evaluate(()=>PlantLab.engine.state.isCompleted),'complete three-action touch experiment '+method);await p.locator('[data-command="close"]').first().tap();
}
await p.locator('[data-mode="auto"]').tap();await p.locator('[data-command="play"]').tap();await p.clock.runFor(1800);await p.locator('[data-command="play"]').tap();const paused=await p.evaluate(()=>PlantLab.engine.state.position);await p.clock.runFor(1000);check(await p.evaluate(()=>PlantLab.engine.state.position)===paused,'touch automatic pause freezes geometry');await p.locator('[data-command="play"]').tap();await p.clock.runFor(25000);check(await p.evaluate(()=>PlantLab.engine.state.isCompleted),'touch automatic continue reaches conclusion');await p.locator('[data-command="close"]').first().tap();
check(errors.length===0,'no file touch runtime or console errors');await writeFile('test-results/file-touch-results.json',JSON.stringify({checks,errors},null,2));console.log(`${checks.length} additional actual file touch checks passed.`);await b.close();
