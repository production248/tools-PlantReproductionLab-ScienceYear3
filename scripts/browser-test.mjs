import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {chromium}=await import('./browser-driver.mjs');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const context=await browser.newContext({viewport:{width:1366,height:768}}),page=await context.newPage();
const file=pathToFileURL(resolve('index.html')).href,results=[],errors=[];
const check=(v,msg)=>{if(!v)throw Error(msg);results.push(msg);};
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
await mkdir('test-results',{recursive:true});
await page.clock.install();await page.goto(file);await page.locator('[data-method="seeds"]').waitFor();
const state=()=>page.evaluate(()=>({...PlantLab.engine.state}));
const cmd=id=>page.locator(`[data-command="${id}"]`).first().click();
const action=id=>page.locator(`[data-action="${id}"][aria-disabled="false"]`).click();
async function advance(ms=2350){await page.clock.runFor(ms);}
async function result(message){check((await state()).isCompleted,message);check(await page.locator('#dialog').evaluate(e=>e.open),'scientific feedback opens');check((await page.locator('.conclusion').textContent()).length>12,'feedback has scientific conclusion');await cmd('close');}
check(page.url().startsWith('file:'),'real file:/// entry');check(await page.locator('#tabs button').count()===2,'only two equal-width tabs');
check(!await page.locator('.instruction-card,.progress').count(),'no right step panel or numbered progress');
for(const method of ['seeds','cuttings','leaves','underground','suckers','spores']){
 await page.locator(`[data-method="${method}"]`).click();await action('part');await advance(1100);
 check((await state()).position>0&&(await state()).position<1,'continuous extraction '+method);
 const first=await page.locator('#scene').innerHTML();await advance(350);check(first!==await page.locator('#scene').innerHTML(),'geometry moves between frames '+method);await advance(900);
 if(method==='spores'){await action('magnify');await advance();await action('release');}
 else {await action('material');await action('plant');await advance();await action('water');}
 await advance(1650);const before=await state();await page.locator('[data-language="zh"]').click();const after=await state();check(after.position>=before.position&&after.position-before.position<.3&&after.stage===before.stage,'language preserves running animation '+method);
 await advance(7000);await page.screenshot({path:`test-results/animated-${method}-growth.png`,fullPage:true});await advance(10000);await result('file manual three actions '+method);
 await page.locator('[data-mode="auto"]').click();check((await state()).position===0,'auto available from initial scene '+method);
 await cmd('play');await advance(900);await cmd('play');const paused=(await state()).position;await advance(600);check((await state()).position===paused,'pause freezes exact geometry '+method);
 await cmd('play');await advance(26000);await result('file automatic complete '+method);
 await cmd('previous');await advance();check((await state()).position===6&&!((await state()).isCompleted),'previous reverses to earlier teaching state '+method);
 await cmd('next');await advance(4000);await result('next returns to result '+method);
 await cmd('reset');check((await state()).position===0,'reset '+method);await page.locator('[data-mode="manual"]').click();console.log('Manual and auto browser flows completed: '+method);
}
await page.locator('[data-tab="1"]').click();
for(const plant of ['waterSpinach','onion','hibiscus']){
 await page.locator(`[data-plant="${plant}"]`).click();check(await page.locator('[data-command="play"]').isEnabled(),'comparison ready without preparation '+plant);await cmd('play');await advance(1300);
 check((await state()).position>0,'both materials move on common timeline '+plant);await advance(25000);await result('single-click comparison '+plant);
}
await page.locator('[data-tab="0"]').click();await page.locator('[data-method="seeds"]').click();await action('part');await advance();
const source=await page.locator('[data-action="material"]').boundingBox(),target=await page.locator('[data-action="plant"]').boundingBox();
await page.mouse.move(source.x+source.width/2,source.y+source.height/2);await page.mouse.down();await page.mouse.move(target.x+target.width/2,target.y+target.height/2,{steps:12});await page.mouse.up();await advance();check((await state()).position===2,'file mouse drag moves actual seed into soil');
await page.locator('[data-mode="auto"]').click();await cmd('play');await advance(700);await page.locator('[data-method="spores"]').click();await advance(8000);check((await state()).position===0&&!(await state()).hasStarted,'rapid method switch clears old animation');
for(const tab of [1,0,1,0])await page.locator(`[data-tab="${tab}"]`).click();await advance(3000);check((await state()).position===0,'rapid tab switch clears old callbacks');
for(const lang of ['ms','zh','en']){
 await page.locator(`[data-language="${lang}"]`).click();await cmd('guide');check((await page.locator('#dialogContent p').first().textContent()).length>30,'operation guide '+lang);await cmd('close');await cmd('teacher');check((await page.locator('#dialogContent p').first().textContent()).length>30,'teacher guide '+lang);await cmd('close');
}
await page.locator('#fullscreen').click();check(await page.evaluate(()=>!!document.fullscreenElement),'file fullscreen enters');await page.locator('#fullscreen').click();check(!await page.evaluate(()=>!!document.fullscreenElement),'file fullscreen exits');
for(const size of [{width:1366,height:768},{width:1920,height:1080},{width:768,height:1024},{width:390,height:844},{width:320,height:740}]){
 await page.setViewportSize(size);
 for(const lang of ['ms','zh','en']){await page.locator(`[data-language="${lang}"]`).click();for(const tab of [0,1]){await page.locator(`[data-tab="${tab}"]`).click();check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`no overflow ${size.width} ${lang} tab ${tab}`);}}
 await page.locator('[data-tab="0"]').click();await page.screenshot({path:`test-results/file-layout-${size.width}.png`,fullPage:true});
}
const mobileContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),mobile=await mobileContext.newPage();
await mobile.clock.install();await mobile.goto(file);await mobile.locator('[data-method="seeds"]').waitFor();
await mobile.locator('[data-action="part"][aria-disabled="false"]').tap();await mobile.clock.runFor(2350);await mobile.locator('[data-action="material"][aria-disabled="false"]').tap();await mobile.locator('[data-action="plant"][aria-disabled="false"]').tap();await mobile.clock.runFor(2350);check(await mobile.evaluate(()=>PlantLab.engine.state.position===2),'file mobile two-tap planting');
await mobile.locator('[data-action="water"][aria-disabled="false"]').tap();await mobile.clock.runFor(19500);check(await mobile.locator('#dialog').evaluate(e=>e.open),'file touch manual completes with result');await mobile.locator('[data-command="again"]').tap();check(await mobile.evaluate(()=>PlantLab.engine.state.position===0),'file touch retry resets');
await mobile.locator('[data-action="part"][aria-disabled="false"]').tap();await mobile.clock.runFor(2350);await mobile.locator('#scene').scrollIntoViewIfNeeded();
const from=await mobile.locator('[data-action="material"][aria-disabled="false"]').boundingBox(),to=await mobile.locator('[data-action="plant"][aria-disabled="false"]').boundingBox();
const cdp=await mobileContext.newCDPSession(mobile),fx=from.x+from.width/2,fy=from.y+from.height/2,tx=to.x+to.width/2,ty=to.y+to.height/2;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:fx,y:fy}]});for(let i=1;i<=10;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:fx+(tx-fx)*i/10,y:fy+(ty-fy)*i/10}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mobile.clock.runFor(2350);check(await mobile.evaluate(()=>PlantLab.engine.state.position===2),'file touch drag across stacked planting areas');
await mobile.locator('[data-mode="auto"]').tap();await mobile.locator('[data-command="play"]').tap();await mobile.clock.runFor(900);await mobile.locator('[data-command="play"]').tap();const mp=await mobile.evaluate(()=>PlantLab.engine.state.position);await mobile.clock.runFor(1000);check(await mobile.evaluate(()=>PlantLab.engine.state.position)===mp,'mobile touch pauses auto');
await mobileContext.close();check(errors.length===0,'no file console, runtime or failed resource errors');await writeFile('test-results/browser-results.json',JSON.stringify({entry:file,results,errors},null,2));console.log(`${results.length} actual file:/// browser checks passed.`);await browser.close();
