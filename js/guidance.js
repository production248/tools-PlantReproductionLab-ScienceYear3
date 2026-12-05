(function(L){
 'use strict';
 const U=L.content.ui;
 const parts={
  seeds:{point:[341,177],box:[319,139,50,83],bubble:[458,91]},
  cuttings:{point:[350,162],box:[331,145,38,35],bubble:[500,225]},
  leaves:{point:[315,287],box:[298,271,35,31],bubble:[475,250]},
  underground:{point:[341,272],box:[270,220,150,110],bubble:[473,194]},
  suckers:{point:[278,266],box:[253,224,64,88],bubble:[449,215]},
  spores:{point:[470,233],box:[393,150,164,157],bubble:[455,90]}
 };
 function current(s,dragging=false){
  if(s.isCompleted)return null;
  if(s.paused)return {action:'start',text:U.resume};
  if(s.isAnimating||s.isPlaying)return null;
  if(s.currentTab===1||s.mode==='auto')return {action:'start',text:s.hasStarted?U.resume:s.currentTab===1?U.compareStart:U.start};
  if(s.position===0)return {action:'part',zone:'source',hand:!['cuttings','leaves'].includes(s.selectedMethod),text:['cuttings','leaves'].includes(s.selectedMethod)?U.cutHere:U.tapHere,...parts[s.selectedMethod]};
  if(s.selectedMethod==='spores'){
   if(s.position===1||s.position===2)return {action:s.position===1?'magnify':'release',zone:'source',text:s.position===1?U.tapLens:U.tapRelease,point:[526,145],box:[477,94,98,102],bubble:[410,64]};
  }else{
   if(s.position===1){
    if(s.selected||dragging)return {action:'plant',zone:'destination',text:dragging?U.dropHere:U.tapPlace,point:[849,304],box:[775,284,150,78],bubble:[823,218]};
    return {action:'material',zone:'source',hand:false,text:U.takeMaterial,point:[502,227],box:[450,150,114,135],bubble:[475,87]};
   }
   if(s.position===2)return {action:'water',zone:'destination',text:U.tapWater,point:[978,230],box:[921,182,115,99],bubble:[965,100]};
  }
  return null;
 }
 function status(s){if(s.currentTab!==0||s.mode!=='manual'||s.position<1||s.isAnimating)return null;const n=Math.floor(s.position);return s.selectedMethod==='spores'?[null,U.flipDone,U.lensDone,U.spreadDone][Math.min(3,n)]:[null,U.materialDone,U.plantDone,U.waterDone][Math.min(3,n)];}
 function svg(g,t){
  if(!g||g.action==='start')return '';
  const [x,y]=g.point,[bx,by]=g.bubble,[rx,ry,rw,rh]=g.box;
  const dx=x-bx,dy=y-by,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
  const sx=bx+ux*27,sy=by+uy*25,ex=x-ux*13,ey=y-uy*13;
  const width=Math.max(125,Math.min(240,Array.from(t(g.text)).reduce((sum,ch)=>sum+(/[^\u0000-\u00ff]/.test(ch)?17:8.5),0)+28));
  return `<g class="interaction-guide" data-guide-action="${g.action}" aria-hidden="true"><ellipse class="guide-highlight" cx="${rx+rw/2}" cy="${ry+rh/2}" rx="${rw/2}" ry="${rh/2}"/><g class="guide-arrow-motion"><path d="M${sx} ${sy}L${ex} ${ey}" stroke="#ffc129" stroke-width="5"/><path d="M${ex-ux*19-uy*10} ${ey-uy*19+ux*10}L${ex} ${ey}L${ex-ux*19+uy*10} ${ey-uy*19-ux*10}" fill="none" stroke="#ffc129" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g><g class="guide-label"><rect x="${bx-width/2}" y="${by-22}" width="${width}" height="42" rx="13" fill="#fff0ca" stroke="#b78939" stroke-width="2"/><text x="${bx}" y="${by+5}" text-anchor="middle">${t(g.text)}</text></g></g>`;
 }
 L.guidance={current,status,svg};
})(window.PlantLab=window.PlantLab||{});
