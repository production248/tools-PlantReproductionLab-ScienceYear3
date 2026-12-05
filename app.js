// Production only: auth-bootstrap.js imports this module after verification.
// Teaching modules are classic scripts shared with the file:/// preview.
for(const src of ['js/content.js','js/assets.js','js/state.js','js/guidance.js','js/scenes.js','js/audio.js','js/app.js']) {
 await new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=src;
  script.onload=resolve;script.onerror=reject;document.head.append(script);
 });
}
