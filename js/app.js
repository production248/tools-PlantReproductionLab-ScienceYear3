(function(L){
 'use strict';
 const {ui,plants,methods,compare}=L.content,{state:s,dispatch,definition}=L.engine;
 const shell=document.querySelector('.page-shell');
 const t=o=>o?.[s.language]||'';
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const btn=(id,text,kind='secondary',disabled=false)=>`<button type="button" data-command="${id}" class="${kind}" ${disabled?'disabled':''}>${text}</button>`;
 const $=id=>document.getElementById(id);
 let dialogKind='',completionShown=false,lastFocus=null,drag=null,lastSceneDraw=0,touchHandled=null;
 shell.innerHTML=`<header class="topbar"><div class="brand"><img src="edcloud-app-icon.png" class="brand-icon" alt="Edcloud"><div><h1 id="title"></h1><p id="subtitle"></p></div></div><div class="top-actions"><button type="button" id="fullscreen" class="secondary"></button><div class="language-switch" role="group" aria-label="Bahasa / 语言 / Language">${['ms','zh','en'].map((id,i)=>`<button type="button" data-language="${id}">${['BM','中文','EN'][i]}</button>`).join('')}</div></div></header><nav class="mode-tabs" id="tabs"></nav><main class="lab"><div class="lab-heading"><h2 id="experimentTitle"></h2><div id="modeBar" class="experiment-modes" role="group"></div><div class="heading-actions">${btn('guide','')}${btn('teacher','')}${btn('reset','')}</div></div><div class="choices" id="choices"></div><section class="scene-board"><div id="scene"></div></section><section class="lesson" aria-live="polite" aria-atomic="true"><h3 id="phaseName"></h3><p id="lessonText"></p><p id="hint" class="hint"></p></section><div id="transport" class="transport"></div><div id="extras" class="extras"></div><p id="notice" role="status"></p><p id="simulation" class="simulation"></p></main><dialog id="dialog" aria-labelledby="dialogTitle"><button type="button" class="dialog-close" data-command="close">×</button><div id="dialogContent"></div></dialog>`;
 function drawGuidance(){
  const g=L.guidance.current(s,!!drag?.moved);
  $('scene').querySelectorAll('.interaction-guide').forEach(el=>el.remove());
  $('scene').querySelectorAll('[data-action]').forEach(el=>el.classList.toggle('guide-target',!!g&&el.dataset.action===g.action&&el.getAttribute('aria-disabled')==='false'));
  document.querySelectorAll('[data-command="play"]').forEach(el=>{el.classList.toggle('guide-start',g?.action==='start');el.removeAttribute('data-guide-action');if(g?.action==='start')el.dataset.guideAction='start';});
  if(g&&g.action!=='start'){
   const root=$('scene').querySelector('.lab-svg');
   const zones=Array.from(root.children).filter(el=>el.tagName.toLowerCase()==='svg');
   const target=matchMedia('(max-width:600px)').matches?zones[g.zone==='destination'?1:0]:root;
   target.insertAdjacentHTML('beforeend',L.guidance.svg(g,t));
  }
 }
 function drawScene(){
  const active=document.activeElement?.dataset.action;
  $('scene').innerHTML=L.scenes[s.currentTab===1?'comparison':'single'](s,t,matchMedia('(max-width:600px)').matches);
  drawGuidance();
  if(active)$('scene').querySelector(`[data-action="${active}"][aria-disabled="false"]`)?.focus({preventScroll:true});
 }
 function render(reason){
  if(reason==='frame'){const now=performance.now();if(now-lastSceneDraw>=32){drawScene();lastSceneDraw=now;}return;}
  L.scenes.preload(s);
  document.documentElement.lang=s.language;document.title=t(ui.title)+' · Edcloud';
  $('title').textContent=t(ui.title);$('subtitle').textContent=t(ui.subtitle);updateFullscreen();
  if(!$('soundToggle')){const button=document.createElement('button');button.type='button';button.id='soundToggle';button.className='secondary';$('fullscreen').after(button);}updateSound();
  document.querySelectorAll('[data-language]').forEach(b=>{b.classList.toggle('active',b.dataset.language===s.language);b.setAttribute('aria-pressed',b.dataset.language===s.language);});
  $('tabs').setAttribute('aria-label',t(ui.title));
  $('tabs').innerHTML=ui.tabs.map((o,i)=>`<button type="button" data-tab="${i}" class="${s.currentTab===i?'active':''}" aria-pressed="${s.currentTab===i}"><span class="tab-symbol" aria-hidden="true">${i?'⇄':'♧'}</span>${t(o)}</button>`).join('');
  $('experimentTitle').textContent=t(plants[s.selectedPlant])+(s.currentTab===0?' · '+t(methods[s.selectedMethod].name):'');
  for(const id of ['guide','teacher','reset'])document.querySelector(`[data-command="${id}"]`).textContent=(id==='reset'?'↻ ':'')+t(ui[id]);
  $('choices').classList.toggle('plant-choices',s.currentTab===1);
  $('choices').innerHTML=s.currentTab===0?Object.entries(methods).map(([id,d])=>`<button type="button" class="choice ${s.selectedMethod===id?'active':''}" data-method="${id}" aria-pressed="${s.selectedMethod===id}">${L.scenes.icon(d.plant)}<span>${t(d.name)}</span></button>`).join(''):Object.keys(compare).map(id=>`<button type="button" class="choice ${s.selectedPlant===id?'active':''}" data-plant="${id}" aria-pressed="${s.selectedPlant===id}">${L.scenes.icon(id)}<span>${t(plants[id])}</span></button>`).join('');
  $('modeBar').hidden=s.currentTab===1;
  $('modeBar').setAttribute('aria-label',t(ui.manual)+' / '+t(ui.auto));
  $('modeBar').innerHTML=['manual','auto'].map(id=>`<button type="button" data-mode="${id}" aria-pressed="${s.mode===id}" class="${s.mode===id?'active':''}">${t(ui[id])}</button>`).join('');
  const phase=definition().phases[s.stage];$('phaseName').textContent=t(phase.name);$('lessonText').textContent=t(phase.text);
  const manual=s.currentTab===0&&s.mode==='manual';
  const guidance=L.guidance.current(s),done=L.guidance.status(s);
  $('hint').innerHTML=(done?`<span class="action-done">✓ ${t(done)}</span>`:'')+(manual&&guidance?`<span>${t(guidance.text)}${s.position===1&&s.selectedMethod!=='spores'?' · '+t(s.selected?ui.selected:ui.drag):''}</span>`:'');
  const playing=s.isPlaying||s.isAnimating&&!s.paused;
  const label=s.paused||s.hasStarted?ui.resume:s.currentTab===1?ui.compareStart:ui.start;
  $('transport').innerHTML=(!manual?btn('play',playing?'Ⅱ '+t(ui.pause):'▷ '+t(label),playing?'secondary':'primary',s.isCompleted)+btn('previous','‹ '+t(ui.previous),'secondary',s.position<=0&&!s.isAnimating)+btn('next',t(ui.next)+' ›','secondary',s.isCompleted):(s.isAnimating||s.isPlaying||s.paused)&&!s.isCompleted?btn('play',playing?'Ⅱ '+t(ui.pause):'▷ '+t(ui.resume),'secondary'):'');
  if(s.hasStarted&&!s.isCompleted&&(!manual||s.paused))$('transport').insertAdjacentHTML('beforeend',btn('cancel',t(ui.cancel),'secondary'));
  $('extras').textContent=s.currentTab===0?t(ui.examples)+': '+t(methods[s.selectedMethod].examples):t(ui.compareNote);
  $('notice').textContent=s.notice?t(ui[s.notice]):'';$('simulation').textContent=t(ui.simulation);
  drawScene();
  if(!s.isCompleted)completionShown=false;
  if(s.isCompleted&&!completionShown){completionShown=true;openDialog('success');}
  else if(dialogKind&&$('dialog').open)renderDialog();
 }
 function openDialog(kind){if(s.isPlaying||s.isAnimating)L.engine.pause();lastFocus=document.activeElement;dialogKind=kind;renderDialog();if(!$('dialog').open)$('dialog').showModal();$('dialog').querySelector('.dialog-close').focus();}
 function closeDialog(){dialogKind='';$('dialog').close();if(lastFocus?.isConnected)lastFocus.focus();}
 function renderDialog(){
  $('dialog').querySelector('.dialog-close').setAttribute('aria-label',t(ui.close));
  const conclusion=s.currentTab===1?ui.compareEnd:methods[s.selectedMethod].phases[7].text;
  const methodLabel=s.currentTab===1?t(methods.seeds.name)+' + '+t(methods[compare[s.selectedPlant].right].name):t(methods[s.selectedMethod].name);
  $('dialog').classList.toggle('dialog-success',dialogKind==='success');
  if(dialogKind==='success')$('dialogContent').innerHTML=`<div class="success-sprinkles" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div><div class="result-leaf" aria-hidden="true">${L.scenes.icon(s.selectedPlant)}</div><h2 id="dialogTitle">${t(ui.learned)}</h2><h3>${t(plants[s.selectedPlant])} · ${methodLabel}</h3><p class="conclusion">${t(conclusion)}</p><p>${t(ui.importance)}</p><div class="dialog-actions">${btn('again',t(ui.again),'primary')}${btn('close',t(ui.back),'secondary')}</div>`;
  else $('dialogContent').innerHTML=`<h2 id="dialogTitle">${t(dialogKind==='teacher'?ui.teacher:ui.guide)}</h2><p>${t(dialogKind==='teacher'?ui.teacherText:s.currentTab===1?ui.compareHow:ui.how)}</p><p>${t(dialogKind==='teacher'?ui.science:definition().phases[0].text)}</p><p class="conclusion">${t(dialogKind==='teacher'?ui.importance:ui.simulation)}</p>`;
 }
 function interact(action){
  if(action==='material'){dispatch('pick');return;}
  dispatch('interact',action);
 }
 function command(id){
  if(id==='close'){closeDialog();return;}
  if(id==='again'){closeDialog();dispatch('reset');return;}
  if(id==='cancel'){dispatch('reset');return;}
  if(id==='guide'||id==='teacher'){openDialog(id);return;}
  if(id==='play'){dispatch(s.isPlaying||s.isAnimating&&!s.paused?'pause':'play');return;}
  dispatch(id);
 }
 function activationKey(el){return el.id||['command','language','tab','method','plant','mode','action'].map(key=>el.dataset[key]||'').join('|');}
 function activate(el){
  L.audio.unlock();
  if(!el||el.disabled)return;
  if(el.tagName==='BUTTON')L.audio.play('button',.14);
  if(el.id==='fullscreen'){toggleFullscreen();return;}
  if(el.id==='soundToggle'){L.audio.toggle();updateSound();return;}
  if(el.dataset.command){command(el.dataset.command);return;}
  if(el.dataset.language){dispatch('language',el.dataset.language);return;}
  if(el.dataset.tab!==undefined){dispatch('tab',Number(el.dataset.tab));return;}
  if(el.dataset.method){dispatch('method',el.dataset.method);return;}
  if(el.dataset.plant){dispatch('plant',el.dataset.plant);return;}
  if(el.dataset.mode){dispatch('mode',el.dataset.mode);return;}
  if(el.dataset.action&&el.getAttribute('aria-disabled')==='false')interact(el.dataset.action);
 }
 shell.addEventListener('click',e=>{
  if(drag?.moved)return;
  if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;
  const el=e.target.closest('button,[data-action]');if(!el)return;
  if(touchHandled&&activationKey(el)===touchHandled.key&&performance.now()-touchHandled.time<650)return;
  activate(el);
 });
 shell.addEventListener('keydown',e=>{const el=e.target.closest('[data-action]');if(el?.getAttribute('aria-disabled')==='false'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();interact(el.dataset.action);}});
 // Handle a touch release directly on SVG parts. This avoids depending on
 // browser-generated compatibility clicks after a drag or a nested SVG tap.
 shell.addEventListener('pointerup',e=>{
  L.audio.unlock();
  if(e.pointerType!=='touch'||drag?.moved)return;
  const el=e.target.closest('button,[data-action][aria-disabled="false"]');
  if(el&&!el.disabled){e.preventDefault();touchHandled={key:activationKey(el),time:performance.now()};activate(el);}
 });
 shell.addEventListener('pointerdown',e=>{
  const el=e.target.closest('[data-action="material"][aria-disabled="false"]');if(!el||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 });
 window.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8&&!drag.moved)return;
  const firstMove=!drag.moved;drag.moved=true;e.preventDefault();document.body.classList.add('dragging');if(firstMove)drawGuidance();
  let ghost=$('dragGhost');if(!ghost){ghost=document.createElement('div');ghost.id='dragGhost';ghost.innerHTML=L.scenes.materialIcon(s.selectedMethod);document.body.append(ghost);}ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
 },{passive:false});
 function clearDrag(){drag=null;$('dragGhost')?.remove();document.body.classList.remove('dragging');}
 window.addEventListener('pointerup',e=>{
  if(!drag)return;const old=drag;
  if(old.moved){const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-action="plant"]');if(hit){dispatch('pick');interact('plant');}else dispatch('notice','wrong');}
  $('dragGhost')?.remove();document.body.classList.remove('dragging');
  queueMicrotask(()=>{if(drag===old)drag=null;});
 });
 window.addEventListener('pointercancel',()=>{clearDrag();drawGuidance();});
 function updateFullscreen(){$('fullscreen').textContent='⛶ '+t(document.fullscreenElement?ui.exit:ui.full);$('fullscreen').setAttribute('aria-pressed',!!document.fullscreenElement);}
 function updateSound(){$('soundToggle').textContent=(L.audio.enabled?'♫ ':'♪ ')+t(L.audio.enabled?ui.soundOn:ui.soundOff);$('soundToggle').setAttribute('aria-pressed',L.audio.enabled);}
 async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{dispatch('notice','fullError');}}
 document.addEventListener('fullscreenchange',updateFullscreen);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)L.engine.pause();});
 $('dialog').addEventListener('cancel',()=>{dialogKind='';});
 window.addEventListener('pagehide',()=>{L.engine.stop();clearDrag();});
 window.addEventListener('resize',drawScene);
 L.engine.subscribe((_,reason)=>{if(reason!=='frame')clearDrag();render(reason);});render();
})(window.PlantLab=window.PlantLab||{});
