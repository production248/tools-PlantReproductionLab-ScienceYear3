// Local entry only. Release packaging replaces this tag with auth-bootstrap.js.
(function(){
 'use strict';
 const local=location.protocol==='file:'||['http:','https:'].includes(location.protocol)&&['localhost','127.0.0.1'].includes(location.hostname);
 if(!local){import('./auth-bootstrap.js');return;}
 function load(src){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script);});}
 load('dev/preview-config.js').then(()=>load('dev/preview-bootstrap.js')).catch(()=>{document.getElementById('authTitle').textContent='Local preview could not start';document.getElementById('authMessage').textContent='Keep index.html, dev/, js/ and css/ together.';});
})();
