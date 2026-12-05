(function(L){
 'use strict';
 const C=L.content;
 const state={language:'ms',currentTab:0,selectedMethod:'seeds',selectedPlant:'chilli',mode:'manual',position:0,stage:0,isPlaying:false,isAnimating:false,isCompleted:false,hasStarted:false,selected:false,notice:'',paused:false};
 const listeners=new Set();let raf=0,generation=0,last=0,motion=null,hold=0,resumeContinuous=false;
 const emit=(reason='change')=>listeners.forEach(fn=>fn(state,reason));
 const request=()=>{if(!raf)raf=requestAnimationFrame(tick);};
 const cancel=()=>{if(raf)cancelAnimationFrame(raf);raf=0;generation++;last=0;};
 const duration=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?700:2200;
 const definition=()=>state.currentTab===1?{phases:C.comparePhases}:C.methods[state.selectedMethod];
 function reset(patch={}){cancel();motion=null;hold=0;Object.assign(state,{position:0,stage:0,isPlaying:false,isAnimating:false,isCompleted:false,hasStarted:false,selected:false,notice:'',paused:false},patch);emit();}
 function animate(target,autogrow=false){
  motion={from:state.position,to:target,elapsed:0,duration:duration(),autogrow};hold=0;state.stage=target;state.isAnimating=true;state.isCompleted=false;state.selected=false;state.hasStarted=true;state.notice='';last=0;emit();request();
 }
 function tick(now){
  raf=0;const id=generation;const dt=last?Math.min(now-last,100):0;last=now;
  if(motion){
   motion.elapsed+=dt;const f=Math.min(1,motion.elapsed/motion.duration);state.position=motion.from+(motion.to-motion.from)*f;
   emit('frame');if(id!==generation)return;
   if(f===1){state.position=motion.to;const auto=motion.autogrow;motion=null;state.isAnimating=false;
    if(auto||state.position===7)state.isPlaying=true;
    hold=1200;emit();
   }
  }else if(state.isPlaying){hold-=dt;if(hold<=0){if(state.position>=7){state.isCompleted=true;state.isPlaying=false;state.paused=false;emit();last=0;return;}animate(Math.floor(state.position)+1);}}
  if(id===generation&&(motion||state.isPlaying))request();else last=0;
 }
 function pause(){if(motion||state.isPlaying){resumeContinuous=state.isPlaying;cancel();state.paused=true;state.isPlaying=false;emit();}}
 function play(){
  if(state.isCompleted)return;
  state.isPlaying=state.paused?(resumeContinuous||state.mode==='auto'||state.currentTab===1):true;state.paused=false;state.hasStarted=true;last=0;
  if(!motion&&state.position===0&&hold===0)hold=1000;request();emit();
 }
 function dispatch(type,value){
  if(type==='language'){if(['ms','zh','en'].includes(value)){state.language=value;emit();}return;}
  if(type==='tab'){if(![0,1].includes(value))return;reset({currentTab:value,selectedMethod:'seeds',selectedPlant:value===1?'waterSpinach':'chilli',mode:value===1?'auto':'manual'});return;}
  if(type==='method'){if(C.methods[value])reset({selectedMethod:value,selectedPlant:C.methods[value].plant});return;}
  if(type==='plant'){if(C.compare[value])reset({selectedPlant:value});return;}
  if(type==='mode'){if(['manual','auto'].includes(value))reset({mode:value});return;}
  if(type==='reset'){reset();return;}
  if(type==='pause'){pause();return;}
  if(type==='play'){play();return;}
  if(type==='notice'){state.notice=value;emit();return;}
  if(type==='next'||type==='previous'){
   cancel();state.isPlaying=false;state.paused=false;motion=null;hold=0;
   const p=type==='next'?Math.min(7,Math.floor(state.position+1e-5)+1):Math.max(0,Math.ceil(state.position-1e-5)-1);
   if(p===state.position){if(p===7){state.isCompleted=true;emit();}return;}
   animate(p);return;
  }
  if(type==='pick'){if(state.mode==='manual'&&Math.abs(state.position-1)<.001&&!state.isAnimating){state.selected=true;state.notice='';emit();}return;}
  if(type==='interact'){
   if(state.mode!=='manual'||state.currentTab!==0||state.isAnimating||state.isPlaying||state.paused)return;
   const expected=state.position===0?'part':state.position===1?'plant':state.position===2?'water':null;
   const action=state.selectedMethod==='spores'?(state.position===0?'part':state.position===1?'magnify':state.position===2?'release':null):expected;
   if(action===value){if(value==='plant'&&!state.selected){state.notice='wrong';emit();return;}animate(state.position+1,value==='water'||value==='release');}
   else{state.notice='wrong';emit();}
  }
 }
 L.engine={state,dispatch,reset,definition,pause,subscribe:fn=>(listeners.add(fn),()=>listeners.delete(fn)),stop:cancel};
})(window.PlantLab=window.PlantLab||{});
