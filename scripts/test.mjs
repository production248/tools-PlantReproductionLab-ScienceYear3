import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {authFingerprints} from './auth-fingerprints.mjs';
let now=0,id=0,frames=new Map(),checks=0;
const context=vm.createContext({console,requestAnimationFrame:fn=>(frames.set(++id,fn),id),cancelAnimationFrame:i=>frames.delete(i)});
context.window=context;context.matchMedia=()=>({matches:false});
for(const f of ['content','assets','state','guidance','scenes'])vm.runInContext(await readFile(`js/${f}.js`,'utf8'),context);
const {engine:E,content:C,scenes:V}=context.PlantLab,s=E.state;
const check=(v,msg)=>{assert.ok(v,msg);checks++;};
function run(ms){const end=now+ms;while(now<end){now+=16;const pending=[...frames.values()];frames.clear();for(const fn of pending)fn(now);}}
function act(a){E.dispatch('interact',a);run(2350);}
check(C.ui.tabs.length===2,'only two tabs');check(!('selectedTechnology'in s),'no removed tab state');
for(const method of Object.keys(C.methods)){
 E.dispatch('tab',0);E.dispatch('method',method);check(s.position===0&&s.mode==='manual','manual starts from beginning');
 E.dispatch('interact','water');check(s.position===0,'out-of-order watering cannot advance');
 E.dispatch('interact','part');run(1100);check(s.position>0&&s.position<1,'extraction is continuous');
 const visualA=V.single(s,x=>x.en);run(400);check(V.single(s,x=>x.en)!==visualA,'visual movement follows animation frame');run(900);
 if(method==='spores')act('magnify');else{E.dispatch('pick');act('plant');}
 act(method==='spores'?'release':'water');check(s.isPlaying,'growth continues without repeated clicks');
 run(16500);check(s.isCompleted&&s.position===7,method+' three-operation manual completion');
 E.dispatch('mode','auto');check(s.position===0,'mode switches reset');E.dispatch('play');check(s.isPlaying,'auto starts at initial state');
 run(700);E.dispatch('pause');const p=s.position;run(2000);check(s.position===p,'pause freezes animation');E.dispatch('language','zh');check(s.position===p,'language preserves exact frame');
 E.dispatch('play');run(26000);check(s.isCompleted,method+' complete auto');
 E.dispatch('previous');run(2350);check(s.position===6&&!s.isCompleted,'previous restores earlier teaching scene');
 E.dispatch('next');run(4000);check(s.isCompleted,'next reaches result');
}
for(const plant of Object.keys(C.compare)){
 E.dispatch('tab',1);E.dispatch('plant',plant);check(!s.hasStarted,'comparison initially ready');E.dispatch('play');run(26000);check(s.isCompleted,plant+' single-start comparison');
}
E.dispatch('tab',0);E.dispatch('mode','auto');E.dispatch('play');run(500);E.dispatch('method','spores');run(30000);check(s.position===0&&!s.hasStarted&&frames.size===0,'method switch cancels all old frames');
E.dispatch('play');run(500);E.dispatch('tab',1);run(30000);check(s.position===0&&frames.size===0,'tab switch cancels old animation');
E.dispatch('play');run(300);E.dispatch('reset');run(30000);check(s.position===0&&!s.paused&&!s.selected&&frames.size===0,'reset restores full initial state');
function translations(o){if(!o||typeof o!=='object')return;if('ms'in o){for(const l of ['ms','zh','en'])check(typeof o[l]==='string'&&o[l].length>0,'complete translation '+l);}else for(const v of Object.values(o))translations(v);}
translations(C);
for(const [f,hash] of Object.entries(authFingerprints))check(createHash('sha256').update(await readFile(f)).digest('hex')===hash,f+' unchanged');
const html=await readFile('dist/index.html','utf8');check(html.includes('src="auth-bootstrap.js"')&&!html.includes('entry-bootstrap'),'release only uses authorised entry');
check(!(await readdir('dist',{recursive:true})).some(f=>/^dev|entry-bootstrap|preview/.test(f)),'release has no local preview files');
for(const f of ['content','state','scenes','app'])check(!/^\s*(import|export)\s/m.test(await readFile(`js/${f}.js`,'utf8')),'classic teaching script '+f);
console.log(`${checks} assertions passed: six manual and auto paths, three comparisons, continuous state, cancellation, translations and release separation.`);
