import {chromium} from './browser-driver.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
await mkdir('test-results',{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:1366,height:768}});
await p.goto(pathToFileURL(resolve('index.html')).href);await p.locator('[data-method="seeds"]').waitFor();
await p.screenshot({path:'test-results/new-desktop.png',fullPage:true});
for(const id of ['cuttings','leaves','underground','suckers','spores']){
 await p.locator(`[data-method="${id}"]`).click();
 await p.evaluate(()=>{const s=PlantLab.engine.state;s.position=6.5;s.stage=7;PlantLab.engine.dispatch('language','zh');});
 await p.screenshot({path:`test-results/new-${id}.png`,fullPage:true});
}
await p.setViewportSize({width:390,height:844});await p.locator('[data-method="seeds"]').click();await p.screenshot({path:'test-results/new-mobile.png',fullPage:true});
await p.locator('[data-tab="1"]').click();await p.evaluate(()=>{PlantLab.engine.state.position=7;PlantLab.engine.state.stage=7;PlantLab.engine.dispatch('language','en');});await p.screenshot({path:'test-results/new-compare-mobile.png',fullPage:true});
await b.close();
