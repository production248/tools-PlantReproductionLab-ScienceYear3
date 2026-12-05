(async function(){
 'use strict';
 const c=window.PlantLabPreviewConfig;
 const local=location.protocol==='file:'||['http:','https:'].includes(location.protocol)&&c.hosts.includes(location.hostname);
 if(!c.enabled||!c.protocols.includes(location.protocol)||!local){await import('../auth-bootstrap.js');return;}
 for(const src of ['js/content.js','js/assets.js','js/state.js','js/guidance.js','js/scenes.js','js/audio.js','js/app.js'])await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script);});
 document.querySelector('.page-shell').hidden=false;document.getElementById('authGate')?.remove();
})();
