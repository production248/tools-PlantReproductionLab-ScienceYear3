(function(L){
 'use strict';
 let enabled=true,unlocked=false,identity='',lastStage=-1,lastPosition=0,completed=false;
 const voices=new Set(),fired=new Set(),bg=new Audio('assets/audio/greenhouse.wav');bg.loop=true;bg.volume=.075;bg.preload='auto';
 function stopActions(){for(const a of voices){a.pause();a.currentTime=0;}voices.clear();}
 function play(name,volume=.28){if(!enabled||!unlocked)return;const a=new Audio('assets/audio/'+name+'.wav');a.preload='auto';a.volume=volume;voices.add(a);a.addEventListener('ended',()=>voices.delete(a),{once:true});a.play().catch(()=>voices.delete(a));}
 function unlock(){if(!enabled)return;unlocked=true;if(bg.paused&&!document.hidden)bg.play().catch(()=>{});}
 function observe(s){
  const key=[s.currentTab,s.selectedMethod,s.selectedPlant,s.mode].join('/');
  if(key!==identity||(!s.hasStarted&&lastPosition>0)){stopActions();fired.clear();lastStage=-1;completed=false;identity=key;}
  if(s.stage!==lastStage){stopActions();fired.clear();lastStage=s.stage;}
  if(s.paused){stopActions();lastPosition=s.position;return;}
  if(s.isAnimating&&s.position>=lastPosition){
   const f=s.position-Math.floor(s.position),phase=Math.ceil(s.position),isCompare=s.currentTab===1;
   if(isCompare&&phase===1){
    if(f>=.64&&!fired.has('plant')){fired.add('plant');play('plant',.23);}
    lastPosition=s.position;return;
   }
   let sound='';let threshold=.2;
   if(phase===1){sound=s.selectedMethod==='suckers'?'dig':['cuttings','leaves'].includes(s.selectedMethod)?'scissors':s.selectedMethod==='seeds'?'seed':'button';if(sound==='scissors')threshold=.48;if(sound==='seed')threshold=.62;}
   else if(phase===2){sound=isCompare?'water':s.selectedMethod==='spores'?'button':'plant';threshold=isCompare?.35:s.selectedMethod==='seeds'?.65:.5;}
   else if(phase===3){sound=s.selectedMethod==='spores'&&!isCompare?'spores':isCompare?'growth':'water';threshold=s.selectedMethod==='spores'&&!isCompare?.12:isCompare?.2:.35;}
   else sound='growth';
   if(f>=threshold&&!fired.has(sound)){fired.add(sound);play(sound,sound==='growth'?.15:.3);}
  }
  if(s.isCompleted&&!completed){completed=true;stopActions();play('success',.3);}
  lastPosition=s.position;
 }
 function toggle(){enabled=!enabled;if(!enabled){stopActions();bg.pause();}else unlock();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopActions();bg.pause();}});
 window.addEventListener('pagehide',()=>{stopActions();bg.pause();});
 L.engine.subscribe(observe);
 L.audio={get enabled(){return enabled;},get background(){return bg;},unlock,toggle,play,stopActions};
})(window.PlantLab=window.PlantLab||{});
