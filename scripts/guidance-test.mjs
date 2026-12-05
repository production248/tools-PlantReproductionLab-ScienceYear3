import {chromium} from './browser-driver.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFile,mkdir} from 'node:fs/promises';
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'}),p=await b.newPage({viewport:{width:1366,height:768}}),checks=[],errors=[];
const check=(ok,text)=>{if(!ok)throw Error(text);checks.push(text);};
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('requestfailed',r=>errors.push(r.url()));
await mkdir('test-results',{recursive:true});await p.clock.install();await p.goto(pathToFileURL(resolve('index.html')).href);await p.locator('[data-method="seeds"]').waitFor();
async function cue(action){
 check(await p.locator('.interaction-guide').count()===1,'one SVG cue for '+action);
 check(await p.locator('.guide-highlight').count()===1,'one highlighted target for '+action);
 check(await p.locator('.interaction-guide').getAttribute('data-guide-action')===action,'cue matches active action '+action);
 check(await p.locator('.scene-action.guide-target').count()===1,'one marked interactive object '+action);
}
async function tap(action){await p.locator(`[data-action="${action}"][aria-disabled="false"]`).click();}
for(const method of ['seeds','cuttings','leaves','underground','suckers','spores']){
 await p.locator(`[data-method="${method}"]`).click();await cue('part');
 await p.screenshot({path:`test-results/guide-${method}.png`,fullPage:true});
 for(const language of ['zh','en','ms']){await p.locator(`[data-language="${language}"]`).click();const text=await p.locator('.guide-label text').textContent();check(text===await p.evaluate(()=>PlantLab.engine.state.selectedMethod==='cuttings'||PlantLab.engine.state.selectedMethod==='leaves'?PlantLab.content.ui.cutHere[PlantLab.engine.state.language]:PlantLab.content.ui.tapHere[PlantLab.engine.state.language]),'translated cue '+method+' '+language);}
 await tap('part');check(!await p.locator('.interaction-guide').count(),'cue hidden during action '+method);await p.clock.runFor(2350);
 check((await p.locator('.action-done').textContent()).startsWith('✓'),'completed action has check mark '+method);
 if(method==='spores'){await cue('magnify');await tap('magnify');await p.clock.runFor(2350);await cue('release');await tap('release');}
 else{
  await cue('material');
  if(method==='seeds'){
   const box=await p.locator('[data-action="material"]').boundingBox();const x=box.x+box.width/2,y=box.y+box.height/2;
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+25,y+25,{steps:3});
   check(await p.locator('.interaction-guide').getAttribute('data-guide-action')==='plant','dragging immediately moves the only arrow to soil');
   check(await p.locator('.guide-label text').textContent()===await p.evaluate(()=>PlantLab.content.ui.dropHere[PlantLab.engine.state.language]),'dragging shows localised drop-here message');
   await p.mouse.up();await cue('material');
  }
  await tap('material');await cue('plant');
  await p.screenshot({path:`test-results/guide-${method}-place.png`,fullPage:true});
  await tap('plant');await p.clock.runFor(2350);await cue('water');await tap('water');
 }
 check(!await p.locator('.interaction-guide').count(),'next completed target stops flashing '+method);await p.locator('[data-command="reset"]').click();
}
await p.locator('[data-mode="auto"]').click();check(await p.locator('.guide-start').count()===1,'automatic start gets one cue');await p.locator('[data-command="play"]').click();check(!await p.locator('.guide-start,.interaction-guide').count(),'auto playback clears action cues');await p.clock.runFor(900);await p.locator('[data-command="play"]').click();check(await p.locator('.guide-start').count()===1,'paused playback highlights only Continue');await p.locator('[data-command="play"]').click();check(!await p.locator('.guide-start,.interaction-guide').count(),'continuing removes action cue');await p.locator('[data-command="reset"]').click();
await p.locator('[data-tab="1"]').click();for(const plant of ['waterSpinach','onion','hibiscus']){await p.locator(`[data-plant="${plant}"]`).click();check(await p.locator('.guide-start').count()===1,'comparison start cue '+plant);}
await p.locator('[data-tab="0"]').click();
for(const size of [{width:1920,height:1080},{width:768,height:1024},{width:390,height:844},{width:320,height:740}]){
 await p.setViewportSize(size);
 for(const method of ['seeds','cuttings','leaves','underground','suckers','spores']){
  await p.locator(`[data-method="${method}"]`).click();await cue('part');
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow '+size.width+' '+method);
  check(await p.locator('.guide-label').evaluate(el=>{const label=el.getBoundingClientRect(),scene=document.getElementById('scene').getBoundingClientRect();return label.left>=scene.left&&label.right<=scene.right&&label.top>=scene.top&&label.bottom<=scene.bottom;}),'cue label stays inside scene '+size.width+' '+method);
  if(size.width===390)await p.screenshot({path:`test-results/guide-mobile-${method}.png`,fullPage:true});
 }
}
await p.emulateMedia({reducedMotion:'reduce'});check(await p.locator('.guide-highlight').evaluate(el=>getComputedStyle(el).animationName==='none'),'reduced motion leaves a steady highlight');
check(errors.length===0,'file preview has no runtime, console or resource errors');await writeFile('test-results/guidance-results.json',JSON.stringify({checks,errors},null,2));console.log(`${checks.length} actual file guidance checks passed.`);await b.close();
